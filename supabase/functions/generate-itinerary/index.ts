import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

// Configurable constants
const DURATION_HOURS: Record<string, number> = { half: 4, full: 8 };
const DEFAULT_VISIT_MINUTES = 60; // per producer
// Average road speed multiplier: km → minutes (1 km ≈ 1.5 min by road in rural QC)
const KM_TO_MINUTES = 1.5;

type DayDuration = 'half' | 'full';

interface DaySchedule {
  date: string;
  duration: DayDuration;
}

interface ItineraryRequest {
  days: DaySchedule[];
  startingPoint: { lat: number; lng: number };
  producerTypes: string[];
  includeRepas?: boolean;
  passeportBuvons?: boolean;
}

interface PlaceDetails {
  isOpen: boolean | null;
  openingHours?: string[];
  error?: string;
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Traduit les horaires d'ouverture de l'anglais au français
 */
function translateWeekdayText(weekdayText: string[]): string[] {
  const translations: Record<string, string> = {
    'Monday': 'Lundi',
    'Tuesday': 'Mardi',
    'Wednesday': 'Mercredi',
    'Thursday': 'Jeudi',
    'Friday': 'Vendredi',
    'Saturday': 'Samedi',
    'Sunday': 'Dimanche',
    'Closed': 'Fermé',
    'Open 24 hours': 'Ouvert 24h/24',
  };

  return weekdayText.map(text => {
    let translated = text;
    Object.entries(translations).forEach(([en, fr]) => {
      translated = translated.replace(new RegExp(en, 'g'), fr);
    });
    translated = translated.replace(/(\d{1,2}):(\d{2})\s*(AM|PM)/gi, (match, hour, minute, period) => {
      let h = parseInt(hour);
      if (period.toUpperCase() === 'PM' && h !== 12) h += 12;
      if (period.toUpperCase() === 'AM' && h === 12) h = 0;
      return `${h.toString().padStart(2, '0')}:${minute}`;
    });
    translated = translated.replace(/\s+/g, ' ').trim();
    return translated;
  });
}

/**
 * Génère weekday_text à partir de periods quand weekday_text est absent
 */
function generateWeekdayTextFromPeriods(periods: Array<{ open: { day: number; time: string }; close?: { day: number; time: string } }>): string[] {
  const dayNames = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const scheduleByDay: Record<number, string[]> = {};

  for (let d = 0; d < 7; d++) {
    scheduleByDay[d] = [];
  }

  for (const period of periods) {
    const day = period.open.day;
    const openTime = period.open.time.replace(/(\d{2})(\d{2})/, '$1:$2');
    const closeTime = period.close ? period.close.time.replace(/(\d{2})(\d{2})/, '$1:$2') : '00:00';
    scheduleByDay[day].push(`${openTime} – ${closeTime}`);
  }

  return dayNames.map((name, index) => {
    const slots = scheduleByDay[index];
    if (slots.length === 0) return `${name}: Fermé`;
    return `${name}: ${slots.join(', ')}`;
  });
}

const CACHE_DURATION_HOURS = 24;

async function getPlaceOpenStatus(placeId: string, producerId: string, apiKey: string, supabase: any): Promise<PlaceDetails> {
  try {
    // Check cache first
    const { data: cached } = await supabase
      .from('opening_hours_cache')
      .select('*')
      .eq('producer_id', producerId)
      .maybeSingle();

    if (cached?.last_fetched) {
      const cacheAgeHours = (Date.now() - new Date(cached.last_fetched).getTime()) / (1000 * 60 * 60);
      if (cacheAgeHours < CACHE_DURATION_HOURS && cached.weekday_text) {
        return { isOpen: cached.is_open_now ?? null, openingHours: cached.weekday_text };
      }
    }

    // Fetch fresh from Google
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=opening_hours,current_opening_hours&key=${apiKey}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.status !== 'OK') return { isOpen: null, error: `Google API error: ${data.status}` };

    const openingHours = data.result?.current_opening_hours || data.result?.opening_hours;
    if (!openingHours) return { isOpen: null, error: 'No opening hours available' };

    let weekdayText: string[] | null = null;
    if (openingHours.weekday_text) {
      weekdayText = translateWeekdayText(openingHours.weekday_text);
    } else if (openingHours.periods && openingHours.periods.length > 0) {
      weekdayText = generateWeekdayTextFromPeriods(openingHours.periods);
    }

    const isOpenNow = openingHours.open_now ?? null;

    // Persist to cache
    await supabase.from('opening_hours_cache').upsert({
      producer_id: producerId,
      weekday_text: weekdayText,
      opening_hours: openingHours,
      is_open_now: isOpenNow,
      last_fetched: new Date().toISOString(),
      fetch_error: null
    }, { onConflict: 'producer_id' });

    return { isOpen: isOpenNow, openingHours: weekdayText || [] };
  } catch (error) {
    return { isOpen: null, error: error.message };
  }
}

const PASSPORT_WEIGHT = 0.65;

/**
 * Nearest-neighbour route optimisation.
 * Returns a route with distanceFromPrevious set on each stop.
 */
function optimizeRoute(producers: any[], startLat: number, startLng: number, passeportBuvons = false): any[] {
  const remaining = [...producers];
  const route: any[] = [];
  let curLat = startLat;
  let curLng = startLng;

  while (remaining.length > 0) {
    let nearestIndex = 0;
    let minDistance = Infinity;

    remaining.forEach((p, i) => {
      const real = calculateDistance(curLat, curLng, parseFloat(p.latitude), parseFloat(p.longitude));
      const effective = passeportBuvons && p.passeport_buvons ? real * PASSPORT_WEIGHT : real;
      if (effective < minDistance) { minDistance = effective; nearestIndex = i; }
    });

    const nearest = remaining.splice(nearestIndex, 1)[0];
    const dist = calculateDistance(curLat, curLng, parseFloat(nearest.latitude), parseFloat(nearest.longitude));
    route.push({ ...nearest, distanceFromPrevious: dist });
    curLat = parseFloat(nearest.latitude);
    curLng = parseFloat(nearest.longitude);
  }

  return route;
}

/**
 * Insert meal stop at the position that minimises detour.
 */
function insertMealStopOptimally(route: any[], meal: any, startLat: number, startLng: number): any[] {
  if (route.length === 0) {
    return [{
      ...meal,
      distanceFromPrevious: calculateDistance(startLat, startLng, parseFloat(meal.latitude), parseFloat(meal.longitude)),
      isMealStop: true
    }];
  }

  let bestDetour = Infinity;
  let bestIndex = 0;

  for (let i = 0; i <= route.length; i++) {
    const prevLat = i === 0 ? startLat : parseFloat(route[i - 1].latitude);
    const prevLng = i === 0 ? startLng : parseFloat(route[i - 1].longitude);
    const mLat = parseFloat(meal.latitude);
    const mLng = parseFloat(meal.longitude);
    const distPrevMeal = calculateDistance(prevLat, prevLng, mLat, mLng);
    const distMealNext = i < route.length ? calculateDistance(mLat, mLng, parseFloat(route[i].latitude), parseFloat(route[i].longitude)) : 0;
    const direct = i < route.length ? calculateDistance(prevLat, prevLng, parseFloat(route[i].latitude), parseFloat(route[i].longitude)) : 0;
    const detour = distPrevMeal + distMealNext - direct;
    if (detour < bestDetour) { bestDetour = detour; bestIndex = i; }
  }

  const result = [...route];
  const prevLat = bestIndex === 0 ? startLat : parseFloat(route[bestIndex - 1].latitude);
  const prevLng = bestIndex === 0 ? startLng : parseFloat(route[bestIndex - 1].longitude);
  const mealEntry = {
    ...meal,
    distanceFromPrevious: calculateDistance(prevLat, prevLng, parseFloat(meal.latitude), parseFloat(meal.longitude)),
    isMealStop: true,
  };
  result.splice(bestIndex, 0, mealEntry);
  if (bestIndex + 1 < result.length) {
    result[bestIndex + 1] = {
      ...result[bestIndex + 1],
      distanceFromPrevious: calculateDistance(
        parseFloat(meal.latitude), parseFloat(meal.longitude),
        parseFloat(result[bestIndex + 1].latitude), parseFloat(result[bestIndex + 1].longitude)
      )
    };
  }
  return result;
}

/**
 * Given a fully-ordered route, trim stops from the end until the total
 * time (visits + drive) fits within budgetMinutes.
 * Returns { route, driveMinutes, visitMinutes }.
 */
function trimToTimeBudget(
  route: any[],
  budgetMinutes: number,
  visitMinutesPerStop: number
): { route: any[]; driveMinutes: number; visitMinutes: number } {
  let working = [...route];

  while (working.length > 0) {
    const driveMinutes = working.reduce((s, p) => s + (p.distanceFromPrevious || 0) * KM_TO_MINUTES, 0);
    const visitMinutes = working.length * visitMinutesPerStop;
    if (driveMinutes + visitMinutes <= budgetMinutes) {
      return { route: working, driveMinutes: Math.round(driveMinutes), visitMinutes };
    }
    // Remove the last stop and recalculate
    working = working.slice(0, -1);
  }

  return { route: [], driveMinutes: 0, visitMinutes: 0 };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const requestData: ItineraryRequest = await req.json();
    const { days, startingPoint, producerTypes, includeRepas = false, passeportBuvons = false } = requestData;

    // Fetch producers matching selected types
    let query = supabase
      .from('producers')
      .select('*')
      .eq('active', true)
      .is('deleted_at', null);

    if (producerTypes && producerTypes.length > 0) {
      query = query.overlaps('producer_types', producerTypes);
    }

    const { data: allProducers, error } = await query;
    if (error) throw error;

    // Fetch meal producers if requested
    let mealProducers: any[] = [];
    if (includeRepas) {
      const { data: mealData } = await supabase
        .from('producers')
        .select('*')
        .eq('active', true)
        .is('deleted_at', null)
        .eq('repas_sur_place', true);
      mealProducers = mealData || [];
    }

    const googleApiKey = Deno.env.get('GOOGLE_MAPS_API_KEY');

    // Enrich with open status (uses cache + fresh fetch)
    const enrichWithStatus = async (producers: any[]) =>
      Promise.all(producers.map(async (p) => {
        let openStatus: PlaceDetails = { isOpen: null };
        if (googleApiKey && p.google_place_id) {
          openStatus = await getPlaceOpenStatus(p.google_place_id, p.id, googleApiKey, supabase);
        }
        return { ...p, isOpenNow: openStatus.isOpen, openingHoursText: openStatus.openingHours || [], openStatusError: openStatus.error };
      }));

    const producersWithStatus = await enrichWithStatus(allProducers || []);
    const mealProducersWithStatus = includeRepas ? await enrichWithStatus(mealProducers) : [];

    // Build itinerary per day
    const itineraryByDay = days.map(day => {
      const availableHours = DURATION_HOURS[day.duration] ?? 8;
      const budgetMinutes = availableHours * 60;
      const visitMinutesPerStop = DEFAULT_VISIT_MINUTES;

      // Step 1: add distance from start to each producer
      const producersWithDistance = producersWithStatus.map(p => ({
        ...p,
        distanceFromStart: calculateDistance(
          startingPoint.lat, startingPoint.lng,
          parseFloat(p.latitude), parseFloat(p.longitude)
        )
      }));

      // Step 2: optimise route order
      const optimizedRoute = optimizeRoute(producersWithDistance, startingPoint.lat, startingPoint.lng, passeportBuvons);

      // Step 3: insert meal stop if requested
      let routeWithMeal = optimizedRoute;
      if (includeRepas && mealProducersWithStatus.length > 0) {
        const centroidLat = optimizedRoute.reduce((s, p) => s + parseFloat(p.latitude), 0) / Math.max(optimizedRoute.length, 1);
        const centroidLng = optimizedRoute.reduce((s, p) => s + parseFloat(p.longitude), 0) / Math.max(optimizedRoute.length, 1);
        const bestMeal = [...mealProducersWithStatus]
          .map(p => ({ ...p, distToCentroid: calculateDistance(centroidLat, centroidLng, parseFloat(p.latitude), parseFloat(p.longitude)) }))
          .sort((a, b) => a.distToCentroid - b.distToCentroid)[0];

        const alreadyIn = routeWithMeal.some(p => p.id === bestMeal.id);
        routeWithMeal = alreadyIn
          ? routeWithMeal.map(p => p.id === bestMeal.id ? { ...p, isMealStop: true } : p)
          : insertMealStopOptimally(routeWithMeal, bestMeal, startingPoint.lat, startingPoint.lng);
      }

      // Step 4: trim to time budget — keep only as many stops as feasible
      const { route: feasibleRoute, driveMinutes, visitMinutes } = trimToTimeBudget(
        routeWithMeal,
        budgetMinutes,
        visitMinutesPerStop
      );

      const totalDistance = feasibleRoute.reduce((s, p) => s + (p.distanceFromPrevious || 0), 0);
      const totalMinutes = driveMinutes + visitMinutes;

      return {
        date: day.date,
        duration: day.duration,
        availableHours,
        producers: feasibleRoute,
        totalDistance: Math.round(totalDistance * 10) / 10,
        estimatedDriveTime: driveMinutes,
        estimatedVisitTime: visitMinutes,
        estimatedTotalTime: totalMinutes,
        availableCount: feasibleRoute.length,
        feasible: feasibleRoute.length > 0,
      };
    });

    const globalStats = {
      totalProducers: itineraryByDay.reduce((s, d) => s + d.availableCount, 0),
      totalDistance: Math.round(itineraryByDay.reduce((s, d) => s + d.totalDistance, 0) * 10) / 10,
      totalDriveTime: itineraryByDay.reduce((s, d) => s + d.estimatedDriveTime, 0),
      totalVisitTime: itineraryByDay.reduce((s, d) => s + d.estimatedVisitTime, 0),
    };

    const allEmpty = globalStats.totalProducers === 0;

    return new Response(
      JSON.stringify({
        success: true,
        itinerary: itineraryByDay,
        stats: globalStats,
        message: allEmpty
          ? 'Aucun producteur disponible pour les critères sélectionnés.'
          : `Itinéraire généré avec succès pour ${globalStats.totalProducers} producteur(s).`
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message || 'Une erreur est survenue.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

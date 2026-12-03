import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface SuggestItineraryRequest {
  date: string;
  startingPoint?: {
    lat: number;
    lng: number;
    address?: string;
  };
  producerTypes?: string[];
  includeRepas?: boolean;
  passeportBuvons?: boolean;
  minProducers?: number;
  maxProducers?: number;
}

interface Producer {
  id: string;
  name: string;
  address: string;
  city: string | null;
  latitude: number;
  longitude: number;
  google_place_id: string | null;
  producer_types: string[];
  description: string | null;
  phone: string | null;
  website: string | null;
  repas_sur_place: boolean;
  type_repas: string | null;
  jours_service: string | null;
  commentaire_repas: string | null;
}

interface PlaceOpeningHours {
  weekday_text?: string[];
  open_now?: boolean;
  periods?: Array<{
    open: { day: number; time: string };
    close?: { day: number; time: string };
  }>;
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
 * Récupère les horaires détaillés via Google Places API
 */
async function fetchPlaceOpeningHours(placeId: string, apiKey: string): Promise<PlaceOpeningHours | null> {
  try {
    const url = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=opening_hours,current_opening_hours&key=${apiKey}`;
    const response = await fetch(url);
    const data = await response.json();

    if (data.status !== 'OK') {
      return null;
    }

    const openingHours = data.result?.current_opening_hours || data.result?.opening_hours;
    if (!openingHours) {
      return null;
    }

    if (openingHours.weekday_text) {
      openingHours.weekday_text = translateWeekdayText(openingHours.weekday_text);
    } else if (openingHours.periods && openingHours.periods.length > 0) {
      openingHours.weekday_text = generateWeekdayTextFromPeriods(openingHours.periods);
    }

    return openingHours;
  } catch (error) {
    console.error(`Error fetching hours for ${placeId}:`, error);
    return null;
  }
}

/**
 * Détermine si un producteur est ouvert un jour donné (0=dimanche, 6=samedi)
 */
function isOpenOnDay(weekdayText: string[], dayOfWeek: number): boolean {
  if (!weekdayText || weekdayText.length === 0) return false;

  const dayNamesFr = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
  const targetDay = dayNamesFr[dayOfWeek];
  const daySchedule = weekdayText.find(text => text.startsWith(targetDay));

  if (!daySchedule) return false;

  return !/closed|fermé/i.test(daySchedule);
}

/**
 * Calcule la distance entre deux points GPS (formule de Haversine)
 */
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Facteur de réduction de distance pour les producteurs participants au passeport.
// 0.65 = ils semblent 35% plus proches, ce qui les priorise sans jamais les forcer.
const PASSPORT_WEIGHT = 0.65;

/**
 * Optimise l'itinéraire selon l'algorithme du plus proche voisin.
 * Quand passeportBuvons=true, applique une pondération qui réduit la distance
 * effective des producteurs participants au passeport, les priorisant sans
 * jamais exclure les non-participants.
 */
function optimizeRoute(producers: any[], startLat: number, startLng: number, passeportBuvons = false): any[] {
  const remaining = [...producers];
  const route: any[] = [];
  let currentLat = startLat;
  let currentLng = startLng;

  while (remaining.length > 0) {
    let nearestIndex = 0;
    let minDistance = Infinity;

    remaining.forEach((producer, index) => {
      const realDistance = calculateDistance(
        currentLat,
        currentLng,
        parseFloat(producer.latitude),
        parseFloat(producer.longitude)
      );
      // Réduit la distance effective pour les membres du passeport afin de les prioriser
      const effectiveDistance = (passeportBuvons && producer.passeport_buvons)
        ? realDistance * PASSPORT_WEIGHT
        : realDistance;

      if (effectiveDistance < minDistance) {
        minDistance = effectiveDistance;
        nearestIndex = index;
      }
    });

    const nearest = remaining.splice(nearestIndex, 1)[0];
    // Stocke la vraie distance (pas la distance pondérée) pour l'affichage
    const realDist = calculateDistance(currentLat, currentLng, parseFloat(nearest.latitude), parseFloat(nearest.longitude));
    route.push({ ...nearest, distanceFromPrevious: realDist });
    currentLat = parseFloat(nearest.latitude);
    currentLng = parseFloat(nearest.longitude);
  }

  return route;
}

/**
 * Insère le meilleur arrêt repas dans un itinéraire déjà optimisé.
 * Cherche la position d'insertion qui minimise le détour total.
 */
function insertMealStopOptimally(
  route: any[],
  mealCandidate: any,
  startLat: number,
  startLng: number
): any[] {
  if (route.length === 0) {
    return [{ ...mealCandidate, distanceFromPrevious: calculateDistance(startLat, startLng, parseFloat(mealCandidate.latitude), parseFloat(mealCandidate.longitude)), isMealStop: true }];
  }

  let bestDetour = Infinity;
  let bestIndex = 0;

  // Teste l'insertion avant chaque arrêt, et après le dernier
  for (let i = 0; i <= route.length; i++) {
    const prevLat = i === 0 ? startLat : parseFloat(route[i - 1].latitude);
    const prevLng = i === 0 ? startLng : parseFloat(route[i - 1].longitude);
    const nextLat = i < route.length ? parseFloat(route[i].latitude) : null;
    const nextLng = i < route.length ? parseFloat(route[i].longitude) : null;

    const mealLat = parseFloat(mealCandidate.latitude);
    const mealLng = parseFloat(mealCandidate.longitude);

    const distPrevToMeal = calculateDistance(prevLat, prevLng, mealLat, mealLng);
    const distMealToNext = nextLat !== null ? calculateDistance(mealLat, mealLng, nextLat!, nextLng!) : 0;
    const directDist = nextLat !== null ? calculateDistance(prevLat, prevLng, nextLat!, nextLng!) : 0;

    const detour = distPrevToMeal + distMealToNext - directDist;

    if (detour < bestDetour) {
      bestDetour = detour;
      bestIndex = i;
    }
  }

  const result = [...route];
  const prevLat = bestIndex === 0 ? startLat : parseFloat(route[bestIndex - 1].latitude);
  const prevLng = bestIndex === 0 ? startLng : parseFloat(route[bestIndex - 1].longitude);

  const mealWithDistance = {
    ...mealCandidate,
    distanceFromPrevious: calculateDistance(prevLat, prevLng, parseFloat(mealCandidate.latitude), parseFloat(mealCandidate.longitude)),
    isMealStop: true,
  };

  result.splice(bestIndex, 0, mealWithDistance);

  // Recalcule la distance du stop suivant (si existant) depuis le repas
  if (bestIndex + 1 < result.length) {
    result[bestIndex + 1] = {
      ...result[bestIndex + 1],
      distanceFromPrevious: calculateDistance(
        parseFloat(mealCandidate.latitude),
        parseFloat(mealCandidate.longitude),
        parseFloat(result[bestIndex + 1].latitude),
        parseFloat(result[bestIndex + 1].longitude)
      )
    };
  }

  return result;
}

/**
 * Génère l'URL Google Maps Directions
 */
function generateGoogleMapsUrl(producers: any[], startingPoint?: { lat: number; lng: number; address?: string }): string {
  if (producers.length === 0) return '';

  let url = 'https://www.google.com/maps/dir/?api=1';

  if (startingPoint) {
    if (startingPoint.address) {
      url += `&origin=${encodeURIComponent(startingPoint.address)}`;
    } else {
      url += `&origin=${startingPoint.lat},${startingPoint.lng}`;
    }
  }

  const lastProducer = producers[producers.length - 1];
  const lastAddress = lastProducer.city
    ? `${lastProducer.name}, ${lastProducer.address}, ${lastProducer.city}`
    : `${lastProducer.name}, ${lastProducer.address}`;
  url += `&destination=${encodeURIComponent(lastAddress)}`;

  if (producers.length > 1) {
    const waypoints = producers.slice(0, -1)
      .map(p => {
        const addr = p.city ? `${p.name}, ${p.address}, ${p.city}` : `${p.name}, ${p.address}`;
        return encodeURIComponent(addr);
      })
      .join('|');
    url += `&waypoints=${waypoints}`;
  }

  url += '&travelmode=driving';
  return url;
}

/**
 * Génère un fichier KML pour l'itinéraire
 */
function generateKML(producers: any[], itineraryDate: string, startingPoint?: { lat: number; lng: number; address?: string }): string {
  const kml = `<?xml version="1.0" encoding="UTF-8"?>
<kml xmlns="http://www.opengis.net/kml/2.2">
  <Document>
    <name>Itinéraire Buvons Les Laurentides - ${itineraryDate}</name>
    <description>Itinéraire œnogastronomique suggéré pour le ${new Date(itineraryDate).toLocaleDateString('fr-CA', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</description>

    <Style id="startPoint">
      <IconStyle>
        <color>ff00ff00</color>
        <scale>1.2</scale>
        <Icon><href>http://maps.google.com/mapfiles/kml/paddle/grn-circle.png</href></Icon>
      </IconStyle>
    </Style>

    <Style id="producer">
      <IconStyle>
        <color>ff0000ff</color>
        <scale>1.1</scale>
        <Icon><href>http://maps.google.com/mapfiles/kml/paddle/red-circle.png</href></Icon>
      </IconStyle>
    </Style>

    <Style id="mealStop">
      <IconStyle>
        <color>ff00aaff</color>
        <scale>1.2</scale>
        <Icon><href>http://maps.google.com/mapfiles/kml/paddle/orange-circle.png</href></Icon>
      </IconStyle>
    </Style>

    ${startingPoint ? `
    <Placemark>
      <name>Point de départ</name>
      <description>${startingPoint.address || 'Départ de l\'itinéraire'}</description>
      <styleUrl>#startPoint</styleUrl>
      <Point><coordinates>${startingPoint.lng},${startingPoint.lat},0</coordinates></Point>
    </Placemark>` : ''}

    ${producers.map((producer, index) => `
    <Placemark>
      <name>${index + 1}. ${producer.name}${producer.isMealStop ? ' (Repas sur place)' : ''}</name>
      <description><![CDATA[
        <b>${producer.name}</b>${producer.isMealStop ? ' — <b>Repas sur place</b>' : ''}<br/>
        ${producer.producer_types.join(', ')}<br/><br/>
        ${producer.description || ''}<br/><br/>
        <b>Adresse:</b> ${producer.address}<br/>
        ${producer.phone ? `<b>Téléphone:</b> ${producer.phone}<br/>` : ''}
        ${producer.website ? `<b>Site web:</b> <a href="${producer.website}">${producer.website}</a><br/>` : ''}
        ${producer.isMealStop && producer.type_repas ? `<b>Type de repas:</b> ${producer.type_repas}<br/>` : ''}
        ${producer.isMealStop && producer.jours_service ? `<b>Jours de service:</b> ${producer.jours_service}<br/>` : ''}
        ${producer.isMealStop && producer.commentaire_repas ? `<b>Info repas:</b> ${producer.commentaire_repas}<br/>` : ''}
        ${producer.distanceFromPrevious ? `<br/><b>Distance depuis arrêt précédent:</b> ${Math.round(producer.distanceFromPrevious * 10) / 10} km` : ''}
      ]]></description>
      <styleUrl>${producer.isMealStop ? '#mealStop' : '#producer'}</styleUrl>
      <Point><coordinates>${producer.longitude},${producer.latitude},0</coordinates></Point>
    </Placemark>`).join('')}

    <Placemark>
      <name>Itinéraire complet</name>
      <Style>
        <LineStyle><color>ff0000ff</color><width>3</width></LineStyle>
      </Style>
      <LineString>
        <tessellate>1</tessellate>
        <coordinates>
          ${startingPoint ? `${startingPoint.lng},${startingPoint.lat},0\n          ` : ''}${producers.map(p => `${p.longitude},${p.latitude},0`).join('\n          ')}
        </coordinates>
      </LineString>
    </Placemark>
  </Document>
</kml>`;

  return kml;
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

    const requestData: SuggestItineraryRequest = await req.json();
    const {
      date,
      startingPoint = { lat: 45.9636, lng: -74.0547, address: 'Saint-Jérôme, QC' },
      producerTypes,
      includeRepas = false,
      passeportBuvons = false,
      minProducers = 2,
      maxProducers = 5
    } = requestData;

    const targetDate = new Date(date);
    if (isNaN(targetDate.getTime())) {
      throw new Error('Invalid date format. Use YYYY-MM-DD.');
    }

    const dayOfWeek = targetDate.getDay();

    // Fetch all active producers (those without google_place_id will be included with unknown hours)
    let query = supabase
      .from('producers')
      .select('*')
      .eq('active', true)
      .is('deleted_at', null);

    if (producerTypes && producerTypes.length > 0) {
      query = query.overlaps('producer_types', producerTypes);
    }

    const { data: allProducers, error: producersError } = await query;
    if (producersError) throw producersError;

    // Fetch meal-capable producers separately (they may not have google_place_id)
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

    if (!allProducers || allProducers.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          date,
          dayOfWeek: targetDate.toLocaleDateString('fr-CA', { weekday: 'long' }),
          producers: [],
          googleMapsUrl: '',
          kml: '',
          stats: { totalProducers: 0, totalDistance: 0, estimatedDriveTime: 0 },
          message: 'Aucun producteur disponible pour les critères sélectionnés.'
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const googleApiKey = Deno.env.get('GOOGLE_MAPS_API_KEY');
    const CACHE_DURATION_HOURS = 24;

    // Helper to enrich a producer with opening hours
    async function enrichWithHours(producer: any) {
      if (!producer.google_place_id) {
        // Without a Place ID we cannot determine hours; assume open but flag it
        return { ...producer, weekdayText: null, isOpenOnDate: true, hoursUnknown: true };
      }

      const { data: cached } = await supabase
        .from('opening_hours_cache')
        .select('*')
        .eq('producer_id', producer.id)
        .maybeSingle();

      let weekdayText: string[] | null = null;
      let isOpenNow: boolean | null = null;

      if (cached?.weekday_text) {
        const cacheAgeHours = (Date.now() - new Date(cached.last_fetched).getTime()) / (1000 * 60 * 60);
        if (cacheAgeHours < CACHE_DURATION_HOURS) {
          weekdayText = cached.weekday_text;
          isOpenNow = cached.is_open_now ?? null;
        }
      }

      if (!weekdayText && googleApiKey && producer.google_place_id) {
        const hours = await fetchPlaceOpeningHours(producer.google_place_id, googleApiKey);

        if (hours?.weekday_text) {
          weekdayText = hours.weekday_text;
          isOpenNow = hours.open_now ?? null;
          await supabase.from('opening_hours_cache').upsert({
            producer_id: producer.id,
            weekday_text: weekdayText,
            opening_hours: hours,
            is_open_now: isOpenNow,
            last_fetched: new Date().toISOString(),
            fetch_error: null
          }, { onConflict: 'producer_id' });
        } else {
          await supabase.from('opening_hours_cache').upsert({
            producer_id: producer.id,
            weekday_text: null,
            opening_hours: null,
            is_open_now: null,
            last_fetched: new Date().toISOString(),
            fetch_error: 'No opening hours from Google API'
          }, { onConflict: 'producer_id' });
        }
      }

      // If we have weekday_text, check if open on target day
      // If no weekday_text available (API returned nothing), include producer anyway
      const isOpenOnDate = weekdayText ? isOpenOnDay(weekdayText, dayOfWeek) : true;

      return {
        ...producer,
        weekdayText,
        isOpenNow,
        isOpenOnDate,
        hoursUnknown: !weekdayText
      };
    }

    // Enrich all regular producers with hours
    const producersWithHours = await Promise.all(allProducers.map(enrichWithHours));
    const openProducers = producersWithHours.filter(p => p.isOpenOnDate);

    if (openProducers.length === 0) {
      return new Response(
        JSON.stringify({
          success: true,
          date,
          dayOfWeek: targetDate.toLocaleDateString('fr-CA', { weekday: 'long' }),
          producers: [],
          googleMapsUrl: '',
          kml: '',
          stats: { totalProducers: 0, totalDistance: 0, estimatedDriveTime: 0 },
          message: `Aucun producteur ouvert le ${targetDate.toLocaleDateString('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' })}.`
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Determine how many regular producers to include
    // If a meal stop is requested, reserve one slot for it (max stays the same but regular producers fill max-1 if meal found)
    const selectedCount = Math.min(maxProducers, Math.max(minProducers, openProducers.length));

    const startLat = startingPoint.lat;
    const startLng = startingPoint.lng;

    const producersWithDistance = openProducers.map(producer => ({
      ...producer,
      distanceFromStart: calculateDistance(startLat, startLng, parseFloat(producer.latitude), parseFloat(producer.longitude))
    }));

    // Exclude meal producers from the regular pool if they are already in both lists
    // (avoid duplicating a producer that is both a regular and a meal stop)
    const regularProducers = producersWithDistance;
    const fullRoute = optimizeRoute(regularProducers, startLat, startLng, passeportBuvons);
    let selectedProducers = fullRoute.slice(0, selectedCount);

    // Handle meal stop insertion
    if (includeRepas && mealProducers.length > 0) {
      // Enrich meal producers with hours
      const mealWithHours = await Promise.all(mealProducers.map(enrichWithHours));
      const openMealProducers = mealWithHours.filter(p => p.isOpenOnDate);

      if (openMealProducers.length > 0) {
        // Find the meal producer closest to the midpoint of the current route
        // Use the centroid of selected producers as a reference
        const routeLats = selectedProducers.map(p => parseFloat(p.latitude));
        const routeLngs = selectedProducers.map(p => parseFloat(p.longitude));
        const centroidLat = routeLats.reduce((a, b) => a + b, 0) / routeLats.length;
        const centroidLng = routeLngs.reduce((a, b) => a + b, 0) / routeLngs.length;

        // Sort meal producers by proximity to centroid
        const mealCandidates = openMealProducers
          .map(p => ({
            ...p,
            distToCentroid: calculateDistance(centroidLat, centroidLng, parseFloat(p.latitude), parseFloat(p.longitude))
          }))
          .sort((a, b) => a.distToCentroid - b.distToCentroid);

        const bestMealProducer = mealCandidates[0];

        // Check if the meal producer is already in the route
        const alreadyInRoute = selectedProducers.some(p => p.id === bestMealProducer.id);

        if (alreadyInRoute) {
          // Mark the existing stop as a meal stop
          selectedProducers = selectedProducers.map(p =>
            p.id === bestMealProducer.id
              ? { ...p, isMealStop: true }
              : p
          );
        } else {
          // If we're at max producers, replace the last regular producer with the meal producer
          // to keep the count at maxProducers. Otherwise simply insert it.
          if (selectedProducers.length >= maxProducers) {
            selectedProducers = selectedProducers.slice(0, -1);
          }
          selectedProducers = insertMealStopOptimally(selectedProducers, bestMealProducer, startLat, startLng);
        }
      }
    }

    // Recalculate stats on the final route
    const totalDistance = selectedProducers.reduce((sum, p) => sum + (p.distanceFromPrevious || 0), 0);
    const estimatedDriveTime = Math.round(totalDistance * 1.5);

    const googleMapsUrl = generateGoogleMapsUrl(selectedProducers, startingPoint);
    const kml = generateKML(selectedProducers, date, startingPoint);

    const hasMealStop = selectedProducers.some(p => p.isMealStop);
    const mealNote = includeRepas && !hasMealStop
      ? ' Aucun membre proposant des repas sur place n\'est disponible sur cet itinéraire.'
      : '';

    return new Response(
      JSON.stringify({
        success: true,
        date,
        dayOfWeek: targetDate.toLocaleDateString('fr-CA', { weekday: 'long' }),
        producers: selectedProducers.map(p => ({
          id: p.id,
          name: p.name,
          address: p.address,
          city: p.city,
          latitude: parseFloat(p.latitude),
          longitude: parseFloat(p.longitude),
          google_place_id: p.google_place_id,
          producer_types: p.producer_types,
          description: p.description,
          phone: p.phone,
          website: p.website,
          logo_url: p.logo_url,
          repas_sur_place: p.repas_sur_place,
          type_repas: p.type_repas,
          jours_service: p.jours_service,
          commentaire_repas: p.commentaire_repas,
          passeport_buvons: p.passeport_buvons || false,
          distanceFromPrevious: p.distanceFromPrevious,
          weekdayText: p.weekdayText,
          isMealStop: p.isMealStop || false,
        })),
        googleMapsUrl,
        kml,
        stats: {
          totalProducers: selectedProducers.length,
          totalDistance: Math.round(totalDistance * 10) / 10,
          estimatedDriveTime
        },
        message: `Itinéraire suggéré avec ${selectedProducers.length} producteur(s) ouvert(s) le ${targetDate.toLocaleDateString('fr-CA', { weekday: 'long', day: 'numeric', month: 'long' })}.${mealNote}`
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message || 'Une erreur est survenue lors de la génération de la suggestion.'
      }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});

import { useState, useEffect } from 'react';
import { Plus, Trash2, Save, Loader2, MapPin, GripVertical, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { AdminLayout } from '../components/AdminLayout';

interface StartingPoint {
  id: string;
  name: string;
  category: string;
  address: string;
  latitude: number;
  longitude: number;
  active: boolean;
  sort_order: number;
}

const CATEGORIES = [
  { value: 'centre_ville', label: 'Centre-ville' },
  { value: 'bureau_touristique', label: 'Bureau touristique' },
  { value: 'stationnement', label: 'Stationnement' },
  { value: 'attrait', label: 'Attrait touristique' },
];

const EMPTY_FORM = {
  name: '',
  category: 'centre_ville',
  address: '',
  latitude: '',
  longitude: '',
};

type FormData = typeof EMPTY_FORM;

async function geocode(address: string): Promise<{ lat: number; lng: number } | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address + ', Quebec, Canada')}&format=json&limit=1`
    );
    const data = await res.json();
    if (data?.length > 0) {
      return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
    }
  } catch {
    // ignore
  }
  return null;
}

export function StartingPointsAdmin() {
  const [points, setPoints] = useState<StartingPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Partial<FormData>>({});
  const [geocoding, setGeocoding] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('suggested_starting_points')
        .select('*')
        .order('sort_order');
      if (error) throw error;
      setPoints(data || []);
    } catch (e) {
      setErrorMsg('Erreur lors du chargement');
    } finally {
      setLoading(false);
    }
  };

  const flash = (msg: string, type: 'success' | 'error') => {
    if (type === 'success') { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(''), 3000); }
    else { setErrorMsg(msg); setTimeout(() => setErrorMsg(''), 4000); }
  };

  const handleGeocode = async () => {
    if (!form.address) return;
    setGeocoding(true);
    const coords = await geocode(form.address);
    if (coords) {
      setForm(prev => ({ ...prev, latitude: coords.lat.toFixed(6), longitude: coords.lng.toFixed(6) }));
    } else {
      flash('Adresse introuvable. Entrez les coordonnées manuellement.', 'error');
    }
    setGeocoding(false);
  };

  const validateForm = (): boolean => {
    const errs: Partial<FormData> = {};
    if (!form.name.trim()) errs.name = 'Nom requis';
    if (!form.address.trim()) errs.address = 'Adresse requise';
    if (!form.latitude || isNaN(Number(form.latitude))) errs.latitude = 'Latitude invalide';
    if (!form.longitude || isNaN(Number(form.longitude))) errs.longitude = 'Longitude invalide';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAdd = async () => {
    if (!validateForm()) return;
    setSaving(true);
    try {
      const { error } = await supabase.from('suggested_starting_points').insert({
        name: form.name.trim(),
        category: form.category,
        address: form.address.trim(),
        latitude: parseFloat(form.latitude),
        longitude: parseFloat(form.longitude),
        active: true,
        sort_order: points.length,
      });
      if (error) throw error;
      setForm(EMPTY_FORM);
      setFormErrors({});
      flash('Lieu ajouté avec succès', 'success');
      await load();
    } catch {
      flash('Erreur lors de l\'ajout', 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (point: StartingPoint) => {
    const { error } = await supabase
      .from('suggested_starting_points')
      .update({ active: !point.active })
      .eq('id', point.id);
    if (!error) {
      setPoints(prev => prev.map(p => p.id === point.id ? { ...p, active: !p.active } : p));
    }
  };

  const deletePoint = async (id: string) => {
    if (!confirm('Supprimer ce lieu suggéré ?')) return;
    const { error } = await supabase.from('suggested_starting_points').delete().eq('id', id);
    if (!error) {
      setPoints(prev => prev.filter(p => p.id !== id));
      flash('Lieu supprimé', 'success');
    } else {
      flash('Erreur lors de la suppression', 'error');
    }
  };

  const moveSortOrder = async (id: string, direction: 'up' | 'down') => {
    const idx = points.findIndex(p => p.id === id);
    if ((direction === 'up' && idx === 0) || (direction === 'down' && idx === points.length - 1)) return;
    const newPoints = [...points];
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    [newPoints[idx], newPoints[swapIdx]] = [newPoints[swapIdx], newPoints[idx]];
    const updated = newPoints.map((p, i) => ({ ...p, sort_order: i }));
    setPoints(updated);
    await Promise.all(
      updated.map(p => supabase.from('suggested_starting_points').update({ sort_order: p.sort_order }).eq('id', p.id))
    );
  };

  return (
    <AdminLayout>
      <div className="p-6 sm:p-8 max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-[#536A58] mb-2" style={{ fontFamily: 'Quicksand, serif' }}>
            Lieux de départ suggérés
          </h1>
          <p className="text-gray-500 text-sm font-light">
            Ces lieux apparaissent comme suggestions rapides dans le générateur d'itinéraire.
          </p>
        </div>

        {successMsg && (
          <div className="mb-4 px-4 py-3 bg-green-50 border border-green-200 rounded-xl text-green-800 text-sm font-medium">
            {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-sm font-medium">
            {errorMsg}
          </div>
        )}

        {/* Add form */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#536A58]/10 p-6 mb-8">
          <h2 className="text-base font-bold text-[#536A58] mb-5 flex items-center gap-2">
            <Plus className="w-4 h-4 text-[#CF9163]" />
            Ajouter un lieu
          </h2>
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#536A58] uppercase tracking-wider mb-1.5">Nom du lieu *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                  placeholder="Ex: Centre-ville de Saint-Jérôme"
                  className="w-full px-4 py-2.5 border-2 border-[#536A58]/20 rounded-xl focus:ring-2 focus:ring-[#CF9163] focus:border-[#536A58] outline-none transition text-sm"
                />
                {formErrors.name && <p className="text-xs text-red-600 mt-1">{formErrors.name}</p>}
              </div>
              <div>
                <label className="block text-xs font-bold text-[#536A58] uppercase tracking-wider mb-1.5">Catégorie</label>
                <select
                  value={form.category}
                  onChange={e => setForm(p => ({ ...p, category: e.target.value }))}
                  className="w-full px-4 py-2.5 border-2 border-[#536A58]/20 rounded-xl focus:ring-2 focus:ring-[#CF9163] focus:border-[#536A58] outline-none transition text-sm bg-white"
                >
                  {CATEGORIES.map(c => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#536A58] uppercase tracking-wider mb-1.5">Adresse *</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.address}
                  onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                  placeholder="Ex: 1 Rue du Palais, Saint-Jérôme, QC"
                  className="flex-1 min-w-0 px-4 py-2.5 border-2 border-[#536A58]/20 rounded-xl focus:ring-2 focus:ring-[#CF9163] focus:border-[#536A58] outline-none transition text-sm"
                />
                <button
                  type="button"
                  onClick={handleGeocode}
                  disabled={geocoding || !form.address}
                  className="flex-shrink-0 px-4 py-2.5 bg-[#CF9163] hover:bg-[#9C4614] text-white rounded-xl text-sm font-medium transition disabled:bg-gray-300 flex items-center gap-2"
                >
                  {geocoding ? <Loader2 className="w-4 h-4 animate-spin" /> : <MapPin className="w-4 h-4" />}
                  <span className="hidden sm:inline">Géocoder</span>
                </button>
              </div>
              {formErrors.address && <p className="text-xs text-red-600 mt-1">{formErrors.address}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#536A58] uppercase tracking-wider mb-1.5">Latitude *</label>
                <input
                  type="number"
                  step="any"
                  value={form.latitude}
                  onChange={e => setForm(p => ({ ...p, latitude: e.target.value }))}
                  placeholder="45.9636"
                  className="w-full px-4 py-2.5 border-2 border-[#536A58]/20 rounded-xl focus:ring-2 focus:ring-[#CF9163] focus:border-[#536A58] outline-none transition text-sm"
                />
                {formErrors.latitude && <p className="text-xs text-red-600 mt-1">{formErrors.latitude}</p>}
              </div>
              <div>
                <label className="block text-xs font-bold text-[#536A58] uppercase tracking-wider mb-1.5">Longitude *</label>
                <input
                  type="number"
                  step="any"
                  value={form.longitude}
                  onChange={e => setForm(p => ({ ...p, longitude: e.target.value }))}
                  placeholder="-74.0547"
                  className="w-full px-4 py-2.5 border-2 border-[#536A58]/20 rounded-xl focus:ring-2 focus:ring-[#CF9163] focus:border-[#536A58] outline-none transition text-sm"
                />
                {formErrors.longitude && <p className="text-xs text-red-600 mt-1">{formErrors.longitude}</p>}
              </div>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-[#536A58] to-[#4B5A43] hover:from-[#4B5A43] hover:to-[#3C3C3C] text-white rounded-xl font-semibold text-sm transition-all shadow-md disabled:bg-gray-300"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Ajouter ce lieu
            </button>
          </div>
        </div>

        {/* List */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#536A58]/10 overflow-hidden">
          <div className="px-6 py-4 border-b border-[#E5DFD5] flex items-center justify-between">
            <h2 className="text-base font-bold text-[#536A58]">
              Lieux configurés
              <span className="ml-2 px-2 py-0.5 bg-[#F5EDE5] text-[#8A9781] rounded-full text-xs font-bold">{points.length}</span>
            </h2>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-[#536A58]" />
            </div>
          ) : points.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <MapPin className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Aucun lieu configuré.</p>
            </div>
          ) : (
            <div className="divide-y divide-[#E5DFD5]">
              {points.map((point, idx) => {
                const catLabel = CATEGORIES.find(c => c.value === point.category)?.label || point.category;
                return (
                  <div key={point.id} className={`flex items-start gap-3 px-6 py-4 transition-colors ${point.active ? 'bg-white' : 'bg-gray-50'}`}>
                    <div className="flex flex-col gap-1 flex-shrink-0 pt-1">
                      <button
                        onClick={() => moveSortOrder(point.id, 'up')}
                        disabled={idx === 0}
                        className="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-[#536A58] disabled:opacity-20 transition"
                      >
                        <GripVertical className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-2 flex-wrap">
                        <p className={`font-semibold text-sm ${point.active ? 'text-[#536A58]' : 'text-gray-400 line-through'}`}>
                          {point.name}
                        </p>
                        <span className="px-2 py-0.5 bg-[#F5EDE5] text-[#8A9781] rounded-full text-xs font-medium">
                          {catLabel}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 font-light mt-0.5 truncate">{point.address}</p>
                      <p className="text-xs text-gray-300 font-light">{point.latitude.toFixed(5)}, {point.longitude.toFixed(5)}</p>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => toggleActive(point)}
                        className={`w-9 h-9 flex items-center justify-center rounded-lg transition ${point.active ? 'text-[#6B9299] hover:bg-[#6B9299]/10' : 'text-gray-400 hover:bg-gray-100'}`}
                        title={point.active ? 'Désactiver' : 'Activer'}
                      >
                        {point.active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                      <button
                        onClick={() => deletePoint(point.id)}
                        className="w-9 h-9 flex items-center justify-center rounded-lg text-red-500 hover:bg-red-50 transition"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}

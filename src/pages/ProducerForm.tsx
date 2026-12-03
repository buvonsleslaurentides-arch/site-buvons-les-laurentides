import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, X, MapPin, Loader2, Upload, ExternalLink, UtensilsCrossed, Camera, Package, Plus, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { generateSlug } from '../lib/slug';
import { PRODUCER_TYPES } from '../types';
import { AdminLayout } from '../components/AdminLayout';
import { ProducerLogo } from '../components/ProducerLogo';

const DEFAULT_MOCK_HOURS: Record<number, { open?: string; close?: string; closed?: boolean }> = {
  0: { closed: true },
  1: { open: '10:00', close: '18:00' },
  2: { open: '10:00', close: '18:00' },
  3: { open: '10:00', close: '18:00' },
  4: { open: '10:00', close: '18:00' },
  5: { open: '10:00', close: '18:00' },
  6: { open: '10:00', close: '18:00' },
};

export function ProducerForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    city: '',
    latitude: '',
    longitude: '',
    producer_types: [] as string[],
    description: '',
    phone: '',
    website: '',
    logo_url: '',
    google_place_id: '',
    google_maps_url: '',
    active: true,
    internal_notes: '',
    repas_sur_place: false,
    type_repas: '',
    jours_service: '',
    commentaire_repas: '',
    passeport_buvons: false,
    mock_opening_hours: DEFAULT_MOCK_HOURS
  });

  useEffect(() => {
    if (isEdit) {
      loadProducer();
    }
  }, [id]);

  const loadProducer = async () => {
    try {
      const { data, error } = await supabase
        .from('producers')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      setFormData({
        name: data.name,
        address: data.address,
        city: data.city || '',
        latitude: data.latitude.toString(),
        longitude: data.longitude.toString(),
        producer_types: data.producer_types,
        description: data.description || '',
        phone: data.phone || '',
        website: data.website || '',
        logo_url: data.logo_url || '',
        google_place_id: data.google_place_id || '',
        google_maps_url: data.google_maps_url || '',
        active: data.active,
        internal_notes: data.internal_notes || '',
        repas_sur_place: data.repas_sur_place || false,
        type_repas: data.type_repas || '',
        jours_service: data.jours_service || '',
        commentaire_repas: data.commentaire_repas || '',
        passeport_buvons: data.passeport_buvons || false,
        // Use a stable reference to avoid stale-closure issues with the initial state
        mock_opening_hours: data.mock_opening_hours || DEFAULT_MOCK_HOURS
      });
    } catch (error) {
      console.error('Erreur lors du chargement:', error);
      setError('Erreur lors du chargement du producteur');
    } finally {
      setLoading(false);
    }
  };

  const toggleType = (type: string) => {
    if (formData.producer_types.includes(type)) {
      setFormData({
        ...formData,
        producer_types: formData.producer_types.filter(t => t !== type)
      });
    } else {
      setFormData({
        ...formData,
        producer_types: [...formData.producer_types, type]
      });
    }
  };

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Veuillez sélectionner une image (PNG, JPG, SVG, WebP)');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('L\'image ne doit pas dépasser 2 MB');
      return;
    }

    setLogoFile(file);
    // Clear manual URL when a file is selected — the upload will produce the new URL
    setFormData(prev => ({ ...prev, logo_url: '' }));
    const reader = new FileReader();
    reader.onloadend = () => {
      setLogoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const uploadLogo = async (producerId: string): Promise<string | null> => {
    if (!logoFile) return null;

    setUploading(true);
    try {
      const fileExt = logoFile.name.split('.').pop();
      const fileName = `${producerId}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('producer-logos')
        .upload(fileName, logoFile, {
          cacheControl: '3600',
          upsert: true
        });

      if (uploadError) throw uploadError;

      // Retrieve and store the full public URL so the DB value is always a usable URL
      const { data: urlData } = supabase.storage
        .from('producer-logos')
        .getPublicUrl(fileName);

      return urlData.publicUrl;
    } catch (error) {
      console.error('Erreur lors de l\'upload du logo:', error);
      alert('Erreur lors de l\'upload du logo');
      return null;
    } finally {
      setUploading(false);
    }
  };

  const removeLogo = () => {
    setLogoFile(null);
    setLogoPreview(null);
    setFormData({ ...formData, logo_url: '' });
  };

  const geocodeAddress = async () => {
    if (!formData.address) {
      alert('Veuillez entrer une adresse');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(formData.address + ', Quebec, Canada')}&format=json&limit=1`
      );
      const data = await response.json();

      if (data && data.length > 0) {
        setFormData({
          ...formData,
          latitude: data[0].lat,
          longitude: data[0].lon
        });
        alert('Coordonnées trouvées !');
      } else {
        alert('Impossible de trouver les coordonnées pour cette adresse');
      }
    } catch (error) {
      console.error('Erreur de géocodage:', error);
      alert('Erreur lors de la géolocalisation');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.producer_types.length === 0) {
      setError('Veuillez sélectionner au moins un type de producteur');
      return;
    }

    if (!formData.latitude || !formData.longitude) {
      setError('Les coordonnées GPS sont requises');
      return;
    }

    setSaving(true);

    try {
      let logoUrl = formData.logo_url;

      const baseSlug = generateSlug(formData.name);
      let slug = baseSlug;
      let counter = 1;
      while (true) {
        const { data: existing } = await supabase
          .from('producers')
          .select('id')
          .eq('slug', slug)
          .neq('id', id || '')
          .maybeSingle();
        if (!existing) break;
        counter++;
        slug = `${baseSlug}-${counter}`;
      }

      let producerId = id;
      if (!isEdit) {
        const tempProducerData = {
          name: formData.name,
          slug,
          address: formData.address,
          city: formData.city || null,
          latitude: parseFloat(formData.latitude),
          longitude: parseFloat(formData.longitude),
          producer_types: formData.producer_types,
          description: formData.description || null,
          phone: formData.phone || null,
          website: formData.website || null,
          active: formData.active,
          internal_notes: formData.internal_notes || null,
          repas_sur_place: formData.repas_sur_place,
          type_repas: formData.type_repas || null,
          jours_service: formData.jours_service || null,
          commentaire_repas: formData.commentaire_repas || null,
          passeport_buvons: formData.passeport_buvons,
          photos_etablissement: formData.photos_etablissement,
          photos_produits: formData.photos_produits,
          mock_opening_hours: formData.mock_opening_hours,
        };

        const { data, error } = await supabase
          .from('producers')
          .insert([tempProducerData])
          .select();

        if (error) {
          console.error('Erreur Supabase lors de l\'insertion:', error);
          throw new Error(`Erreur lors de la création: ${error.message} (Code: ${error.code})`);
        }

        producerId = data[0].id;
        console.log('Producteur créé avec succès:', data);
      }

      if (logoFile && producerId) {
        const uploadedUrl = await uploadLogo(producerId);
        if (uploadedUrl) {
          logoUrl = uploadedUrl;
        }
      }

      const producerData = {
        name: formData.name,
        slug,
        address: formData.address,
        city: formData.city || null,
        latitude: parseFloat(formData.latitude),
        longitude: parseFloat(formData.longitude),
        producer_types: formData.producer_types,
        description: formData.description || null,
        phone: formData.phone || null,
        website: formData.website || null,
        logo_url: logoUrl || null,
        google_place_id: formData.google_place_id || null,
        google_maps_url: formData.google_maps_url || null,
        active: formData.active,
        internal_notes: formData.internal_notes || null,
        repas_sur_place: formData.repas_sur_place,
        type_repas: formData.type_repas || null,
        jours_service: formData.jours_service || null,
        commentaire_repas: formData.commentaire_repas || null,
        passeport_buvons: formData.passeport_buvons,
        photos_etablissement: formData.photos_etablissement,
        photos_produits: formData.photos_produits,
        mock_opening_hours: formData.mock_opening_hours,
        updated_at: new Date().toISOString()
      };

      if (isEdit) {
        const { data, error } = await supabase
          .from('producers')
          .update(producerData)
          .eq('id', id)
          .select();

        if (error) {
          console.error('Erreur Supabase lors de la mise à jour:', error);
          throw new Error(`Erreur lors de la mise à jour: ${error.message} (Code: ${error.code})`);
        }

        console.log('Producteur mis à jour avec succès:', data);
      } else {
        const { error } = await supabase
          .from('producers')
          .update(producerData)
          .eq('id', producerId)
          .select();

        if (error) {
          console.error('Erreur Supabase lors de la mise à jour du logo:', error);
        }
      }

      navigate('/admin/producteurs');
    } catch (error) {
      console.error('Erreur lors de la sauvegarde:', error);
      const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue lors de la sauvegarde';
      setError(errorMessage);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-8 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#6B9299]" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl font-bold text-gray-900">
              {isEdit ? 'Modifier le producteur' : 'Nouveau producteur'}
            </h1>
            <button
              onClick={() => navigate('/admin/producteurs')}
              className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
            >
              <X className="w-5 h-5" />
              Annuler
            </button>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-lg text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Informations de base</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Nom de l'établissement *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#6B9299] focus:border-transparent transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Logo
                  </label>
                  <div className="space-y-4">
                    <div className="flex items-center gap-6">
                      <ProducerLogo
                        logoUrl={logoPreview || formData.logo_url}
                        producerName={formData.name || 'Producteur'}
                        size="large"
                      />
                      <div className="flex-1 space-y-3">
                        <div className="flex gap-3">
                          <label className="flex-1">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handleLogoFileChange}
                              className="hidden"
                              disabled={uploading}
                            />
                            <span className="flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg cursor-pointer transition">
                              <Upload className="w-4 h-4" />
                              {uploading ? 'Upload en cours...' : 'Choisir une image'}
                            </span>
                          </label>
                          {(logoPreview || formData.logo_url) && (
                            <button
                              type="button"
                              onClick={removeLogo}
                              className="px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg transition"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">
                          Formats acceptés: PNG, JPG, SVG, WebP (max 2 MB)
                        </p>
                      </div>
                    </div>
                    {!logoFile && (
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1">
                          Ou URL du logo (externe)
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={formData.logo_url}
                            onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
                            className="flex-1 px-3 py-2 text-sm border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#6B9299] focus:border-transparent transition"
                            placeholder="https://exemple.com/logo.png"
                          />
                          {formData.logo_url && (
                            <a
                              href={formData.logo_url.startsWith('http') ? formData.logo_url : `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/producer-logos/${formData.logo_url}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition"
                            >
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Adresse complète *
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#6B9299] focus:border-transparent transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Ville / Région
                  </label>
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#6B9299] focus:border-transparent transition"
                    placeholder="Ex: Saint-Sauveur"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Latitude *
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={formData.latitude}
                      onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#6B9299] focus:border-transparent transition"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Longitude *
                    </label>
                    <input
                      type="number"
                      step="any"
                      value={formData.longitude}
                      onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#6B9299] focus:border-transparent transition"
                      required
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={geocodeAddress}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                >
                  <MapPin className="w-4 h-4" />
                  Géolocaliser automatiquement
                </button>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Types de producteur *</h2>
              <div className="grid md:grid-cols-3 gap-3">
                {PRODUCER_TYPES.map(type => (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => toggleType(type.value)}
                    className={`px-4 py-3 rounded-lg border-2 font-medium transition ${
                      formData.producer_types.includes(type.value)
                        ? 'bg-[#6B9299]/10 border-[#6B9299] text-[#5A7F85]'
                        : 'bg-white border-gray-200 text-gray-700 hover:border-[#6B9299]/40'
                    }`}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Informations complémentaires</h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#6B9299] focus:border-transparent transition"
                    placeholder="Décrivez brièvement l'établissement..."
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Téléphone
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#6B9299] focus:border-transparent transition"
                      placeholder="450-123-4567"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Site web
                    </label>
                    <input
                      type="url"
                      value={formData.website}
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#6B9299] focus:border-transparent transition"
                      placeholder="https://www.exemple.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Google Place ID
                  </label>
                  <input
                    type="text"
                    value={formData.google_place_id}
                    onChange={(e) => setFormData({ ...formData, google_place_id: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#6B9299] focus:border-transparent transition"
                    placeholder="ChIJ..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    URL Google Maps
                  </label>
                  <input
                    type="url"
                    value={formData.google_maps_url}
                    onChange={(e) => setFormData({ ...formData, google_maps_url: e.target.value })}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#6B9299] focus:border-transparent transition"
                    placeholder="https://goo.gl/maps/..."
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center gap-3 mb-4">
                <UtensilsCrossed className="w-6 h-6 text-[#6B9299]" />
                <h2 className="text-xl font-bold text-gray-900">Repas sur place</h2>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.repas_sur_place}
                      onChange={(e) => setFormData({ ...formData, repas_sur_place: e.target.checked })}
                      className="w-5 h-5 text-[#6B9299] border-2 border-gray-300 rounded focus:ring-2 focus:ring-[#6B9299]"
                    />
                    <span className="font-semibold text-gray-700">
                      Ce membre propose des repas servis sur place
                    </span>
                  </label>
                </div>

                {formData.repas_sur_place && (
                  <div className="space-y-4 pl-8 border-l-4 border-[#6B9299]/25 mt-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Type de repas proposé
                      </label>
                      <div className="flex flex-wrap gap-3">
                        {[
                          { value: 'dejeuner', label: 'Repas du midi' },
                          { value: 'diner', label: 'Repas du soir' },
                          { value: 'les_deux', label: 'Les deux' },
                        ].map(opt => (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => setFormData({ ...formData, type_repas: formData.type_repas === opt.value ? '' : opt.value })}
                            className={`px-4 py-2 rounded-lg border-2 font-medium transition ${
                              formData.type_repas === opt.value
                                ? 'bg-[#6B9299]/10 border-[#6B9299] text-[#5A7F85]'
                                : 'bg-white border-gray-200 text-gray-700 hover:border-[#6B9299]/40'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Jours de service
                      </label>
                      <input
                        type="text"
                        value={formData.jours_service}
                        onChange={(e) => setFormData({ ...formData, jours_service: e.target.value })}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#6B9299] focus:border-transparent transition"
                        placeholder="Ex: Vendredi, samedi et dimanche / Fin de semaine / Tous les jours"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Informations supplémentaires
                      </label>
                      <textarea
                        value={formData.commentaire_repas}
                        onChange={(e) => setFormData({ ...formData, commentaire_repas: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#6B9299] focus:border-transparent transition"
                        placeholder="Ex: Réservation recommandée, menu table d'hôte, spécialités locales, capacité limitée..."
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Administration</h2>

              <div className="space-y-4">
                <div>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.active}
                      onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                      className="w-5 h-5 text-[#6B9299] border-2 border-gray-300 rounded focus:ring-2 focus:ring-[#6B9299]"
                    />
                    <span className="font-semibold text-gray-700">
                      Actif (visible publiquement)
                    </span>
                  </label>
                </div>

                <div>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.passeport_buvons}
                      onChange={(e) => setFormData({ ...formData, passeport_buvons: e.target.checked })}
                      className="w-5 h-5 text-[#6B9299] border-2 border-gray-300 rounded focus:ring-2 focus:ring-[#6B9299]"
                    />
                    <div>
                      <span className="font-semibold text-gray-700">
                        Participe au Passeport Buvons les Laurentides
                      </span>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Ce membre sera identifié dans les itinéraires comme participant au passeport
                      </p>
                    </div>
                  </label>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Notes internes (non visibles publiquement)
                  </label>
                  <textarea
                    value={formData.internal_notes}
                    onChange={(e) => setFormData({ ...formData, internal_notes: e.target.value })}
                    rows={3}
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#6B9299] focus:border-transparent transition"
                    placeholder="Notes privées pour l'équipe d'administration..."
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-[#6B9299] hover:bg-[#5A7F85] disabled:bg-gray-400 text-white font-semibold rounded-lg transition"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Enregistrement...
                  </>
                ) : (
                  <>
                    <Save className="w-5 h-5" />
                    {isEdit ? 'Mettre à jour' : 'Créer le producteur'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => navigate('/admin/producteurs')}
                className="px-6 py-4 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold rounded-lg transition"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}

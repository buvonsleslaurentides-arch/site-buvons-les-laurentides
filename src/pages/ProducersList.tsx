import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, CreditCard as Edit, Trash2, Eye, EyeOff, MapPin } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Producer } from '../types';
import { AdminLayout } from '../components/AdminLayout';
import { ProducerLogo } from '../components/ProducerLogo';
import { ExportProducers } from '../components/ExportProducers';

export function ProducersList() {
  const [producers, setProducers] = useState<Producer[]>([]);
  const [filteredProducers, setFilteredProducers] = useState<Producer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showInactive, setShowInactive] = useState(true);

  useEffect(() => {
    loadProducers();
  }, []);

  useEffect(() => {
    filterProducers();
  }, [searchTerm, producers, showInactive]);

  const loadProducers = async () => {
    try {
      const { data, error } = await supabase
        .from('producers')
        .select('*')
        .is('deleted_at', null)
        .order('name');

      if (error) throw error;
      setProducers(data || []);
    } catch (error) {
      console.error('Erreur lors du chargement des producteurs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterProducers = () => {
    let filtered = producers;

    if (!showInactive) {
      filtered = filtered.filter(p => p.active);
    }

    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(term) ||
        p.city?.toLowerCase().includes(term) ||
        p.producer_types.some(type => type.toLowerCase().includes(term))
      );
    }

    setFilteredProducers(filtered);
  };

  const toggleActive = async (id: string, currentActive: boolean) => {
    try {
      const { error } = await supabase
        .from('producers')
        .update({ active: !currentActive })
        .eq('id', id);

      if (error) throw error;
      await loadProducers();
    } catch (error) {
      console.error('Erreur lors de la mise à jour:', error);
      alert('Erreur lors de la mise à jour du statut');
    }
  };

  const softDelete = async (id: string, name: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer "${name}" ?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('producers')
        .update({ deleted_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;
      await loadProducers();
    } catch (error) {
      console.error('Erreur lors de la suppression:', error);
      alert('Erreur lors de la suppression');
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-12 bg-gray-200 rounded"></div>
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
              ))}
            </div>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Producteurs</h1>
            <p className="text-gray-600 mt-1">
              {filteredProducers.length} producteur{filteredProducers.length !== 1 ? 's' : ''}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ExportProducers />
            <Link
              to="/admin/producteurs/new"
              className="flex items-center gap-2 px-6 py-3 bg-[#6B9299] hover:bg-[#5A7F85] text-white font-semibold rounded-lg transition"
            >
              <Plus className="w-5 h-5" />
              Ajouter un producteur
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher par nom, ville ou type..."
                className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-[#6B9299] focus:border-transparent transition"
              />
            </div>
            <button
              onClick={() => setShowInactive(!showInactive)}
              className={`px-4 py-3 rounded-lg font-medium transition ${
                showInactive
                  ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  : 'bg-[#6B9299]/15 text-[#5A7F85] hover:bg-[#6B9299]/25'
              }`}
            >
              {showInactive ? 'Masquer inactifs' : 'Afficher inactifs'}
            </button>
          </div>
        </div>

        {filteredProducers.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Aucun producteur trouvé</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredProducers.map(producer => (
              <div
                key={producer.id}
                className={`bg-white rounded-xl shadow-sm border-2 p-6 transition ${
                  producer.active
                    ? 'border-gray-200 hover:border-[#6B9299]/40'
                    : 'border-gray-300 bg-gray-50'
                }`}
              >
                <div className="flex items-start justify-between gap-6">
                  <div className="flex items-start gap-4 flex-1">
                    <ProducerLogo
                      logoUrl={producer.logo_url}
                      producerName={producer.name}
                      size="medium"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-gray-900">
                          {producer.name}
                        </h3>
                        {!producer.active && (
                          <span className="px-2 py-1 bg-gray-200 text-gray-700 text-xs font-semibold rounded-full">
                            Inactif
                          </span>
                        )}
                      </div>

                      <div className="flex items-start gap-2 text-gray-600 mb-3">
                        <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">
                          {producer.address}
                          {producer.city && <span className="text-gray-500"> • {producer.city}</span>}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {producer.producer_types.map(type => (
                          <span
                            key={type}
                            className="px-3 py-1 bg-[#6B9299]/15 text-[#5A7F85] text-xs font-medium rounded-full"
                          >
                            {type}
                          </span>
                        ))}
                      </div>

                      {producer.internal_notes && (
                        <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                          <p className="text-sm text-amber-900">
                            <strong>Note interne :</strong> {producer.internal_notes}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleActive(producer.id, producer.active)}
                      className={`p-2 rounded-lg transition ${
                        producer.active
                          ? 'text-green-600 hover:bg-green-50'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                      title={producer.active ? 'Désactiver' : 'Activer'}
                    >
                      {producer.active ? (
                        <Eye className="w-5 h-5" />
                      ) : (
                        <EyeOff className="w-5 h-5" />
                      )}
                    </button>

                    <Link
                      to={`/admin/producteurs/${producer.id}/edit`}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="Modifier"
                    >
                      <Edit className="w-5 h-5" />
                    </Link>

                    <button
                      onClick={() => softDelete(producer.id, producer.name)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Supprimer"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

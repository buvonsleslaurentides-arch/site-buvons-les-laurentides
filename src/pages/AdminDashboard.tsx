import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, TrendingUp, Eye, EyeOff, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { PRODUCER_TYPES } from '../types';
import { AdminLayout } from '../components/AdminLayout';

interface Stats {
  total: number;
  active: number;
  inactive: number;
  byType: Record<string, number>;
}

export function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const { data: producers, error } = await supabase
        .from('producers')
        .select('*')
        .is('deleted_at', null);

      if (error) throw error;

      if (!producers) {
        setStats({
          total: 0,
          active: 0,
          inactive: 0,
          byType: {}
        });
        return;
      }

      const byType: Record<string, number> = {};
      PRODUCER_TYPES.forEach(type => {
        byType[type.value] = 0;
      });

      producers.forEach(producer => {
        producer.producer_types.forEach((type: string) => {
          if (byType[type] !== undefined) {
            byType[type]++;
          }
        });
      });

      setStats({
        total: producers.length,
        active: producers.filter(p => p.active).length,
        inactive: producers.filter(p => !p.active).length,
        byType
      });
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="p-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="grid md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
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
            <h1 className="text-3xl font-bold text-gray-900">Tableau de bord</h1>
            <p className="text-gray-600 mt-1">Vue d'ensemble de vos producteurs</p>
          </div>
          <Link
            to="/admin/producteurs/new"
            className="flex items-center gap-2 px-6 py-3 bg-[#6B9299] hover:bg-[#5A7F85] text-white font-semibold rounded-lg transition"
          >
            <Plus className="w-5 h-5" />
            Ajouter un producteur
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-[#6B9299]/15 rounded-lg">
                <Users className="w-6 h-6 text-[#6B9299]" />
              </div>
              <span className="text-sm font-medium text-gray-600">Total</span>
            </div>
            <div className="text-3xl font-bold text-gray-900">{stats?.total || 0}</div>
            <p className="text-sm text-gray-600 mt-1">Producteurs au total</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-green-100 rounded-lg">
                <Eye className="w-6 h-6 text-green-600" />
              </div>
              <span className="text-sm font-medium text-gray-600">Actifs</span>
            </div>
            <div className="text-3xl font-bold text-gray-900">{stats?.active || 0}</div>
            <p className="text-sm text-gray-600 mt-1">Visibles publiquement</p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-gray-100 rounded-lg">
                <EyeOff className="w-6 h-6 text-gray-600" />
              </div>
              <span className="text-sm font-medium text-gray-600">Inactifs</span>
            </div>
            <div className="text-3xl font-bold text-gray-900">{stats?.inactive || 0}</div>
            <p className="text-sm text-gray-600 mt-1">Temporairement masqués</p>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-6">
            <TrendingUp className="w-6 h-6 text-[#6B9299]" />
            <h2 className="text-xl font-bold text-gray-900">Répartition par type</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {PRODUCER_TYPES.map(type => (
              <div
                key={type.value}
                className="p-4 border-2 border-gray-100 rounded-lg hover:border-[#6B9299]/25 transition"
              >
                <div className="text-2xl font-bold text-[#6B9299] mb-1">
                  {stats?.byType[type.value] || 0}
                </div>
                <div className="text-sm text-gray-700 font-medium">{type.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-8 bg-blue-50 border-2 border-blue-200 rounded-xl p-6">
          <h3 className="font-semibold text-blue-900 mb-2">Actions rapides</h3>
          <div className="space-y-2 text-sm text-blue-800">
            <p>• Cliquez sur "Producteurs" pour voir la liste complète</p>
            <p>• Utilisez la recherche pour trouver rapidement un producteur</p>
            <p>• Désactivez temporairement un producteur sans le supprimer</p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

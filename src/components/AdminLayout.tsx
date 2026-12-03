import { ReactNode, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Wine, LayoutDashboard, Users, LogOut, Home, MapPin, CalendarDays, Truck } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { signOut } from '../lib/auth';

interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOut();
      navigate('/admin/login');
    } catch (error) {
      console.error('Erreur de déconnexion:', error);
    }
  };

  const [nouvelles, setNouvelles] = useState(0);
  useEffect(() => {
    supabase.from('demandes').select('id', { count: 'exact', head: true }).eq('statut', 'nouvelle')
      .then(({ count }) => setNouvelles(count || 0));
  }, [location.pathname]);

  const isActive = (path: string) => location.pathname === path || (path !== '/admin/dashboard' && location.pathname.startsWith(path + '/'));

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Wine className="w-8 h-8 text-[#6B9299]" />
            <div>
              <h1 className="text-lg font-bold text-gray-900">Admin</h1>
              <p className="text-xs text-gray-600">Buvons Les Laurentides</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <Link
            to="/admin/dashboard"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition ${
              isActive('/admin/dashboard')
                ? 'bg-[#6B9299]/10 text-[#6B9299]'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            Tableau de bord
          </Link>

          <Link
            to="/admin/producteurs"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition ${
              isActive('/admin/producteurs')
                ? 'bg-[#6B9299]/10 text-[#6B9299]'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Users className="w-5 h-5" />
            Producteurs (membres)
          </Link>

          <Link
            to="/admin/evenements"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition ${
              isActive('/admin/evenements')
                ? 'bg-[#6B9299]/10 text-[#6B9299]'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <CalendarDays className="w-5 h-5" />
            Événements
          </Link>

          <Link
            to="/admin/demandes"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition ${
              isActive('/admin/demandes')
                ? 'bg-[#6B9299]/10 text-[#6B9299]'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Truck className="w-5 h-5" />
            <span className="flex-1">Réservations buvette</span>
            {nouvelles > 0 && (
              <span className="min-w-[1.5rem] h-6 px-1.5 rounded-full bg-[#CF9163] text-white text-xs font-bold flex items-center justify-center">{nouvelles}</span>
            )}
          </Link>

          <Link
            to="/admin/starting-points"
            className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition ${
              isActive('/admin/starting-points')
                ? 'bg-[#6B9299]/10 text-[#6B9299]'
                : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <MapPin className="w-5 h-5" />
            Points de départ
          </Link>

          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition"
          >
            <Home className="w-5 h-5" />
            Site public
          </Link>
        </nav>

        <div className="p-4 border-t border-gray-200">
          <div className="mb-3 px-4 py-2 bg-gray-50 rounded-lg">
            <p className="text-xs text-gray-500">Connecté en tant que</p>
            <p className="text-sm font-semibold text-gray-900 truncate">
              {user?.email}
            </p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg font-medium text-red-600 hover:bg-red-50 transition"
          >
            <LogOut className="w-5 h-5" />
            Déconnexion
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}

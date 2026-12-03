import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicHome } from './pages/PublicHome';
import { HomePage } from './pages/HomePage';
import { ProducersListPublic } from './pages/ProducersListPublic';
import { ProducerDetail } from './pages/ProducerDetail';
import { ProducerRedirect } from './pages/ProducerRedirect';
import { SharedItinerary } from './pages/SharedItinerary';
import { EventsPage } from './pages/EventsPage';
import { EventDetail } from './pages/EventDetail';
import { PassportPage } from './pages/PassportPage';
import { AssociationPage } from './pages/AssociationPage';
import { ContactPage } from './pages/ContactPage';
import { BuvettePage } from './pages/BuvettePage';
import { SiteFooter } from './components/SiteFooter';
import { ScrollToTop } from './components/ScrollToTop';

const AdminLogin = lazy(() => import('./pages/AdminLogin').then(m => ({ default: m.AdminLogin })));
const ResetPassword = lazy(() => import('./pages/ResetPassword').then(m => ({ default: m.ResetPassword })));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const ProducersList = lazy(() => import('./pages/ProducersList').then(m => ({ default: m.ProducersList })));
const ProducerForm = lazy(() => import('./pages/ProducerForm').then(m => ({ default: m.ProducerForm })));
const StartingPointsAdmin = lazy(() => import('./pages/StartingPointsAdmin').then(m => ({ default: m.StartingPointsAdmin })));
const EventsAdmin = lazy(() => import('./pages/EventsAdmin').then(m => ({ default: m.EventsAdmin })));
const EventForm = lazy(() => import('./pages/EventForm').then(m => ({ default: m.EventForm })));
const DemandesAdmin = lazy(() => import('./pages/DemandesAdmin').then(m => ({ default: m.DemandesAdmin })));
const RegistrationsAdmin = lazy(() => import('./pages/RegistrationsAdmin').then(m => ({ default: m.RegistrationsAdmin })));

function PublicFooter() {
  const { pathname } = useLocation();
  if (pathname.startsWith('/admin')) return null;
  return <SiteFooter />;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="flex flex-col min-h-screen">
          <div className="flex-1">
            <Suspense fallback={<div className="min-h-screen" />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/planifier" element={<PublicHome />} />
              <Route path="/producteurs" element={<ProducersListPublic />} />
              <Route path="/producteurs/:slug" element={<ProducerDetail />} />
              <Route path="/producteur/:slug" element={<ProducerDetail />} />
              <Route path="/producers/:id" element={<ProducerRedirect />} />
              <Route path="/parcours/:id" element={<SharedItinerary />} />
              <Route path="/evenements" element={<EventsPage />} />
              <Route path="/evenements/:slug" element={<EventDetail />} />
              <Route path="/passeport" element={<PassportPage />} />
              <Route path="/association" element={<AssociationPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/buvette-mobile" element={<BuvettePage />} />
              <Route path="/buvette" element={<Navigate to="/buvette-mobile" replace />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/admin/reset-password" element={<ResetPassword />} />
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/producteurs"
                element={
                  <ProtectedRoute>
                    <ProducersList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/producteurs/new"
                element={
                  <ProtectedRoute>
                    <ProducerForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/producteurs/:id/edit"
                element={
                  <ProtectedRoute>
                    <ProducerForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/starting-points"
                element={
                  <ProtectedRoute>
                    <StartingPointsAdmin />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/evenements"
                element={
                  <ProtectedRoute>
                    <EventsAdmin />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/evenements/nouveau"
                element={
                  <ProtectedRoute>
                    <EventForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/evenements/:id"
                element={
                  <ProtectedRoute>
                    <EventForm />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/evenements/:id/inscriptions"
                element={
                  <ProtectedRoute>
                    <RegistrationsAdmin />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/demandes"
                element={
                  <ProtectedRoute>
                    <DemandesAdmin />
                  </ProtectedRoute>
                }
              />
              <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            </Suspense>
          </div>
          <PublicFooter />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

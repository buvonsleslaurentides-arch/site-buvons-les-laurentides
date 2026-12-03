import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, AlertCircle, Loader2, CheckCircle, ArrowLeft } from 'lucide-react';
import { signInAdmin, resetPassword } from '../lib/auth';

export function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetSent, setResetSent] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signInAdmin(email, password);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await resetPassword(resetEmail);
      setResetSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l\'envoi de l\'email');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    setShowForgotPassword(false);
    setResetSent(false);
    setError('');
    setResetEmail('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#536A58] via-[#4B5A43] to-[#3C3C3C] flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-3xl shadow-2xl p-10 border border-[#CF9163]/20">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#CF9163] to-[#9C4614] rounded-full mb-4 shadow-lg">
              <Lock className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-[#536A58]" style={{ fontFamily: 'Quicksand, serif' }}>
              {showForgotPassword ? 'Mot de passe oublié' : 'Administration'}
            </h1>
            <p className="text-gray-600 mt-2 font-light">
              {showForgotPassword
                ? 'Réinitialisez votre mot de passe'
                : 'Buvons Les Laurentides'}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {resetSent && (
            <div className="mb-6 p-4 bg-green-50 border-2 border-green-200 rounded-lg flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-green-800">
                <p className="font-semibold mb-1">Email envoyé avec succès!</p>
                <p>Consultez votre boîte email à l'adresse <strong>{resetEmail}</strong> pour réinitialiser votre mot de passe.</p>
              </div>
            </div>
          )}

          {!showForgotPassword ? (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-[#536A58] mb-2 uppercase tracking-wide">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#CF9163]" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@example.com"
                    className="w-full pl-12 pr-4 py-4 border-2 border-[#536A58]/20 rounded-xl focus:ring-2 focus:ring-[#CF9163] focus:border-[#536A58] transition"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-sm font-semibold text-[#536A58] uppercase tracking-wide">
                    Mot de passe
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword(true)}
                    className="text-sm text-[#CF9163] hover:text-[#536A58] font-medium transition"
                  >
                    Mot de passe oublié?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#CF9163]" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-12 pr-4 py-4 border-2 border-[#536A58]/20 rounded-xl focus:ring-2 focus:ring-[#CF9163] focus:border-[#536A58] transition"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#536A58] to-[#4B5A43] hover:from-[#CF9163] hover:to-[#9C4614] disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-4 rounded-xl transition-all transform hover:scale-105 disabled:hover:scale-100 flex items-center justify-center gap-2 shadow-lg"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Connexion...
                  </>
                ) : (
                  'Se connecter'
                )}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              {!resetSent ? (
                <form onSubmit={handleForgotPassword} className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-[#536A58] mb-2 uppercase tracking-wide">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#CF9163]" />
                      <input
                        type="email"
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="admin@example.com"
                        className="w-full pl-12 pr-4 py-4 border-2 border-[#536A58]/20 rounded-xl focus:ring-2 focus:ring-[#CF9163] focus:border-[#536A58] transition"
                        required
                      />
                    </div>
                    <p className="text-sm text-gray-600 mt-2 font-light">
                      Entrez votre adresse email et nous vous enverrons un lien pour réinitialiser votre mot de passe.
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-[#536A58] to-[#4B5A43] hover:from-[#CF9163] hover:to-[#9C4614] disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-4 rounded-xl transition-all transform hover:scale-105 disabled:hover:scale-100 flex items-center justify-center gap-2 shadow-lg"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Envoi en cours...
                      </>
                    ) : (
                      'Envoyer le lien de réinitialisation'
                    )}
                  </button>
                </form>
              ) : null}

              <button
                onClick={handleBackToLogin}
                className="w-full flex items-center justify-center gap-2 text-[#536A58] hover:text-[#CF9163] font-medium transition"
              >
                <ArrowLeft className="w-4 h-4" />
                Retour à la connexion
              </button>
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-[#536A58]/20">
            <button
              onClick={() => navigate('/')}
              className="w-full text-[#536A58] hover:text-[#CF9163] text-sm font-medium transition"
            >
              Retour au site public
            </button>
          </div>
        </div>

        <p className="text-center mt-6 text-sm text-white/60 font-light">
          Accès réservé aux administrateurs
        </p>
      </div>
    </div>
  );
}

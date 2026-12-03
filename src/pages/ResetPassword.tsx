import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, AlertCircle, Loader2, CheckCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function ResetPassword() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [invalidToken, setInvalidToken] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const verifyToken = async () => {
      const token = searchParams.get('token');
      const type = searchParams.get('type');

      if (!token || type !== 'recovery') {
        setInvalidToken(true);
        return;
      }

      const { error } = await supabase.auth.verifyOtp({
        email: '',
        token: token,
        type: 'recovery',
      });

      if (error) {
        setInvalidToken(true);
      }
    };

    verifyToken();
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (password !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      setLoading(false);
      return;
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      });

      if (error) throw error;

      setSuccess(true);
      setTimeout(() => {
        navigate('/admin/login');
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la réinitialisation');
    } finally {
      setLoading(false);
    }
  };

  if (invalidToken) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#536A58] via-[#4B5A43] to-[#3C3C3C] flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="bg-white rounded-3xl shadow-2xl p-10 text-center border border-red-200">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-6 shadow-lg">
              <AlertCircle className="w-10 h-10 text-red-600" />
            </div>
            <h1 className="text-3xl font-bold text-[#536A58] mb-3" style={{ fontFamily: 'Quicksand, serif' }}>
              Lien invalide ou expiré
            </h1>
            <p className="text-gray-600 mb-8 font-light">
              Le lien de réinitialisation est invalide ou a expiré. Veuillez demander un nouveau lien.
            </p>
            <button
              onClick={() => navigate('/admin/login')}
              className="w-full bg-gradient-to-r from-[#536A58] to-[#4B5A43] hover:from-[#CF9163] hover:to-[#9C4614] text-white font-semibold py-4 rounded-xl transition-all transform hover:scale-105 shadow-lg"
            >
              Retour à la connexion
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#536A58] via-[#4B5A43] to-[#3C3C3C] flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-3xl shadow-2xl p-10 border border-[#CF9163]/20">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-[#CF9163] to-[#9C4614] rounded-full mb-4 shadow-lg">
              <Lock className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-[#536A58]" style={{ fontFamily: 'Quicksand, serif' }}>
              Nouveau mot de passe
            </h1>
            <p className="text-gray-600 mt-2 font-light">
              Créez un nouveau mot de passe pour votre compte
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border-2 border-red-200 rounded-lg flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-green-50 border-2 border-green-200 rounded-lg flex items-start gap-3">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-green-800">
                <p className="font-semibold">Mot de passe réinitialisé!</p>
                <p>Redirection vers la connexion...</p>
              </div>
            </div>
          )}

          {!success && (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-[#536A58] mb-2 uppercase tracking-wide">
                  Nouveau mot de passe
                </label>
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

              <div>
                <label className="block text-sm font-semibold text-[#536A58] mb-2 uppercase tracking-wide">
                  Confirmer le mot de passe
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#CF9163]" />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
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
                    Réinitialisation...
                  </>
                ) : (
                  'Réinitialiser le mot de passe'
                )}
              </button>
            </form>
          )}

          <div className="mt-6 pt-6 border-t border-[#536A58]/20">
            <button
              onClick={() => navigate('/admin/login')}
              className="w-full text-[#536A58] hover:text-[#CF9163] text-sm font-medium transition"
            >
              Retour à la connexion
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

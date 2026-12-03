import { supabase } from './supabase';

export interface AdminUser {
  id: string;
  email: string;
  role: string;
}

export async function signInAdmin(email: string, password: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;

  if (!data.user) {
    throw new Error('Aucun utilisateur trouvé');
  }

  const role = data.user.app_metadata?.role;

  if (role !== 'admin' && role !== 'superadmin') {
    await supabase.auth.signOut();
    throw new Error('Accès non autorisé. Vous devez être administrateur.');
  }

  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function resetPassword(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/admin/reset-password`,
  });

  if (error) throw error;
}

export async function getCurrentUser(): Promise<AdminUser | null> {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  const role = user.app_metadata?.role;

  if (role !== 'admin' && role !== 'superadmin') return null;

  return {
    id: user.id,
    email: user.email || '',
    role: role || 'user',
  };
}

export function onAuthStateChange(callback: (user: AdminUser | null) => void) {
  return supabase.auth.onAuthStateChange(async (_event, session) => {
    if (session?.user) {
      const role = session.user.app_metadata?.role;
      if (role === 'admin' || role === 'superadmin') {
        callback({
          id: session.user.id,
          email: session.user.email || '',
          role: role || 'user',
        });
      } else {
        callback(null);
      }
    } else {
      callback(null);
    }
  });
}

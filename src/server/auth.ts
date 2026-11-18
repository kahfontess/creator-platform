import 'server-only';
import { cookies } from 'next/headers';
import { isDemo } from './config';
import { hashToken, transact } from './repositories/demo-store';
import { supabaseServer } from '@/lib/supabase/server';
import { AppError } from '@/domain/rules';
export async function currentUser() {
  if (isDemo()) {
    const token = (await cookies()).get('cp_session')?.value;
    if (!token) return null;
    return transact((db) => {
      const session = db.sessions.find(
        (s) => s.token_hash === hashToken(token) && new Date(s.expires_at).getTime() > Date.now(),
      );
      const user = session && db.users.find((u) => u.id === session.user_id);
      return user ? { id: user.id, name: user.name } : null;
    });
  }
  const client = await supabaseServer();
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) return null;
  return { id: data.user.id, name: String(data.user.user_metadata.name || 'Minha conta') };
}
export async function requireUser() {
  const user = await currentUser();
  if (!user) throw new AppError('Entre na sua conta para continuar.', 401);
  return user;
}

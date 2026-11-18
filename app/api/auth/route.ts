import { NextResponse, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { randomBytes, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { AppError } from '@/domain/rules';
import { isDemo, appUrl } from '@/server/config';
import { checkPassword, hashPassword, hashToken, transact } from '@/server/repositories/demo-store';
import { csrf, failure, jsonInput, limit } from '@/server/http';
import { supabaseServer } from '@/lib/supabase/server';
import { requireUser } from '@/server/auth';
const schema = z
  .object({
    action: z.enum(['login', 'signup', 'demo', 'logout', 'recover', 'reset']),
    email: z.email().optional(),
    password: z.string().min(12, 'Use uma senha com pelo menos 12 caracteres.').max(128).optional(),
    name: z.string().trim().min(2).max(100).optional(),
  })
  .strict();
export async function POST(request: NextRequest) {
  try {
    csrf(request);
    limit('auth', 20);
    const data = schema.parse(await jsonInput(request));
    const jar = await cookies();
    if (isDemo()) {
      if (['recover', 'reset'].includes(data.action))
        throw new AppError(
          'Recuperação por e-mail depende do Supabase. Nenhuma mensagem foi enviada.',
          503,
        );
      if (data.action === 'logout') {
        const token = jar.get('cp_session')?.value;
        await transact((db) => {
          db.sessions = db.sessions.filter((s) => s.token_hash !== hashToken(token ?? ''));
        });
        jar.delete('cp_session');
        jar.delete('cp_org');
        return NextResponse.json({ redirect: '/login' });
      }
      const token = randomBytes(32).toString('hex');
      const result = await transact((db) => {
        let user =
          data.action === 'demo'
            ? db.users[0]
            : db.users.find((u) => u.email === data.email?.toLowerCase());
        if (data.action === 'signup') {
          if (!data.email || !data.password || !data.name)
            throw new AppError('Preencha nome, e-mail e senha.');
          if (user)
            throw new AppError(
              'Não foi possível criar essa conta. Tente entrar ou use outro e-mail.',
            );
          user = {
            id: randomUUID(),
            email: data.email.toLowerCase(),
            name: data.name,
            password_hash: hashPassword(data.password),
          };
          db.users.push(user);
        } else if (
          data.action !== 'demo' &&
          (!user || !data.password || !checkPassword(data.password, user.password_hash))
        )
          throw new AppError('E-mail ou senha inválidos.', 401);
        if (!user) throw new AppError('Conta indisponível.', 401);
        db.sessions = db.sessions.filter((s) => new Date(s.expires_at).getTime() > Date.now());
        db.sessions.push({
          token_hash: hashToken(token),
          user_id: user.id,
          expires_at: new Date(Date.now() + 8 * 3600000).toISOString(),
        });
        return {
          org: db.organization_members.find((m) => m.user_id === user.id && m.status === 'active')
            ?.organization_id,
        };
      });
      jar.set('cp_session', token, {
        httpOnly: true,
        sameSite: 'strict',
        path: '/',
        maxAge: 8 * 3600,
        secure: false,
      });
      if (result.org)
        jar.set('cp_org', result.org, {
          httpOnly: true,
          sameSite: 'strict',
          path: '/',
          maxAge: 8 * 3600,
        });
      else jar.delete('cp_org');
      return NextResponse.json({ redirect: result.org ? '/app' : '/onboarding' });
    }
    if (data.action === 'demo')
      throw new AppError('Demonstração indisponível neste ambiente.', 403);
    const client = await supabaseServer();
    if (data.action === 'logout') {
      await client.auth.signOut();
      jar.delete('cp_org');
      return NextResponse.json({ redirect: '/login' });
    }
    if (data.action === 'recover') {
      if (!data.email) throw new AppError('Informe seu e-mail.');
      const { error } = await client.auth.resetPasswordForEmail(data.email, {
        redirectTo: `${appUrl()}/auth/callback?next=/login?mode=reset`,
      });
      if (error) throw new AppError('Não foi possível solicitar recuperação. Tente depois.', 400);
      return NextResponse.json({
        message: 'Se a conta existir, você receberá instruções de recuperação.',
      });
    }
    if (data.action === 'reset') {
      await requireUser();
      if (!data.password) throw new AppError('Informe a nova senha.');
      const { error } = await client.auth.updateUser({ password: data.password });
      if (error) throw new AppError('Não foi possível atualizar a senha.');
      return NextResponse.json({ redirect: '/app' });
    }
    if (!data.email || !data.password) throw new AppError('Preencha e-mail e senha.');
    if (data.action === 'signup') {
      const { data: auth, error } = await client.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: { name: data.name },
          emailRedirectTo: `${appUrl()}/auth/callback?next=/onboarding`,
        },
      });
      if (error) throw new AppError('Não foi possível criar a conta. Confira os dados.');
      return NextResponse.json(
        auth.session
          ? { redirect: '/onboarding' }
          : { message: 'Confirme o e-mail para concluir seu cadastro.' },
      );
    }
    const { error } = await client.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });
    if (error) throw new AppError('E-mail ou senha inválidos.', 401);
    jar.delete('cp_org');
    return NextResponse.json({ redirect: '/app' });
  } catch (error) {
    return failure(error);
  }
}

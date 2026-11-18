import { NextResponse, type NextRequest } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';
import { appUrl } from '@/server/config';
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const next = request.nextUrl.searchParams.get('next');
  const safe = next === '/onboarding' || next === '/login?mode=reset' ? next : '/app';
  if (code) {
    const client = await supabaseServer();
    const { error } = await client.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safe, appUrl()));
  }
  return NextResponse.redirect(new URL('/login?error=callback', appUrl()));
}

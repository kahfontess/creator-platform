import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { ZodError } from 'zod';
import { AppError } from '@/domain/rules';
import { appUrl } from './config';
const state = globalThis as typeof globalThis & {
  creatorLimits?: Map<string, { count: number; until: number }>;
};
export function limit(key: string, max = 60) {
  const map = (state.creatorLimits ??= new Map());
  if (map.size > 5000) for (const [k, v] of map) if (v.until < Date.now()) map.delete(k);
  const current = map.get(key);
  if (!current || current.until < Date.now()) {
    map.set(key, { count: 1, until: Date.now() + 60000 });
    return;
  }
  if (++current.count > max) throw new AppError('Muitas tentativas. Aguarde um minuto.', 429);
}
export function csrf(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (
    !origin ||
    origin !== new URL(appUrl()).origin ||
    request.headers.get('host') !== new URL(appUrl()).host
  )
    throw new AppError('Origem da solicitação não permitida.', 403);
}
export async function jsonInput(request: NextRequest) {
  if (!request.headers.get('content-type')?.includes('application/json'))
    throw new AppError('Use conteúdo JSON.', 415);
  if (Number(request.headers.get('content-length') || 0) > 32768)
    throw new AppError('Solicitação muito grande.', 413);
  const text = await request.text();
  if (Buffer.byteLength(text) > 32768) throw new AppError('Solicitação muito grande.', 413);
  try {
    return JSON.parse(text) as unknown;
  } catch {
    throw new AppError('JSON inválido.');
  }
}
export function failure(error: unknown) {
  if (error instanceof ZodError)
    return NextResponse.json(
      { error: error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(' · ') },
      { status: 400 },
    );
  if (error instanceof AppError)
    return NextResponse.json({ error: error.message }, { status: error.status });
  console.error(JSON.stringify({ event: 'request_failed', code: 'INTERNAL_ERROR' }));
  return NextResponse.json(
    { error: 'Não foi possível concluir. Tente novamente.' },
    { status: 500 },
  );
}

import { NextResponse, type NextRequest } from 'next/server';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { createOrganization, getWorkspace } from '@/server/workspace';
import { requireUser } from '@/server/auth';
import { csrf, failure, jsonInput, limit } from '@/server/http';
import { AppError } from '@/domain/rules';
export async function POST(request: NextRequest) {
  try {
    csrf(request);
    const user = await requireUser();
    limit(`org:${user.id}`, 10);
    const input = z
      .object({ name: z.string().optional(), organization_id: z.uuid().optional() })
      .strict()
      .parse(await jsonInput(request));
    let id: string;
    if (input.organization_id) {
      const ws = await getWorkspace();
      if (!ws.organizations.some((o) => o.id === input.organization_id))
        throw new AppError('Organização não encontrada.', 404);
      id = input.organization_id;
    } else id = await createOrganization({ name: input.name });
    (await cookies()).set('cp_org', id, {
      httpOnly: true,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 8 * 3600,
    });
    return NextResponse.json({ redirect: '/app' });
  } catch (e) {
    return failure(e);
  }
}

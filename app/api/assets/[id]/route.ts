import { NextResponse } from 'next/server';
import { getWorkspace } from '@/server/workspace';
import { AppError, idSchema } from '@/domain/rules';
import { failure } from '@/server/http';
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const id = idSchema.parse((await params).id);
    const ws = await getWorkspace();
    if (!ws.deliverables.some((d) => d.id === id))
      throw new AppError('Arquivo não encontrado.', 404);
    return NextResponse.json(
      {
        error: 'Upload e download privados aguardam validação de Storage. Use o link de submissão.',
      },
      { status: 503 },
    );
  } catch (e) {
    return failure(e);
  }
}

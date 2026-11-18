import { NextResponse, type NextRequest } from 'next/server';
import { commandSchema } from '@/domain/rules';
import { runCommand } from '@/server/workspace';
import { requireUser } from '@/server/auth';
import { csrf, failure, jsonInput, limit } from '@/server/http';
export async function POST(request: NextRequest) {
  try {
    csrf(request);
    const user = await requireUser();
    limit(`command:${user.id}`, 100);
    const id = await runCommand(commandSchema.parse(await jsonInput(request)));
    return NextResponse.json({ id });
  } catch (e) {
    return failure(e);
  }
}

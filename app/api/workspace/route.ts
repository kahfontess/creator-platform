import { NextResponse } from 'next/server';
import { getWorkspace } from '@/server/workspace';
import { failure } from '@/server/http';
export async function GET() {
  try {
    return NextResponse.json(await getWorkspace(), {
      headers: { 'Cache-Control': 'private, no-store' },
    });
  } catch (e) {
    return failure(e);
  }
}

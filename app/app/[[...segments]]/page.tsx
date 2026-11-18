import { redirect } from 'next/navigation';
import { AppError } from '@/domain/rules';
import { getWorkspace } from '@/server/workspace';
import { WorkspaceApp } from '@/components/workspace-app';
export const dynamic = 'force-dynamic';
export default async function Page({ params }: { params: Promise<{ segments?: string[] }> }) {
  const { segments = [] } = await params;
  let ws;
  try {
    ws = await getWorkspace();
  } catch (e) {
    if (e instanceof AppError && e.status === 401) redirect('/login');
    if (e instanceof AppError && e.status === 404) redirect('/onboarding');
    throw e;
  }
  return (
    <WorkspaceApp
      key={segments.join('/')}
      initial={ws}
      section={segments[0] || 'overview'}
      selectedId={segments[1]}
    />
  );
}

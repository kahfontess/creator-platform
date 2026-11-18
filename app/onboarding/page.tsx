import { redirect } from 'next/navigation';
import { currentUser } from '@/server/auth';
import { isDemo } from '@/server/config';
import { Onboarding } from '@/components/onboarding';
export const dynamic = 'force-dynamic';
export default async function Page() {
  if (!(await currentUser())) redirect('/login');
  return <Onboarding demo={isDemo()} />;
}

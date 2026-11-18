import { AuthForm } from '@/components/auth-form';
import { isDemo } from '@/server/config';
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  return (
    <AuthForm
      demo={isDemo()}
      initialMode={(await searchParams).mode === 'reset' ? 'reset' : 'login'}
    />
  );
}

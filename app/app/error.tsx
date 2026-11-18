'use client';
import { EmptyState } from '@/components/ui';
export default function ErrorBoundary({ reset }: { reset: () => void }) {
  return (
    <main className="error-page">
      <EmptyState
        title="Não foi possível carregar seu espaço"
        text="Confira a configuração do ambiente ou tente novamente."
        action={
          <button className="button" onClick={reset}>
            Tentar novamente
          </button>
        }
      />
    </main>
  );
}

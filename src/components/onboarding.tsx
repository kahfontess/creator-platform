'use client';
import { useState, type FormEvent } from 'react';
import { Layers3, ArrowRight } from 'lucide-react';
import { FormField } from './ui';
export function Onboarding({ demo }: { demo: boolean }) {
  const [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    const name = new FormData(e.currentTarget).get('name');
    try {
      const r = await fetch('/api/organizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      window.location.href = d.redirect;
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }
  return (
    <main className="onboarding-page">
      <div className="onboarding-card">
        <span className="logo-mark">
          <Layers3 />
        </span>
        <span className="eyebrow">SEU ESPAÇO, DO SEU JEITO</span>
        <h1>
          Vamos organizar
          <br />o próximo capítulo?
        </h1>
        <p>
          Comece com o nome da sua agência. Depois, cadastre a primeira marca, seus criadores e uma
          campanha.
        </p>
        {demo && <p className="notice">DEMO_MODE · Use somente dados sintéticos.</p>}
        <form onSubmit={submit}>
          <FormField label="Nome da organização" name="name" required>
            <input
              id="name"
              name="name"
              placeholder="Ex.: Aurora Studio"
              minLength={2}
              maxLength={120}
              required
            />
          </FormField>
          {error && (
            <p role="alert" className="form-message">
              {error}
            </p>
          )}
          <button className="button full" disabled={busy}>
            {busy ? 'Criando…' : 'Criar meu espaço'}
            <ArrowRight size={18} />
          </button>
        </form>
        <small>Você será responsável pela organização. Nenhuma cobrança será iniciada.</small>
      </div>
    </main>
  );
}

'use client';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { ArrowRight, Layers3, FlaskConical } from 'lucide-react';
import { FormField } from './ui';
export function AuthForm({ demo, initialMode = 'login' }: { demo: boolean; initialMode?: string }) {
  const [mode, setMode] = useState(initialMode),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState('');
  async function submit(event?: FormEvent<HTMLFormElement>, action = mode) {
    event?.preventDefault();
    setBusy(true);
    setMessage('');
    const fields = event ? Object.fromEntries(new FormData(event.currentTarget)) : {};
    try {
      const response = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, ...fields }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      if (data.redirect) window.location.href = data.redirect;
      else setMessage(data.message);
    } catch (e) {
      setMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link href="/" className="wordmark">
          <span className="logo-mark">
            <Layers3 size={22} />
          </span>
          creator<span className="wordmark-light">platform</span>
        </Link>
        <div>
          <span className="eyebrow">MAIS FLUXO. MENOS RUÍDO.</span>
          <h1>
            Seu próximo grande
            <br />
            projeto começa
            <br />
            <em>com organização.</em>
          </h1>
          <p>Um espaço para conectar criadores, campanhas e entregas. E deixar o trabalho fluir.</p>
        </div>
        <span className="auth-foot">Feito para quem faz a Creator Economy acontecer.</span>
      </section>
      <section className="auth-main">
        <div className="auth-card">
          <Link href="/" className="back-link">
            ← Voltar ao produto
          </Link>
          <h2>
            {mode === 'signup'
              ? 'Crie seu espaço'
              : mode === 'recover'
                ? 'Recupere seu acesso'
                : mode === 'reset'
                  ? 'Escolha uma nova senha'
                  : 'Bom ter você por aqui.'}
          </h2>
          <p>
            {demo
              ? 'Ambiente local de demonstração. Use apenas dados fictícios.'
              : 'Entre para acompanhar sua operação.'}
          </p>
          <form onSubmit={(e) => submit(e)}>
            {mode === 'signup' && (
              <FormField label="Seu nome" name="name" required>
                <input id="name" name="name" autoComplete="name" required minLength={2} />
              </FormField>
            )}
            {mode !== 'reset' && (
              <FormField label="E-mail" name="email" required>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="voce@agencia.example"
                  required
                />
              </FormField>
            )}
            {mode !== 'recover' && (
              <FormField label="Senha (mínimo 12 caracteres)" name="password" required>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  minLength={12}
                  maxLength={128}
                  required
                />
              </FormField>
            )}
            {message && (
              <p className="form-message" role="status">
                {message}
              </p>
            )}
            <button className="button full" disabled={busy}>
              {busy
                ? 'Aguarde…'
                : mode === 'signup'
                  ? 'Criar conta'
                  : mode === 'recover'
                    ? 'Solicitar recuperação'
                    : mode === 'reset'
                      ? 'Salvar senha'
                      : 'Entrar na plataforma'}
              <ArrowRight size={17} />
            </button>
          </form>
          <div className="auth-switch">
            <button
              onClick={() => {
                setMode(mode === 'signup' ? 'login' : 'signup');
                setMessage('');
              }}
            >
              {mode === 'signup' ? 'Já tenho uma conta' : 'Criar uma conta'}
            </button>
            <button
              onClick={() => {
                setMode('recover');
                setMessage('');
              }}
            >
              Esqueci a senha
            </button>
          </div>
          {demo && (
            <div className="demo-entry">
              <FlaskConical size={20} />
              <h3>Conheça o fluxo antes de começar</h3>
              <p>Explore uma agência fictícia com campanha e entregas de exemplo.</p>
              <button
                className="button secondary full"
                disabled={busy}
                onClick={() => submit(undefined, 'demo')}
              >
                Explorar demonstração <ArrowRight size={16} />
              </button>
            </div>
          )}
          <small>Cadastro não inicia assinatura ou cobrança.</small>
        </div>
      </section>
    </main>
  );
}

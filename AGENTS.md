# Creator Platform

Leia README, docs/PROGRESSO.md, docs/NEXT_STEPS.md e docs/DECISIONS.md antes de continuar.
Monólito Next.js/TypeScript; pt-BR na UI. Use npm e preserve package-lock.json.
Comandos: npm run lint, typecheck, test, build, e2e. Runner suporta Node 24 do runtime local.
Nunca ativar demo em produção, expor service role, remover RLS, confiar em organization_id do browser ou registrar segredos.
Não apagar dados existentes. Sem push, deploy, custos, mensagens reais, contas externas ou P1 sem aprovação do fundador.
Não adicionar licença do código antes de decisão do titular. Testes RLS precisam de PostgreSQL/Supabase real local; mocks não comprovam RLS.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

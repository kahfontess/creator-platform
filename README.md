# Creator Platform

Projeto pessoal de Carlos Fontes: aplicação em pt-BR para agências boutique, com o fluxo organização → marca → criador → campanha → entrega → painel. **Funcional em demonstração local persistente; integração de piloto real ainda parcial.** Não é um projeto acadêmico nem um serviço comercial em operação.

## Apresentação pública e aplicação local

A publicação de portfólio é uma **apresentação estática do MVP**, separada da aplicação completa. Mostra capturas reais da agência fictícia Aurora Studio, um roteiro navegável das funcionalidades e a arquitetura. Não oferece login, cadastros online, cobrança, upload ou conexão a contas externas.

Apresentação pública: [Creator Platform](https://kahfontess.github.io/creator-platform/). Código-fonte: [kahfontess/creator-platform](https://github.com/kahfontess/creator-platform). A apresentação é preparada em `dist/presentation` com `npm run presentation:build`; o endereço publicado e as verificações constam em [PRESENTATION.md](docs/PRESENTATION.md). O workflow `presentation.yml` publica apenas cinco arquivos permitidos e `.nojekyll`, sem dependências da aplicação, arquivos `.env` ou registros locais.

Para usar a aplicação completa, siga as instruções locais abaixo. `DEMO_MODE` continua bloqueado em produção. Supabase e billing reais continuam pendentes; a apresentação não altera esses limites.

## Abrir e executar neste computador

PowerShell, na pasta deste README:

```powershell
code .
npm run dev
```

Abra **http://127.0.0.1:3000/login** e clique em **Explorar demonstração**, ou crie uma conta fictícia e sua organização. O `.env.local` já foi criado apenas com configuração de demonstração; está ignorado pelo Git. `Ctrl+C` para parar o servidor. Não use dados reais.

Também foi preparado `Creator Platform.code-workspace` para abrir a pasta no VS Code, com launcher `Creator Platform · local` (F5). Esses arquivos foram inspecionados; o launcher não foi acionado pela interface do VS Code nesta sessão.

O terminal padrão tem Node 20.13.1/npm 10.8.0. Este projeto precisa de **Node 24.15+**; os scripts usam o Node **24.22.1** já encontrado no runtime do Codex, por meio de `.tooling/node-path.txt` (configuração local ignorada). Não houve alteração global. Em outro computador, instale Node 24 LTS ou configure `CREATOR_NODE_PATH` para um executável compatível. Versões antigas recusam execução quando não há runtime compatível.

Se a instalação de npm for feita com Node antigo, ela pode emitir erros de engine. Use um terminal com Node 24 no PATH. Neste ambiente a instalação foi executada chamando explicitamente o Node 24 e o `npm-cli.js`; não é necessário reinstalar para abrir a entrega atual.

## Instalação em outra máquina

Passos de reprodução a validar no novo ambiente, Windows ou WSL com Node 24 e npm:

```text
npm ci
```

Windows: `Copy-Item .env.example .env.local`. WSL: `cp .env.example .env.local`. Preencha configurações e segredos no arquivo local ou gerenciador seguro, **nunca no chat**. O lockfile contém versões exatas; nenhum pacote usa `latest` no manifesto final.

Versões verificadas na entrega: Next.js 16.4.6, React/React DOM 19.3.1, Supabase JS 2.119.0, Vitest 5.1.0, Mercado Pago SDK 3.6.2, PGlite 0.5.16. As demais versões constam no package.json e package-lock.json.

## Fluxo de demonstração

1. `/login`: explorar Aurora Studio com dados sintéticos, ou criar uma conta fictícia (senha mínima de 12 caracteres).
2. Criar organização no onboarding. Novas organizações começam vazias, com o usuário como owner.
3. Em Marcas e Criadores, criar os cadastros. Criar a campanha com vínculo de marca, criadores e responsável.
4. A campanha começa em Rascunho. Editar para Planejada e depois Em andamento.
5. Criar três entregas, incluindo uma com data passada. O painel calcula pendências, atraso e revisão a partir dos registros.
6. Abrir uma entrega, informar link HTTPS, passar por Em produção → Em revisão → Aprovada → Publicada; comentar internamente.
7. Voltar ao painel, recarregar e entrar novamente: dados persistem no servidor local.
8. Em outro contexto de navegador, criar outra conta/organização. Ela não deve visualizar os dados da primeira. E2E automatiza esse caso.

O botão de demonstração inicia uma sessão local da agência fictícia; é uma função de exploração, **não autenticação para clientes**. `DEMO_MODE` é recusado por `NODE_ENV=production`. O servidor dev escuta apenas 127.0.0.1. Não exponha esse servidor por túnel ou rede.

Persistência em `.demo/local/data.json`; E2E usa `.demo/e2e/data.json`. São arquivos ignorados. Não edite enquanto o servidor estiver aberto. O repositório demo serializa transações dentro de um único processo e usa substituição atômica do arquivo; não é banco adequado para múltiplas instâncias. Senhas usam scrypt com salt; tokens de sessão randômicos ficam apenas como hash no arquivo, com cookies HttpOnly/SameSite e expiração de oito horas.

## Qualidade

```text
npm run lint
npm run typecheck
npm run test
npm run test:coverage
npm run build
npm run e2e
```

O build de produção não ativa a demo. `npm start` precisa de Supabase configurado para acesso autenticado; para explorar os dados fictícios use `npm run dev`. O Playwright inicia servidor separado em **127.0.0.1:3100**, com build `.next-e2e` e armazenamento próprio. Precisa do Google Chrome instalado (encontrado neste PC). Em WSL/CI o navegador ainda precisa ser disponibilizado; essa instalação não foi executada aqui.

`scripts/e2e.mjs` controla e encerra esse servidor por IPC, evitando o encerramento nativo de árvore de processos que ficou preso no sandbox Windows. O worker está vinculado ao Next 16.4.6; revisar ao atualizar o framework. Logs de teste locais ficam em `.tooling/e2e-server.log`, fora do Git. O servidor de demonstração principal foi parado após verificação; inicie com `npm run dev` para explorar.

Evidências PNG em `evidence/`. Relatório E2E em `playwright-report/index.html` (ignorado); cobertura em `coverage/index.html` (ignorado). Resultados consolidados e falhas corrigidas em [PROGRESSO](docs/PROGRESSO.md).

## Supabase de desenvolvimento

**Não disponível nesta máquina nesta sessão:** Docker, psql, projeto Supabase ou credenciais. Não inventamos URL ou chave. Os seguintes passos são preparação pendente, não comandos já executados:

1. Instalar Docker e a CLI oficial Supabase seguindo a [documentação local](https://supabase.com/docs/guides/local-development/cli/getting-started); iniciar o projeto local usando `supabase/config.toml`.
2. Preencher `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` locais; definir `DEMO_MODE=false`, APP_URL correto. Não há service role no navegador nem no fluxo de usuário.
3. Aplicar as migrações versionadas com `npm run db:migrate` no banco em loopback:54322. O script rejeita outro host/porta/banco e usa ledger/transações; não há script destrutivo db:reset.
4. Executar `npm run db:test`. Fixtures são sintéticas e revertidas com rollback. Depois validar Auth por signup/confirmação/recovery/refresh/logout na interface e acesso direto com o SDK de dois usuários.
5. Storage permanece bloqueado para uploads e o endpoint de download retorna 503 para recursos próprios. O bucket é privado. Não liberar antes de testes reais de upload, download assinado, MIME, tamanho e conteúdo.

Os testes SQL embarcados já executam as migrações/RLS no PostgreSQL do PGlite. Eles fornecem apenas as estruturas mínimas `auth.uid`, `auth.users`, `storage.objects/buckets` para testar o SQL; **não substituem Auth/HTTP/Storage do Supabase**. A extensão pgcrypto é omitida nesse ambiente de teste porque `gen_random_uuid` já é nativo; o resto das migrações é o mesmo.

## Cobrança

`BILLING_MODE=demo`: owner simula plano; não gera assinatura externa nem pagamento. `BillingProvider`, adapter MercadoPagoSandbox, validação HMAC oficial, reconciliação canônica e processador idempotente têm contratos e testes. Nenhum endpoint público cria checkout.

**Sandbox Mercado Pago ainda não homologada.** O adapter só admite configuração `mercadopago_sandbox`, Node fora de produção e credencial `TEST-`; credenciais live são rejeitadas. Checkout, consulta e cancelamento no SDK não foram chamados. O webhook rejeita configuração ausente e assinaturas inválidas; mesmo após validar assinatura, retorna 503 até homologação e implementação de transação durável do serviço em Supabase. Não habilita premium. Nenhuma instrução aqui autoriza túnel público ou chamada de pagamento real.

Próxima integração: conta de teste e política comercial aprovadas, segredo no gerenciador, assinatura vinculada pelo servidor, webhook público de staging autorizado, idempotência persistida e reconciliação por API, casos pendente/confirmado/cancelado/falha e fora de ordem. Consulte [BILLING](docs/BILLING.md).

## Estrutura e continuidade

`app/`: rotas e handlers. `src/components/`: interface. `src/domain/`: contratos e regras. `src/server/`: autenticação, autorização por contexto, persistência demo e acesso Supabase. `src/features/billing/`: adapter. `supabase/migrations/`: esquema e RPCs com RLS. `tests/`: regras/UI/PostgreSQL. `e2e/`: jornada e ataques HTTP.

Arquitetura, riscos, operações e limites estão em `docs/`. O plano e o prompt originais foram preservados integralmente. Leia `docs/NEXT_STEPS.md` para retomar. Não avançar para convidados/MediaKit ou outros P1 antes da estabilização e decisão do fundador.

O código está versionado em `kahfontess/creator-platform`. A decisão de 1 dez. 2026 autoriza a publicação da apresentação no portfólio, mantendo a aplicação completa local. Os documentos de 17–18 nov. preservam o diagnóstico da entrega inicial; não representam o estado atual do remoto. Uma futura implantação da aplicação completa deve seguir `docs/DEPLOY_CHECKLIST.md`, validar os serviços reais e receber autorização para esse novo escopo.

Sem licença pública até decisão do titular. Dependências de terceiros preservam suas próprias licenças; veja `docs/DEPENDENCIES.md`.

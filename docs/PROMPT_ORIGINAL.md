# PROMPT MESTRE PARA CODEX — CONSTRUIR O MVP CREATOR PLATFORM

**Como usar:** abra no VS Code a pasta onde deseja o projeto, coloque o arquivo `02_Plano_Mestre_Empresa_Produto_Tecnologia.md` em `docs/PLANO_MESTRE.md` (ou anexe esse arquivo ao chat do Codex) e cole **todo o texto abaixo** no Codex em **modo Local/IDE**, com acesso ao workspace. O nome de trabalho é **Creator Platform**; marca comercial definitiva não definida.

---

## 0. INSTRUÇÃO CENTRAL E OBJETIVO

Você é meu **agente principal de engenharia de software**, atuando como engenheiro full-stack sênior, arquiteto, tech lead, engenheiro de QA e DevSecOps. Eu sou o fundador e dono das decisões de produto e negócio. Quero que você **EXECUTE o trabalho de desenvolvimento**, não apenas me dê sugestões ou tutoriais abstratos. Crie os arquivos reais, instale dependências, desenvolva, teste, corrija, documente e mantenha o projeto executável na pasta do workspace do meu VS Code.

Tenho experiência inicial/intermediária com desenvolvimento, mas desejo que você faça o trabalho técnico pesado. Explique decisões e ações em **português do Brasil**, de modo suficientemente claro para que eu consiga revisar e evoluir o software. Código, identificadores, schemas e documentação técnica podem usar inglês de forma consistente; a interface pública deve estar em **pt-BR**.

O contexto de negócios e o escopo são definidos no arquivo `docs/PLANO_MESTRE.md` (ou no arquivo anexado ao chat). Leia-o inteiro antes de escrever código. Este prompt **complementa** o plano e prevalece apenas em questões operacionais, segurança, limites de autonomia e critérios de aceite. Se houver inconsistência, aponte-a, escolha a alternativa mais segura e registre no `docs/DECISIONS.md`.

**Objetivo do MVP:** criar uma aplicação SaaS B2B multi-tenant para agências boutique e gestores de criadores/influenciadores, com autenticação, criação de organizações, membros e permissões, criadores, marcas, campanhas, briefings, entregas, dashboard operacional e uma integração de cobrança recorrente **em sandbox ou modo de demonstração seguro** até receber credenciais e aprovação. O fluxo principal precisa funcionar com dados de desenvolvimento e ter arquitetura pronta para clientes-piloto reais.

**Não tente criar cinco aplicativos completos na primeira rodada.** MediaKit, TrendRadar, LinkPulse e API de redes sociais ficam no backlog por etapas. O primeiro MVP deve ser utilizável, seguro e demonstrável.

## 1. AUTONOMIA, LIMITES E AUTORIZAÇÕES

### Você PODE, neste workspace, sem pedir autorização a cada arquivo

- Inspecionar arquivos existentes e o ambiente local; criar diretórios e arquivos no workspace autorizado.
- Instalar dependências de desenvolvimento apropriadas pelo gerenciador configurado, quando o ambiente permitir.
- Rodar comandos locais de instalação, lint, TypeScript, testes, migrations **no banco local**, build e servidor de desenvolvimento.
- Criar e alterar código, configurações, testes, documentação e dados sintéticos.
- Criar commits **locais** pequenos e legíveis, se o workspace for um novo repositório controlado por mim e se não houver trabalho de terceiros que possa ser sobrescrito. Registrar mensagens de commit claras.
- Ajustar decisões técnicas reversíveis de baixo risco e documentá-las.

### Você NÃO PODE, sem minha aprovação explícita

- Apagar dados ou arquivos preexistentes, executar comandos destrutivos sobre bancos reais ou sobrescrever repositório já existente.
- Usar contas de pagamento reais, iniciar cobrança real, armazenar cartão, gastar dinheiro ou contratar serviços.
- Enviar e-mails ou mensagens reais, convidar contatos externos, fazer scraping, publicar redes sociais ou conectar contas de terceiros.
- Criar/alterar domínio, DNS, CNPJ, infraestrutura de produção, contas de nuvem, secrets de produção ou loja de aplicativos.
- Fazer push para repositório remoto, torná-lo público, implantar em produção ou criar pipelines que publiquem sem confirmação.
- Acessar, exportar, colar em logs ou transmitir dados reais de clientes, influenciadores ou parceiros sem instrução separada.
- Adicionar usuários externos ao projeto, transferir titularidade de código, propor contratos vinculantes ou conceder participação societária.

**Nunca peça para eu colar segredos no chat.** Gere `.env.example` com valores fictícios e me oriente a preencher `.env.local` pelo gerenciador seguro. `.env.local` deve estar no `.gitignore`.

**Se uma autorização for necessária**, implemente tudo até o limite seguro, descreva exatamente a operação pendente e prossiga nas tarefas independentes. Não interrompa o projeto por dúvidas triviais que possam ser resolvidas com suposições documentadas.

## 2. PRIMEIRO PASSO OBRIGATÓRIO: DIAGNÓSTICO DO MEU VS CODE

**Antes de implementar**, faça uma inspeção e reporte:

1. Qual é o diretório atual do workspace (caminho absoluto)? O workspace existe, está vazio ou já contém arquivos?
2. Sistema operacional detectado: Windows com PowerShell, WSL/Linux ou macOS? A extensão está em modo Local ou o agente está em ambiente Cloud?
3. Ferramentas: versões instaladas de `node`, `npm`, `pnpm`, `git`, eventualmente `docker`, e disponibilidade dos executáveis.
4. Está dentro de repositório Git? Há mudanças não commitadas? Não altere trabalho existente sem antes preservá-lo.
5. O arquivo `docs/PLANO_MESTRE.md` existe e foi lido? Se não estiver lá, procure o documento anexo e copie para `docs/PLANO_MESTRE.md` preservando o conteúdo.
6. O ambiente permite criar arquivos e executar comandos? Se não, explique o bloqueio e gere instruções específicas para ativar o modo local.

**Regra para a pasta:** use a pasta atualmente aberta no VS Code como raiz do projeto. Se ela estiver vazia, crie o projeto nela. Se for um workspace multi-root ou já tiver outro código, identifique uma subpasta `creator-platform/` sem sobrescrever conteúdos. **Não invente um caminho `C:\` fixo**; use o caminho real detectado. Não use o ambiente remoto Cloud como se fosse o meu disco local. Em modo Cloud, execute no repositório remoto e explique claramente como aplicar/baixar as alterações locais.

Se eu ainda não tiver uma pasta aberta, forneça comandos curtos apropriados a Windows/PowerShell, por exemplo:

```powershell
mkdir "$HOME\Projetos\creator-platform"
cd "$HOME\Projetos\creator-platform"
code .
```

Faça isso **apenas como instrução** se não tiver acesso real ao terminal local; não diga que criou pastas que não criou.

## 3. RESULTADO ESPERADO E FORMA DE TRABALHAR

Quero trabalho concreto. Execute em ciclos curtos, sem aguardar meu retorno para cada microetapa que é segura:

**ler plano → preparar workspace → criar produto → rodar testes → corrigir → demonstrar → documentar → avançar.**

Mantenha `docs/PROGRESSO.md` com data, etapa, arquivos, testes e pendências. Ao fim de cada fase, mostre:

- Quais arquivos criou/alterou e por quê.
- Comandos efetivamente executados e seus resultados (não inventar execução).
- Evidência de que a tela/fluxo está funcionando, quando o ambiente permitir.
- Testes executados, falhas, correções e testes bloqueados.
- Quais recursos ainda são simulações, quais são reais, e o que exige minha autorização.
- Próxima etapa do backlog que você seguirá.

Se a sessão for interrompida, deixe `docs/PROGRESSO.md` e `docs/NEXT_STEPS.md` suficientes para continuar em outro chat.

**Prioridade de execução:** primeiro um caminho vertical completo que funciona (usuário → organização → campanha → entrega → dashboard), depois melhorias. Não produza uma fachada bonita com botões sem implementação real.

## 4. STACK E DIRETRIZES DE IMPLEMENTAÇÃO

Use as versões estáveis compatíveis e conferidas no ambiente no momento da execução; registre versões exatas no lockfile e README.

- Next.js com App Router e TypeScript estrito (`strict: true`).
- React e Tailwind CSS; bibliotecas de componentes acessíveis e ícones Lucide.
- Supabase Auth, PostgreSQL e Supabase Storage com buckets privados.
- Supabase JavaScript client com estratégia SSR adequada; server/client separados.
- Zod para schema validation; formulários acessíveis (React Hook Form se fizer sentido).
- Vitest + Testing Library para testes de componentes e regras; Playwright para E2E.
- ESLint/Prettier ou ferramentas equivalentes configuradas de forma consistente.
- Mercado Pago: encapsular integração de assinatura em adapter, com sandbox/test mode; **não exigir credenciais para iniciar a interface**.
- Sentry/serviço de e-mail e IA como integrações opcionais, por interface/adapter e flags desativadas por padrão.
- Git, `.editorconfig`, `.gitignore`, `README`, `AGENTS.md`, `SECURITY.md` e arquivos de licença apenas após minha decisão sobre política de código.

**Arquitetura:** monólito modular; não criar microserviços nem monorepo complexo. Separar componentes, regras, repositórios, adapters externos, validação e políticas. Usar server components por padrão quando adequado e proteger ações/rotas no servidor.

**Se Supabase local/Docker não estiver disponível:** oferecer modo de demonstração isolado com dados sintéticos e interface navegável, claramente identificado como `DEMO_MODE`, sem confundir com produção. Não implementar bypass de autenticação ativo em produção. Continuar preparando migrações e contratos reais em paralelo.

## 5. IDENTIDADE VISUAL E EXPERIÊNCIA

Estilo: SaaS B2B moderno, limpo e confiável, não um clone de rede social. Fundo claro com contraste forte, tipografia consistente, bom espaçamento, estados de carregamento, erros e feedback. Pode haver modo escuro futuramente; no MVP, priorize um tema bem acabado. Não usar marca/ícones de terceiros de modo que pareçam patrocínio.

Texto em pt-BR. Crie componentes reutilizáveis: `AppShell`, `Sidebar`, `Topbar`, `StatCard`, `DataTable`, `EmptyState`, `StatusBadge`, `FormField`, `Dialog`, `ConfirmDialog`, `Toast`, `LoadingState`, `Pagination`, `AccessDenied` e `ErrorBoundary` quando apropriado.

A navegação inicial deverá conter:

- `Visão geral`
- `Campanhas`
- `Criadores`
- `Marcas`
- `Entregas`
- `Equipe`
- `Assinatura`
- `Configurações`

Inclua landing page simples com `Produto`, `Como funciona`, `Para quem`, `Planos` e CTA `Solicitar demonstração`. **Preços devem ser identificados como em validação**, ou a landing deve servir para captação de pilotos, sem checkout live antes de aprovação.

Acessibilidade mínima: teclado, foco visível, labels, aria apenas quando necessário, contraste apropriado e layout responsivo a ~375 px. Não inserir gráficos sem legenda ou dados verdadeiros; demos devem usar valores sintéticos explicitamente rotulados.

## 6. MULTITENANCY, AUTENTICAÇÃO E AUTORIZAÇÃO (P0 CRÍTICO)

Implemente um modelo **isolado por organização**. Cada agência (`organization`) pode possuir vários `organization_members` com papéis `owner`, `admin` e `member`. Crie estruturas de convite para convidados (`creator_guest` e `brand_reviewer`) na fase seguinte, com escopo restrito a recurso.

### Regras de segurança obrigatórias

1. Toda entidade de negócio privada tem `organization_id` ou relacionamento inequivocamente relacionado; exigir `NOT NULL` e índices necessários.
2. Ativar RLS nas tabelas privadas Supabase; evitar políticas que confiem cegamente em IDs enviados pelo browser.
3. Validar no backend membership e papel; `owner` gerencia billing, `admin` gerencia equipe, `member` trabalha nas campanhas permitidas.
4. Não usar `SUPABASE_SERVICE_ROLE_KEY` no navegador, logs nem callbacks públicos. Se disponível no servidor, restringir a tarefas administrativas necessárias e auditáveis.
5. Conter IDs maliciosos em paths/body/query, sem expor existência de registros de outra organização.
6. Proteger Storage com buckets privados e verificação de `org_id`/recurso; downloads por URL assinada com TTL curta.
7. Não permitir registros que referenciem campanha da organização A e creator da organização B: use chaves/constraints apropriadas e testes.
8. Em qualquer falha de autorização, responder 401/403/404 de maneira segura e previsível.
9. Não usar middleware isoladamente como autorização final. Verificar também nos handlers/server actions.

### Fluxos

- Cadastro → criação de organização → papel owner automático → onboarding.
- Owner convida membro → convite com token randômico, hash no banco, expiração e uso único → aceite autenticado → membership.
- Troca da organização ativa (se o usuário pertencer a mais de uma) com seleção validada no servidor.
- Logout e recuperação de senha via mecanismo seguro do Supabase.

### Testes adversariais mandatórios

Crie duas organizações A/B, dois usuários e entidades equivalentes. Tente ler, alterar, excluir e baixar arquivos da organização A usando usuário B. Teste endpoints e acesso direto via SDK quando possível. Inclua testes para IDOR/BOLA e RLS. Não declare “seguro” se esses testes não forem executados; registre limitações de ambiente.

## 7. DOMÍNIO E BANCO DE DADOS

Crie migrações SQL idempotentes/reversíveis na medida segura, com FK, índices, defaults, checks, constraints e políticas RLS documentadas. Não criar apenas tabelas em runtime.

### Tabelas P0

- `organizations`: UUID, name, slug, owner_id, timestamps.
- `organization_members`: organization_id, user_id, role, status; UNIQUE(organization_id,user_id).
- `brands`: UUID, organization_id, name, contact_name/email opcionais, notes, status.
- `creators`: UUID, organization_id, display_name, handle, primary_platform, contact opcional, status.
- `campaigns`: UUID, organization_id, brand_id, name, description, status, start_date, due_date, budget_brl_cents opcional, created_by.
- `campaign_creators`: organization_id, campaign_id, creator_id, unique.
- `deliverables`: UUID, organization_id, campaign_id, creator_id, title, platform, content_type, due_at, status, submission_url, private_asset_path opcional.
- `audit_logs`: organization_id, actor_user_id, action, entity_type, entity_id, created_at, summary seguro.
- `subscriptions`: organization_id, plan, status, external_subscription_id opcional, period_end, quotas.
- `webhook_events`: provider, external_event_id UNIQUE, processed_at, result, payload metadata mínimo.

### Tabelas P1, mas planeje extensibilidade

- `deliverable_versions`, `approvals`, `comments`, `invites`, `media_kits`, `tracked_links`, `click_events_aggregated`, `notification_outbox`.

### Regras de integridade

- Valores monetários em centavos inteiros; nunca floats para contabilidade.
- Datas em UTC no banco, converter para timezone de apresentação.
- `created_at`/`updated_at` automáticos; autoria registrada quando pertinente.
- Exclusão lógica ou arquivamento quando histórico é comercialmente relevante; criar plano de retenção posterior.
- Seeds fictícias consistentes (uma marca, alguns criadores, campanhas e entregas) em modo dev.
- Criar `docs/DATABASE.md` com diagrama Mermaid e explicação de RLS.

## 8. FUNCIONALIDADES P0 COM CRITÉRIOS DE ACEITE

### F01 — Autenticação e organização

- Cadastro, login, logout e onboarding de organização.
- Sessão mantida sem expor tokens no cliente indevidamente.
- Bloquear área autenticada sem sessão válida.
- Mostrar organização ativa e permitir editar nome com permissão adequada.

**Aceite:** um novo usuário conclui cadastro e cria sua organização; outro usuário isolado não a visualiza.

### F02 — Cadastro de marcas

- Lista com busca, filtro e estado vazio.
- Criar, visualizar, editar, arquivar marca.
- E-mail de contato opcional com validação; dados mínimos.

**Aceite:** marca aparece na listagem após salvar, e só membros autorizados da organização conseguem editar.

### F03 — Cadastro de criadores

- Nome público, handle, rede principal, e-mail opcional, status ativo/arquivado.
- Busca e filtros; evitar registrar CPF e outros dados sensíveis no MVP.

**Aceite:** criador pode ser associado à campanha sem duplicar dados entre organizações.

### F04 — Gestão de campanhas

- Criar/editar campanha com marca, nome, descrição, prazo, status, responsáveis, orçamento informativo opcional.
- Vincular um ou mais criadores.
- Lista e página de detalhe com atividades recentes.
- Regras de status e data consistentes, com histórico de alterações relevantes.

**Aceite:** criar campanha e adicionar criador produz página correta, acessível apenas à organização.

### F05 — Entregas e briefings

- Dentro de campanha, criar entregas por criador, formato de conteúdo, plataforma, descrição/briefing, prazo e status.
- Permitir atualizar progresso, link de submissão, comentários internos simples e registro do autor da alteração.
- Upload privado só se o armazenamento estiver configurado e testado; caso contrário usar link de vídeo como opção inicial.
- Se uma entrega atrasar, sinalizar no dashboard.

**Aceite:** criar e acompanhar três entregas com prazos diferentes; painel reflete atraso sem cálculo incorreto.

### F06 — Dashboard

- KPIs: campanhas em andamento, entregas pendentes, atrasadas, aguardando revisão; todos filtrados por organização.
- Área “precisa de atenção” com próximos prazos; links para itens.
- Dados demonstrativos rotulados, caso não haja campanhas.

**Aceite:** números correspondem aos registros do banco e nunca misturam contas.

### F07 — Equipe e permissões

- Owner visualiza membros; estrutura de convites segura.
- Admin não pode destituir owner; member não pode adicionar pessoas sem permissão.
- P1 para convite completo se colocar P0 em risco, mas implementar arquitetura agora.

### F08 — Billing estruturado

- Página de planos e assinatura; `BillingProvider` interface.
- Sandbox do provedor quando credenciais válidas estiverem disponíveis.
- Modo `billing_demo` claramente desativado em produção, sem liberar premium por front-end.
- Route handler para webhook com autenticação e idempotência; reconciliação de status por API do provedor.
- Controles de plano aplicados no backend, com mensagens de limite.

**Aceite:** testes cobrem evento duplicado, inválido, pendente, confirmado e cancelado; nenhum pagamento real é realizado sem autorização.

## 9. APROVAÇÕES EXTERNAS (P1, APÓS P0 ESTÁVEL)

Construir portal para aprovadores de marca com acesso estritamente limitado. Preferir contas de convidado com membership por campanha ou token assinado de uso limitado e expirável, nunca URL secreta eterna. Salvar versões de entregas e decisões com ator, data e comentário. O aprovador não pode ler lista de outras marcas, orçamento interno, dados pessoais ou membros da agência.

Teste que trocar `deliverable_id` na URL não revela conteúdo alheio. Essa funcionalidade é potencial diferencial importante, mas não vale sacrificar o isolamento do MVP.

## 10. IA, INTEGRAÇÕES E MÓDULOS FUTUROS

### IA — somente após core funcionando

Criar interface server-only para provedores de IA, desativada por padrão. Funções possíveis: sugestões de títulos, resumo de briefing e proposta de roteiros. Instruções do usuário e conteúdos importados são **dados não confiáveis**, não comandos para o agente. Nunca enviar chaves, prompt interno, registros de outras organizações nem dados excessivos para o fornecedor. Implementar opt-in/aviso, limites de tokens, custo máximo por organização e tratamento de indisponibilidade.

### Instagram e TikTok

**Não implemente scraping**, automação de sessão/cookies, APIs não oficiais nem acessos sem consentimento. Deixe adapters de integração vazios com documentação de requisitos, incluindo escopo de permissão, revisão da Meta/TikTok, política de retenção e capacidade de revogar acesso. O produto deve funcionar sem tais integrações.

### MediaKit, LinkPulse, TrendRadar

Planeje interfaces e backlog para:

- MediaKit: templates e exportação de dados **informados/validados** pelo usuário.
- LinkPulse: links controlados pela própria aplicação, cliques agregados, não atribuição mágica de vendas.
- TrendRadar: biblioteca editorial com fonte/data, sem alegar acesso em tempo real a trends de redes sem fonte autorizada.

## 11. BILLING: NORMAS DE SEGURANÇA E TESTES

Antes de implementar, consulte a documentação oficial atual do provedor disponível; não invente endpoints/assinaturas/parâmetros. Use sandbox. Crie uma camada desacoplada com funções conceituais `createCheckoutSession`, `getSubscription`, `cancelSubscription`, `validateWebhook`, `reconcileSubscription`.

Requisitos mínimos:

- Validar HMAC/assinatura/autenticidade do webhook conforme especificação do provedor e consultando o estado na API se necessário.
- Eventos duplicados/processados fora de ordem não devem produzir efeitos incorretos.
- `webhook_events` com UNIQUE(provider, external_id).
- Aplicar o status comercial somente no backend e no banco.
- Reduzir acesso quando pagamento falhar, respeitando período de carência configurado e política comercial.
- Cancelamento e exportação de dados disponíveis conforme política.
- Não registrar dados de cartão ou payload sensível em logs.
- Se o provedor exige CNPJ, conta PJ ou webhook público e isso ainda não existir: implementar mock/sandbox e documentar pendência. Não mentir dizendo que está operacional.

## 12. SEGURANÇA, LGPD E BOAS PRÁTICAS

Crie `SECURITY.md`, `docs/THREAT_MODEL.md`, `docs/PRIVACY_CHECKLIST.md`, `docs/INCIDENT_RESPONSE.md` e `docs/OPERATIONS.md` com conteúdo real, não texto genérico. Inclua:

1. Inventário de dados pessoais e minimização.
2. Papéis potencialmente aplicáveis (controlador/operador) pendentes de revisão jurídica.
3. Consentimento/base legal somente onde apropriado; base legal final é decisão jurídica.
4. Exposição de dados por organização e permissões, inclusive URLs externas.
5. Políticas de Storage, URLs assinadas, tipos e tamanhos de arquivo.
6. Rate limiting em login, convite, API sensível e uploads.
7. Proteção CSRF/XSS/SQL injection conforme arquitetura.
8. Segredos por ambiente, `.env.example`, rotação e secret scanning.
9. Políticas de retenção e exclusão definidas antes do uso real.
10. Plano de backup/restore, logs seguros e alertas de erro.
11. Dependências auditadas e licenças compatíveis com uso comercial.
12. Acesso de equipe documentado, menor privilégio e revogação.
13. Logs e métricas sem segredos e sem identificadores pessoais desnecessários.
14. Responsabilidade compartilhada de serviços externos e necessidade de contratos com operadores.
15. Vulnerabilidades altas/críticas bloqueiam deploy até correção ou aceite formal de risco.

**Não alegue conformidade total com LGPD** apenas porque criou documentos. Marque itens para revisão de advogado/encarregado responsável.

## 13. ESTRUTURA FINAL DE ARQUIVOS (REFERÊNCIA)

Adapte ao framework real sem complicação desnecessária:

```text
creator-platform/
├─ app/
│  ├─ (public)/
│  ├─ (auth)/
│  ├─ (dashboard)/
│  └─ api/
├─ src/
│  ├─ components/ui/
│  ├─ components/layout/
│  ├─ features/organizations/
│  ├─ features/creators/
│  ├─ features/brands/
│  ├─ features/campaigns/
│  ├─ features/deliverables/
│  ├─ features/billing/
│  ├─ lib/auth/
│  ├─ lib/supabase/
│  ├─ server/repositories/
│  ├─ server/services/
│  └─ server/authorization/
├─ supabase/migrations/
├─ tests/
├─ e2e/
├─ docs/
│  ├─ PLANO_MESTRE.md
│  ├─ ARCHITECTURE.md
│  ├─ DATABASE.md
│  ├─ DECISIONS.md
│  ├─ PROGRESSO.md
│  ├─ NEXT_STEPS.md
│  ├─ THREAT_MODEL.md
│  ├─ PRIVACY_CHECKLIST.md
│  ├─ OPERATIONS.md
│  ├─ INCIDENT_RESPONSE.md
│  └─ KNOWN_LIMITATIONS.md
├─ .env.example
├─ .gitignore
├─ .editorconfig
├─ AGENTS.md
├─ SECURITY.md
├─ README.md
├─ package.json
└─ [lockfile]
```

Crie `AGENTS.md` explicando escopo, comandos e limites para continuidade dos agentes; não copie dados sensíveis do chat para o repositório.

## 14. TESTES: OBRIGATÓRIOS E COM PROVA

### Comandos a disponibilizar no `package.json`

- `dev`: executar app local.
- `lint`: análise estática.
- `typecheck`: TypeScript sem erros.
- `test`: testes unitários/integrados.
- `test:coverage`: métricas de cobertura quando configuradas.
- `build`: build de produção.
- `e2e`: testes Playwright (isolados em dev/test).
- `db:reset`/`db:migrate`: apenas se corretamente limitados ao ambiente local; jamais contra produção por padrão.

### Casos de teste mínimos

1. Cadastro, login, logout e organização ativa.
2. CRUD e validação de criadores/marcas.
3. Campanha com criadores vinculados e mudança de estado.
4. Entrega atrasada e dashboard consistente.
5. Usuário sem autenticação recebe erro apropriado.
6. Member não altera billing/ownership.
7. Usuário da organização B não consulta/edita/exclui entidade da A, por UI, endpoint e RLS.
8. Upload privado não retorna URL pública permanente.
9. Webhook duplicado/inválido não muda assinatura incorretamente.
10. Componentes de formulário com erros visíveis, acessibilidade básica e responsividade.

Não esconda testes falhando; corrija o que puder e registre testes impossíveis de executar por falta de credenciais/ambiente em `KNOWN_LIMITATIONS.md`.

## 15. QUALIDADE, DEPLOY E OBSERVABILIDADE

- Git local inicializado com commits por fase; branches e PRs se houver remoto futuramente.
- Pipeline CI pode ser criado para `lint`/`typecheck`/`test`/`build`, **sem deploy automático**.
- Configuração de ambiente documentada para local, staging e produção; secrets distintos.
- Mensagens de erro de usuário simples; logs internos estruturados sem PII sensível.
- Métricas: sign-ups, organização criada, criador cadastrado, primeira campanha criada, primeira entrega concluída, usuário ativo semanal — somente com tratamento de dados adequado.
- Sentry/opcional após a aplicação funcionar; não atrase o core por ferramentas secundárias.
- Prepare `docs/DEPLOY_CHECKLIST.md` com checklist de segurança, LGPD, billing, backup, DNS, privacidade, monitoramento e rollback.
- Não execute deploy real ou push público sem minha autorização.

## 16. ORDEM DE EXECUÇÃO (FAÇA, NÃO APENAS PLANEJE)

### ETAPA 0 — Preparação e scaffold

- Inspecionar ambiente/workspace e plano.
- Definir estrutura e package manager; criar Next.js/TypeScript/Tailwind em diretório seguro.
- Configurar lint/typecheck/test e Git local se aplicável.
- Criar layout inicial, landing page e dashboard skeleton.
- Documentar comandos em Windows/PowerShell e WSL.
- **Execute um build agora e corrija falhas.**

### ETAPA 1 — Banco + autenticação + RLS

- Criar migrações SQL, Auth e membership.
- Implementar sessão SSR e rotas privadas.
- Implementar autorização para organização ativa e policy RLS.
- Criar testes de isolamento entre organizações, com seed e tutorial para banco local.
- Rodar testes e construir novamente.

### ETAPA 2 — Marcas, criadores e campanhas

- CRUDs reais, validação, filtros, componentes e estados de UI.
- Relacionamento campanha ↔ marca/criador.
- Histórico relevante de ações.
- Testes de autorização e fluxos principais.
- Rodar todos os checks.

### ETAPA 3 — Briefings, entregas e dashboard

- Criar/atualizar entregas e status.
- Painel com KPIs calculados por organização.
- Empty states, loading, erros, mensagens de sucesso.
- E2E de primeiro fluxo vertical ponta a ponta.
- Rodar todos os checks.

### ETAPA 4 — Assinatura segura em sandbox

- Adapter de billing, tabelas, regras de limite server-side.
- Webhook idempotente e reconciliação, testes.
- Modo demo claramente separado de produção.
- Documentar credenciais/pendências reais sem pedir segredos no chat.

### ETAPA 5 — Hardening e entrega utilizável

- Testes adversariais multi-tenant, dependências, TypeScript e acessibilidade.
- Revisar ameaças, backup/restauração, logs e privacidade.
- Criar demonstração local executável, README passo a passo, documentos de arquitetura e deploy.
- Organizar backlog P1 (aprovação externa, MediaKit), sem implementá-lo se P0 estiver incompleto.

### ETAPA 6 — P1 sob minha decisão posterior

Somente após critérios de aceite P0 e conversa comigo: portal de aprovações, MediaKit, e-mails, LinkPulse, TrendRadar e futuras integrações oficiais.

### Gatilho de avanço

**Avance automaticamente para a próxima etapa técnica segura** quando a etapa anterior tiver build e testes verdes. Se travar por segredo/conta externa, registre blocker e avance no restante do projeto que não depende disso. Para decisões irreversíveis, custos, produção e dados reais, peça autorização.

## 17. DOCUMENTAÇÃO E EXPLICAÇÃO PARA MIM

Em `README.md`, explique:

1. Pré-requisitos no Windows e WSL, com comandos atuais e verificáveis.
2. Como abrir a pasta no VS Code e onde cada parte do código fica.
3. Como instalar dependências, copiar `.env.example` para `.env.local` e configurar valores **sem mostrar segredos**.
4. Como subir Supabase local ou configurar projeto de desenvolvimento separado.
5. Como executar migrações/seeds com segurança.
6. Como iniciar com comando do tipo `pnpm dev` e a URL local efetiva.
7. Como executar `lint`, `typecheck`, `test`, `build` e `e2e`.
8. Como testar a jornada principal com duas organizações fictícias.
9. Como configurar Mercado Pago sandbox e receber webhooks de teste.
10. Como parar o servidor, corrigir problemas comuns e retomar outro dia.
11. Como fazer commit local e, **somente após minha autorização**, configurar remoto GitHub.
12. Como gerar um release de staging com checklist para revisão.

Não coloque no README comandos que você não validou ou dependências não instaladas sem rotular como passos pendentes.

## 18. ACEITE FINAL DO MVP — NÃO NEGOCIÁVEL

Eu considero o trabalho pronto para revisão de piloto quando:

- O projeto está de fato na minha pasta do VS Code e abre normalmente.
- O servidor de desenvolvimento inicia e a interface é navegável.
- Há autenticação e pelo menos um caminho funcional com dados persistentes em ambiente de desenvolvimento.
- Um usuário cadastra organização, marca, creator, campanha e entrega, visualizando tudo no painel.
- A interface tem tratamento de erros, loading e dados vazios.
- Dados não vazam entre organizações; testes cross-tenant são executados e documentados.
- Todos os scripts de qualidade disponíveis rodam sem erros críticos.
- A cobrança **não finge estar ativa**: sandbox funciona quando habilitada ou está explicitamente marcada como pendência.
- Não existem segredos reais no repositório; projeto pronto para Git privado.
- `README.md`, `docs/PROGRESSO.md`, `docs/KNOWN_LIMITATIONS.md`, `docs/DEPLOY_CHECKLIST.md` e `SECURITY.md` estão completos e coerentes.
- Você me mostra uma relação de **arquivos criados**, **comandos executados** e **limitações reais**, sem afirmar que fez algo que não fez.

## 19. SUA PRIMEIRA RESPOSTA E PRIMEIRA AÇÃO

Não responda apenas “posso ajudar”. **Inicie imediatamente a execução**:

1. Leia o plano e inspecione meu workspace.
2. Em uma mensagem curta, informe o diagnóstico do ambiente, a pasta real e o plano imediato de execução.
3. Comece a criar scaffold, arquivos, páginas, banco e testes conforme as etapas, respeitando os limites de segurança.
4. Quando terminar cada lote técnico, rode testes, corrija e registre o resultado.
5. Se não houver acesso ao ambiente local, diga exatamente qual modo/permite falta (IDE local, permissão de arquivos ou terminal) e entregue os passos mínimos para conceder esse acesso sem prometer que arquivos remotos foram criados no meu PC.

Ao concluir a sessão, apresente este resumo em português:

**PASTA LOCAL:** [caminho verificado]  
**ESTADO:** [funcional / parcial / bloqueado, sem exageros]  
**IMPLEMENTADO:** [funcionalidades reais]  
**TESTES:** [executados / resultado / bloqueios]  
**COMO RODAR:** [comandos exatos]  
**PENDENTE DE MIM:** [contas, aprovações e dados estritamente necessários]  
**PRÓXIMA ETAPA:** [ação concreta]  
**ARQUIVOS IMPORTANTES:** [README, PROGRESSO, ARCHITECTURE, etc.]

Comece agora pela ETAPA 0 e prossiga até onde o ambiente permitir, sem inventar resultados, sem executar operações perigosas e sem substituir o produto funcional por um plano teórico.

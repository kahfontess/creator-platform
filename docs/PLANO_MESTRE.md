---
title: Plano mestre | Empresa de tecnologia para Creator Economy
subtitle: Estratégia, produto, operações, arquitetura, segurança, negócios e desenvolvimento com agentes de IA
lang: pt-BR
---

# PLANO MESTRE — EMPRESA DE TECNOLOGIA PARA A CREATOR ECONOMY

**Versão:** 1.0 — 17 de novembro de 2026  
**Status:** plano de implementação e validação; decisões comerciais e jurídicas ainda abertas  
**Nome interno do projeto:** Creator Platform / CreatorOps Studio (nomes de trabalho, **não validados no INPI**)  
**Fundador proponente:** [Seu nome]  
**Mercado inicial:** Brasil · pequenos gestores de talentos, agências boutique e operações UGC  
**Modelo:** B2B SaaS web por assinatura, com expansão eventual para criadores individuais e aplicativos móveis.

> **Tese central:** transformar a execução de campanhas com influenciadores em um fluxo digital simples, verificável e repetível. A primeira empresa terá um único software, arquitetura modular e potencial de novos produtos; não deve começar como uma “fábrica de cinco aplicativos”.

## 1. Resumo executivo e decisão estratégica

### 1.1 O que vamos construir

Uma empresa de tecnologia especializada em operações comerciais da Creator Economy. Seu primeiro produto é uma aplicação multiempresa que concentra criadores, marcas, campanhas, responsáveis, briefings, entregas, prazos, histórico de aprovação e dados comerciais básicos. Futuramente: mídia kits, links rastreáveis, dashboards avançados e geração de conteúdo com IA.

### 1.2 Para quem

Comprador primário: fundador(a), gestor(a) ou gerente de operação de agência boutique brasileira que coordena aproximadamente 5 a 30 criadores e negocia campanhas para marcas. Usuários secundários: profissionais de atendimento, produtores, criadores convidados e aprovadores das marcas.

### 1.3 Qual problema

Fluxos dispersos entre WhatsApp, e-mails, planilhas e ferramentas sociais dificultam acompanhar responsáveis, prazos e status. O **problema deve ser comprovado em entrevistas**: não presumimos que toda agência esteja insatisfeita, nem que as ferramentas atuais não deem conta.

### 1.4 Como ganharemos dinheiro

Assinaturas mensais ou anuais cobradas das organizações (agências), diferenciadas por recursos e capacidade. Preços de lançamento são hipóteses; não existe receita confirmada. A receita pode ser complementada futuramente por implementação assistida e módulos adicionais, desde que não comprometam a simplicidade.

### 1.5 Decisões já tomadas

- Priorizar B2B para gestores e agências, por ticket e necessidade operacional recorrente.
- Lançar como SaaS web responsivo, antes de iOS e Android.
- Fazer um **MVP funcional estreito** com gestão de campanha e entrega, não cinco módulos completos.
- Usar IA como aceleradora de desenvolvimento e funções opcionais; segurança e cobranças exigem verificação humana.
- Preferir descoberta e piloto com eventual parceiro de agência antes de negociar sociedade.

### 1.6 Decisões ainda pendentes

- Marca e disponibilidade no INPI, domínio e identidade visual definitiva.
- Nome da pessoa jurídica, natureza jurídica, CNAEs e regime tributário — dependem de contador/advogado.
- Preços validados, limites de uso e custos reais por cliente.
- Pagamento web escolhido após teste de sandbox e condições contratuais.
- Se haverá investidor, parceiro de distribuição, empresa conjunta ou operação independente.

## 2. Empresa: missão, visão, posicionamento e modelo

**Missão proposta:** simplificar e profissionalizar a operação comercial da Creator Economy com software acessível, seguro e orientado a resultados.

**Visão proposta:** tornar-se a ferramenta operacional preferida por pequenas e médias equipes de influenciadores no Brasil; expansão internacional é possibilidade posterior, não premissa de curto prazo.

**Posicionamento:** “O espaço de trabalho para executar campanhas com creators, do briefing à entrega, sem perder o controle de prazos e responsáveis.”

**Não somos no MVP:** marketplace de influenciadores, broker de contratos, banco digital, plataforma de scraping, agência de marketing, rede social, ferramenta de publicar em todas as redes ou software de gestão fiscal.

**Unidade econômica:** uma organização pagante (`organization`) com uma assinatura recorrente (`subscription`), membros e limites de uso. Criadores e marcas convidados acessam apenas os dados necessários, sem exigir uma assinatura própria.

## 3. Mercado, concorrência e hipótese de diferenciação

### 3.1 Concorrentes e alternativas

| Solução / alternativa | Forte em | Lacuna a testar na nossa persona |
|:--|:--|:--|
| Influency.me Studio | descoberta, campanhas, relatórios | experiência self-service e profundidade operacional para equipes pequenas |
| Modash | descoberta, influência e operação internacional | adequação a orçamento e fluxos de agência boutique brasileira |
| Metricool | planejamento social e analytics | negociação, briefings e contratos do ciclo comercial de creators |
| Linktree | páginas de links e tráfego | conexão de links com campanhas, entregas e documentos comerciais |
| Planilhas + WhatsApp | adoção imediata e baixo custo | rastreabilidade, aprovações, histórico e visão integrada |

**Atenção:** esses espaços são hipóteses; cada concorrente pode oferecer recursos adjacentes. Não afirmar “sem concorrência” nem “única solução”. Confirmar funcionalidades e preços na contratação.

### 3.2 Vantagem competitiva que pode ser construída

- Especialização inicial em agências pequenas e gestores UGC, sem a complexidade das plataformas enterprise.
- Interface e suporte em português brasileiro; pagamento e documentação adaptados ao mercado local.
- Implantação rápida: primeira campanha registrada em poucos minutos.
- Portal de status e aprovação de conteúdo sem exigir que toda marca compre uma licença.
- Preço transparente e implantação acompanhada.
- Dados operacionais organizados com controles de segurança e portabilidade.

### 3.3 O que não sabemos

Não conhecemos o custo real do problema, o volume de campanhas por agência, a taxa de adoção, o orçamento disponível ou a probabilidade de cancelamento. Essas incertezas serão resolvidas por pesquisa e piloto. Não se deve criar projeções de mercado usando números sem fonte verificável.

## 4. Personas, necessidades e descoberta

### Persona A — Gestor(a) de agência boutique (comprador)

Administra 5–30 criadores, delega trabalhos a um time pequeno e responde por prazos e qualidade da entrega. Quer enxergar o estado de cada campanha, saber quem precisa agir e evitar retrabalho. Medo: uma ferramenta que exige implantação longa e cria mais trabalho.

### Persona B — Executivo(a) de campanhas (usuário recorrente)

Cadastra briefings, atualiza conteúdo, conversa com criadores e acompanha revisões. Sucesso: saber “o que está atrasado e quem precisa agir hoje”.

### Persona C — Criador(a) convidado(a)

Precisa receber tarefas claras, enviar link ou arquivo e visualizar pedido de alteração, sem navegar por telas administrativas.

### Persona D — Aprovador(a) de marca

Precisa revisar um conteúdo específico e aprovar ou solicitar alteração. Acesso limitado à própria campanha, sem visibilidade sobre outras marcas, contratos ou valores internos.

### 4.1 Roteiro de 10 perguntas de entrevista

1. Conte a história da última campanha concluída: da negociação à aprovação final.
2. Quantos criadores, marcas e entregas normalmente existem em paralelo?
3. Em quais ferramentas cada etapa acontece hoje?
4. Em qual etapa mais há atraso, retrabalho, mensagens perdidas ou confusão?
5. Quanto tempo a equipe gasta consolidando status por semana? Como vocês sabem?
6. Qual foi o último erro operacional que trouxe custo, atraso ou desgaste?
7. O que já tentaram para resolver esse problema? Por que continuaram ou desistiram?
8. Quem decide comprar software? Qual orçamento e prazo de aprovação típicos?
9. Você aceitaria testar um fluxo real e avaliar o resultado contra a prática atual?
10. O que seria necessário para pagar por essa solução daqui a 30 dias?

**Evitar perguntas indutoras** como “você pagaria por um aplicativo incrível?”. Registrar evidências, objeções e alternativas existentes.

### 4.2 Meta de validação inicial

- 15 entrevistas com compradores potenciais de agências boutique / gestores UGC.
- 5 apresentações de protótipo para interessados qualificados.
- 3 propostas de piloto pago, com condições claras; meta de 3 contratos, não garantia.
- 2 equipes usando uma campanha real semanalmente no primeiro mês.
- Critério de pivô: se o valor percebido estiver em um fluxo diferente (ex.: aprovações) reduzir o escopo a esse fluxo.

## 5. A solução modular unificada

### 5.1 Núcleo: PubliFlow / Campaign Operations

- Marcas, criadores e responsáveis.
- Campanhas: status, briefing, orçamento informativo, datas, canais previstos.
- Entregas por creator: tipo, prazo, responsável, link, arquivo, versão, comentários.
- Visão por campanha, lista e calendário simples.
- Histórico de eventos e notificações por e-mail ou no painel.

### 5.2 CreatorBrief — aprovação

- Fluxo de envio, revisão, aprovação e rejeição de conteúdo.
- Portal de convidados com permissão restrita.
- Registro de data, usuário e comentário de aprovação.
- Histórico imutável/auditável para eventos relevantes.

### 5.3 MediaKit AI — materiais comerciais

- Perfil do criador com dados fornecidos ou autorizados.
- Geração de mídia kit e propostas com templates.
- Exportação PDF e link compartilhável mediante consentimento.
- Não inventar números de engajamento, receita, seguidores ou taxas.

### 5.4 LinkPulse — rastreamento controlado

- Links de campanhas hospedados pela plataforma ou com UTMs definidas.
- Contagem de cliques agregados; política contra bots e coleta excessiva.
- Conversão apenas quando houver evento explicitamente integrado ou informado; não prometer atribuição automática de vendas.

### 5.5 TrendRadar — planejamento e IA

- Biblioteca curada de referências, com fonte e data.
- Ideias e roteiros gerados sob solicitação.
- Calendarização editorial e registros de hipótese criativa.
- Dados automatizados de Instagram/TikTok somente com acesso oficial, consentimento e termos aprovados.

## 6. Escopo do produto: MVP, V1 e futuro

| Prioridade | Entrega | Critério de pronto |
|:--|:--|:--|
| P0 | Cadastro/login seguro | usuário entra e recupera sessão corretamente |
| P0 | Organização e membros | usuários não acessam dados de outra organização |
| P0 | Criadores e marcas | CRUD com validação, busca e arquivamento |
| P0 | Campanhas | criar, editar, status, datas, responsáveis |
| P0 | Briefings e entregas | criar tarefa, mudar status, informar link/arquivo |
| P0 | Painel operacional | prazos, campanhas em andamento, entregas atrasadas |
| P0 | Assinatura e controles | test mode, webhook validado, limites no servidor |
| P0 | Legal e segurança mínimos | termos, privacidade, backup, logs e testes de isolamento |
| P1 | Aprovação por convidados | acesso restrito a uma entrega/campanha |
| P1 | Mídia kit básico | página/PDF com dados fornecidos |
| P1 | E-mail transacional | convites e lembretes com opt-out quando aplicável |
| P2 | Links e analytics | links próprios, cliques e relatório básico |
| P2 | TrendRadar | referências e conteúdo com IA limitado |
| P3 | Integrações Meta/TikTok | apenas após revisão de termos e aprovações |
| P3 | Aplicativo iOS/Android | se uso recorrente justificar desenvolvimento |

**Regra de escopo:** não adicionar funcionalidade nova enquanto autenticação, isolamento entre tenants, fluxo principal e testes críticos estiverem instáveis.

## 7. Jornadas e regras de negócio

### 7.1 Onboarding

Cadastro → criação de organização → escolha de plano/trial → criação de primeiro criador → primeira marca → primeira campanha → primeira entrega → status visível no painel. O primeiro valor deve aparecer antes de exigir configurações complexas.

### 7.2 Estados de campanha

`draft → planned → active → awaiting_approval → completed`; saída para `cancelled`. Regras: conclusão exige que entregas obrigatórias estejam concluídas ou explicitamente dispensadas; o sistema deve alertar sobre prazos e datas inválidas.

### 7.3 Estados de entrega

`todo → in_progress → submitted → changes_requested → approved → published`; permitir `cancelled` com registro. Não permitir que um aprovador externo edite valores comerciais ou troque o responsável da entrega.

### 7.4 Atores e permissões (modelo inicial)

| Recurso | Owner | Admin | Member | Creator convidado | Brand reviewer |
|:--|:--:|:--:|:--:|:--:|:--:|
| Cobrança e assinatura | sim | leitura* | não | não | não |
| Gerenciar membros | sim | sim | não | não | não |
| Criadores/marcas | sim | sim | limitado | não | não |
| Campanhas | sim | sim | atribuídas | leitura vinculada | leitura vinculada |
| Enviar entrega | sim | sim | sim | vinculadas | não |
| Aprovar entrega | sim | sim | designado | não | designado |
| Valores financeiros internos | sim | conforme política | conforme política | não | não |

*Definir com usuários reais. Permissões devem ser aplicadas **no backend e no banco**, nunca apenas ocultando botões.

### 7.5 Notificações

Vencimento próximo, entrega enviada, revisão solicitada, aprovação concluída e assinatura com falha. Usar e-mails transacionais com limites e fila idempotente; no MVP, notificações no painel são suficientes para provar o fluxo.

## 8. UX/UI e acessibilidade

- Desktop-first para equipe gestora, porém responsivo para criadores e aprovadores via celular.
- Navegação enxuta: Visão geral, Campanhas, Criadores, Marcas, Entregas, Equipe, Assinatura, Configurações.
- Contraste e navegação por teclado; mensagens de erro legíveis e campos com labels.
- Estados vazios com ação clara: “Cadastre sua primeira marca”.
- Pré-visualização de prazos e evidência de quem aprovou o quê.
- Filtros e busca simples; carregamento progressivo e skeletons.
- PT-BR como padrão; campos de moeda em BRL e datas no fuso da organização.
- Evitar dados falsos disfarçados de dados reais. Dados de demonstração devem ser rotulados.

## 9. Arquitetura técnica de referência

### 9.1 Princípios

Monólito modular para o MVP, com separação de camadas, sem microserviços desnecessários. A aplicação deve poder ser executada localmente e desenvolvida incrementalmente em um repositório Git.

### 9.2 Stack recomendada

| Camada | Escolha de referência | Motivo |
|:--|:--|:--|
| Frontend/backend | Next.js com TypeScript | stack unificada e SSR quando útil |
| Interface | Tailwind + componentes acessíveis | consistência e velocidade |
| Banco | PostgreSQL gerenciado (Supabase) | SQL, constraints, backup e RLS |
| Autenticação | Supabase Auth com SSR | identidade gerenciada |
| Arquivos | Supabase Storage privado | políticas e URLs assinadas |
| Validação | Zod | contratos de dados explícitos |
| Testes unitários | Vitest | feedback rápido |
| Testes E2E | Playwright | fluxos críticos reais |
| Billing | Mercado Pago Assinaturas (sandbox) | cobrança no Brasil, via API |
| IA | provedor configurável via backend | evitar lock-in e limitar custo |
| Observabilidade | logs estruturados + Sentry opcional | diagnóstico com privacidade |
| Deploy | host Next.js comercialmente permitido | configuração segura, CI/CD |

**Versões:** o agente Codex deve verificar versões estáveis atuais na instalação e registrar o resultado; não fixar versões desatualizadas neste documento.

### 9.3 Estrutura de pastas sugerida

```
creator-platform/
  app/                       # rotas, páginas, API/route handlers
  src/components/            # componentes de UI reutilizáveis
  src/features/              # campaign, creator, brand, billing etc.
  src/lib/                   # clientes Supabase, auth, utilitários
  src/server/                # validações, repositórios, serviços server-only
  supabase/migrations/       # esquema SQL versionado e RLS
  tests/                     # testes unitários e integração
  e2e/                       # testes Playwright
  public/                    # ativos públicos sem dados pessoais
  docs/                      # arquitetura, decisões, segurança e operação
  .env.example               # sem segredos reais
  AGENTS.md                  # instruções persistentes para agentes
  README.md                  # setup Windows, WSL e deploy
```

### 9.4 Fluxo de requisição

Browser autenticado → route handler/server action → verificação de sessão → consulta de membership e autorização do recurso → validação Zod → acesso PostgreSQL (RLS) → resposta segura. Nunca confiar em `organization_id` enviado pelo cliente sem verificar membership.

### 9.5 Ambientes

- **local:** desenvolvedor e fixtures sintéticas; Supabase local ou instância de desenvolvimento isolada.
- **staging:** versão de testes, credenciais separadas, sandbox de pagamentos e e-mail.
- **production:** somente após checagem de segurança, contratos, backup e aprovação humana.

Configurar no mínimo `.env.example`, segredos via gerenciador da plataforma, permissões mínimas, branches e proteção de deploy.

## 10. Modelo de dados multi-tenant

### 10.1 Entidades principais

| Entidade | Campos-chave e notas |
|:--|:--|
| `organizations` | id UUID, name, slug, created_at, owner_user_id |
| `organization_members` | org_id, user_id, role, status; UNIQUE(org_id,user_id) |
| `creators` | id, org_id, name, handle, channel, contact_optional, active |
| `brands` | id, org_id, name, contact_optional, notes |
| `campaigns` | id, org_id, brand_id, name, status, start_date, due_date, budget_optional |
| `campaign_creators` | org_id, campaign_id, creator_id, unique relation |
| `deliverables` | id, org_id, campaign_id, creator_id, title, type, due_at, status, asset_path |
| `approvals` | id, org_id, deliverable_id, reviewer_id/token_id, decision, comment, decided_at |
| `audit_logs` | id, org_id, actor_id, action, target, created_at; no sensitive payload |
| `subscriptions` | id, org_id, provider_id, status, plan, period_end, reconciliation_at |
| `webhook_events` | provider, external_event_id UNIQUE, processed_at, outcome; idempotência |
| `usage_counters` | org_id, period, feature, consumed, limit_snapshot |
| `invites` | org_id, email hash/normalized, role, token_hash, expires_at, accepted_at |

### 10.2 Restrições essenciais

- UUIDs gerados no servidor/banco; chaves estrangeiras e exclusões em cascata planejadas.
- Todas as tabelas privadas com `org_id`, `NOT NULL` e índice apropriado.
- `brand_id`, `creator_id` e `campaign_id` devem pertencer **à mesma organização**; testar integridade cruzada.
- RLS habilitada por padrão e políticas baseadas na sessão e membership.
- Chaves administrativas (`service_role`) nunca no navegador; nunca usar bypass de RLS em código de usuário comum.
- Dados financeiros e convites somente a perfis autorizados.
- Arquivos privados separados por organização, com política de acesso também no Storage.
- Registros de auditoria sem texto integral de briefings, tokens ou dados pessoais desnecessários.

### 10.3 Migrações, seeds e isolamento

Criar migrações SQL reproduzíveis, seeds com **dados fictícios** e testes de integração entre organização A e B. Testar leitura, criação, atualização e exclusão com usuário da org B apontando para IDs da org A: tudo deve falhar. Cobrir Storage e portal de convidados.

## 11. Segurança e privacidade por design

### 11.1 Principais riscos

**IDOR/BOLA:** acesso indevido por troca de IDs; **injection:** SQL, XSS, prompt injection em conteúdo de criadores; **credential leak:** segredos no repositório; **tenant bleed:** dados de uma agência para outra; **token theft:** convites reutilizáveis ou sem expiração; **webhook fraud:** acesso premium liberado sem cobrança confirmada; **storage exposure:** arquivos compartilhados publicamente; **abuso da IA:** custo e vazamento de informações.

### 11.2 Controles mínimos obrigatórios

1. Autenticação de terceiros gerenciada e política de senha/MFA para gestores quando disponível.
2. Authorization server-side por organização, recurso e função; **deny-by-default**.
3. RLS nos dados e políticas de Storage; teste adversarial entre tenants.
4. Validação estrita de entrada e saída; escape adequado; proteção XSS/CSRF conforme fluxo.
5. Headers e cookies seguros, HTTPS em produção, rate limit em login/convites/API pública.
6. Upload restrito por tipo, tamanho, extensão e verificação de conteúdo; URL assinada com expiração.
7. `.env` fora do Git, segredo rotacionável, menor privilégio, varredura de segredos e auditoria de dependências.
8. Logs estruturados sem senha, token, e-mail completo ou conteúdo confidencial de campanhas.
9. Webhook: validar autenticidade conforme documentação oficial, persistir evento único, reconciliar estado pela API e fazer processamento idempotente.
10. Limites de uso (IA, arquivos, operações), alarmes de gasto e proteção contra tráfego automatizado abusivo.
11. Backups automáticos e **teste real de restauração**, mesmo que inicialmente manual.
12. Revisões de segurança antes de disponibilizar o produto a terceiros; correção prioritária de vulnerabilidades altas/críticas.

### 11.3 LGPD: desenho da operação

- Mapear controladores/operadores por finalidade: a agência pode ser controladora de alguns dados dos criadores, e a empresa SaaS normalmente atua como operadora para dados de campanha; para billing e marketing próprio pode ter outras responsabilidades. A classificação exige análise contratual.
- Minimizar dados: nome profissional, handle e contato apenas quando necessário; não pedir CPF, dados bancários ou acesso à conta social no MVP.
- Criar política de privacidade, termos, registro de operações, contratos de processamento/DPA quando aplicável, contato para titulares e procedimento de solicitação.
- Definir bases legais por finalidade; **não tratar consentimento como única base para tudo**.
- Definir prazos documentados de retenção, exportação e exclusão; preservar o necessário por obrigação legal, conforme orientação profissional.
- Em incidente: conter, avaliar escopo, preservar evidências, analisar necessidade de comunicação à ANPD/titulares segundo regras vigentes e registrar lições aprendidas.
- Verificar contratos e transferência internacional de dados com provedores de nuvem e IA.

**Fontes institucionais:** LGPD e ANPD — ver seção 24. O regime simplificado de pequeno porte não é dispensa geral de segurança ou dos direitos dos titulares.

### 11.4 Threat model por fluxo

| Fluxo | Ameaça | Controle |
|:--|:--|:--|
| Convidar membro | token adivinhável/reutilizado | token randômico com hash, TTL e uso único |
| Abrir campanha | IDOR entre organizações | ownership + RLS + testes cross-tenant |
| Aprovação externa | acesso a outra marca | escopo de aprovação e expiração |
| Upload de vídeo | arquivo malicioso/exposição | bucket privado, validação e download assinado |
| Cobrança | webhook falso/duplicado | assinatura, consulta provider, idempotência |
| Prompt de IA | prompt injection/exfiltração | tratar texto do usuário como dado, limites e não enviar segredos |
| Analytics | coleta excessiva de IP | agregação e retenção mínima |

### 11.5 Política de acesso ao repositório e IA

O agente pode criar/alterar arquivos do workspace, instalar dependências e executar testes locais. **Precisa de autorização explícita** para produção, domínio, gasto financeiro, movimentação societária, contratação, disparo em massa, publicação pública e envio de dados privados a serviços externos. Preferir repositório privado; GitHub push protection e varredura de segredos.

## 12. Faturamento, assinaturas e finanças do produto

### 12.1 Assinatura

O backend deve registrar `plan`, `status`, `provider_subscription_id`, `period_end` e limites. Status possíveis: trialing, active, past_due, canceled, paused (apenas se suportado pelo provedor). Usar webhook como sinal e reconciliar o estado na API do provedor antes de liberar acesso em situação duvidosa.

**Não salvar dados de cartão**; o checkout deve ficar no provedor homologado. Implementar página de cobrança e cancelamento consistente com regras legais e contratuais, sem fricção enganosa.

### 12.2 Planos em teste

| Plano | Preço mensal hipotético | Limites a validar |
|:--|--:|:--|
| Creator Pro | R$ 59 | 1 criador, 1 membro, módulos específicos |
| Studio | R$ 249 | 5 criadores ativos, 2 membros de gestão |
| Agency | R$ 599 | 20 criadores ativos, 5 membros de gestão |

Evitar plano grátis ilimitado. Durante pilotos, desconto temporário pode servir como incentivo, desde que a oferta e as condições de renovação sejam explícitas.

### 12.3 Modelagem de receitas (não projeção)

`MRR = assinaturas ativas normalizadas para mês, líquidas de descontos recorrentes`; `Churn de logos = contas canceladas / contas ativas no início do período`; `CAC = custos comerciais e marketing / novos clientes adquiridos no período`; `ARPA = MRR / organizações pagantes`; `LTV` depende de margem e churn observado, **não deve ser inventado antes de haver dados**.

Exemplos aritméticos de faturamento **bruto**: 10 contas Studio → R$ 2.490/mês; 30 contas Studio → R$ 7.470/mês; 10 contas Agency → R$ 5.990/mês. São cenários para dimensionar o negócio, não promessas de vendas.

### 12.4 Custos iniciais: hipóteses de orçamento

| Custo recorrente | Faixa mensal de planejamento |
|:--|--:|
| Hospedagem web e funções | R$ 0–200 |
| Banco/Storage/Autenticação | R$ 0–200 |
| IA e ferramentas de e-mail | R$ 0–250 |
| Logs/monitoramento | R$ 0–100 |
| Domínio, rateado no ano | R$ 5–15 |
| Contador e operação jurídica | Orçar separadamente |
| Taxa de pagamentos, tributos, CAC | Percentuais/valores variáveis |

Faixas ilustrativas; verificar preços/limites do fornecedor atual e a licença de uso comercial do plano escolhido. Custos de mão de obra não incluídos.

### 12.5 Orçamento e caixa

Manter uma planilha com caixa inicial, custos fixos, custos variáveis, receita cobrada vs. recebida, impostos a provisionar, comissão de indicação, despesas de suporte, inadimplência, estornos e runway. Nunca confundir MRR com dinheiro disponível em caixa.

## 13. Comercial, marketing e canais de aquisição

### 13.1 Primeiro canal: venda direta

Selecionar 30 agências boutique e gestores UGC. Contatar de forma personalizada e respeitosa. Primeiro oferecer entrevista de descoberta, não spam comercial em massa. Mostrar protótipo e propor piloto pago com onboarding.

### 13.2 Oferta de piloto

Escopo: até 5 criadores e 2 membros, 1–3 campanhas reais, 30 dias; treinamento de entrada, check-in semanal e pesquisa final. Preço piloto a combinar (hipótese: R$ 149/mês). Contrato deve definir suporte, dados, expectativa de recurso e ausência de garantias de resultado.

### 13.3 Influenciadores e parceiros

Depois de evidência de retenção, lançar programa de indicações para criadores que ensinam gestão de influenciadores/social media. Comissão teste: 20% por até seis mensalidades efetivamente recebidas de clientes indicados, condicionado a contrato, impostos, reembolsos e regras de publicidade identificada. Não tratar 20% como recomendação universal.

### 13.4 Funil e indicadores

Visitantes → leads → reuniões → pilotos → pagantes → ativos após 30/90 dias. Medir origem, CAC, tempo de venda, ativação, adoção por equipe, MRR, churn, receita líquida e satisfação. Separar dados de testes e dados reais.

### 13.5 Posicionamento de página pública

**Headline candidata:** “Organize campanhas com creators, do briefing à entrega, em um só lugar.”  
**Subheadline:** “Para gestores e agências que precisam acompanhar prazos, responsáveis e revisões sem depender de várias planilhas.”  
**CTA:** “Solicitar demonstração” / “Participar do piloto”.  
Não prometer crescimento de receita ou economia de horas sem estudo de caso validado.

## 14. Sociedade, investimento e governança

### 14.1 Estruturas de parceria possíveis

- Cliente piloto remunerado ou gratuito por prazo curto e condições claras.
- Parceiro comercial com comissão sobre faturamento efetivamente recebido.
- Investidor financeiro por instrumento apropriado, diligência e cap table.
- Cofundador/sócio operacional com função de gestão, contribuição mensurável e acordo de sócios.
- Joint venture ou sociedade separada com a agência (somente se fizer sentido jurídico e estratégico).

**Não negociar percentual societário sem conhecer** investimento, dedicação, ativos aportados, necessidade de capital, responsabilidades e controle.

### 14.2 Itens obrigatórios em uma negociação societária

- Titularidade de código, marca, banco de dados, know-how e trabalho prévio.
- Aportes: dinheiro, pessoas, distribuição, infraestrutura e dedicação; cronograma e prestação de contas.
- Vesting/cliff e regras de saída/leaver, quando cabíveis.
- Direitos de voto, decisões reservadas e limites de alçada.
- Política de salários, pró-labore, distribuição de lucros e reinvestimento.
- Antidiluição/preferência, se aplicáveis e negociadas conscientemente.
- Exclusividade, não concorrência (com limites legais), propriedade de clientes e conflito de interesses.
- Acesso e uso de dados da agência vs. da nova empresa.
- Direito de compra/venda de quotas, saída, deadlock e mecanismos de resolução de conflito.
- Metas objetivas para liberar aporte, recursos ou participação.

### 14.3 Roteiro de contato com empreendedor

1. Pedir conversa curta sobre operação e oportunidades de tecnologia.
2. Mostrar problema e tese, não oferta imediata de participação.
3. Fazer perguntas sobre gargalos e ferramentas atuais.
4. Apresentar protótipo e piloto com escopo fechado.
5. Formalizar colaboração de teste com confidencialidade e proteção de dados.
6. Só após resultado, discutir distribuição, investimento ou sociedade com assessores.

### 14.4 Política de propriedade intelectual antes de qualquer parceria

Até formalização, manter repositório, credenciais, contas de nuvem, domínio e arquivos sob controle documentado do fundador ou entidade titular. Evitar entregar código-fonte, senhas ou direitos de propriedade em troca de reunião. Se houver empresa conjunta, formalizar cessões/licenças necessárias e contribuições de cada participante.

## 15. Estruturação jurídica no Brasil (pontos para assessoria)

### 15.1 Quando formalizar

Pesquisa, entrevistas e protótipo podem ocorrer antes de constituir a empresa. Antes de operar cobranças recorrentes de modo regular, contratar serviços e emitir notas, consultar contador e advogado sobre estrutura jurídica e tributária. Recebimento como pessoa física, quando permitido, não elimina obrigações tributárias e consumeristas.

### 15.2 MEI, ME e sociedade

A atividade principal de desenvolvimento/licenciamento de software próprio **em geral não se enquadra nas ocupações permitidas ao MEI**; confirmar a lista vigente antes de decidir. Explorar ME com sociedade limitada unipessoal (ou LTDA com sócios) e eventualmente Simples Nacional se elegível. Os CNAEs devem refletir a atividade efetiva. O CNAE **6203-1/00** é descrito pelo IBGE como desenvolvimento e licenciamento de programas de computador não customizáveis — é ponto de análise, não classificação automática.

### 15.3 Registros e documentos

- Consulta de marca no INPI e domínio; nome comercial não equivale a registro de marca.
- Viabilidade e abertura na Redesim/Junta Comercial; contrato social bem escrito.
- Conta bancária PJ e meio de pagamento; conciliação e notas fiscais conforme caso.
- Termos de uso, privacidade, contratos B2B, DPA, política de cancelamento e SLA de suporte compatível com porte.
- Contratos com fornecedores (nuvem, IA, e-mail, pagamentos) e prestadores.
- Consultar especialista sobre direitos autorais do software e contratos de cessão de IP.

### 15.4 LGPD e direito do consumidor

A LGPD aplica-se ao tratamento de dados pessoais; obrigações variam conforme papel, finalidade e risco. Avaliar CDC em contratações cabíveis e regras do comércio eletrônico e arrependimento quando aplicáveis. Ter mecanismos claros de cancelamento e resposta a solicitações, não apenas cláusulas decorativas.

**Este plano não substitui assessoria jurídica/contábil.**

## 16. Roadmap de sete dias: lançamento experimental

| Dia | Entregas técnicas | Entregas de negócio |
|:--|:--|:--|
| 1 | repositório, layout, ambientes, README | 5 entrevistas, landing page e lista de hipóteses |
| 2 | autenticação, organização e banco/RLS | mapa da jornada, wireframes e primeiro piloto candidato |
| 3 | CRUD de marcas, criadores, campanhas | roteiro de onboarding e oferta piloto |
| 4 | entregas, status, filtros, dashboard | demonstrar para 2 prospects |
| 5 | billing sandbox, webhook, limites, logs | termos/privacidade preliminares, avaliação de CNPJ |
| 6 | testes E2E, cross-tenant, revisão UX e backup | onboarding e feedback de usuários |
| 7 | deploy de staging / piloto controlado autorizado | iniciar piloto e registrar métricas |

O dia 7 pode significar **staging ou beta privado**, não lançamento público pago, se faltarem requisitos de segurança, contrato, cobrança ou formalização. A automação não autoriza publicar sem revisão humana.

## 17. Roadmap 30/60/90 dias

### Dias 8–30 — Provar uso

3 pilotos pagos como objetivo; reduzir fricção de onboarding; registrar eventos de uso; coletar suporte; implementar aprovação externa restrita; completar política de privacidade e contratos com revisão; monitorar custos e segurança.

### Dias 31–60 — Provar retenção

Avaliar renovação, motivo de uso, NPS qualitativo, cancelamento e tempo poupado quando mensurável. Acrescentar mídia kit e convite de aprovador se demandado. Criar estudo de caso autorizado e oferta comercial clara.

### Dias 61–90 — Escalar com cautela

Testar indicação e parceiros, melhorar billing, introduzir pacote Agency se houver necessidade, aprimorar relatórios e automatizar processos apenas onde há uso. Decidir continuidade, nicho, preço e eventualmente captação com base em números reais.

## 18. Processo de desenvolvimento com Codex/VS Code

### 18.1 Ferramentas locais

Ambiente recomendado no Windows: VS Code, Git, Node.js LTS, gerenciador pnpm compatível, Docker Desktop somente se necessário para Supabase local, extensão Codex para VS Code. A extensão pode trabalhar no workspace local; Codex Cloud executa em ambiente separado e normalmente requer fluxo de repositório/PR para trazer alterações ao computador. Confirmar suporte à versão do Windows e WSL vigente na documentação oficial.

### 18.2 Ciclo de cada tarefa

Issue → critérios de aceite → implementação incremental → testes → revisão de diff → commit local → atualização do `docs/PROGRESSO.md`. Cada etapa de alto risco (autenticação, RLS, webhooks, deploy) recebe revisão reforçada.

### 18.3 Instruções de governança para o agente

Pode editar arquivos locais e executar comandos de desenvolvimento; não pode enviar e-mails, gastar, registrar domínio, criar cobranças reais, criar empresa, divulgar publicamente, subir para produção, adicionar colaboradores ou publicar dados sem aprovação explícita. Nunca pedir nem imprimir chaves sensíveis no chat; fornecer `.env.example`.

### 18.4 Artefatos esperados

- Projeto executável com `README.md` claro para Windows/PowerShell (e WSL se aplicável).
- Migrações SQL, schema, políticas RLS e documentação de decisões de arquitetura.
- Interface navegável, rotas protegidas, CRUD, fluxo de campanha, testes e fixtures.
- Billing com sandbox, estados de assinatura e processamento idempotente.
- Pipeline de qualidade (`lint`, `typecheck`, `test`, `build`, `e2e`), conforme ambiente.
- `SECURITY.md`, `PRIVACY_CHECKLIST.md`, `OPERATIONS.md`, `PROGRESSO.md` e `KNOWN_LIMITATIONS.md`.

## 19. Qualidade, testes e definição de pronto

### 19.1 Testes críticos

- Usuário não autenticado não acessa dados privados.
- Usuário da agência A não acessa/edita campanha, criador, arquivo ou membros da agência B, mesmo alterando IDs na URL/API.
- Member não administra assinatura nem configura dono da organização.
- Convidado de marca só visualiza/aprova entregas atribuídas.
- Webhook duplicado, atrasado e falso não gera duas cobranças nem libera acesso indevido.
- Cancelamento e falha de pagamento alteram funcionalidades de forma consistente.
- Upload rejeita arquivo inadequado e impede acesso público indevido.
- Formulários validam campos, datas e estados impossíveis.
- Análises de negócio jamais misturam organizações.

### 19.2 Quality gate pré-piloto

`lint`, `typecheck`, `unit tests` e `build` sem erros; E2E principal verde; zero vulnerabilidade crítica conhecida na rota do piloto; políticas RLS revisadas; backup testado; termos/privacidade em versão aprovada; sandbox validada; monitoramento; responsável pelo suporte; plano de rollback.

### 19.3 Critério de pronto de uma feature

Fluxo útil, entrada validada, estados de loading/vazio/erro, autorização no servidor, teste de sucesso e erro, acessibilidade básica, observabilidade proporcional, documentação atualizada e demonstração reproduzível.

## 20. Operação, atendimento e confiabilidade

- Canal de suporte claro (e-mail ou ticket) com prazo de resposta **proposto**, não SLA contratual sem estrutura.
- Central de ajuda enxuta e onboarding assistido nos primeiros clientes.
- Backup automatizado conforme provedor, monitoramento de falhas, testes periódicos de restauração.
- Protocolo de incidentes: detectar → conter → preservar evidências → corrigir → avaliar comunicação → revisão pós-incidente.
- Plano de saída: exportação de dados por organização, cancelamento claro e exclusão/retensão conforme finalidade e obrigação legal.
- Processo de correção de bugs e changelog; rollback documentado.
- Custos e uso: revisar mensalmente banco, storage, IA, e-mail, taxa de pagamentos e despesas de aquisição.

## 21. Registro de riscos e mitigação

| Risco | Impacto | Resposta |
|:--|:--|:--|
| Mercado não paga | alto | entrevistar e vender piloto antes de ampliar escopo |
| Muitas features | alto | P0 definido; backlog em fases; cortar sem dó |
| Vazamento cross-tenant | crítico | RLS, autorização server-side, testes adversariais |
| Falha de cobrança | alto | sandbox, webhooks idempotentes, reconciliação |
| API social indisponível | médio | MVP sem dependência das redes |
| Parceiro exige exclusividade | alto | contrato e contrapartida mensurável |
| Conflito de IP | crítico | titularidade e termos escritos antes de cocriar |
| Custos de IA disparam | médio | quota, limite por org, telemetria e feature flag |
| Produto depende do fundador | médio | documentação, testes e processos simples |
| Conformidade inadequada | alto | consultoria especializada antes da operação comercial |
| Canal influenciador não converte | médio | testes pequenos e medição de CAC/ativação |

## 22. Critérios de decisão e governança de produto

### Continuar

Prospects compreendem o valor em demonstração, clientes pagantes usam campanhas reais repetidamente, há sinais de retenção e custo de atendimento compatível com margem futura.

### Ajustar

O uso se concentra em briefings/aprovações: simplificar produto e talvez vendê-lo como ferramenta de aprovação. Rejeição por preço: testar oferta/limites; rejeição por implantação: reduzir fricção.

### Pausar

O produto não resolve problema recorrente, poucos aceitam piloto, alto esforço de suporte, impossibilidade de operar com segurança ou unit economics sem perspectiva realista. Não insistir por apego à ideia.

### Decisões que exigem assinatura de pessoas

Investimento, sociedade, porcentagem de equity, exclusividade, cessão de código, contratos definitivos, tratamento de dados sensíveis, operação financeira, lançamento público, contratação de fornecedor oneroso e alteração relevante da arquitetura.

## 23. Próximas ações do fundador

1. Substituir nome do proponente, definir posicionamento e montar lista de 15 agências para conversa.
2. Enviar a proposta curta ao empreendedor selecionado sem prometer participação societária.
3. Abrir o projeto local no VS Code, colocar este plano em `docs/PLANO_MESTRE.md` e executar o prompt do Codex anexo.
4. Exigir do Codex um diagnóstico do ambiente e entregas incrementais com testes antes de aceitar código.
5. Testar MVP com dados sintéticos; depois buscar clientes-piloto com contrato e acesso isolado.
6. Consultar contador e advogado antes de cobranças recorrentes e de qualquer negociação de sociedade.
7. Ao fim de 30 dias, decidir com base em uso e receita, não somente no número de features implementadas.

## 24. Fontes e referências para atualização

Fontes consultadas em **17/11/2026**. Links destinam-se à verificação do conteúdo; preços, políticas de API e regras legais podem mudar. As fontes não comprovam a demanda pelo produto — essa validação depende de clientes reais.

1. **Influency.me Studio — plataforma:** https://influency.me/plataforma/
2. **Modash — preços e funcionalidades:** https://www.modash.io/pt/precos
3. **Metricool — planos:** https://metricool.com/pt/planos/
4. **Meta — Insights APIs (permissões e verificação):** https://developers.facebook.com/docs/insights/overview
5. **TikTok — Research API (restrições de elegibilidade):** https://developers.tiktok.com/products/research-api/
6. **TikTok — Content Posting API:** https://developers.tiktok.com/docs/en/content-posting-api-get-started
7. **ANPD — Resolução 2/2022 (pequeno porte):** https://www.gov.br/anpd/pt-br/acesso-a-informacao/institucional/atos-normativos/regulamentacoes_anpd/resolucao-cd-anpd-no-2-de-27-de-janeiro-de-2022
8. **ANPD — guia de segurança para pequeno porte:** https://www.gov.br/anpd/pt-br/assuntos/noticias/anpd-publica-guia-de-seguranca-para-agentes-de-tratamento-de-pequeno-porte
9. **IBGE — CNAE 6203-1/00:** https://cnae.ibge.gov.br/?subclasse=6203100&tipo=cnae&versao=&view=subclasse
10. **Gov.br — ocupações permitidas MEI:** https://www.gov.br/empresas-e-negocios/pt-br/empreendedor/quero-ser-mei/atividades-permitidas
11. **Gov.br — abertura de CNPJ/Redesim:** https://www.gov.br/pt-br/servicos/inscrever-no-cnpj
12. **OpenAI — Codex no VS Code/Windows:** https://help.openai.com/pt-br/articles/11369540-usando-o-codex-com-seu-plano-chatgpt
13. **GitHub — push protection:** https://docs.github.com/en/code-security/how-tos/secure-your-secrets/prevent-future-leaks/enable-push-protection
14. **INPI — marcas:** https://www.gov.br/inpi/pt-br/servicos/marcas/guia-basico
15. **Supabase — documentação:** https://supabase.com/docs
16. **Mercado Pago Developers:** https://www.mercadopago.com.br/developers/pt

---

**Nota de uso:** este documento é um plano de trabalho sujeito a revisão; números são hipóteses, não previsões, e nenhuma parte constitui consultoria jurídica, fiscal ou recomendação de investimento. A versão que será entregue ao Codex é a **Markdown** deste plano, preferencialmente na pasta `docs/`, para facilitar leitura e atualização técnica.

# Banco, RLS e integridade

Migrações forward-only versionadas: 001 cria esquema, policies, bucket privado e onboarding; 002 cria workspace_command. O runner local usa ledger e uma transação por migração; a reexecução pula versões aplicadas. Não se reaplica CREATE TABLE indiscriminadamente. Rollback de release deve restaurar backup em ambiente separado ou aplicar migração compensatória revisada, nunca DROP em produção.

```mermaid
erDiagram
  organizations ||--o{ organization_members : members
  organizations ||--o{ brands : owns
  organizations ||--o{ creators : owns
  brands ||--o{ campaigns : briefs
  campaigns ||--o{ campaign_creators : links
  creators ||--o{ campaign_creators : participates
  campaign_creators ||--o{ deliverables : delivers
  deliverables ||--o{ comments : discussion
  organizations ||--|| subscriptions : subscribes
  organizations ||--o{ audit_logs : audits
  organizations ||--o{ invites : future
  subscriptions ||--o{ webhook_events : reconciles
```

Todas as entidades privadas de negócio têm organization_id NOT NULL. Webhook é caixa técnica global com organização opcional enquanto não conciliado; sem leitura por anon/authenticated. Invites só tem estrutura e nunca expõe token_hash/email por SELECT ao usuário. Nenhum endpoint de convite ativo.

FKs compostas (organization_id,id) e campanha/criador tripla impedem relações entre tenants e entregas de criadores não vinculados. Autoria referencia auth.users. Orçamento é bigint em centavos; timestamps timestamptz UTC, datas comerciais date. Fuso da interface é America/Sao_Paulo fixo nesta fase. Alterações registram updated_at e audit na RPC; outras escritas estão revogadas. Arquivamento conserva histórico.

RLS habilitada em todas as tabelas. `private.org_role` e `private.can_campaign` são funções com search_path vazio, sem SQL dinâmico não confiável. Membership ativa é requisito. Owner/admin lê organização inteira; member lê diretórios e campanhas atribuídas. Equipe é visível ao gestor ou ao próprio usuário. Assinatura apenas owner/admin; alterações de plano reais não estão habilitadas. Políticas de escrita não abertas: apenas RPCs autenticadas com validação explícita, chamadas anon revogadas.

Lock de organização serializa checagem de quotas e escrita. Novas campanhas começam em draft; entregas em todo. Transições são validadas. Conclusão de campanha exige entregas approved/published/cancelled. Criadores já usados não podem ser desvinculados de entregas existentes. Prazo da entrega não ultrapassa campanha. SQL usa checks e casts além de Zod no HTTP.

Storage: bucket campaign-assets privado; caminhos organization_id/deliverable_id/arquivo. SELECT exige caminho vinculado à entrega e permissão da campanha. Upload, alteração e remoção não têm policies permissivas. O endpoint de download assinado ainda não foi liberado; nunca produz URL pública.

Evidência: tests/database.test.ts executa as migrações no PostgreSQL embarcado e troca o papel para authenticated/anon. Cobre isolamento de leitura em oito tabelas, escrita/DELETE/RPC indevidos, FKs cruzadas, owner, billing, atribuição/revogação de member e política de objeto Storage. Auth e Storage são estruturas mínimas no harness, sem simular a API externa. Teste completo no Supabase é pendente. `npm run db:test` existe para smoke test do PostgreSQL local e falha fechado se não for loopback:54322/postgres.

P1: convites completos com token aleatório mínimo de 32 bytes, hash SHA-256, expiração, aceite autenticado/e-mail verificado e transação de uso único; convidados por campanha/entrega em tabelas separadas, versões/aprovações e outbox. Não reutilizar membership ampla para brand_reviewer.

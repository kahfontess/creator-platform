# Arquitetura

Monólito modular Next.js App Router + React/TypeScript strict. Landing e bootstrap de páginas no servidor; WorkspaceApp mantém interação de formulário e reconsulta snapshot autorizado após salvar. Radix fornece foco, Escape e semântica de diálogo. Tailwind disponível, CSS de componentes centralizado no tema claro; Lucide para ícones.

```mermaid
flowchart LR
  UI[Interface pt-BR] --> H[Route handlers]
  H --> A[Sessão + membership + Origin + Zod]
  A --> D{Ambiente}
  D -->|DEMO local| J[Transação de arquivo serializada]
  D -->|Supabase| R[RPC transacional + RLS]
  J --> S[Snapshot filtrado]
  R --> S
  S --> UI
```

Não existe API de lista por organization_id livre. O contexto vem da sessão e cookie de org validado, nunca do body de comandos. IDs de registros alheios retornam inexistente/sem acesso. O snapshot não contém e-mails de usuários, hashes ou tokens. Member não recebe assinatura ou equipe inteira e só recebe campanhas atribuídas, entregas, comentários e eventos associados.

Demo: store carrega JSON, executa a função, grava arquivo temporário e renomeia; em exceção não persiste mutação parcial. Uma fila global serializa o processo. Não suporta cluster nem múltiplos processos no mesmo arquivo; E2E usa namespace separado. Cadastro demo tem hash scrypt, sessão opaca com hash no disco e TTL. O botão explorar tem identidade sintética compartilhada, acessível apenas localmente.

Supabase: clientes browser/server separados, SSR por cookies e proxy; cada handler usa getUser e membership. JWT não é tratado como identidade sem validação. Escritas via workspace_command, invocação autenticada de função SECURITY DEFINER com search_path vazio, autorização explícita e lock por organização. Tabelas sem grants de escrita direta. Audit fica na mesma transação.

Billing: interface desacoplada; assinatura canônica fornecida pelo provedor é aplicada por processador transacional idempotente, testado com fake. Adapter SDK sandbox disponível, mas chamadas externas e persistência do webhook Supabase continuam bloqueadas até homologação. Flags de e-mail/IA/Sentry desativadas; nenhuma dependência do core em redes sociais.

Servidor dev escuta loopback. Produção exige banco, rate limiter compartilhado, política CSP final, observabilidade e aprovação. Esta arquitetura está preparada para a próxima validação, não representa certificação ou aceite de piloto.

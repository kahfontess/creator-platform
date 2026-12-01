# Limitações reais

**Estado: demonstração local funcional; P0 para piloto real ainda parcial.**

- Supabase Auth, SSR cookies/refresh, e-mail de confirmação/recuperação e API real de Storage não foram executados por falta de Docker/conta/credenciais. Integração e migrações estão escritas. RLS SQL foi executada em PostgreSQL embarcado, com estruturas Auth/Storage de teste; isso não testa os serviços Supabase completos.
- Webhook externo não é operacional: retorna 503 e não altera assinatura. SDK sandbox e processador idempotente têm testes locais; checkout/consulta/cancelamento externos não foram chamados. Falhas de renovação/faturas e política de grace period precisam de homologação.
- Convites têm estrutura, sem criação/aceite/e-mail. Portal brand_reviewer/creator_guest é P1. Equipe só lista/revoga/reativa membros existentes; não cria pessoas externas.
- Upload desativado. Downloads próprios retornam 503 e alheios 404. Só submissão por link HTTPS; permissões do link externo são responsabilidade da equipe/provedor e não são verificadas automaticamente.
- Persistência JSON demo é para um único processo e dados fictícios, sem criptografia do arquivo. Botão explorar compartilha identidade de seed local. Não usar como autenticação ou banco de produção.
- Limitação auth em memória, global; inadequada para escala. CSP ainda permite inline e precisa de nonce. Nenhum Sentry, e-mail, IA, API social ou analytics externo ativo.
- 17 alertas altos na cadeia dev originados em picomatch, sem versão corrigida no registro na consulta desta sessão. Auditoria de produção sem alertas na execução registrada. Não ignorar os alertas dev no gate de deploy.
- Preços, limites técnicos e textos comerciais são hipóteses. Estado de assinatura demo não é cobrança paga.
- Backup PostgreSQL/Storage, exportação/exclusão, contratos, política de retenção e termos finais ainda pendentes. Avisos de demonstração não equivalem a revisão jurídica ou LGPD integral.
- Fuso fixo America/Sao_Paulo, sem configuração por organização. Arquivamento de marca/criador preserva histórico; campanhas encerram por estados, sem exclusão física. Estados terminais não reabrem nesta versão.
- O código já está no GitHub. A publicação autorizada em 1 dez. 2026 é somente a apresentação estática; a aplicação autenticada segue local. Resultados atuais da apresentação em PRESENTATION.md. Não foi escolhida licença do código.

Veja PROGRESSO para checks realmente executados, falhas corrigidas, cobertura e E2E, sem presumir aprovação de piloto.

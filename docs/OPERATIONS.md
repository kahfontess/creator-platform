# Operação local e futura operação de piloto

Local: `npm run dev`, URL 127.0.0.1:3000. E2E porta3100 e namespace separado. Se a porta estiver ocupada, pare apenas o servidor deste projeto; não mate processos de terceiros. Se mudar a porta, altere APP_URL para a mesma origem: Origin/Host incorretos retornam 403. Se não há Node compatível, verificar `.tooling/node-path.txt` ou CREATOR_NODE_PATH. Segredos nunca aparecem em logs.

Recuperação da demo: parar o servidor antes de copiar `.demo/local/data.json` para backup sob pasta ignorada. Restaurar para outro namespace/checkout local, validar JSON e contagens de organizações/membros/campanhas/entregas, entrar com conta fictícia e comparar painel. Não sobrescrever o único arquivo disponível. O backup/restauração de JSON será documentado por teste; isso não comprova recuperação PostgreSQL.

Smoke executado sobre fixtures sintéticas do E2E: cópia de snapshot e restauração em diretório separado, bytes SHA-256 idênticos e contagens preservadas. Resultado em evidence/backup-smoke.json. Isso valida somente a cópia/restauração do JSON, sem comprovar recuperação de sessão da aplicação nem de PostgreSQL/Storage.

Supabase: migrations com ledger, somente banco local por db:migrate. Backup/restauração do banco e objetos precisa ser ensaiado em desenvolvimento antes de staging. Definir RPO/RTO observados com o responsável; não inventar SLA. Nunca executar restore/reset no banco real durante diagnóstico.

Logs atuais: evento request_failed/INTERNAL_ERROR sem payload; auditoria de mutação na mesma transação com ator UUID e resumo fixo. Não há coleta remota, métricas ou Sentry. Antes de piloto implementar alertas de erro/latência, falha de reconciliação, backup e limites de capacidade, sem e-mail/token/conteúdo em telemetry. Métricas de ativação propostas: organização, primeiro criador/campanha/entrega, entrega publicada e uso semanal; ainda não coletadas.

Privilégios: owner billing, owner/admin diretórios/equipe, member campanhas atribuídas. Revogar via status inactive e confirmar falha no próximo handler/RLS; em incidente invalidar sessões no Auth. Rever acessos e custos mensalmente. Service role futura somente worker mínimo, sem caminho do navegador.

Release: lint/typecheck/test/coverage/build/E2E, auditoria, revisões de segurança/privacidade/billing, backup, plano de rollback e aprovação humana. CI faz checks, sem deploy. Não há host, domínio ou infraestrutura contratada.

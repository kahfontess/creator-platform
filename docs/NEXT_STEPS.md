# Próximos passos

1. Manter demonstração local revisável: README, contas sintéticas, fluxo vertical e evidências. Ver PROGRESSO para resultados finais desta sessão.
2. Fundador disponibilizar ambiente Supabase **de desenvolvimento** (ou instalar Docker/CLI). Preencher configurações localmente, sem compartilhar segredos no chat. Validar Auth SSR/recovery e acesso HTTP/SDK/Storage de A/B.
3. Homologar conta Mercado Pago de teste, definir política comercial e implementar transação durável do webhook. Atualmente fecha com 503; o processador/adapters têm testes, mas a integração não está operacional.
4. Resolver/aceitar formalmente a cadeia de alertas altos de ferramentas, implementar rate limiting compartilhado e CSP final; ensaiar backup/restauração PostgreSQL.
5. Revisão jurídica/privacidade, exportação/exclusão, suporte, custos e critérios do piloto. Só então preparar staging privado para revisão e pedir autorização específica para publicar.
6. P1 somente por decisão posterior: convite completo (hash/TTL/uso único), convidados com escopo, aprovações versionadas, MediaKit. Links/TrendRadar/redes sociais ficam no backlog. Sem scraping, métricas inventadas ou mensagens reais.

Retomada: abrir a pasta deste projeto, ler AGENTS/README/DECISIONS/PROGRESSO/KNOWN_LIMITATIONS, verificar git status e runtime atual. Não assumir que servidores ficaram ativos nem que flags, conta ou dependências mantêm o mesmo estado.

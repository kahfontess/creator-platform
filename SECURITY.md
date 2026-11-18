# Segurança da entrega

Esta versão está liberada para **demonstração local com dados fictícios**. Não afirmamos segurança completa, homologação de clientes ou conformidade LGPD.

- Demo só funciona fora de produção e por flag explícita. Não exponha o servidor local. A autenticação demo, arquivo JSON e rate limiter em memória são para um processo local.
- Supabase: identidade consultada em `getUser`, membership ativa e org cookie validada no servidor. Handlers e RPCs verificam autorização; proxy só atualiza a sessão. RLS aplica filtros de leitura; escrita direta de tabelas foi revogada, inclusive para usuários autenticados. Escritas passam por RPC transacional com verificação de papel/recurso.
- Composite FKs impedem cruzar creator/campaign/brand entre organizações; member só acessa campanhas atribuídas. Owner não pode ser removido pela rotina de equipe. Billing real não está ligado.
- Storage privado, nenhuma política de upload. Download HTTP bloqueado até teste real. Submissões são links HTTPS; podem apontar para serviços externos e não conferem acesso automaticamente.
- CSRF exige Origin e Host configurados. JSON limitado a 32 KB, schemas Zod, consultas SQL parametrizadas, conteúdo renderizado como texto, sem HTML inserido. Cookies demo HttpOnly, SameSite=strict; em Supabase secure em produção, renovação pelo proxy. CSP inicial ainda precisa de nonce antes do piloto.
- Limites em memória: auth 20/min compartilhado, organização 10/min por usuário, comandos 100/min por usuário, webhook 120/min. Para múltiplas instâncias, substituir por armazenamento compartilhado e proteção de borda; o limite global de auth pode afetar usuários legítimos, portanto bloqueia liberação real sem revisão.
- Nenhum segredo real incluído. `.env.local`, tokens, runtime local e dados demo ignorados. Não usar service role no fluxo de usuário. O webhook não faz mutações de assinatura nesta entrega.

Auditoria de dependências: 17 alertas altos de desenvolvimento, derivados de picomatch/GHSA-fc5q-39xc-vjpf, sem versão corrigida disponível na consulta inicial. Produção auditada separadamente. Não fazer deploy até correção ou aceite formal específico do risco pelo titular; não executar `npm audit fix --force` sem análise de regressão.

Reporte falhas ao titular do projeto pelo canal privado já utilizado, incluindo apenas passos de reprodução com dados sintéticos. Não publique PII, arquivos de cliente, tokens ou credenciais. Não foi inventado e-mail de suporte. Procedimento em docs/INCIDENT_RESPONSE.md.

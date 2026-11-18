# Entrega para revisão local · 18/11/2026

**Estado:** demonstração local funcional, persistente e testada; MVP para piloto real ainda parcial. Nenhum push/deploy, conta externa, e-mail real ou cobrança real.

## Diagnóstico e documentos

Workspace verificado: C:\Users\carlo\Documents\Codex\2026-11-17\files-pasted-by-the-user-prompt. Ambiente local Codex desktop em Windows/PowerShell, sem código anterior (apenas work/outputs gerados), sem Docker/psql. Node padrão 20.13.1, npm 10.8.0, pnpm 11.25.0, Git 2.45.1; Node 24.22.1 do runtime local selecionado. VS Code CLI localizado; não foi afirmado que a extensão VS Code foi usada ou que sua janela foi controlada.

Código e documentação registrados em commits locais separados, na branch codex/mvp, com autoria técnica Codex/local e sem remoto. Pacote de código em ../creator-platform-source.zip, sem node_modules, .git, .env.local ou dados demo. Inventário dos 97 arquivos entregues em FILES.md; cópias originais mantêm os espaços de quebra de linha Markdown intencionalmente.

Plano recebido em Downloads após a primeira inspeção, lido integralmente e copiado sem alteração para docs/PLANO_MESTRE.md. Prompt preservado em docs/PROMPT_ORIGINAL.md. Projeto isolado em outputs/creator-platform, sem sobrescrever trabalho anterior. Git local inicializado na branch codex/mvp, sem remoto. Política de licença própria pendente.

## Funcionalidades entregues

- Landing responsiva, login/cadastro/logout demo, onboarding, múltiplas organizações e seleção de organização validada.
- Arquivo local persistente, hash de senha scrypt e tokens de sessão opacos com hash/TTL/cookie HttpOnly; demo bloqueada em produção.
- Marcas e criadores: cadastro, edição, busca, filtros, arquivamento e estados vazios; email opcional validado.
- Campanha: marca, briefing, criadores, responsável, datas, orçamento em centavos, transições e histórico. Entregas vinculadas, prazo, status, submissão HTTPS e comentários internos com autoria.
- Painel calculado por organização: campanhas ativas, entregas pendentes, atrasadas e em revisão; links para itens.
- Equipe existente e papéis, revogação/reativação, proteção do owner, limites no servidor; convite completo permanece P1.
- Assinatura demo com simulação owner; contratos/adapters Mercado Pago e testes, sem cobrança ou webhook de mutação ativo.
- Supabase SSR separado, proxy de refresh, verificações nos handlers, duas migrações SQL, RPCs transacionais, RLS, FKs compostas, bucket privado e uploads/downloads bloqueados até validação real.
- Documentação de arquitetura, banco, segurança, privacidade, operação, incidentes, dependências, limites, próximos passos e gate de deploy. CI só de qualidade, ainda não executado externamente. Workspace e launcher de VS Code preparados.

## Comandos e resultados observados

Os scripts npm usam scripts/run.mjs para escolher Node compatível. Também foram executados diretamente com o Node 24 encontrado; essas chamadas utilizam as mesmas entradas dos scripts npm.

| Comando/checagem | Resultado |
|---|---|
| diagnóstico de node/npm/pnpm/git/docker/psql | versões acima; Docker/psql ausentes; descoberta Git inicial alcançava ancestral inacessível, resolvida inicializando repo novo nesta pasta |
| npm view / instalação npm com cache no workspace | versões atuais consultadas e fixadas; EPERM inicial, restauração limpa concluiu com 499 pacotes; nenhum pacote global alterado |
| primeiro build de scaffold | passou |
| lint, TypeScript strict | passaram após corrigir JSX e warnings de configuração/navegação |
| Vitest + Testing Library + PostgreSQL embarcado | **42 testes passaram**, quatro arquivos; inclui 13 testes SQL/RLS |
| cobertura v8 final medida | statements 75,21%; branches 70,35%; functions 82,75%; lines 77,72%, nos módulos configurados (não cobertura global do app) |
| build final Next.js 16.4.6 | passou; onboarding marcado dinâmico para não exigir credenciais durante prerender; 12 páginas geradas e rotas privadas dinâmicas |
| npm run e2e final | **3 passed (21,7 s)**, Chrome; .last-run status passed, failedTests vazio; servidor isolado gerenciado por IPC |
| npm audit --omit=dev | zero alertas na execução salva em evidence/audit-production.json |
| auditoria completa | 17 altos de ferramentas, cadeia picomatch; sem fix disponível no registro consultado; bloqueio de deploy documentado |
| db:test em PostgreSQL local | bloqueado: conexão local indisponível; nenhuma migração executada em banco remoto/real |
| backup JSON sintético | cópia/restauração com bytes e contagens iguais; PostgreSQL/Storage restore não testado |
| interface HTTP | dev serviu em 127.0.0.1:3000; E2E em 127.0.0.1:3100; capturas desktop/mobile revisadas; sem overflow global em 375 px |

## Falhas encontradas e corrigidas

Restauração de dependências com permissões/arquivos incompletos no Windows; fechamento ausente em JSX; warnings ESLint; sintaxe SQL de CASE em condição; forma de import CJS do loader de ambiente; validação de URL vazia que lançava erro; validação de prazo ao editar campanha; onboarding sendo prerenderizado sem Supabase; rótulo acessível absoluto da tabela escapando do scroll; ausência de botão explícito para fechar menu móvel; encerramento padrão Playwright Windows. Os testes apontaram as falhas, elas não foram ocultadas.

## Evidência de fluxo e isolamento

E2E 1 cria conta e organização vazias, marca, creator, campanha, avança estado, cria três entregas e valida KPIs 01 ativa/03 pendentes/01 atrasada; recarrega, sai e entra novamente preservando os dados. E2E 2 cria contas e dados equivalentes A/B, tenta salvar/arquivar por IDs alheios nas quatro entidades, trocar organização, abrir páginas alheias, baixar arquivo alheio e usar método DELETE; acesso negado/registro indisponível sem revelar dados. E2E 3 valida demo, diálogo/Escape, menu e layout desktop/375 px. Capturas em evidence/landing-desktop.png, landing-mobile.png, dashboard-desktop.png e dashboard-mobile.png.

SQL/PGlite executa políticas reais de oito tabelas, rejeita UPDATE/DELETE diretos e RPC cross-tenant, mistura de FK, billing/owner adulterados, anon e acesso de Storage alheio; valida atribuição e revogação de member. O harness não fornece Auth/Storage HTTP do Supabase; esses testes e recuperação/refresh reais permanecem bloqueados por ambiente.

## Pendências e próxima etapa

Supabase de desenvolvimento e seus testes HTTP/SDK/Auth/Storage; persistência transacional e homologação sandbox Mercado Pago; correção/aceite de risco de dependências dev; rate limiting compartilhado e CSP com nonce; backup/restore de banco e objetos; exportação/exclusão, retenção e revisão jurídica; aprovação explícita para qualquer remoto/staging/deploy. Próxima etapa técnica: configurar Supabase dev e executar os testes reais indicados, mantendo uploads e cobrança desligados. Ver KNOWN_LIMITATIONS e NEXT_STEPS. Não iniciar P1 sem decisão do fundador.

# Decisões · 17/11/2026

- D01: execução local no Codex desktop/Windows, não extensão VS Code nem Cloud. Workspace original sem código; projeto em outputs/creator-platform para preservar as pastas geradas e fornecer entrega local organizada.
- D02: plano mestre recebido em Downloads e preservado integralmente em PLANO_MESTRE.md. Prompt operacional preservado em PROMPT_ORIGINAL.md. Nenhuma divergência material; P1 permanece posterior.
- D03: npm, lockfile e Node 24.22.1 já disponível no runtime Codex. Node global 20.13.1 é insuficiente para Supabase e Vitest atuais. Nenhuma instalação global alterada.
- D04: sem Docker/psql e sem conta/credenciais externas. Demo explícita com persistência no servidor local, desativada em produção. Supabase SSR, migrações e testes de banco serão preparados; não alegar validação RLS sem execução.
- D05: convites completos são P1 permitido pelo prompt; esquema seguro preparado, sem envio. Upload permanece bloqueado até testes reais de Storage. Apenas links HTTPS inicialmente.
- D06: preços e quotas são hipóteses do plano, não oferta comercial. Billing demo não cobra; Mercado Pago e deploy dependem de configuração e revisão posterior.
- D07: código privado, sem arquivo de licença até decisão do titular. Documentação jurídica é checklist pendente de revisão, sem alegar conformidade LGPD.
- D08 (18/11): PostgreSQL embarcado PGlite executa as migrações e RLS com bootstrap mínimo de Auth/Storage, sem Docker. Não equivale aos serviços Supabase. Testes locais de HTTP usam demo isolada e fixtures A/B.
- D09 (18/11): Playwright no Windows ficou preso no encerramento padrão da árvore de processos. O comando e2e agora controla um processo de servidor por IPC, sem taskkill; o worker usa a API interna do Next 16.4.6 verificada na instalação. Revalidar scripts/test-server.mjs ao atualizar Next. O processo de teste encerra o servidor e produz .last-run com status passed.
- D10 (18/11): instalação inicial sofreu EPERM e uma reconstituição de node_modules ficou incompleta. O diretório gerado foi preservado em work/node_modules-incomplete após validar os caminhos absolutos; instalação limpa no diretório novo concluiu. Nenhum arquivo ou dado preexistente foi apagado.

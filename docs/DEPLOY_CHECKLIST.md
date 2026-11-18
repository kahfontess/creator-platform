# Gate de staging/piloto — pendente

**Nenhum push ou deploy autorizado/executado.** Revisar cada item com evidência antes da aprovação final.

- [ ] Plano mestre e escopo P0 revisados pelo fundador; convites/portal/MediaKit fora desta liberação.
- [ ] Supabase dev: signup, confirmação, refresh, recuperação, logout e revogação testados; RLS via SDK/API de dois usuários validada além do SQL embarcado.
- [ ] Storage real com upload/tipo/tamanho/conteúdo, expiração de URL e IDOR aprovado, ou funcionalidade totalmente desativada e aceita no escopo.
- [ ] Webhook sandbox transacional/idempotente, reconciliação e cancelamento homologados; estado/limites no servidor; nenhuma credencial live.
- [ ] Quotas, trial, grace period, preço, cancelamento, exportação e retenção aprovados; não vender capacidade hipotética como validada.
- [ ] Rate limit compartilhado, proteção de auth em borda, CSP nonce e HTTPS/cookies avaliados.
- [ ] Auditoria sem alta/crítica ou aceite formal específico, fundamentado e registrado pelo titular. Existem 17 alertas dev nesta entrega.
- [ ] Secret scan do conteúdo versionado, `.env.local` ausente do pacote/Git, ambientes separados e chaves mínimas.
- [ ] Backup de banco e arquivos restaurado em ambiente separado; RPO/RTO medidos, versão e migração compatíveis com rollback.
- [ ] Política e termos aprovados por responsável jurídico, DPA/transferências, canal de titulares/suporte, plano de incidente e responsável por atendimento.
- [ ] Logs/alertas/limites sem PII desnecessária, retenção e custos monitorados.
- [ ] lint/typecheck/tests/build/E2E sobre a exata versão a publicar; revisar evidências responsivas e acessibilidade.
- [ ] Host comercial permitido, DNS e domínio decididos e autorizados; nenhuma criação automática.
- [ ] Revisão final do diff e autorização explícita de push/staging/produção/audiência/custos. O pipeline desta entrega não publica.

Rollback proposto: bloquear novas mutações, preservar evidências, voltar código à versão validada compatível com o esquema, restaurar backup apenas em ambiente de recuperação quando necessário, validar isolamento/contagens, revisar impacto e só então reabrir acesso. Não desfazer migração destrutivamente sem revisão.

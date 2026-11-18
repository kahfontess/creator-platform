# Cobrança: estado real

Interface navegável e simulação de plano para owner local. Nenhuma cobrança foi feita. A simulação fica desativada no caminho Supabase/produção e não altera estado financeiro externo.

BillingProvider define checkout, consulta, cancelamento, validação e reconciliação. MercadoPagoSandbox usa SDK oficial, só admite TEST- com BILLING_MODE=mercadopago_sandbox e ambiente fora de produção. Essa guarda é conservadora; se a conta sandbox exigir fluxo diferente, revisar a documentação e obter autorização, sem remover a guarda para aceitar credenciais live.

Assinatura do webhook verificada pelo WebhookSignatureValidator do SDK, HMAC, comparação em tempo constante e tolerância de 300 segundos. Eventos do tipo esperado e associação da assinatura deverão ser conferidos ao implementar a transação final; o body nunca dita status/organização/plano.

processBillingEvent consulta o estado canônico no provider, exige vínculo por external_subscription_id e organization_id, rejeita timestamp inválido, ignora estado canônico antigo e registra evento único. Testes cobrem pendente, ativo, cancelado, pausado, inadimplente, repetição, ordem e assinatura falsa/expirada. O caller deve colocar esse processamento e o registro do evento em **uma transação durável**; a implementação de webhook Supabase ainda está pendente.

O handler `/api/billing/webhook` retorna 503 quando desligado. Com configuração sandbox e HMAC válido, continua retornando 503, sem mutação, até homologação. Isso é uma limitação deliberada e visível; não representa um webhook operacional. Não há endpoint de checkout ligado na interface.

Pendências de integração: conta de teste autorizada; prova de modo de teste; política de trial/carência/cancelamento; plano e valores validados; binding criado no servidor; webhook de staging autorizado; reconciliação incluindo faturas/pagamentos para falhas de renovação; transação de idempotência no banco; retry monitorado; testes reais e procedimento de cancelamento/exportação. Não mapear somente preapproval authorized para receita paga sem verificar a política de cobrança.

Fontes consultadas antes do adapter: [Webhooks](https://www.mercadopago.com.br/developers/pt/docs/iset/additional-content/your-integrations/notifications/webhooks), [API Assinaturas](https://www.mercadopago.com.br/developers/pt/reference/online-payments/subscriptions/overview), [gerenciamento](https://www.mercadopago.com.br/developers/pt/docs/subscriptions/subscription-management). Revalidar antes da homologação.

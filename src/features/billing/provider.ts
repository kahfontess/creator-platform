import 'server-only';
import { MercadoPagoConfig, PreApproval, WebhookSignatureValidator } from 'mercadopago';
import { AppError } from '@/domain/rules';
import type { Database, Subscription } from '@/domain/model';
export interface ProviderSubscription {
  id: string;
  organization_id: string;
  status: Subscription['status'];
  updated_at: string;
}
export interface BillingProvider {
  createCheckoutSession(input: {
    organization_id: string;
    plan: 'studio' | 'agency';
    email: string;
    return_url: string;
    idempotency_key: string;
  }): Promise<{ id: string; url: string }>;
  getSubscription(id: string): Promise<ProviderSubscription>;
  cancelSubscription(id: string): Promise<void>;
  validateWebhook(input: {
    signature: string | null;
    requestId: string | null;
    dataId: string | null;
  }): void;
  reconcileSubscription(id: string): Promise<ProviderSubscription>;
}
export function validateWebhook(
  secret: string,
  input: { signature: string | null; requestId: string | null; dataId: string | null },
) {
  if (!input.dataId || !input.requestId || secret.length < 32)
    throw new AppError('Assinatura inválida.', 401);
  try {
    WebhookSignatureValidator.validate({
      xSignature: input.signature,
      xRequestId: input.requestId,
      dataId: input.dataId,
      secret,
      toleranceSeconds: 300,
    });
  } catch {
    throw new AppError('Assinatura inválida.', 401);
  }
}
export class MercadoPagoSandbox implements BillingProvider {
  private api: PreApproval;
  constructor(
    private secret: string,
    token: string,
  ) {
    if (
      process.env.NODE_ENV === 'production' ||
      process.env.BILLING_MODE !== 'mercadopago_sandbox' ||
      !token.startsWith('TEST-')
    )
      throw new AppError('Adapter sandbox desativado. Credenciais live são rejeitadas.', 503);
    this.api = new PreApproval(
      new MercadoPagoConfig({ accessToken: token, options: { timeout: 5000 } }),
    );
  }
  async createCheckoutSession(input: {
    organization_id: string;
    plan: 'studio' | 'agency';
    email: string;
    return_url: string;
    idempotency_key: string;
  }) {
    const result = await this.api.create({
      body: {
        reason: `Creator Platform ${input.plan} · TESTE`,
        external_reference: input.organization_id,
        payer_email: input.email,
        back_url: input.return_url,
        status: 'pending',
        auto_recurring: {
          frequency: 1,
          frequency_type: 'months',
          transaction_amount: input.plan === 'studio' ? 249 : 599,
          currency_id: 'BRL',
        },
      },
      requestOptions: { idempotencyKey: input.idempotency_key },
    });
    if (!result.id || !result.init_point) throw new AppError('Checkout sandbox indisponível.', 502);
    return { id: result.id, url: result.init_point };
  }
  async getSubscription(id: string): Promise<ProviderSubscription> {
    const r = await this.api.get({ id });
    if (!r.id || !r.external_reference || !r.last_modified)
      throw new AppError('Assinatura incompleta.', 502);
    const statuses: Record<string, Subscription['status']> = {
      pending: 'trialing',
      authorized: 'active',
      paused: 'paused',
      cancelled: 'cancelled',
    };
    if (!r.status || !statuses[r.status]) throw new AppError('Status não reconhecido.', 502);
    return {
      id: r.id,
      organization_id: r.external_reference,
      status: statuses[r.status],
      updated_at: r.last_modified,
    };
  }
  async cancelSubscription(id: string) {
    await this.api.update({ id, body: { status: 'cancelled' } });
  }
  validateWebhook(input: {
    signature: string | null;
    requestId: string | null;
    dataId: string | null;
  }) {
    validateWebhook(this.secret, input);
  }
  reconcileSubscription(id: string) {
    return this.getSubscription(id);
  }
}
// The HTTP body never supplies commercial status. The provider's canonical state is authoritative.
// Caller must execute this inside one durable transaction/row lock; demo store provides that boundary.
export async function processBillingEvent(
  db: Database,
  event: { id: string; subscription_id: string },
  provider: BillingProvider,
) {
  if (
    db.webhook_events.some((e) => e.provider === 'mercadopago' && e.external_event_id === event.id)
  )
    return 'duplicate';
  const canonical = await provider.reconcileSubscription(event.subscription_id);
  const sub = db.subscriptions.find(
    (s) =>
      s.external_subscription_id === canonical.id &&
      s.organization_id === canonical.organization_id,
  );
  if (!sub) throw new AppError('Assinatura não encontrada.', 404);
  if (!Number.isFinite(Date.parse(canonical.updated_at)))
    throw new AppError('Estado do provedor inválido.', 502);
  const stale = Date.parse(canonical.updated_at) < Date.parse(sub.updated_at);
  if (!stale) {
    sub.status = canonical.status;
    sub.updated_at = canonical.updated_at;
  }
  const result = stale ? 'stale' : 'processed';
  db.webhook_events.push({
    provider: 'mercadopago',
    external_event_id: event.id,
    processed_at: new Date().toISOString(),
    result,
  });
  return result;
}

import { beforeEach, expect, it } from 'vitest';
import { createHmac } from 'node:crypto';
import {
  processBillingEvent,
  validateWebhook,
  MercadoPagoSandbox,
  type BillingProvider,
  type ProviderSubscription,
} from '@/features/billing/provider';
import { seed } from '@/server/repositories/demo-store';
let db = seed();
beforeEach(() => {
  db = seed();
  db.subscriptions[0].external_subscription_id = 'test-sub';
  db.subscriptions[0].updated_at = '2026-01-01T00:00:00Z';
});
const provider = (
  status: ProviderSubscription['status'],
  date = '2026-11-17T12:00:00Z',
): BillingProvider => ({
  getSubscription: async () => ({
    id: 'test-sub',
    organization_id: db.organizations[0].id,
    status,
    updated_at: date,
  }),
  reconcileSubscription: async () => ({
    id: 'test-sub',
    organization_id: db.organizations[0].id,
    status,
    updated_at: date,
  }),
  createCheckoutSession: async () => ({ id: 'demo', url: 'https://example.com' }),
  cancelSubscription: async () => {},
  validateWebhook: () => {},
});
for (const status of ['trialing', 'active', 'cancelled', 'paused', 'past_due'] as const)
  it(`reconciles canonical ${status} without trusting request status`, async () => {
    await processBillingEvent(db, { id: 'one', subscription_id: 'test-sub' }, provider(status));
    expect(db.subscriptions[0].status).toBe(status);
  });
it('deduplicates events and ignores older canonical states', async () => {
  expect(
    await processBillingEvent(db, { id: 'one', subscription_id: 'test-sub' }, provider('active')),
  ).toBe('processed');
  expect(
    await processBillingEvent(
      db,
      { id: 'one', subscription_id: 'test-sub' },
      provider('cancelled'),
    ),
  ).toBe('duplicate');
  expect(
    await processBillingEvent(
      db,
      { id: 'two', subscription_id: 'test-sub' },
      provider('trialing', '2026-01-02T00:00:00Z'),
    ),
  ).toBe('stale');
  expect(db.subscriptions[0].status).toBe('active');
  expect(db.webhook_events).toHaveLength(2);
});
it('validates HMAC using the official SDK and rejects replay/forgery', () => {
  const secret = 'synthetic-webhook-secret-32-characters-only';
  const ts = String(Math.floor(Date.now() / 1000));
  const v = createHmac('sha256', secret).update(`id:abc;request-id:req-1;ts:${ts};`).digest('hex');
  const input = { signature: `ts=${ts},v1=${v}`, requestId: 'req-1', dataId: 'abc' };
  expect(() => validateWebhook(secret, input)).not.toThrow();
  expect(() => validateWebhook(secret, { ...input, dataId: 'other' })).toThrow();
  expect(() => validateWebhook(secret, { ...input, signature: `ts=1,v1=${v}` })).toThrow();
  expect(() => validateWebhook(secret, { ...input, signature: null })).toThrow();
});
it('rejects live credentials before any network call', () => {
  expect(() => new MercadoPagoSandbox('synthetic-secret', 'APP_USR-example')).toThrow();
});

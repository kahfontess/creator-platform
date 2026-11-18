import { NextResponse, type NextRequest } from 'next/server';
import { validateWebhook } from '@/features/billing/provider';
import { failure, limit } from '@/server/http';
export async function POST(request: NextRequest) {
  try {
    limit('billing-webhook', 120);
    const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;
    if (
      !secret ||
      process.env.BILLING_MODE !== 'mercadopago_sandbox' ||
      process.env.NODE_ENV === 'production'
    )
      return NextResponse.json(
        { error: 'Webhook sandbox não configurado. Nenhuma assinatura alterada.' },
        { status: 503 },
      );
    validateWebhook(secret, {
      signature: request.headers.get('x-signature'),
      requestId: request.headers.get('x-request-id'),
      dataId: request.nextUrl.searchParams.get('data.id'),
    });
    // Fail closed until the sandbox account and durable service transaction are validated together.
    return NextResponse.json(
      {
        error:
          'Assinatura validada; processamento sandbox aguarda homologação e persistência transacional. Nenhuma assinatura alterada.',
      },
      { status: 503 },
    );
  } catch (e) {
    return failure(e);
  }
}

import "server-only";
import { Cashfree, CFEnvironment } from "cashfree-pg";

/**
 * Server-only Cashfree client (cashfree-pg v5).
 * Credentials never reach the browser; the client SDK only ever
 * receives a short-lived payment_session_id.
 */
function getClient(): Cashfree {
  const { CASHFREE_CLIENT_ID, CASHFREE_CLIENT_SECRET, CASHFREE_ENV } = process.env;
  if (!CASHFREE_CLIENT_ID || !CASHFREE_CLIENT_SECRET) {
    throw new Error(
      "Cashfree credentials missing. Set CASHFREE_CLIENT_ID and CASHFREE_CLIENT_SECRET in .env"
    );
  }
  const env = CASHFREE_ENV === "production" ? CFEnvironment.PRODUCTION : CFEnvironment.SANDBOX;
  return new Cashfree(env, CASHFREE_CLIENT_ID, CASHFREE_CLIENT_SECRET);
}

export type CreateCfOrderInput = {
  orderNumber: string; // our unique order number → Cashfree order_id
  amountPaise: number;
  customer: { id: string; name: string; email: string; phone: string };
  returnUrl: string;
  notifyUrl?: string;
};

export async function createCashfreeOrder(input: CreateCfOrderInput) {
  const cf = getClient();
  const response = await cf.PGCreateOrder({
    order_id: input.orderNumber,
    // Cashfree expects rupees with paise as decimals
    order_amount: Number((input.amountPaise / 100).toFixed(2)),
    order_currency: "INR",
    customer_details: {
      customer_id: input.customer.id,
      customer_name: input.customer.name,
      customer_email: input.customer.email,
      customer_phone: input.customer.phone,
    },
    order_meta: {
      return_url: input.returnUrl,
      ...(input.notifyUrl ? { notify_url: input.notifyUrl } : {}),
    },
    order_note: "NuNuz order",
  });
  return response.data; // { cf_order_id, payment_session_id, order_status, ... }
}

/** Fetch order status straight from Cashfree — the source of truth. */
export async function fetchCashfreeOrder(orderNumber: string) {
  const cf = getClient();
  const response = await cf.PGFetchOrder(orderNumber);
  return response.data; // order_status: ACTIVE | PAID | EXPIRED | TERMINATED ...
}

/** All payment attempts for an order (used for verification + retry). */
export async function fetchCashfreePayments(orderNumber: string) {
  const cf = getClient();
  const response = await cf.PGOrderFetchPayments(orderNumber);
  return response.data ?? [];
}

export async function createCashfreeRefund(params: {
  orderNumber: string;
  refundId: string;
  amountPaise: number;
  note?: string;
}) {
  const cf = getClient();
  const response = await cf.PGOrderCreateRefund(params.orderNumber, {
    refund_id: params.refundId,
    refund_amount: Number((params.amountPaise / 100).toFixed(2)),
    refund_note: params.note ?? "NuNuz refund",
  });
  return response.data;
}

/**
 * Verifies the x-webhook-signature header against the RAW request body.
 * Throws if the signature is invalid — callers must reject the webhook.
 */
export function verifyWebhookSignature(signature: string, rawBody: string, timestamp: string) {
  const cf = getClient();
  return cf.PGVerifyWebhookSignature(signature, rawBody, timestamp);
}

/** Map Cashfree payment_status → our PaymentStatus enum values. */
export function mapCfPaymentStatus(
  cfStatus: string | undefined
): "SUCCESS" | "FAILED" | "PENDING" | "CANCELLED" | "USER_DROPPED" {
  switch ((cfStatus ?? "").toUpperCase()) {
    case "SUCCESS":
      return "SUCCESS";
    case "FAILED":
      return "FAILED";
    case "CANCELLED":
      return "CANCELLED";
    case "USER_DROPPED":
      return "USER_DROPPED";
    default:
      return "PENDING";
  }
}

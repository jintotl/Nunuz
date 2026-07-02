import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { verifyWebhookSignature } from "@/lib/cashfree";
import { reconcileOrderPayment } from "@/lib/orders";

/**
 * Cashfree webhook receiver.
 * 1. Signature is verified against the RAW body (never the parsed JSON).
 * 2. Events are stored with an idempotency hash → replayed webhooks are ignored.
 * 3. Order/payment state is reconciled from Cashfree's API, not from the payload,
 *    so a forged-but-somehow-valid payload still can't set a false status.
 */
export async function POST(req: Request) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-webhook-signature") ?? "";
  const timestamp = req.headers.get("x-webhook-timestamp") ?? "";

  if (!signature || !timestamp) {
    return NextResponse.json({ error: "Missing signature headers" }, { status: 400 });
  }

  // Reject stale deliveries (> 10 min) to blunt replay attacks
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(Date.now() - ts * (timestamp.length > 10 ? 1 : 1000)) > 10 * 60 * 1000) {
    return NextResponse.json({ error: "Stale webhook" }, { status: 400 });
  }

  try {
    verifyWebhookSignature(signature, rawBody, timestamp);
  } catch {
    console.warn("[webhook] invalid signature rejected");
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const idempotency = crypto.createHash("sha256").update(signature + timestamp).digest("hex");

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const eventType = String((payload as { type?: string }).type ?? "UNKNOWN");

  // Store first (audit trail). Unique constraint = replay protection.
  let eventId: string;
  try {
    const event = await prisma.webhookEvent.create({
      data: { eventType, signature, idempotency, payload: payload as object },
    });
    eventId = event.id;
  } catch {
    // Duplicate delivery — acknowledge so Cashfree stops retrying
    return NextResponse.json({ ok: true, duplicate: true });
  }

  try {
    const data = (payload as { data?: { order?: { order_id?: string } } }).data;
    const orderNumber = data?.order?.order_id;
    if (orderNumber) {
      await reconcileOrderPayment(orderNumber);
    }
    await prisma.webhookEvent.update({ where: { id: eventId }, data: { processed: true } });
  } catch (err) {
    await prisma.webhookEvent.update({
      where: { id: eventId },
      data: { error: err instanceof Error ? err.message : "processing failed" },
    });
    // Still return 200: the event is stored and can be re-processed later.
  }

  return NextResponse.json({ ok: true });
}

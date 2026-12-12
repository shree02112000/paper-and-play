import crypto from "node:crypto";
import { z } from "zod";
import { db } from "@/lib/db";
import { handle, ok, parse, requireUser, HttpError } from "@/lib/api";

const Body = z.object({ orderId: z.string(), razorpay_order_id: z.string(), razorpay_payment_id: z.string(), razorpay_signature: z.string() });
export const POST = handle(async (req: Request) => {
  const u = await requireUser();
  const b = await parse(req, Body);
  const order = db.get("orders", b.orderId);
  if (!order || order.userId !== u.id || order.payment.orderRef !== b.razorpay_order_id) throw new HttpError(404, "Order not found");
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "").update(`${b.razorpay_order_id}|${b.razorpay_payment_id}`).digest("hex");
  const valid = expected.length === b.razorpay_signature.length && crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(b.razorpay_signature));
  if (!valid) throw new HttpError(400, "Payment verification failed");
  return ok({ order: db.update("orders", order.id, { status: "paid", payment: { ...order.payment, ref: b.razorpay_payment_id } }) });
});

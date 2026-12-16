import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) return NextResponse.json({ error: "Payment verification is not configured." }, { status: 503 });

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await request.json();
    if (![razorpay_order_id, razorpay_payment_id, razorpay_signature].every((v) => typeof v === "string" && v.length > 0)) {
      return NextResponse.json({ verified: false, error: "Missing payment details." }, { status: 400 });
    }

    const expected = createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const suppliedBuffer = Buffer.from(razorpay_signature, "hex");
    const expectedBuffer = Buffer.from(expected, "hex");
    const verified = suppliedBuffer.length === expectedBuffer.length && timingSafeEqual(suppliedBuffer, expectedBuffer);

    if (!verified) return NextResponse.json({ verified: false }, { status: 400 });
    return NextResponse.json({ verified: true, paymentId: razorpay_payment_id });
  } catch {
    return NextResponse.json({ verified: false, error: "Unable to verify payment." }, { status: 500 });
  }
}

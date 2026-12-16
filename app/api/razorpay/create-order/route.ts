import {asset} from "../assets";
import { NextResponse } from "next/server";
import Razorpay from "razorpay";

const CATALOG: Record<number, { name: string; price: number }> = {
  1: { name: "The Creator Reel Vault", price: 499 },
  2: { name: "Instagram Brand Kit", price: 349 },
  3: { name: "The AI Prompt Library", price: 299 },
  4: { name: "Social Media Launch Kit", price: 799 },
  5: { name: "Minimal Business Planner", price: 249 },
  6: { name: "Reels Cover Studio", price: 199 }
};

export async function POST(request: Request) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return NextResponse.json({ error: "Razorpay is not configured yet." }, { status: 503 });
    }

    const body = await request.json();
    const ids: number[] = Array.isArray(body.productIds)
      ? Array.from(new Set<number>((body.productIds as unknown[]).map((value) => Number(value))))
      : [];
    if (!ids.length || ids.some((id: number) => !CATALOG[id])) {
      return NextResponse.json({ error: "Please select valid products." }, { status: 400 });
    }

    if(ids.some(id=>!asset(id))) return NextResponse.json({error:"These downloads are not available yet."},{status:503});
    await Promise.all(ids.map(async id=>{const file=await fetch(asset(id)!,{method:"HEAD",cache:"no-store",signal:AbortSignal.timeout(6000)}); if(!file.ok || file.headers.get("content-type")?.includes("text/html")) throw Error("Unavailable");}));
    const total = ids.reduce((sum: number, id: number) => sum + CATALOG[id].price, 0);
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await razorpay.orders.create({
      amount: total * 100,
      currency: "INR",
      receipt: `dn_${Date.now()}`,
      notes: { product_ids: ids.join(","), source: "DesignNest" }
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId
    });
  } catch {
    return NextResponse.json({ error: "Unable to create payment order." }, { status: 500 });
  }
}

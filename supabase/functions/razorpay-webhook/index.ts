import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  try {
    const bodyText = await req.text();
    const signature = req.headers.get("x-razorpay-signature");

    if (!signature) {
      return new Response("Missing signature", { status: 400 });
    }

    const webhookSecret = Deno.env.get("RAZORPAY_WEBHOOK_SECRET");
    if (!webhookSecret) {
      return new Error("Webhook secret not configured");
    }

    // 🔐 Verify Razorpay signature
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(webhookSecret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );

    const signed = await crypto.subtle.sign(
      "HMAC",
      key,
      new TextEncoder().encode(bodyText)
    );

    const expectedSignature = Array.from(new Uint8Array(signed))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

    if (expectedSignature !== signature) {
      return new Response("Invalid signature", { status: 401 });
    }

    const payload = JSON.parse(bodyText);

    if (payload.event === "payment.captured") {
      const payment = payload.payload.payment.entity;

      console.log("✅ Payment verified:", {
        paymentId: payment.id,
        orderId: payment.order_id,
        amount: payment.amount,
      });

      // 👉 Step 4 will update DB here
    }

    return new Response(
      JSON.stringify({ received: true }),
      { status: 200 }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: String(err) }),
      {

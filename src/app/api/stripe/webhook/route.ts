import type Stripe from "stripe";

import { stripe } from "@/lib/sklep";
import { oznaczOplacone, zamowieniePoTokenie } from "@/server/zamowienia";

/**
 * Powiadomienia Stripe o płatnościach.
 *
 * Adres do wpisania w panelu Stripe: https://lukaszdobija.pl/api/stripe/webhook
 * Zdarzenia: checkout.session.completed, checkout.session.async_payment_succeeded.
 */
export async function POST(request: Request) {
  const sekret = process.env.STRIPE_WEBHOOK_SECRET;
  const podpis = request.headers.get("stripe-signature");
  if (!sekret || !podpis || !process.env.STRIPE_SECRET_KEY) {
    return new Response("Brak konfiguracji", { status: 400 });
  }

  let zdarzenie: Stripe.Event;
  try {
    // Podpis liczy się z surowej treści, dlatego nie wolno jej wcześniej parsować.
    zdarzenie = await stripe().webhooks.constructEventAsync(await request.text(), podpis, sekret);
  } catch {
    return new Response("Nieprawidłowy podpis", { status: 400 });
  }

  if (
    zdarzenie.type !== "checkout.session.completed" &&
    zdarzenie.type !== "checkout.session.async_payment_succeeded"
  ) {
    return Response.json({ pominiete: true });
  }

  const sesja = zdarzenie.data.object;
  const token = sesja.metadata?.ldZamowienie;
  // Brak klucza = płatność z innego sklepu na tym samym koncie Stripe.
  if (!token || sesja.payment_status !== "paid") return Response.json({ pominiete: true });

  try {
    const zamowienie = await zamowieniePoTokenie(token);
    if (!zamowienie) return Response.json({ pominiete: true });
    const gotowe = await oznaczOplacone(
      zamowienie.id,
      typeof sesja.payment_intent === "string" ? sesja.payment_intent : sesja.payment_intent?.id,
    );
    // Poczta nie zadziałała: 500 każe Stripe ponowić, a z nim wysyłkę e-booka.
    if (!gotowe) return new Response("E-book nie został wysłany", { status: 500 });
  } catch (e) {
    console.error("Stripe: powiadomienie nie zostało zapisane.", e);
    // 500 = Stripe ponowi próbę później.
    return new Response("Błąd przetwarzania", { status: 500 });
  }
  return Response.json({ ok: true });
}

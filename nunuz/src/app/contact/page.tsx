import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Questions about an order, sizing or gifting? The NuNuz team replies within a day.",
};

const faqs = [
  ["How long does delivery take?", "Metro cities: 2–4 days. Everywhere else in India: 4–7 days. You'll get tracking as soon as it ships."],
  ["What's your return policy?", "7-day easy returns on unworn items with tags. Refunds go back to the original payment method in 5–7 business days."],
  ["Which payment methods do you accept?", "UPI, credit & debit cards, net banking and wallets via Cashfree — plus Cash on Delivery."],
  ["How do I pick the right size?", "Each product lists age-based sizing. When between sizes, size up — babies grow like weeds."],
];

export default function ContactPage() {
  return (
    <div className="container-nz max-w-5xl py-12">
      <header className="mb-10 text-center">
        <p className="eyebrow">We&apos;re all ears</p>
        <h1 className="font-display text-4xl font-extrabold">Say hello 👋</h1>
        <p className="mx-auto mt-2 max-w-xl text-ink-soft">
          Order help, sizing advice, gift ideas or just baby photos you&apos;re proud of — we reply within one
          working day.
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <ContactForm />
        <aside className="space-y-4">
          <div className="card-nz bg-sun-soft/60 p-6 text-sm">
            <h2 className="font-display text-lg font-bold">Reach us directly</h2>
            <ul className="mt-3 space-y-2 text-ink-soft">
              <li>📧 hello@nunuz.in</li>
              <li>📱 WhatsApp: +91 90000 00000</li>
              <li>🕘 Mon–Sat, 9am–7pm IST</li>
            </ul>
          </div>
          <div className="card-nz bg-sky-soft/60 p-6 text-sm">
            <h2 className="font-display text-lg font-bold">Track an order</h2>
            <p className="mt-2 text-ink-soft">
              Open the link in your confirmation email, or message us your order number (it starts with
              <span className="font-semibold"> NZ-</span>).
            </p>
          </div>
        </aside>
      </div>

      <section className="mt-14">
        <h2 className="mb-5 text-center font-display text-2xl font-extrabold">Quick answers</h2>
        <div className="mx-auto max-w-3xl space-y-3">
          {faqs.map(([q, a]) => (
            <details key={q} className="card-nz group p-5">
              <summary className="cursor-pointer list-none font-display font-bold text-ink marker:hidden">
                {q}
              </summary>
              <p className="mt-2 text-sm text-ink-soft">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}

import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout-form";

export const metadata: Metadata = { title: "Checkout" };

export default function CheckoutPage() {
  return (
    <div className="container-nz py-10">
      <h1 className="mb-8 font-display text-3xl font-extrabold">Almost there ✨</h1>
      <CheckoutForm />
    </div>
  );
}

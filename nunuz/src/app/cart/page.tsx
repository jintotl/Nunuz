import type { Metadata } from "next";
import { CartView } from "@/components/cart-view";

export const metadata: Metadata = { title: "Your basket" };

export default function CartPage() {
  return (
    <div className="container-nz py-10">
      <h1 className="mb-8 font-display text-3xl font-extrabold">Your basket 🧺</h1>
      <CartView />
    </div>
  );
}

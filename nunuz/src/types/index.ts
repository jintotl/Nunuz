export type CartItem = {
  productId: string;
  slug: string;
  name: string;
  emoji: string;
  tint: string;
  pricePaise: number;
  size?: string;
  color?: string;
  quantity: number;
};

export type CheckoutPayload = {
  items: { productId: string; quantity: number; size?: string; color?: string }[];
  paymentMethod: "CASHFREE" | "COD";
  customer: { name: string; email: string; phone: string };
  address: { line: string; city: string; state: string; pincode: string };
  giftMessage?: string;
  couponCode?: string;
};

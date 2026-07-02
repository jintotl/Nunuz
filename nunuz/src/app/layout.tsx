import type { Metadata } from "next";
import { Baloo_2, Poppins } from "next/font/google";
import { Toaster } from "react-hot-toast";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import "./globals.css";

const baloo = Baloo_2({ subsets: ["latin"], variable: "--font-baloo", weight: ["400", "500", "600", "700", "800"] });
const poppins = Poppins({ subsets: ["latin"], variable: "--font-poppins", weight: ["300", "400", "500", "600"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: { default: "NuNuz — Little Smiles, Big Adventures", template: "%s · NuNuz" },
  description:
    "Premium baby & toddler clothing, toys and gift sets for ages 0–3. Soft fabrics, happy colors, doorstep delivery across India.",
  openGraph: {
    title: "NuNuz — Little Smiles, Big Adventures",
    description: "Premium baby & toddler essentials for ages 0–3.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${baloo.variable} ${poppins.variable}`}>
      <body>
        <Toaster position="bottom-center" toastOptions={{ style: { borderRadius: "999px", fontFamily: "var(--font-poppins)" } }} />
        <Navbar />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

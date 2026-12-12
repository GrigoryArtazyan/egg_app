import type { Metadata } from "next";
import { CartProvider } from "@/context/cart";
import "./globals.css";

export const metadata: Metadata = {
  title: "Farm Fresh Eggs",
  description: "Pre-order Abbotsford farm fresh eggs",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-cream antialiased">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
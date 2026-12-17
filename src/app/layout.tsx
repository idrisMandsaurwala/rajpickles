import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { CartProvider } from "@/contexts/CartContext";
import { WishlistProvider } from "@/contexts/WishlistContext";
import { LanguageProvider } from "@/components/LanguageProvider";
import { SessionProvider } from "next-auth/react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "RajPickles - Authentic Indian Pickles & Food",
  description: "Premium quality pickles and traditional Indian food items from RajPickles. Fresh, authentic, and delivered to your doorstep.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <SessionProvider>
          <LanguageProvider>
            <WishlistProvider>
              <CartProvider>
                <Navbar />
                <main className="min-h-screen">
                  {children}
                </main>
              </CartProvider>
            </WishlistProvider>
          </LanguageProvider>
        </SessionProvider>
      </body>
    </html>
  );
}

// Author: Kalyan Raja Kadari
// Bug fix #9: Changed metadata from generic "Create Next App" to "StackShop".
// Feature 1: Wrapped children in ThemeProvider for dark mode support.
// Feature 15: WishlistProvider for heart/favorites functionality.
// Feature 16: ToastProvider for global toast notifications.
// Feature 21: Footer component for a complete page layout.
// Feature 22: CartProvider for shopping cart state.
//
// The inline <script> runs before React hydrates to prevent a flash of the
// wrong theme (FOUC). suppressHydrationWarning prevents React from warning
// about the .dark class that may be added before hydration.

import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { WishlistProvider } from "@/components/wishlist-provider";
import { CartProvider } from "@/components/cart-provider";
import { ToastProvider } from "@/components/toast";
import { ScrollProgress } from "@/components/scroll-progress";
import { Footer } from "@/components/footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "StackShop",
  description: "Browse and search thousands of products",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches);if(d)document.documentElement.classList.add('dark')}catch(e){}})()`,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}
      >
        <ThemeProvider>
          <WishlistProvider>
            <CartProvider>
              <ToastProvider>
                <ScrollProgress />
                <main className="flex-1">{children}</main>
                <Footer />
              </ToastProvider>
            </CartProvider>
          </WishlistProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

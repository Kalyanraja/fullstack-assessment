// Author: Kalyan Raja Kadari
// Feature 21: Footer Component
// A responsive footer with four columns: branding, quick links, newsletter, and about.
// Uses CSS grid with responsive breakpoints for mobile/desktop layouts.
// Feature 33: Newsletter signup with email validation.

'use client';

import { useState } from 'react';
import { Heart, Mail, Send, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';

export function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && email.includes('@')) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 4000);
    }
  };

  return (
    <footer className="border-t bg-muted/30 mt-auto">
      {/* Newsletter banner */}
      <div className="border-b bg-primary/5">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Mail className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-sm">Stay in the loop</h3>
                <p className="text-xs text-muted-foreground">
                  Get exclusive deals and new arrivals delivered to your inbox.
                </p>
              </div>
            </div>
            <form
              onSubmit={handleNewsletter}
              className="flex gap-2 w-full md:w-auto"
            >
              {subscribed ? (
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm font-medium animate-fade-in-up">
                  <CheckCircle className="h-4 w-4" />
                  Thanks for subscribing!
                </div>
              ) : (
                <>
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full md:w-64"
                    required
                  />
                  <Button type="submit" size="sm" className="gap-1.5">
                    <Send className="h-3.5 w-3.5" />
                    Subscribe
                  </Button>
                </>
              )}
            </form>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {/* Branding */}
          <div>
            <h3 className="font-bold text-lg mb-3">StackShop</h3>
            <p className="text-sm text-muted-foreground">
              Browse and discover thousands of products across multiple
              categories. Built with Next.js 15, React 19, and Tailwind CSS v4.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-3">Quick Links</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/"
                  className="hover:text-foreground transition-colors"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/categories"
                  className="hover:text-foreground transition-colors"
                >
                  Browse Categories
                </Link>
              </li>
              <li>
                <Link
                  href="/wishlist"
                  className="hover:text-foreground transition-colors"
                >
                  My Wishlist
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="hover:text-foreground transition-colors"
                >
                  Shopping Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h3 className="font-semibold mb-3">Customer Service</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="hover:text-foreground transition-colors cursor-default">
                Shipping & Delivery
              </li>
              <li className="hover:text-foreground transition-colors cursor-default">
                Returns & Exchanges
              </li>
              <li className="hover:text-foreground transition-colors cursor-default">
                Contact Support
              </li>
              <li className="hover:text-foreground transition-colors cursor-default">
                FAQ
              </li>
            </ul>
          </div>

          {/* About */}
          <div>
            <h3 className="font-semibold mb-3">About</h3>
            <p className="text-sm text-muted-foreground">
              Built by Kalyan Raja Kadari as a full-stack assessment project
              demonstrating modern React patterns, server-side data access, and
              responsive UI design.
            </p>
          </div>
        </div>

        <div className="border-t mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} StackShop. All rights reserved.
          </p>
          <p className="text-sm text-muted-foreground flex items-center gap-1">
            Made with{' '}
            <Heart className="h-3 w-3 text-red-500 fill-red-500" /> by Kalyan
            Raja Kadari
          </p>
        </div>
      </div>
    </footer>
  );
}

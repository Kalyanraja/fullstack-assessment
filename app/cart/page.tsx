// Author: Kalyan Raja Kadari
// Feature 23: Full Shopping Cart Page
// Displays all cart items with quantity controls, individual/total pricing,
// order summary with estimated tax, and continue-shopping / checkout CTAs.
// Uses CartProvider context and ToastProvider for feedback.

'use client';

import { useCart } from '@/components/cart-provider';
import { useToast } from '@/components/toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  ArrowLeft,
  Minus,
  Plus,
  Trash2,
  ShoppingCart,
  ShoppingBag,
  Truck,
  Shield,
  RotateCcw,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function CartPage() {
  const {
    items,
    updateQuantity,
    removeFromCart,
    clearCart,
    cartCount,
    cartTotal,
  } = useCart();
  const { toast } = useToast();

  const handleRemove = (sku: string) => {
    removeFromCart(sku);
    toast('Removed from cart', 'info');
  };

  const handleClear = () => {
    clearCart();
    toast('Cart cleared', 'info');
  };

  const estimatedTax = cartTotal * 0.08;
  const orderTotal = cartTotal + estimatedTax;

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Link href="/">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Continue Shopping
          </Button>
        </Link>

        <div className="flex items-center gap-3 mb-8 animate-fade-in-up">
          <ShoppingCart className="h-6 w-6" />
          <h1 className="text-3xl font-bold">Shopping Cart</h1>
          <span className="text-muted-foreground">
            ({cartCount} item{cartCount !== 1 ? 's' : ''})
          </span>
        </div>

        {items.length === 0 ? (
          <Card className="p-12 text-center animate-fade-in-up">
            <ShoppingBag className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg text-muted-foreground mb-4">
              Your cart is empty
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              Browse products and add items to your cart.
            </p>
            <Link href="/">
              <Button>Browse Products</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* ---- Cart Items ---- */}
            <div className="lg:col-span-2 space-y-4">
              {items.map((item, idx) => (
                <Card
                  key={item.sku}
                  className="animate-fade-in-up"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <CardContent className="p-4 flex gap-4">
                    <Link
                      href={`/product/${item.sku}`}
                      className="flex-shrink-0"
                    >
                      <div className="relative h-24 w-24 bg-muted rounded-lg overflow-hidden">
                        {item.imageUrl && (
                          <Image
                            src={item.imageUrl}
                            alt={item.title}
                            fill
                            className="object-contain p-2"
                            sizes="96px"
                          />
                        )}
                      </div>
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link href={`/product/${item.sku}`}>
                        <h3 className="font-medium text-sm line-clamp-2 hover:text-primary transition-colors">
                          {item.title}
                        </h3>
                      </Link>
                      <p className="text-lg font-semibold mt-1">
                        ${item.price.toFixed(2)}
                      </p>
                      <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center border rounded-lg">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-r-none"
                            onClick={() =>
                              updateQuantity(item.sku, item.quantity - 1)
                            }
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center text-sm font-medium tabular-nums">
                            {item.quantity}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-l-none"
                            onClick={() =>
                              updateQuantity(item.sku, item.quantity + 1)
                            }
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                          onClick={() => handleRemove(item.sku)}
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-1" />
                          Remove
                        </Button>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-semibold">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                      {item.quantity > 1 && (
                        <p className="text-xs text-muted-foreground">
                          ${item.price.toFixed(2)} each
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}

              <div className="flex justify-end">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleClear}
                  className="text-red-500 hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5 mr-1" />
                  Clear Cart
                </Button>
              </div>
            </div>

            {/* ---- Order Summary ---- */}
            <div className="lg:col-span-1">
              <Card
                className="sticky top-24 animate-fade-in-up"
                style={{ animationDelay: '200ms' }}
              >
                <CardContent className="p-6">
                  <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Subtotal ({cartCount} items)
                      </span>
                      <span>${cartTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Shipping</span>
                      <span className="text-green-600 dark:text-green-400 font-medium">
                        Free
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Estimated Tax
                      </span>
                      <span>${estimatedTax.toFixed(2)}</span>
                    </div>
                    <div className="border-t pt-3 flex justify-between text-base font-semibold">
                      <span>Total</span>
                      <span>${orderTotal.toFixed(2)}</span>
                    </div>
                  </div>
                  <Button className="w-full mt-6" size="lg">
                    Proceed to Checkout
                  </Button>
                  <Link href="/">
                    <Button variant="outline" className="w-full mt-2" size="lg">
                      Continue Shopping
                    </Button>
                  </Link>

                  {/* Trust badges */}
                  <div className="mt-6 space-y-3 border-t pt-4">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Truck className="h-4 w-4 flex-shrink-0" />
                      <span>Free shipping on all orders</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Shield className="h-4 w-4 flex-shrink-0" />
                      <span>Secure checkout with encryption</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <RotateCcw className="h-4 w-4 flex-shrink-0" />
                      <span>30-day hassle-free returns</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

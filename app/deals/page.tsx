// Author: Kalyan Raja Kadari
// Feature 34: Deals & Offers Page
// Displays products with the biggest "savings" (compare-at pricing) and a
// countdown timer for urgency. Fetches all products and sorts by highest
// discount savings to create a deals page.

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useWishlist } from '@/components/wishlist-provider';
import { useCart } from '@/components/cart-provider';
import { useToast } from '@/components/toast';
import {
  ArrowLeft,
  Flame,
  Heart,
  ShoppingCart,
  Clock,
  Tag,
  Zap,
  Check,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

interface Product {
  stacklineSku: string;
  title: string;
  categoryName: string;
  subCategoryName: string;
  imageUrls: string[];
  featureBullets: string[];
  retailerSku: string;
  retailPrice: number;
}

// Countdown timer component
function CountdownTimer() {
  const [time, setTime] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    // Set a dynamic deadline — end of current day
    const getRemaining = () => {
      const now = new Date();
      const end = new Date(now);
      end.setHours(23, 59, 59, 999);
      const diff = end.getTime() - now.getTime();
      return {
        hours: Math.floor(diff / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      };
    };

    setTime(getRemaining());
    const interval = setInterval(() => setTime(getRemaining()), 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-2">
      <Clock className="h-4 w-4 text-red-500" />
      <span className="text-sm font-medium">Ends in:</span>
      <div className="flex gap-1">
        {[
          { value: time.hours, label: 'h' },
          { value: time.minutes, label: 'm' },
          { value: time.seconds, label: 's' },
        ].map((unit) => (
          <span
            key={unit.label}
            className="bg-primary text-primary-foreground text-sm font-bold rounded px-2 py-0.5 tabular-nums"
          >
            {String(unit.value).padStart(2, '0')}{unit.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function DealsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart, isInCart } = useCart();
  const { toast } = useToast();

  useEffect(() => {
    // Fetch products sorted by price descending — highest price = biggest savings
    fetch('/api/products?sort=price-desc&limit=50')
      .then((res) => res.json())
      .then((data) => {
        // Filter to products with price > $30 (those that show compare-at pricing)
        const deals = (data.products as Product[]).filter(
          (p) => p.retailPrice > 30
        );
        setProducts(deals.slice(0, 24));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleAddToCart = (product: Product) => {
    addToCart({
      sku: product.stacklineSku,
      title: product.title,
      price: product.retailPrice,
      imageUrl: product.imageUrls[0] || '',
    });
    toast('Added to cart', 'success');
  };

  const handleToggleWishlist = (sku: string) => {
    const added = toggleWishlist(sku);
    toast(
      added ? 'Added to wishlist' : 'Removed from wishlist',
      added ? 'success' : 'info'
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Link href="/">
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Button>
        </Link>

        {/* Deal banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-red-500/10 via-orange-500/10 to-yellow-500/10 border border-red-200 dark:border-red-900/50 p-6 md:p-8 mb-8 animate-fade-in-up">
          <div className="relative z-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Flame className="h-6 w-6 text-red-500" />
                  <h1 className="text-3xl font-bold">
                    Today&apos;s Hot Deals
                  </h1>
                  <Zap className="h-5 w-5 text-yellow-500" />
                </div>
                <p className="text-muted-foreground">
                  Save up to 20% on top products. Limited time offers!
                </p>
              </div>
              <CountdownTimer />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i}>
                <CardHeader className="p-0">
                  <Skeleton className="h-48 w-full rounded-t-lg rounded-b-none" />
                </CardHeader>
                <CardContent className="pt-4 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </CardContent>
                <CardFooter>
                  <Skeleton className="h-9 w-full" />
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product, idx) => {
              const comparePrice =
                Math.round(product.retailPrice * 1.2 * 100) / 100;
              const savings =
                Math.round((comparePrice - product.retailPrice) * 100) / 100;
              const wishlisted = isInWishlist(product.stacklineSku);
              const inCart = isInCart(product.stacklineSku);

              return (
                <div
                  key={product.stacklineSku}
                  className="relative group animate-fade-in-up"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  {/* Sale badge */}
                  <div className="absolute top-2 left-2 z-10">
                    <Badge className="bg-red-600 hover:bg-red-600 text-white text-[10px] px-1.5 py-0.5 gap-0.5">
                      <Tag className="h-2.5 w-2.5" />
                      Save ${savings.toFixed(2)}
                    </Badge>
                  </div>

                  {/* Wishlist button */}
                  <button
                    onClick={() =>
                      handleToggleWishlist(product.stacklineSku)
                    }
                    className={`absolute top-2 right-2 z-10 p-1.5 rounded-full bg-background/80 backdrop-blur-sm shadow-sm transition-all ${
                      wishlisted
                        ? 'opacity-100 text-red-500'
                        : 'opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-500'
                    }`}
                    aria-label="Toggle wishlist"
                  >
                    <Heart
                      className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`}
                    />
                  </button>

                  <Link href={`/product/${product.stacklineSku}`}>
                    <Card className="h-full hover:shadow-lg transition-all duration-300 cursor-pointer hover:-translate-y-1">
                      <CardHeader className="p-0">
                        <div className="relative h-48 w-full overflow-hidden rounded-t-lg bg-muted">
                          {product.imageUrls[0] && (
                            <Image
                              src={product.imageUrls[0]}
                              alt={product.title}
                              fill
                              className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                            />
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="pt-4">
                        <CardTitle className="text-sm line-clamp-2 mb-2">
                          {product.title}
                        </CardTitle>
                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-bold text-primary">
                            ${product.retailPrice.toFixed(2)}
                          </span>
                          <span className="text-sm text-muted-foreground line-through">
                            ${comparePrice.toFixed(2)}
                          </span>
                        </div>
                      </CardContent>
                      <CardFooter className="pt-0">
                        <Button
                          className="w-full gap-2"
                          size="sm"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            handleAddToCart(product);
                          }}
                        >
                          {inCart ? (
                            <Check className="h-4 w-4" />
                          ) : (
                            <ShoppingCart className="h-4 w-4" />
                          )}
                          {inCart ? 'Added' : 'Add to Cart'}
                        </Button>
                      </CardFooter>
                    </Card>
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

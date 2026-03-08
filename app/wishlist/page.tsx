// Author: Kalyan Raja Kadari
// Feature 15 (extended): Dedicated Wishlist Page
// Displays all products the user has hearted, with options to remove from
// wishlist or add to cart. Products are fetched individually by SKU from
// the existing API route.

'use client';

import { useState, useEffect } from 'react';
import { useWishlist } from '@/components/wishlist-provider';
import { useCart } from '@/components/cart-provider';
import { useToast } from '@/components/toast';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Heart, ShoppingCart, Trash2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

interface Product {
  stacklineSku: string;
  title: string;
  imageUrls: string[];
  retailPrice: number;
  categoryName: string;
  subCategoryName: string;
}

export default function WishlistPage() {
  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { toast } = useToast();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch all wishlisted products whenever the wishlist changes
  useEffect(() => {
    const skus = Array.from(wishlist);
    if (skus.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    Promise.all(
      skus.map((sku) =>
        fetch(`/api/products/${encodeURIComponent(sku)}`)
          .then((res) => (res.ok ? res.json() : null))
          .catch(() => null)
      )
    ).then((results) => {
      setProducts(results.filter(Boolean));
      setLoading(false);
    });
  }, [wishlist]);

  const handleRemove = (sku: string) => {
    toggleWishlist(sku);
    toast('Removed from wishlist', 'info');
  };

  const handleAddToCart = (product: Product) => {
    addToCart({
      sku: product.stacklineSku,
      title: product.title,
      price: product.retailPrice,
      imageUrl: product.imageUrls[0] || '',
    });
    toast('Added to cart!', 'success');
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

        <div className="flex items-center gap-3 mb-8 animate-fade-in-up">
          <Heart className="h-6 w-6 text-red-500 fill-red-500" />
          <h1 className="text-3xl font-bold">My Wishlist</h1>
          <span className="text-muted-foreground">
            ({products.length} item{products.length !== 1 ? 's' : ''})
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="h-full">
                <Skeleton className="h-48 w-full rounded-t-lg" />
                <CardContent className="pt-4 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-6 w-20" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : products.length === 0 ? (
          <Card className="p-12 text-center animate-fade-in-up">
            <Heart className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-lg text-muted-foreground mb-4">
              Your wishlist is empty
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              Browse products and tap the heart icon to save your favorites.
            </p>
            <Link href="/">
              <Button>Browse Products</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {products.map((product, idx) => (
              <Card
                key={product.stacklineSku}
                className="h-full group animate-fade-in-up"
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <Link href={`/product/${product.stacklineSku}`}>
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
                    <CardTitle className="text-base line-clamp-2 mb-2">
                      {product.title}
                    </CardTitle>
                    <p className="text-lg font-semibold">
                      ${product.retailPrice.toFixed(2)}
                    </p>
                  </CardContent>
                </Link>
                <CardFooter className="gap-2">
                  <Button
                    size="sm"
                    className="flex-1 gap-1"
                    onClick={() => handleAddToCart(product)}
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    Add to Cart
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleRemove(product.stacklineSku)}
                    className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Author: Kalyan Raja Kadari
// Feature 14: Proper Dynamic Routing — /product/[sku] instead of /product?sku=
// This page uses Next.js App Router dynamic segments so each product gets a
// clean, shareable, SEO-friendly URL like /product/ABC123.
//
// Additional features on this page:
// - Feature 10: Image zoom on hover with cursor-following transform-origin
// - Feature 6: Related products from the same subcategory
// - Feature 15: Wishlist heart button
// - Feature 17: Breadcrumb navigation (Home > Category > Subcategory > Product)
// - Feature 18: Recently viewed products (localStorage)
// - Feature 22: Add to Cart with quantity selector
// - Feature 19: Share button (Web Share API with clipboard fallback)

'use client';

import { useState, useEffect, useCallback, type MouseEvent } from 'react';
import { useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useWishlist } from '@/components/wishlist-provider';
import { useCart } from '@/components/cart-provider';
import { useToast } from '@/components/toast';
import {
  ArrowLeft,
  ZoomIn,
  Heart,
  ShoppingCart,
  Share2,
  ChevronRight,
  Minus,
  Plus,
  Check,
  Home,
  Clock,
  Truck,
  Shield,
  RotateCcw,
  Package,
  Tag,
  CheckCircle2,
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

interface RecentProduct {
  sku: string;
  title: string;
  price: number;
  imageUrl: string;
}

// ---------------------------------------------------------------------------
// Skeleton layout that mirrors the real product detail page structure
// ---------------------------------------------------------------------------
function ProductDetailSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8 animate-fade-in-up">
      {/* Breadcrumb skeleton */}
      <div className="flex items-center gap-2 mb-6">
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-4 w-4" />
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-4" />
        <Skeleton className="h-4 w-32" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <Skeleton className="h-96 w-full" />
            </CardContent>
          </Card>
          <div className="grid grid-cols-4 gap-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-lg" />
            ))}
          </div>
        </div>
        <div className="space-y-6">
          <div>
            <div className="flex gap-2 mb-2">
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-5 w-24 rounded-full" />
            </div>
            <Skeleton className="h-8 w-3/4 mb-2" />
            <Skeleton className="h-7 w-24 mb-1" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-10 w-10" />
            <Skeleton className="h-10 w-10" />
          </div>
          <Card>
            <CardContent className="pt-6 space-y-3">
              <Skeleton className="h-5 w-20" />
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-4 w-full" />
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Product Detail Page
// ---------------------------------------------------------------------------
export default function ProductPage() {
  // Feature 14 (Kalyan Raja Kadari): Read SKU from dynamic route segment
  // instead of query params for clean, SEO-friendly URLs.
  const params = useParams();
  const sku = params.sku as string;

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<RecentProduct[]>([]);
  const [quantity, setQuantity] = useState(1);

  // Feature 30 (Kalyan Raja Kadari): Tabbed content for product info.
  const [activeTab, setActiveTab] = useState<
    'features' | 'details' | 'shipping'
  >('features');

  // Feature 10: Image zoom state
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });

  // Contexts
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart, isInCart } = useCart();
  const { toast } = useToast();

  // Feature 10 (Kalyan Raja Kadari): Track mouse position as a percentage of
  // the image container so we can set transform-origin for a natural zoom.
  const handleMouseMove = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      if (!isZoomed) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      setZoomPosition({ x, y });
    },
    [isZoomed]
  );

  // -----------------------------------------------------------------------
  // Fetch the main product by SKU
  // -----------------------------------------------------------------------
  useEffect(() => {
    if (!sku) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setSelectedImage(0);
    setIsZoomed(false);
    setQuantity(1);

    fetch(`/api/products/${encodeURIComponent(sku)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Product not found');
        return res.json();
      })
      .then((data: Product) => {
        setProduct(data);
        setLoading(false);

        // Feature 18 (Kalyan Raja Kadari): Track recently viewed products in
        // localStorage so they can be displayed at the bottom of the page.
        const recent: RecentProduct = {
          sku: data.stacklineSku,
          title: data.title,
          price: data.retailPrice,
          imageUrl: data.imageUrls[0] || '',
        };
        try {
          const stored = localStorage.getItem('recentlyViewed');
          let list: RecentProduct[] = stored ? JSON.parse(stored) : [];
          list = list.filter((p) => p.sku !== data.stacklineSku);
          list.unshift(recent);
          list = list.slice(0, 8);
          localStorage.setItem('recentlyViewed', JSON.stringify(list));
        } catch {
          // Silent — localStorage may be full or unavailable
        }
      })
      .catch((err: Error) => {
        setError(err.message);
        setLoading(false);
      });
  }, [sku]);

  // -----------------------------------------------------------------------
  // Feature 6 (Kalyan Raja Kadari): Fetch related products from the same
  // subcategory once the main product is loaded.
  // -----------------------------------------------------------------------
  useEffect(() => {
    if (!product) return;

    const qp = new URLSearchParams();
    qp.append('subCategory', product.subCategoryName);
    qp.append('limit', '5');

    fetch(`/api/products?${qp}`)
      .then((res) => res.json())
      .then((data) => {
        const filtered = (data.products as Product[])
          .filter((p) => p.stacklineSku !== product.stacklineSku)
          .slice(0, 4);
        setRelatedProducts(filtered);
      })
      .catch(() => {
        // Silent fail — related products are supplementary
      });
  }, [product]);

  // -----------------------------------------------------------------------
  // Feature 18: Load recently viewed products from localStorage
  // -----------------------------------------------------------------------
  useEffect(() => {
    try {
      const stored = localStorage.getItem('recentlyViewed');
      if (stored) {
        const list: RecentProduct[] = JSON.parse(stored);
        setRecentlyViewed(list.filter((p) => p.sku !== sku).slice(0, 4));
      }
    } catch {
      // Ignore
    }
  }, [sku]);

  // -----------------------------------------------------------------------
  // Action handlers
  // -----------------------------------------------------------------------

  // Feature 19 (Kalyan Raja Kadari): Share product via Web Share API or
  // copy the URL to clipboard as a fallback.
  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: product?.title, url });
        toast('Shared successfully!');
      } catch {
        // User cancelled share
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast('Link copied to clipboard!');
    }
  };

  // Feature 22 (Kalyan Raja Kadari): Add to cart with quantity.
  const handleAddToCart = () => {
    if (!product) return;
    addToCart(
      {
        sku: product.stacklineSku,
        title: product.title,
        price: product.retailPrice,
        imageUrl: product.imageUrls[0] || '',
      },
      quantity
    );
    toast(
      `Added ${quantity} item${quantity > 1 ? 's' : ''} to cart`,
      'success'
    );
  };

  // Feature 15 (Kalyan Raja Kadari): Toggle wishlist with toast feedback.
  const handleToggleWishlist = () => {
    if (!product) return;
    const added = toggleWishlist(product.stacklineSku);
    toast(
      added ? 'Added to wishlist' : 'Removed from wishlist',
      added ? 'success' : 'info'
    );
  };

  // -----------------------------------------------------------------------
  // Render states
  // -----------------------------------------------------------------------
  if (loading) return <ProductDetailSkeleton />;

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Link href="/">
          <Button variant="ghost" className="mb-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Button>
        </Link>
        <Card className="p-8">
          <p className="text-center text-muted-foreground">
            {error || 'Product not found'}
          </p>
        </Card>
      </div>
    );
  }

  const wishlisted = isInWishlist(product.stacklineSku);
  const inCart = isInCart(product.stacklineSku);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Feature 17 (Kalyan Raja Kadari): Breadcrumb Navigation */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground mb-6 overflow-x-auto">
        <Link
          href="/"
          className="flex items-center gap-1 hover:text-foreground transition-colors whitespace-nowrap"
        >
          <Home className="h-3.5 w-3.5" />
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" />
        <Link
          href={`/?category=${encodeURIComponent(product.categoryName)}`}
          className="hover:text-foreground transition-colors whitespace-nowrap"
        >
          {product.categoryName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" />
        <Link
          href={`/?category=${encodeURIComponent(product.categoryName)}&subCategory=${encodeURIComponent(product.subCategoryName)}`}
          className="hover:text-foreground transition-colors whitespace-nowrap"
        >
          {product.subCategoryName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 flex-shrink-0" />
        <span className="text-foreground font-medium truncate max-w-xs">
          {product.title}
        </span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ---- Image Gallery ---- */}
        <div className="space-y-4 animate-fade-in-up">
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              {/* Feature 10: Zoomable product image */}
              <div
                className="relative h-96 w-full bg-muted overflow-hidden"
                style={{ cursor: isZoomed ? 'zoom-out' : 'zoom-in' }}
                onMouseEnter={() => setIsZoomed(true)}
                onMouseLeave={() => setIsZoomed(false)}
                onMouseMove={handleMouseMove}
              >
                {product.imageUrls[selectedImage] && (
                  <Image
                    src={product.imageUrls[selectedImage]}
                    alt={product.title}
                    fill
                    className="object-contain p-8 transition-transform duration-200 ease-out"
                    style={
                      isZoomed
                        ? {
                            transform: 'scale(2)',
                            transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                          }
                        : { transform: 'scale(1)', transformOrigin: '50% 50%' }
                    }
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    priority
                  />
                )}
                {/* Zoom hint */}
                {!isZoomed && (
                  <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-background/80 backdrop-blur-sm text-xs text-muted-foreground rounded-md px-2 py-1">
                    <ZoomIn className="h-3 w-3" />
                    Hover to zoom
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Thumbnail strip */}
          {product.imageUrls.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.imageUrls.map((url, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={`relative h-20 border-2 rounded-lg overflow-hidden transition-all ${
                    selectedImage === idx
                      ? 'border-primary ring-2 ring-primary/20'
                      : 'border-muted hover:border-muted-foreground/30'
                  }`}
                >
                  <Image
                    src={url}
                    alt={`${product.title} - Image ${idx + 1}`}
                    fill
                    className="object-contain p-2"
                    sizes="100px"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ---- Product Info ---- */}
        <div className="space-y-6 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          <div>
            <div className="flex gap-2 mb-3">
              <Badge variant="secondary">{product.categoryName}</Badge>
              <Badge variant="outline">{product.subCategoryName}</Badge>
            </div>
            <h1 className="text-3xl font-bold mb-2 leading-tight">
              {product.title}
            </h1>
            {/* Enhanced pricing with compare-at + savings */}
            <div className="flex items-baseline gap-3 mb-1">
              <span className="text-3xl font-semibold text-primary">
                ${product.retailPrice.toFixed(2)}
              </span>
              {product.retailPrice > 30 && (
                <>
                  <span className="text-lg text-muted-foreground line-through">
                    ${(Math.round(product.retailPrice * 1.2 * 100) / 100).toFixed(2)}
                  </span>
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 text-xs">
                    <Tag className="h-3 w-3 mr-0.5" />
                    Save ${(Math.round(product.retailPrice * 0.2 * 100) / 100).toFixed(2)}
                  </Badge>
                </>
              )}
            </div>
            {/* Stock availability indicator */}
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
              <span className="text-sm text-green-700 dark:text-green-400 font-medium">
                In Stock — Ready to Ship
              </span>
            </div>
            <p className="text-sm text-muted-foreground">
              SKU: {product.retailerSku}
            </p>
          </div>

          {/* Action buttons — Add to Cart, Wishlist, Share */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Quantity selector */}
            <div className="flex items-center border rounded-lg">
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-r-none"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={quantity <= 1}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="w-12 text-center font-medium tabular-nums">
                {quantity}
              </span>
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-l-none"
                onClick={() => setQuantity((q) => q + 1)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            <Button onClick={handleAddToCart} className="gap-2">
              {inCart ? (
                <Check className="h-4 w-4" />
              ) : (
                <ShoppingCart className="h-4 w-4" />
              )}
              {inCart ? 'Add More' : 'Add to Cart'}
            </Button>

            <Button
              variant="outline"
              size="icon"
              onClick={handleToggleWishlist}
              className={
                wishlisted
                  ? 'text-red-500 border-red-200 hover:text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950'
                  : ''
              }
            >
              <Heart
                className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`}
              />
            </Button>

            <Button variant="outline" size="icon" onClick={handleShare}>
              <Share2 className="h-4 w-4" />
            </Button>
          </div>

          {/* Feature 28 (Kalyan Raja Kadari): Trust badges */}
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center gap-2.5 rounded-lg border p-3">
              <Truck className="h-5 w-5 text-primary flex-shrink-0" />
              <div>
                <p className="text-sm font-medium">Free Shipping</p>
                <p className="text-xs text-muted-foreground">On all orders</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg border p-3">
              <Shield className="h-5 w-5 text-primary flex-shrink-0" />
              <div>
                <p className="text-sm font-medium">Secure Checkout</p>
                <p className="text-xs text-muted-foreground">SSL encrypted</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg border p-3">
              <RotateCcw className="h-5 w-5 text-primary flex-shrink-0" />
              <div>
                <p className="text-sm font-medium">30-Day Returns</p>
                <p className="text-xs text-muted-foreground">Hassle-free</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 rounded-lg border p-3">
              <Package className="h-5 w-5 text-primary flex-shrink-0" />
              <div>
                <p className="text-sm font-medium">Fast Delivery</p>
                <p className="text-xs text-muted-foreground">2-5 business days</p>
              </div>
            </div>
          </div>

          {/* Feature 30 (Kalyan Raja Kadari): Tabbed content — Features / Details / Shipping */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex border-b mb-4">
                {(['features', 'details', 'shipping'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors -mb-px capitalize ${
                      activeTab === tab
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeTab === 'features' && product.featureBullets.length > 0 && (
                <ul className="space-y-2">
                  {product.featureBullets.map((feature, idx) => (
                    <li key={idx} className="flex items-start">
                      <CheckCircle2 className="h-4 w-4 mr-2 mt-0.5 text-green-600 dark:text-green-400 flex-shrink-0" />
                      <span className="text-sm leading-relaxed">{feature}</span>
                    </li>
                  ))}
                </ul>
              )}
              {activeTab === 'features' && product.featureBullets.length === 0 && (
                <p className="text-sm text-muted-foreground py-4">No feature information available.</p>
              )}

              {activeTab === 'details' && (
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">SKU</span>
                    <span className="font-medium">{product.retailerSku}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Category</span>
                    <span className="font-medium">{product.categoryName}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Subcategory</span>
                    <span className="font-medium">{product.subCategoryName}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Images</span>
                    <span className="font-medium">{product.imageUrls.length} available</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-muted-foreground">Condition</span>
                    <Badge variant="secondary">New</Badge>
                  </div>
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Truck className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">Standard Shipping — Free</p>
                      <p className="text-muted-foreground">Estimated delivery in 3-5 business days</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Package className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">Express Shipping — $9.99</p>
                      <p className="text-muted-foreground">Estimated delivery in 1-2 business days</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <RotateCcw className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">Free Returns</p>
                      <p className="text-muted-foreground">Return within 30 days for a full refund. Items must be unused and in original packaging.</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* ---- Related Products ---- */}
      {relatedProducts.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-bold mb-6">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((related) => (
              <Link
                key={related.stacklineSku}
                href={`/product/${related.stacklineSku}`}
              >
                <Card className="h-full hover:shadow-lg transition-all duration-300 cursor-pointer hover:-translate-y-1">
                  <CardHeader className="p-0">
                    <div className="relative h-48 w-full overflow-hidden rounded-t-lg bg-muted">
                      {related.imageUrls[0] && (
                        <Image
                          src={related.imageUrls[0]}
                          alt={related.title}
                          fill
                          className="object-contain p-4"
                          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                        />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <CardTitle className="text-base line-clamp-2 mb-2">
                      {related.title}
                    </CardTitle>
                  </CardContent>
                  <CardFooter>
                    <span className="font-semibold text-lg">
                      ${related.retailPrice.toFixed(2)}
                    </span>
                  </CardFooter>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* ---- Feature 18 (Kalyan Raja Kadari): Recently Viewed ---- */}
      {recentlyViewed.length > 0 && (
        <div className="mt-16">
          <div className="flex items-center gap-2 mb-6">
            <Clock className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-2xl font-bold">Recently Viewed</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {recentlyViewed.map((item) => (
              <Link key={item.sku} href={`/product/${item.sku}`}>
                <Card className="h-full hover:shadow-md transition-all duration-300 cursor-pointer hover:-translate-y-0.5">
                  <CardContent className="p-3">
                    <div className="relative h-32 w-full mb-2 bg-muted rounded overflow-hidden">
                      {item.imageUrl && (
                        <Image
                          src={item.imageUrl}
                          alt={item.title}
                          fill
                          className="object-contain p-2"
                          sizes="150px"
                        />
                      )}
                    </div>
                    <p className="text-xs line-clamp-2 mb-1">{item.title}</p>
                    <p className="text-sm font-semibold">
                      ${item.price.toFixed(2)}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

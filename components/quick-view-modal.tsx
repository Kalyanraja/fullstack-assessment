// Author: Kalyan Raja Kadari
// Feature 24: Product Quick View Modal
// Overlay modal that lets users preview product details (image, price,
// features, add-to-cart) without navigating away from the product listing.
// Closes on Escape key or backdrop click. Locks body scroll while open.

'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useWishlist } from '@/components/wishlist-provider';
import { useCart } from '@/components/cart-provider';
import { useToast } from '@/components/toast';
import {
  X,
  Heart,
  ShoppingCart,
  ExternalLink,
  Minus,
  Plus,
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

interface QuickViewModalProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewModalProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart, isInCart } = useCart();
  const { toast } = useToast();

  // Reset state when product changes
  useEffect(() => {
    setSelectedImage(0);
    setQuantity(1);
  }, [product]);

  // Close on Escape key + lock body scroll
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (product) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [product, onClose]);

  if (!product) return null;

  const wishlisted = isInWishlist(product.stacklineSku);
  const inCart = isInCart(product.stacklineSku);

  const handleAddToCart = () => {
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

  const handleToggleWishlist = () => {
    const added = toggleWishlist(product.stacklineSku);
    toast(
      added ? 'Added to wishlist' : 'Removed from wishlist',
      added ? 'success' : 'info'
    );
  };

  // Deterministic "compare at" price — ~20% higher
  const comparePrice = Math.round(product.retailPrice * 1.2 * 100) / 100;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200" />

      {/* Modal */}
      <div
        className="relative bg-background rounded-xl shadow-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 p-1.5 rounded-full bg-background/80 backdrop-blur-sm shadow-sm hover:bg-muted transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
          {/* Image section */}
          <div className="relative bg-muted p-8 flex items-center justify-center min-h-[300px] rounded-tl-xl rounded-bl-none md:rounded-bl-xl rounded-tr-xl md:rounded-tr-none">
            {product.imageUrls[selectedImage] && (
              <Image
                src={product.imageUrls[selectedImage]}
                alt={product.title}
                width={300}
                height={300}
                className="object-contain max-h-[300px]"
              />
            )}
            {product.imageUrls.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                {product.imageUrls.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImage(idx)}
                    className={`h-2 w-2 rounded-full transition-colors ${
                      selectedImage === idx
                        ? 'bg-primary'
                        : 'bg-muted-foreground/30 hover:bg-muted-foreground/50'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Info section */}
          <div className="p-6 space-y-4">
            <div className="flex gap-2">
              <Badge variant="secondary">{product.categoryName}</Badge>
              <Badge variant="outline">{product.subCategoryName}</Badge>
            </div>

            <h2 className="text-xl font-bold leading-tight">
              {product.title}
            </h2>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-primary">
                ${product.retailPrice.toFixed(2)}
              </span>
              <span className="text-sm text-muted-foreground line-through">
                ${comparePrice.toFixed(2)}
              </span>
              <Badge
                variant="secondary"
                className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 text-xs"
              >
                Save ${(comparePrice - product.retailPrice).toFixed(2)}
              </Badge>
            </div>

            {/* Quantity + Actions */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center border rounded-lg">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-r-none"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus className="h-3.5 w-3.5" />
                </Button>
                <span className="w-10 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9 rounded-l-none"
                  onClick={() => setQuantity((q) => q + 1)}
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
              <Button onClick={handleAddToCart} className="gap-2 flex-1">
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
                    ? 'text-red-500 border-red-200 hover:text-red-600'
                    : ''
                }
              >
                <Heart
                  className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`}
                />
              </Button>
            </div>

            {/* Feature bullets (max 3) */}
            {product.featureBullets.length > 0 && (
              <div className="border-t pt-4">
                <h3 className="text-sm font-semibold mb-2">Key Features</h3>
                <ul className="space-y-1.5">
                  {product.featureBullets.slice(0, 3).map((f, idx) => (
                    <li
                      key={idx}
                      className="flex items-start text-sm text-muted-foreground"
                    >
                      <span className="mr-2 mt-1.5 h-1 w-1 rounded-full bg-primary flex-shrink-0" />
                      <span className="line-clamp-2">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* View full details link */}
            <Link
              href={`/product/${product.stacklineSku}`}
              onClick={onClose}
            >
              <Button variant="link" className="gap-1 px-0 text-sm">
                View Full Details <ExternalLink className="h-3 w-3" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

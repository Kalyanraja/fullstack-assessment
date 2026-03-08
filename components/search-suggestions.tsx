// Author: Kalyan Raja Kadari
// Feature 31: Search Suggestions Dropdown
// Real-time search suggestions as the user types. Shows product suggestions
// with thumbnails and prices, plus category/subcategory quick-links.
// Debounced to 300ms to avoid excessive API calls.

'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, Tag, Layers, Package, ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

interface ProductSuggestion {
  type: 'product';
  text: string;
  sku: string;
  price: number;
  imageUrl: string;
}

interface CategorySuggestion {
  type: 'category' | 'subcategory';
  text: string;
}

type Suggestion = ProductSuggestion | CategorySuggestion;

interface SearchSuggestionsProps {
  query: string;
  onSelect: (text: string) => void;
  onClose: () => void;
  visible: boolean;
}

export function SearchSuggestions({
  query,
  onSelect,
  onClose,
  visible,
}: SearchSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Debounced fetch
  useEffect(() => {
    if (!query || query.length < 2 || !visible) {
      setSuggestions([]);
      setTotalResults(0);
      return;
    }

    setLoading(true);
    const timer = setTimeout(() => {
      fetch(`/api/search-suggestions?q=${encodeURIComponent(query)}`)
        .then((res) => res.json())
        .then((data) => {
          setSuggestions(data.suggestions || []);
          setTotalResults(data.totalResults || 0);
          setLoading(false);
        })
        .catch(() => {
          setLoading(false);
        });
    }, 300);

    return () => clearTimeout(timer);
  }, [query, visible]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  if (!visible || !query || query.length < 2) return null;

  return (
    <div
      ref={containerRef}
      className="absolute top-full left-0 right-0 z-50 mt-1 bg-background border rounded-lg shadow-lg overflow-hidden animate-slide-down"
    >
      {loading ? (
        <div className="p-4 text-center text-sm text-muted-foreground">
          <Search className="h-4 w-4 inline-block animate-spin mr-2" />
          Searching...
        </div>
      ) : suggestions.length === 0 ? (
        <div className="p-4 text-center text-sm text-muted-foreground">
          No suggestions found
        </div>
      ) : (
        <>
          {suggestions.map((suggestion, idx) => {
            if (suggestion.type === 'category') {
              return (
                <Link
                  key={`cat-${idx}`}
                  href={`/?category=${encodeURIComponent(suggestion.text)}`}
                  onClick={onClose}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted transition-colors border-b last:border-b-0"
                >
                  <Layers className="h-4 w-4 text-blue-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{suggestion.text}</p>
                    <p className="text-xs text-muted-foreground">Category</p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                </Link>
              );
            }

            if (suggestion.type === 'subcategory') {
              return (
                <button
                  key={`sub-${idx}`}
                  onClick={() => {
                    onSelect(suggestion.text);
                    onClose();
                  }}
                  className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted transition-colors border-b last:border-b-0 w-full text-left"
                >
                  <Tag className="h-4 w-4 text-purple-500 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium">{suggestion.text}</p>
                    <p className="text-xs text-muted-foreground">Subcategory</p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              );
            }

            // Product suggestion
            const product = suggestion as ProductSuggestion;
            return (
              <Link
                key={`prod-${idx}`}
                href={`/product/${product.sku}`}
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted transition-colors border-b last:border-b-0"
              >
                <div className="relative h-10 w-10 bg-muted rounded overflow-hidden flex-shrink-0">
                  {product.imageUrl && (
                    <Image
                      src={product.imageUrl}
                      alt={product.text}
                      fill
                      className="object-contain p-1"
                      sizes="40px"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-1">
                    {product.text}
                  </p>
                  <p className="text-xs text-primary font-semibold">
                    ${product.price.toFixed(2)}
                  </p>
                </div>
                <Package className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
              </Link>
            );
          })}

          {totalResults > 0 && (
            <button
              onClick={() => {
                onSelect(query);
                onClose();
              }}
              className="flex items-center justify-center gap-2 px-4 py-2.5 hover:bg-muted transition-colors text-sm text-primary font-medium w-full"
            >
              View all {totalResults} results
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </>
      )}
    </div>
  );
}

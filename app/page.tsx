// Author: Kalyan Raja Kadari
// Home page — Product listing with search, category/subcategory filters,
// price range filter, sorting, pagination ("Load More"), skeleton loading,
// dark mode toggle, keyboard shortcuts, back-to-top, price stats bar,
// active filter chips, grid/list view toggle, and contextual empty states.
// All bug fixes and features are documented inline.

"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useTheme } from "@/components/theme-provider";
import {
  Search,
  Moon,
  Sun,
  ArrowUp,
  X,
  LayoutGrid,
  List,
  TrendingDown,
  TrendingUp,
  BarChart3,
  Heart,
  ShoppingCart,
  Eye,
  Sparkles,
  Tag,
  Grid3X3,
} from "lucide-react";
import { useWishlist } from "@/components/wishlist-provider";
import { useCart } from "@/components/cart-provider";
import { useToast } from "@/components/toast";
import { QuickViewModal } from "@/components/quick-view-modal";
import { SearchSuggestions } from "@/components/search-suggestions";
import Link from "next/link";
import Image from "next/image";

interface Product {
  stacklineSku: string;
  title: string;
  categoryName: string;
  subCategoryName: string;
  imageUrls: string[];
  // Bug fix #3 (Kalyan Raja Kadari): Added missing fields to the Product
  // interface. The original interface only had 5 fields, which left
  // featureBullets, retailerSku, and retailPrice invisible to TypeScript.
  featureBullets: string[];
  retailerSku: string;
  retailPrice: number;
}

interface PriceStats {
  min: number;
  max: number;
  avg: number;
}

// Feature 2 (Kalyan Raja Kadari): Skeleton card matching the real product
// card layout so loading feels natural rather than jarring.
function ProductCardSkeleton() {
  return (
    <Card className="h-full">
      <CardHeader className="p-0">
        <Skeleton className="h-48 w-full rounded-t-lg rounded-b-none" />
      </CardHeader>
      <CardContent className="pt-4 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
      </CardContent>
      <CardFooter className="flex items-center justify-between">
        <Skeleton className="h-6 w-16" />
        <Skeleton className="h-9 w-24 rounded-md" />
      </CardFooter>
    </Card>
  );
}

// Feature 2 (Kalyan Raja Kadari): List-view skeleton for the alternate layout.
function ProductListSkeleton() {
  return (
    <Card className="flex flex-col sm:flex-row overflow-hidden">
      <Skeleton className="h-48 sm:h-auto sm:w-48 flex-shrink-0" />
      <div className="flex-1 p-4 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <div className="flex gap-2">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-20 rounded-full" />
        </div>
        <Skeleton className="h-6 w-20 mt-2" />
      </div>
    </Card>
  );
}

const LIMIT = 20;

// Sort option labels for display in active filter chips
const SORT_LABELS: Record<string, string> = {
  "price-asc": "Price: Low → High",
  "price-desc": "Price: High → Low",
  "name-asc": "Name: A → Z",
  "name-desc": "Name: Z → A",
};

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  // Feature 11 (Kalyan Raja Kadari): Price statistics for the filtered set.
  const [priceStats, setPriceStats] = useState<PriceStats | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [subCategories, setSubCategories] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(
    undefined
  );
  const [selectedSubCategory, setSelectedSubCategory] = useState<
    string | undefined
  >(undefined);
  // Feature 3 (Kalyan Raja Kadari): Sort state — tracks selected sort option.
  const [selectedSort, setSelectedSort] = useState<string | undefined>(
    undefined
  );
  // Feature 4 (Kalyan Raja Kadari): Price range filter inputs + debounced values.
  const [minPriceInput, setMinPriceInput] = useState("");
  const [maxPriceInput, setMaxPriceInput] = useState("");
  const [appliedMinPrice, setAppliedMinPrice] = useState<number | undefined>(
    undefined
  );
  const [appliedMaxPrice, setAppliedMaxPrice] = useState<number | undefined>(
    undefined
  );
  const [loading, setLoading] = useState(true);
  // Feature 5 (Kalyan Raja Kadari): "Load More" pagination state.
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Feature 7 (Kalyan Raja Kadari): Back-to-top button visibility.
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Feature 13 (Kalyan Raja Kadari): Grid / List view toggle state.
  // Persisted in localStorage so the preference survives page navigation.
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Feature 8 (Kalyan Raja Kadari): Ref for the search input so the keyboard
  // shortcut (Cmd+K / Ctrl+K) can programmatically focus it.
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Feature 1 (Kalyan Raja Kadari): Dark mode toggle — uses ThemeProvider context.
  const { resolvedTheme, toggleTheme } = useTheme();

  // Feature 15 (Kalyan Raja Kadari): Wishlist state from context.
  const { isInWishlist, toggleWishlist, wishlistCount } = useWishlist();
  // Feature 22 (Kalyan Raja Kadari): Cart count for header badge.
  const { cartCount } = useCart();
  // Feature 16 (Kalyan Raja Kadari): Toast notifications for user feedback.
  const { toast } = useToast();

  // Feature 24 (Kalyan Raja Kadari): Quick View modal state.
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(
    null
  );

  // Feature 31 (Kalyan Raja Kadari): Search suggestions dropdown visibility.
  const [showSuggestions, setShowSuggestions] = useState(false);

  // ──────────────────────────────────────────────────────────────────────────
  // Effects
  // ──────────────────────────────────────────────────────────────────────────

  // Bug fix #13 (Kalyan Raja Kadari): Read URL query params on mount so that
  // breadcrumb links from the product detail page (e.g. /?category=Tablets)
  // correctly apply category/subcategory filters when navigating back.
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const cat = urlParams.get("category");
    const subCat = urlParams.get("subCategory");
    if (cat) setSelectedCategory(cat);
    if (subCat) setSelectedSubCategory(subCat);
  }, []);

  // Feature 13 (Kalyan Raja Kadari): Restore view mode from localStorage on mount.
  useEffect(() => {
    const saved = localStorage.getItem("viewMode");
    if (saved === "grid" || saved === "list") setViewMode(saved);
  }, []);

  // Feature 7 (Kalyan Raja Kadari): Show the back-to-top button once the user
  // scrolls past 400px. Uses a passive scroll listener for performance.
  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Feature 8 (Kalyan Raja Kadari): Global keyboard shortcut to focus the
  // search bar. Cmd+K on Mac, Ctrl+K on Windows/Linux. Prevents the browser's
  // default behaviour (e.g. Chrome's address bar shortcut) so focus lands in
  // the search input instead.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Bug fix #6 (Kalyan Raja Kadari): Debounce search to avoid firing an API
  // call on every keystroke. 300ms delay balances responsiveness with
  // performance.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Feature 4 (Kalyan Raja Kadari): Debounce price range inputs (500ms).
  // Longer delay than search because price inputs involve parsing and users
  // typically type multi-digit numbers.
  useEffect(() => {
    const timer = setTimeout(() => {
      const min = minPriceInput ? parseFloat(minPriceInput) : undefined;
      const max = maxPriceInput ? parseFloat(maxPriceInput) : undefined;
      setAppliedMinPrice(
        min !== undefined && !isNaN(min) ? min : undefined
      );
      setAppliedMaxPrice(
        max !== undefined && !isNaN(max) ? max : undefined
      );
    }, 500);
    return () => clearTimeout(timer);
  }, [minPriceInput, maxPriceInput]);

  // Fetch categories once on mount
  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data.categories))
      .catch(() => console.error("Failed to load categories"));
  }, []);

  // Bug fix #1 (Kalyan Raja Kadari): Pass the selected category as a query
  // param so subcategories are filtered to only those belonging to the chosen
  // category. Previously the fetch URL was /api/subcategories with no params,
  // which returned ALL subcategories from every category.
  useEffect(() => {
    if (selectedCategory) {
      fetch(
        `/api/subcategories?category=${encodeURIComponent(selectedCategory)}`
      )
        .then((res) => res.json())
        .then((data) => setSubCategories(data.subCategories))
        .catch(() => console.error("Failed to load subcategories"));
    } else {
      setSubCategories([]);
      setSelectedSubCategory(undefined);
    }
  }, [selectedCategory]);

  // Bug fix #4 & #10 (Kalyan Raja Kadari): Error handling + AbortController
  // to cancel stale in-flight requests when filters change.
  // Feature 5: Resets products and offset when any filter/sort changes.
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const params = new URLSearchParams();
    if (debouncedSearch) params.append("search", debouncedSearch);
    if (selectedCategory) params.append("category", selectedCategory);
    if (selectedSubCategory) params.append("subCategory", selectedSubCategory);
    if (selectedSort) params.append("sort", selectedSort);
    if (appliedMinPrice !== undefined)
      params.append("minPrice", String(appliedMinPrice));
    if (appliedMaxPrice !== undefined)
      params.append("maxPrice", String(appliedMaxPrice));
    params.append("limit", String(LIMIT));
    params.append("offset", "0");

    fetch(`/api/products?${params}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load products");
        return res.json();
      })
      .then((data) => {
        setProducts(data.products);
        setTotal(data.total);
        setPriceStats(data.priceStats ?? null);
        setLoading(false);
      })
      .catch((err) => {
        // AbortError is expected when a newer request supersedes this one
        if (err.name !== "AbortError") {
          setError("Failed to load products. Please try again.");
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [
    debouncedSearch,
    selectedCategory,
    selectedSubCategory,
    selectedSort,
    appliedMinPrice,
    appliedMaxPrice,
  ]);

  // ──────────────────────────────────────────────────────────────────────────
  // Handlers
  // ──────────────────────────────────────────────────────────────────────────

  // Feature 5 (Kalyan Raja Kadari): Load More handler.
  // Fetches the next page of products and appends them to the existing list.
  const loadMore = async () => {
    setLoadingMore(true);
    const params = new URLSearchParams();
    if (debouncedSearch) params.append("search", debouncedSearch);
    if (selectedCategory) params.append("category", selectedCategory);
    if (selectedSubCategory) params.append("subCategory", selectedSubCategory);
    if (selectedSort) params.append("sort", selectedSort);
    if (appliedMinPrice !== undefined)
      params.append("minPrice", String(appliedMinPrice));
    if (appliedMaxPrice !== undefined)
      params.append("maxPrice", String(appliedMaxPrice));
    params.append("limit", String(LIMIT));
    params.append("offset", String(products.length));

    try {
      const res = await fetch(`/api/products?${params}`);
      if (!res.ok) throw new Error("Failed to load more products");
      const data = await res.json();
      setProducts((prev) => [...prev, ...data.products]);
    } catch {
      setError("Failed to load more products. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  // Feature 7 (Kalyan Raja Kadari): Smooth-scroll back to top.
  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  // Feature 13 (Kalyan Raja Kadari): Toggle and persist view mode.
  const toggleViewMode = useCallback(() => {
    setViewMode((prev) => {
      const next = prev === "grid" ? "list" : "grid";
      localStorage.setItem("viewMode", next);
      return next;
    });
  }, []);

  // Feature 15 (Kalyan Raja Kadari): Toggle wishlist with toast feedback.
  // Stops event propagation so the Link wrapper doesn't navigate.
  const handleWishlistToggle = useCallback(
    (sku: string, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const added = toggleWishlist(sku);
      toast(
        added ? "Added to wishlist" : "Removed from wishlist",
        added ? "success" : "info"
      );
    },
    [toggleWishlist, toast]
  );

  // Feature 24 (Kalyan Raja Kadari): Open Quick View modal for a product.
  const handleQuickView = useCallback(
    (product: Product, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setQuickViewProduct(product);
    },
    []
  );

  // ──────────────────────────────────────────────────────────────────────────
  // Derived state
  // ──────────────────────────────────────────────────────────────────────────

  // Helper: true when any filter, search, sort, or price range is active
  const hasActiveFilters =
    search ||
    selectedCategory ||
    selectedSubCategory ||
    selectedSort ||
    minPriceInput ||
    maxPriceInput;

  // Feature 12 (Kalyan Raja Kadari): Build a list of active filter chips.
  // Each chip has a label for display and an onRemove callback.
  const activeChips: { key: string; label: string; onRemove: () => void }[] =
    [];

  if (debouncedSearch) {
    activeChips.push({
      key: "search",
      label: `Search: "${debouncedSearch}"`,
      onRemove: () => setSearch(""),
    });
  }
  if (selectedCategory) {
    activeChips.push({
      key: "category",
      label: `Category: ${selectedCategory}`,
      onRemove: () => setSelectedCategory(undefined),
    });
  }
  if (selectedSubCategory) {
    activeChips.push({
      key: "subCategory",
      label: `Subcategory: ${selectedSubCategory}`,
      onRemove: () => setSelectedSubCategory(undefined),
    });
  }
  if (selectedSort) {
    activeChips.push({
      key: "sort",
      label: `Sort: ${SORT_LABELS[selectedSort] || selectedSort}`,
      onRemove: () => setSelectedSort(undefined),
    });
  }
  if (appliedMinPrice !== undefined) {
    activeChips.push({
      key: "minPrice",
      label: `Min: $${appliedMinPrice}`,
      onRemove: () => setMinPriceInput(""),
    });
  }
  if (appliedMaxPrice !== undefined) {
    activeChips.push({
      key: "maxPrice",
      label: `Max: $${appliedMaxPrice}`,
      onRemove: () => setMaxPriceInput(""),
    });
  }

  // Clear all filters, search, sort, and price range
  const clearAllFilters = () => {
    setSearch("");
    setSelectedCategory(undefined);
    setSelectedSubCategory(undefined);
    setSelectedSort(undefined);
    setMinPriceInput("");
    setMaxPriceInput("");
  };

  // Feature 9 (Kalyan Raja Kadari): Build a contextual empty-state message.
  // Instead of the generic "No products found", tells the user *why* there are
  // no results, e.g. "No products found matching 'xyz' in Tablets".
  const emptyMessage = (() => {
    const parts: string[] = [];
    if (debouncedSearch) parts.push(`matching "${debouncedSearch}"`);
    if (selectedCategory) parts.push(`in ${selectedCategory}`);
    if (selectedSubCategory) parts.push(`› ${selectedSubCategory}`);
    if (appliedMinPrice !== undefined || appliedMaxPrice !== undefined) {
      const range =
        appliedMinPrice !== undefined && appliedMaxPrice !== undefined
          ? `$${appliedMinPrice} – $${appliedMaxPrice}`
          : appliedMinPrice !== undefined
            ? `above $${appliedMinPrice}`
            : `below $${appliedMaxPrice}`;
      parts.push(`priced ${range}`);
    }
    return parts.length > 0
      ? `No products found ${parts.join(" ")}`
      : "No products found";
  })();

  // ──────────────────────────────────────────────────────────────────────────
  // Render
  // ──────────────────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b sticky top-0 z-10 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-6">
          {/* Feature 1 (Kalyan Raja Kadari): Header with dark mode toggle */}
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-4xl font-bold">StackShop</h1>
            <div className="flex items-center gap-2">
              {/* Feature 13 (Kalyan Raja Kadari): Grid / List view toggle */}
              <Button
                variant="outline"
                size="icon"
                onClick={toggleViewMode}
                aria-label={
                  viewMode === "grid"
                    ? "Switch to list view"
                    : "Switch to grid view"
                }
              >
                {viewMode === "grid" ? (
                  <List className="h-4 w-4" />
                ) : (
                  <LayoutGrid className="h-4 w-4" />
                )}
              </Button>

              {/* Feature 32 (Kalyan Raja Kadari): Categories browse link */}
              <Link href="/categories">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Browse Categories"
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
              </Link>

              {/* Feature 15 (Kalyan Raja Kadari): Wishlist link with count badge */}
              <Link href="/wishlist">
                <Button
                  variant="outline"
                  size="icon"
                  className="relative"
                  aria-label="Wishlist"
                >
                  <Heart className="h-4 w-4" />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 h-4 min-w-4 rounded-full bg-red-500 text-[10px] font-bold text-white flex items-center justify-center px-0.5">
                      {wishlistCount}
                    </span>
                  )}
                </Button>
              </Link>

              {/* Feature 22 (Kalyan Raja Kadari): Cart icon with count badge */}
              <Link href="/cart">
                <Button
                  variant="outline"
                  size="icon"
                  className="relative"
                  aria-label="Cart"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 h-4 min-w-4 rounded-full bg-primary text-[10px] font-bold text-primary-foreground flex items-center justify-center px-0.5">
                      {cartCount}
                    </span>
                  )}
                </Button>
              </Link>

              <Button
                variant="outline"
                size="icon"
                onClick={toggleTheme}
                aria-label="Toggle theme"
              >
                {resolvedTheme === "dark" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Primary filter row: search, category, subcategory, sort */}
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            {/* Feature 8 (Kalyan Raja Kadari): Search input with ref for Cmd+K
                keyboard shortcut focus. The placeholder shows the shortcut hint
                so discoverable without documentation. */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                ref={searchInputRef}
                placeholder="Search products... (⌘K)"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => search.length >= 2 && setShowSuggestions(true)}
                className="pl-10"
              />
              {/* Feature 31 (Kalyan Raja Kadari): Search suggestions dropdown */}
              <SearchSuggestions
                query={search}
                visible={showSuggestions}
                onSelect={(text) => setSearch(text)}
                onClose={() => setShowSuggestions(false)}
              />
            </div>

            <Select
              value={selectedCategory}
              onValueChange={(value) => setSelectedCategory(value || undefined)}
            >
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {selectedCategory && subCategories.length > 0 && (
              <Select
                value={selectedSubCategory}
                onValueChange={(value) =>
                  setSelectedSubCategory(value || undefined)
                }
              >
                <SelectTrigger className="w-full md:w-[200px]">
                  <SelectValue placeholder="All Subcategories" />
                </SelectTrigger>
                <SelectContent>
                  {subCategories.map((subCat) => (
                    <SelectItem key={subCat} value={subCat}>
                      {subCat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            {/* Feature 3 (Kalyan Raja Kadari): Sort dropdown */}
            <Select
              value={selectedSort}
              onValueChange={(value) => setSelectedSort(value || undefined)}
            >
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Sort By" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
                <SelectItem value="name-asc">Name: A to Z</SelectItem>
                <SelectItem value="name-desc">Name: Z to A</SelectItem>
              </SelectContent>
            </Select>

            {hasActiveFilters && (
              <Button variant="outline" onClick={clearAllFilters}>
                Clear Filters
              </Button>
            )}
          </div>

          {/* Feature 4 (Kalyan Raja Kadari): Price range filter row */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
            <span className="text-sm text-muted-foreground whitespace-nowrap">
              Price Range:
            </span>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                placeholder="Min"
                value={minPriceInput}
                onChange={(e) => setMinPriceInput(e.target.value)}
                className="w-28"
                min="0"
                step="0.01"
              />
              <span className="text-muted-foreground">—</span>
              <Input
                type="number"
                placeholder="Max"
                value={maxPriceInput}
                onChange={(e) => setMaxPriceInput(e.target.value)}
                className="w-28"
                min="0"
                step="0.01"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Feature 26 (Kalyan Raja Kadari): Hero section — shown only when
            no filters are active, giving the landing page a welcoming feel. */}
        {!loading && !error && products.length > 0 && !hasActiveFilters && (
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border mb-8 p-8 md:p-12 animate-fade-in-up">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium text-primary">
                  Welcome to StackShop
                </span>
              </div>
              <h2 className="text-2xl md:text-4xl font-bold mb-3">
                Discover Amazing Products
              </h2>
              <p className="text-muted-foreground max-w-lg mb-6">
                Browse {total.toLocaleString()} products across multiple
                categories. Find the perfect item at the best price.
              </p>
              <div className="flex flex-wrap gap-3">
                <Button
                  onClick={() => searchInputRef.current?.focus()}
                  className="gap-2"
                >
                  <Search className="h-4 w-4" />
                  Start Shopping
                </Button>
                <Link href="/deals">
                  <Button variant="outline" className="gap-2">
                    <Tag className="h-4 w-4" />
                    Today&apos;s Deals
                  </Button>
                </Link>
                <Link href="/wishlist">
                  <Button variant="outline" className="gap-2">
                    <Heart className="h-4 w-4" />
                    My Wishlist
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Feature 12 (Kalyan Raja Kadari): Active filter chips.
            Each selected filter appears as a removable badge so users can
            see at a glance what's active and remove individual filters
            without clearing everything. */}
        {activeChips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <span className="text-sm text-muted-foreground">
              Active filters:
            </span>
            {activeChips.map((chip) => (
              <Badge
                key={chip.key}
                variant="secondary"
                className="cursor-pointer gap-1 pr-1"
                onClick={chip.onRemove}
              >
                {chip.label}
                <X className="h-3 w-3 ml-1" />
              </Badge>
            ))}
          </div>
        )}

        {/* Feature 11 (Kalyan Raja Kadari): Price statistics bar.
            Shows the min, max, and average price for the current filtered set.
            Helps users understand the price landscape before refining filters. */}
        {!loading && priceStats && products.length > 0 && (
          <div className="flex flex-wrap items-center gap-4 mb-4 rounded-lg border bg-muted/50 px-4 py-3 text-sm">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <BarChart3 className="h-4 w-4" />
              <span className="font-medium">Price overview:</span>
            </div>
            <div className="flex items-center gap-1.5">
              <TrendingDown className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
              <span>
                Low{" "}
                <span className="font-semibold">
                  ${priceStats.min.toFixed(2)}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <BarChart3 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" />
              <span>
                Avg{" "}
                <span className="font-semibold">
                  ${priceStats.avg.toFixed(2)}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <TrendingUp className="h-3.5 w-3.5 text-red-600 dark:text-red-400" />
              <span>
                High{" "}
                <span className="font-semibold">
                  ${priceStats.max.toFixed(2)}
                </span>
              </span>
            </div>
          </div>
        )}

        {/* Feature 2 (Kalyan Raja Kadari): Skeleton loading cards */}
        {loading ? (
          <div>
            <Skeleton className="h-4 w-48 mb-4" />
            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ProductListSkeleton key={i} />
                ))}
              </div>
            )}
          </div>
        ) : error ? (
          <div className="text-center py-12">
            <p className="text-destructive">{error}</p>
          </div>
        ) : products.length === 0 ? (
          // Feature 9 (Kalyan Raja Kadari): Contextual empty state with
          // an SVG illustration and a message explaining *why* there are
          // no results, plus a clear-filters CTA to help the user recover.
          <div className="text-center py-16 space-y-4">
            <div className="mx-auto w-24 h-24 rounded-full bg-muted flex items-center justify-center">
              <Search className="h-10 w-10 text-muted-foreground" />
            </div>
            <p className="text-lg text-muted-foreground">{emptyMessage}</p>
            {hasActiveFilters && (
              <Button variant="outline" onClick={clearAllFilters}>
                Clear all filters
              </Button>
            )}
          </div>
        ) : (
          <>
            {/* Bug fix #5 (Kalyan Raja Kadari): Show total from API */}
            <p className="text-sm text-muted-foreground mb-4">
              Showing {products.length} of {total} products
            </p>

            {/* Feature 13 (Kalyan Raja Kadari): Conditional grid or list view */}
            {viewMode === "grid" ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product) => (
                  // Bug fix #8 + Feature 14 (Kalyan Raja Kadari): Clean dynamic
                  // route /product/[sku] and wishlist heart overlay.
                  <div
                    key={product.stacklineSku}
                    className="relative group animate-fade-in-up"
                  >
                    {/* Feature 15 + 24: Action buttons — wishlist & quick view */}
                    <div className="absolute top-2 right-2 z-10 flex flex-col gap-1.5">
                      <button
                        onClick={(e) =>
                          handleWishlistToggle(product.stacklineSku, e)
                        }
                        className={`p-1.5 rounded-full bg-background/80 backdrop-blur-sm shadow-sm transition-all ${
                          isInWishlist(product.stacklineSku)
                            ? "opacity-100 text-red-500"
                            : "opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-500"
                        }`}
                        aria-label="Toggle wishlist"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            isInWishlist(product.stacklineSku)
                              ? "fill-current"
                              : ""
                          }`}
                        />
                      </button>
                      <button
                        onClick={(e) => handleQuickView(product, e)}
                        className="p-1.5 rounded-full bg-background/80 backdrop-blur-sm shadow-sm opacity-0 group-hover:opacity-100 transition-all text-muted-foreground hover:text-primary"
                        aria-label="Quick view"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                    {/* Feature 27: Sale badge */}
                    {product.retailPrice > 50 && (
                      <div className="absolute top-2 left-2 z-10">
                        <Badge className="bg-green-600 hover:bg-green-600 text-white text-[10px] px-1.5 py-0.5 gap-0.5">
                          <Tag className="h-2.5 w-2.5" />
                          Sale
                        </Badge>
                      </div>
                    )}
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
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                              />
                            )}
                          </div>
                        </CardHeader>
                        <CardContent className="pt-4">
                          <CardTitle className="text-base line-clamp-2 mb-2">
                            {product.title}
                          </CardTitle>
                          <CardDescription className="flex gap-2 flex-wrap">
                            <Badge variant="secondary">
                              {product.categoryName}
                            </Badge>
                            <Badge variant="outline">
                              {product.subCategoryName}
                            </Badge>
                          </CardDescription>
                        </CardContent>
                        <CardFooter className="flex items-center justify-between">
                          <div>
                            <span className="font-semibold text-lg">
                              ${product.retailPrice.toFixed(2)}
                            </span>
                            {product.retailPrice > 50 && (
                              <span className="ml-2 text-sm text-muted-foreground line-through">
                                $
                                {(
                                  Math.round(product.retailPrice * 1.2 * 100) /
                                  100
                                ).toFixed(2)}
                              </span>
                            )}
                          </div>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </CardFooter>
                      </Card>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              // Feature 13 (Kalyan Raja Kadari): List view — horizontal card
              // layout showing more information at a glance, ideal for
              // comparison shopping.
              <div className="space-y-4">
                {products.map((product) => (
                  // Feature 14 (Kalyan Raja Kadari): Proper dynamic route links.
                  <div
                    key={product.stacklineSku}
                    className="relative group animate-fade-in-up"
                  >
                    {/* Feature 15 + 24: Action buttons */}
                    <div className="absolute top-2 right-2 z-10 flex gap-1.5">
                      <button
                        onClick={(e) =>
                          handleWishlistToggle(product.stacklineSku, e)
                        }
                        className={`p-1.5 rounded-full bg-background/80 backdrop-blur-sm shadow-sm transition-all ${
                          isInWishlist(product.stacklineSku)
                            ? "opacity-100 text-red-500"
                            : "opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-500"
                        }`}
                        aria-label="Toggle wishlist"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            isInWishlist(product.stacklineSku)
                              ? "fill-current"
                              : ""
                          }`}
                        />
                      </button>
                      <button
                        onClick={(e) => handleQuickView(product, e)}
                        className="p-1.5 rounded-full bg-background/80 backdrop-blur-sm shadow-sm opacity-0 group-hover:opacity-100 transition-all text-muted-foreground hover:text-primary"
                        aria-label="Quick view"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                    <Link href={`/product/${product.stacklineSku}`}>
                      <Card className="hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col sm:flex-row overflow-hidden hover:-translate-y-0.5">
                        <div className="relative h-48 sm:h-auto sm:w-48 flex-shrink-0 bg-muted">
                          {product.imageUrls[0] && (
                            <Image
                              src={product.imageUrls[0]}
                              alt={product.title}
                              fill
                              className="object-contain p-4 group-hover:scale-105 transition-transform duration-300"
                              sizes="200px"
                            />
                          )}
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-4">
                          <div>
                            <h3 className="font-semibold text-base line-clamp-2 mb-2">
                              {product.title}
                            </h3>
                            <div className="flex gap-2 flex-wrap mb-2">
                              <Badge variant="secondary">
                                {product.categoryName}
                              </Badge>
                              <Badge variant="outline">
                                {product.subCategoryName}
                              </Badge>
                            </div>
                            {product.featureBullets.length > 0 && (
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {product.featureBullets[0]}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center justify-between mt-3">
                            <span className="font-semibold text-lg">
                              ${product.retailPrice.toFixed(2)}
                            </span>
                            <Button variant="outline" size="sm">
                              View Details
                            </Button>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  </div>
                ))}
              </div>
            )}

            {/* Feature 5 (Kalyan Raja Kadari): "Load More" pagination button */}
            {products.length < total && (
              <div className="flex justify-center mt-8">
                <Button
                  onClick={loadMore}
                  disabled={loadingMore}
                  variant="outline"
                  className="min-w-[200px]"
                >
                  {loadingMore
                    ? "Loading..."
                    : `Load More (${total - products.length} remaining)`}
                </Button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Feature 7 (Kalyan Raja Kadari): Floating back-to-top button.
          Appears after scrolling 400px, uses smooth scroll animation.
          Positioned bottom-right with a subtle entrance transition. */}
      {showBackToTop && (
        <Button
          onClick={scrollToTop}
          variant="outline"
          size="icon"
          className="fixed bottom-6 right-6 z-50 rounded-full shadow-lg transition-opacity"
          aria-label="Back to top"
        >
          <ArrowUp className="h-4 w-4" />
        </Button>
      )}

      {/* Feature 24 (Kalyan Raja Kadari): Quick View Modal */}
      <QuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </div>
  );
}

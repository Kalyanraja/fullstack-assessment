// Author: Kalyan Raja Kadari
// Feature 32: Category Browse Page
// A dedicated page for browsing all product categories with product counts
// and visual cards. Clicking a category navigates to the home page with the
// category filter pre-applied via URL query params.

'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  Grid3X3,
  ChevronRight,
  Package,
  Layers,
} from 'lucide-react';
import Link from 'next/link';

interface CategoryInfo {
  name: string;
  count: number;
  subCategories: { name: string; count: number }[];
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<CategoryInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  useEffect(() => {
    async function loadCategories() {
      try {
        // Fetch categories
        const catRes = await fetch('/api/categories');
        const catData = await catRes.json();
        const catNames: string[] = catData.categories;

        // For each category, fetch subcategories and counts
        const categoryInfos: CategoryInfo[] = await Promise.all(
          catNames.map(async (name) => {
            const [productsRes, subCatRes] = await Promise.all([
              fetch(`/api/products?category=${encodeURIComponent(name)}&limit=0`),
              fetch(`/api/subcategories?category=${encodeURIComponent(name)}`),
            ]);
            const productsData = await productsRes.json();
            const subCatData = await subCatRes.json();

            // Get counts per subcategory
            const subCats: { name: string; count: number }[] = await Promise.all(
              (subCatData.subCategories as string[]).map(async (subName) => {
                const subRes = await fetch(
                  `/api/products?category=${encodeURIComponent(name)}&subCategory=${encodeURIComponent(subName)}&limit=0`
                );
                const subData = await subRes.json();
                return { name: subName, count: subData.total };
              })
            );

            return {
              name,
              count: productsData.total,
              subCategories: subCats,
            };
          })
        );

        setCategories(categoryInfos);
      } catch {
        console.error('Failed to load categories');
      } finally {
        setLoading(false);
      }
    }

    loadCategories();
  }, []);

  // Category gradient colors for visual variety
  const gradients = [
    'from-blue-500/10 to-blue-600/5',
    'from-purple-500/10 to-purple-600/5',
    'from-emerald-500/10 to-emerald-600/5',
    'from-orange-500/10 to-orange-600/5',
    'from-rose-500/10 to-rose-600/5',
    'from-cyan-500/10 to-cyan-600/5',
    'from-amber-500/10 to-amber-600/5',
    'from-indigo-500/10 to-indigo-600/5',
  ];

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
          <Grid3X3 className="h-6 w-6" />
          <h1 className="text-3xl font-bold">Browse Categories</h1>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6 space-y-3">
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-4 w-20" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category, idx) => (
              <Card
                key={category.name}
                className={`animate-fade-in-up overflow-hidden transition-all hover:shadow-lg`}
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <div className={`bg-gradient-to-br ${gradients[idx % gradients.length]} p-6`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Layers className="h-5 w-5 text-primary" />
                      <h2 className="text-lg font-bold">{category.name}</h2>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {category.count} products
                    </Badge>
                  </div>

                  <Link
                    href={`/?category=${encodeURIComponent(category.name)}`}
                    className="inline-flex items-center gap-1 text-sm text-primary hover:underline font-medium mt-1"
                  >
                    View all <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <CardContent className="p-4">
                  <button
                    onClick={() =>
                      setExpandedCategory(
                        expandedCategory === category.name ? null : category.name
                      )
                    }
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors w-full text-left flex items-center justify-between"
                  >
                    <span>{category.subCategories.length} subcategories</span>
                    <ChevronRight
                      className={`h-3.5 w-3.5 transition-transform ${
                        expandedCategory === category.name ? 'rotate-90' : ''
                      }`}
                    />
                  </button>

                  {expandedCategory === category.name && (
                    <div className="mt-3 space-y-1.5 animate-slide-down">
                      {category.subCategories.map((sub) => (
                        <Link
                          key={sub.name}
                          href={`/?category=${encodeURIComponent(category.name)}&subCategory=${encodeURIComponent(sub.name)}`}
                          className="flex items-center justify-between py-1.5 px-2 rounded-md hover:bg-muted transition-colors text-sm"
                        >
                          <span className="flex items-center gap-2">
                            <Package className="h-3.5 w-3.5 text-muted-foreground" />
                            {sub.name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {sub.count}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Author: Kalyan Raja Kadari
// Feature 31: Search Suggestions API
// Returns product title suggestions as the user types in the search bar.
// Limited to 6 suggestions for a clean dropdown experience.

import { NextRequest, NextResponse } from 'next/server';
import { productService } from '@/lib/products';

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get('q');

  if (!query || query.length < 2) {
    return NextResponse.json({ suggestions: [] });
  }

  const lowerQuery = query.toLowerCase();

  // Get matching products and extract unique suggestions
  const products = productService.getAll({ search: query, limit: 20 });

  // Build diverse suggestions: product titles, categories, subcategories
  const titleSuggestions = products
    .map((p) => ({
      type: 'product' as const,
      text: p.title,
      sku: p.stacklineSku,
      price: p.retailPrice,
      imageUrl: p.imageUrls[0] || '',
    }))
    .slice(0, 4);

  // Category suggestions
  const categories = new Set<string>();
  const subCategories = new Set<string>();
  for (const p of products) {
    if (p.categoryName.toLowerCase().includes(lowerQuery)) {
      categories.add(p.categoryName);
    }
    if (p.subCategoryName.toLowerCase().includes(lowerQuery)) {
      subCategories.add(p.subCategoryName);
    }
  }

  const categorySuggestions = Array.from(categories).slice(0, 2).map((name) => ({
    type: 'category' as const,
    text: name,
  }));

  const subCategorySuggestions = Array.from(subCategories).slice(0, 2).map((name) => ({
    type: 'subcategory' as const,
    text: name,
  }));

  return NextResponse.json({
    suggestions: [...categorySuggestions, ...subCategorySuggestions, ...titleSuggestions].slice(0, 6),
    totalResults: products.length,
  });
}

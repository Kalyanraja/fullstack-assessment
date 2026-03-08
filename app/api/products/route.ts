// Author: Kalyan Raja Kadari
// Products API route — supports filtering by category, subcategory, search,
// price range, sorting, and offset-based pagination.

import { NextRequest, NextResponse } from 'next/server';
import { productService } from '@/lib/products';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const filters = {
    category: searchParams.get('category') || undefined,
    subCategory: searchParams.get('subCategory') || undefined,
    search: searchParams.get('search') || undefined,
    // Feature 3 (Kalyan Raja Kadari): Sort query param for ordering results.
    sort: searchParams.get('sort') || undefined,
    // Feature 4 (Kalyan Raja Kadari): Price range query params for filtering.
    minPrice: searchParams.get('minPrice') ? parseFloat(searchParams.get('minPrice')!) : undefined,
    maxPrice: searchParams.get('maxPrice') ? parseFloat(searchParams.get('maxPrice')!) : undefined,
    limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 20,
    offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : 0,
  };

  const products = productService.getAll(filters);
  const total = productService.getTotalCount({
    category: filters.category,
    subCategory: filters.subCategory,
    search: filters.search,
    // Feature 4 (Kalyan Raja Kadari): Include price filters in total count
    // so the "Showing X of Y" display reflects the price-constrained set.
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
  });

  // Feature 12 (Kalyan Raja Kadari): Include price statistics for the current
  // filter set so the UI can display a contextual price bar.
  const priceStats = productService.getPriceStats({
    category: filters.category,
    subCategory: filters.subCategory,
    search: filters.search,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
  });

  return NextResponse.json({
    products,
    total,
    limit: filters.limit,
    offset: filters.offset,
    priceStats,
  });
}

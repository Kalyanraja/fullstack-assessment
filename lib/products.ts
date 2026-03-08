// Author: Kalyan Raja Kadari
// Product service layer — handles all data access, filtering, sorting, and pagination.

import productsData from '@/sample-products.json';

export interface Product {
  stacklineSku: string;
  featureBullets: string[];
  imageUrls: string[];
  subCategoryId: number;
  title: string;
  categoryName: string;
  retailerSku: string;
  // Bug fix #2: retailPrice was missing from the original interface even though
  // every record in sample-products.json contains it. Without this field,
  // TypeScript would error on any attempt to access product.retailPrice.
  retailPrice: number;
  categoryId: number;
  subCategoryName: string;
}

export interface ProductFilters {
  category?: string;
  subCategory?: string;
  search?: string;
  // Feature 3 (Kalyan Raja Kadari): Sort parameter for ordering results.
  // Supported values: "price-asc", "price-desc", "name-asc", "name-desc".
  sort?: string;
  // Feature 4 (Kalyan Raja Kadari): Price range bounds for filtering products.
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
  offset?: number;
}

export class ProductService {
  private products: Product[];

  constructor() {
    this.products = productsData as Product[];
  }

  getAll(filters?: ProductFilters): Product[] {
    let filtered = [...this.products];

    if (filters?.category) {
      filtered = filtered.filter(
        (p) => p.categoryName.toLowerCase() === filters.category!.toLowerCase()
      );
    }

    if (filters?.subCategory) {
      filtered = filtered.filter(
        (p) => p.subCategoryName.toLowerCase() === filters.subCategory!.toLowerCase()
      );
    }

    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.title.toLowerCase().includes(searchLower) ||
          p.categoryName.toLowerCase().includes(searchLower) ||
          p.subCategoryName.toLowerCase().includes(searchLower)
      );
    }

    // Feature 4 (Kalyan Raja Kadari): Price range filtering.
    // Applied after text/category filters, before sorting and pagination,
    // so the total count and sort order reflect the price-constrained set.
    if (filters?.minPrice !== undefined) {
      filtered = filtered.filter((p) => p.retailPrice >= filters.minPrice!);
    }
    if (filters?.maxPrice !== undefined) {
      filtered = filtered.filter((p) => p.retailPrice <= filters.maxPrice!);
    }

    // Feature 3 (Kalyan Raja Kadari): Sorting implementation.
    // Sort is applied AFTER all filters but BEFORE pagination slicing.
    // This ensures the sorted order is consistent across paginated pages.
    if (filters?.sort) {
      switch (filters.sort) {
        case 'price-asc':
          filtered.sort((a, b) => a.retailPrice - b.retailPrice);
          break;
        case 'price-desc':
          filtered.sort((a, b) => b.retailPrice - a.retailPrice);
          break;
        case 'name-asc':
          filtered.sort((a, b) => a.title.localeCompare(b.title));
          break;
        case 'name-desc':
          filtered.sort((a, b) => b.title.localeCompare(a.title));
          break;
      }
    }

    const offset = filters?.offset || 0;
    const limit = filters?.limit || filtered.length;

    return filtered.slice(offset, offset + limit);
  }

  getById(sku: string): Product | undefined {
    return this.products.find((p) => p.stacklineSku === sku);
  }

  getCategories(): string[] {
    const categories = new Set(this.products.map((p) => p.categoryName));
    return Array.from(categories).sort();
  }

  getSubCategories(category?: string): string[] {
    let filtered = this.products;

    if (category) {
      filtered = filtered.filter(
        (p) => p.categoryName.toLowerCase() === category.toLowerCase()
      );
    }

    const subCategories = new Set(filtered.map((p) => p.subCategoryName));
    return Array.from(subCategories).sort();
  }

  getTotalCount(filters?: Omit<ProductFilters, 'limit' | 'offset' | 'sort'>): number {
    return this.getAll(filters).length;
  }

  // Feature 12 (Kalyan Raja Kadari): Price statistics for the current filter set.
  // Returns min, max, and average prices so the UI can display a price context bar.
  // This runs on the full filtered set (ignoring pagination) to give accurate stats.
  getPriceStats(filters?: Omit<ProductFilters, 'limit' | 'offset' | 'sort'>): {
    min: number;
    max: number;
    avg: number;
  } | null {
    const all = this.getAll(filters);
    if (all.length === 0) return null;

    let min = Infinity;
    let max = -Infinity;
    let sum = 0;

    for (const p of all) {
      if (p.retailPrice < min) min = p.retailPrice;
      if (p.retailPrice > max) max = p.retailPrice;
      sum += p.retailPrice;
    }

    return {
      min: Math.round(min * 100) / 100,
      max: Math.round(max * 100) / 100,
      avg: Math.round((sum / all.length) * 100) / 100,
    };
  }
}

export const productService = new ProductService();

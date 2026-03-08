# StackShop — Full-Stack eCommerce Application

> **Author:** Kalyan Raja Kadari
> **Tech Stack:** Next.js 15.5.4 | React 19.1.0 | TypeScript | Tailwind CSS v4 | shadcn/ui

A modern, feature-rich eCommerce product catalog built from the ground up with production-grade patterns, accessibility, and a polished UI. This project demonstrates comprehensive full-stack skills including server-side data access, state management, responsive design, and user-experience optimization.

---

## Table of Contents

- [Quick Start](#quick-start)
- [Architecture](#architecture)
- [Bug Fixes](#bug-fixes-13-issues-resolved)
- [Features Implemented](#features-implemented-34-features)
- [Pages & Routes](#pages--routes)
- [Key Technical Decisions](#key-technical-decisions)
- [Project Structure](#project-structure)

---

## Quick Start

```bash
# Install dependencies
npm install

# Run development server (Turbopack)
npm run dev

# Production build
npm run build && npm start
```

The app runs at **http://localhost:3000** by default.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                         Next.js App Router                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │  Client Pages │  │  API Routes  │  │  Server Components   │   │
│  │  (React 19)   │  │  /api/*      │  │  layout.tsx          │   │
│  └──────┬───────┘  └──────┬───────┘  └──────────────────────┘   │
│         │                  │                                      │
│  ┌──────┴───────┐  ┌──────┴───────┐                              │
│  │   Context     │  │ ProductService│                             │
│  │   Providers   │  │  (lib/)       │                             │
│  │  - Theme      │  │  In-memory    │                             │
│  │  - Cart       │  │  JSON data    │                             │
│  │  - Wishlist   │  │  access       │                             │
│  │  - Toast      │  │               │                             │
│  └──────────────┘  └──────────────┘                              │
└──────────────────────────────────────────────────────────────────┘
```

**Key architectural patterns:**
- **React Context** for global state (cart, wishlist, theme, toast notifications)
- **localStorage persistence** for cart, wishlist, view mode, and recently viewed products
- **Server-side data service** (`ProductService` class) for filtering, sorting, pagination, and price statistics
- **AbortController** for race condition prevention on concurrent API calls
- **Debouncing** (300ms search, 500ms price range) for optimal API call reduction

---

## Bug Fixes (13 Issues Resolved)

| # | Bug | Root Cause | Fix |
|---|-----|-----------|-----|
| 1 | Subcategories showed items from all categories | `/api/subcategories` not receiving category filter | Pass `category` as query param to subcategories API |
| 2 | `retailPrice` inaccessible in TypeScript | Missing from `Product` interface in `lib/products.ts` | Added `retailPrice: number` to the interface |
| 3 | Missing fields in client-side `Product` interface | Only 5 of 8 fields declared in `app/page.tsx` | Added `featureBullets`, `retailerSku`, `retailPrice` |
| 4 | No error handling on product fetch | Failed fetches silently broke the UI | Added try-catch with user-facing error states |
| 5 | "Showing X of Y" count incorrect | Displayed array length, not total from API | Use `data.total` from API response |
| 6 | Rapid typing caused stale search results | No debouncing — every keystroke fired an API call | 300ms debounce via `setTimeout` + cleanup |
| 7 | Image `src` could be empty string | Products with empty `imageUrls` array caused errors | Conditional rendering: `{imageUrls[0] && <Image>}` |
| 8 | Product links used query params | `/product?sku=X` is not SEO-friendly | Migrated to dynamic route `/product/[sku]` |
| 9 | Generic metadata title | Layout title was "Create Next App" | Changed to "StackShop" with proper description |
| 10 | Race conditions on rapid filter changes | Stale responses overwriting newer ones | `AbortController` cancels previous in-flight requests |
| 11 | Missing `alt` attributes on images | Accessibility violation | Added descriptive `alt` from product title |
| 12 | `next/image` missing `sizes` prop | Performance warning in console | Added responsive `sizes` attributes to all `<Image>` components |
| 13 | Breadcrumb navigation broken | Home page didn't read URL query params on mount | Added `useEffect` to hydrate filter state from `window.location.search` |

---

## Features Implemented (34 Features)

### Core Shopping Features

| # | Feature | Description |
|---|---------|-------------|
| 1 | **Dark Mode** | System-aware theme toggle with localStorage persistence and FOUC prevention |
| 2 | **Skeleton Loading** | Layout-matching skeletons for both grid and list views during data fetches |
| 3 | **Sort Options** | 4-way sorting: Price (asc/desc), Name (asc/desc) — applied server-side before pagination |
| 4 | **Price Range Filter** | Min/max inputs with 500ms debounce, applied in the data service layer |
| 5 | **Load More Pagination** | Offset-based "Load More" button with remaining count indicator |
| 6 | **Related Products** | Same-subcategory products shown on the detail page |
| 7 | **Back to Top** | Floating button appears after 400px scroll, smooth scroll animation |
| 8 | **Keyboard Shortcuts** | `Cmd+K` / `Ctrl+K` focuses the search bar (with hint in placeholder) |
| 9 | **Contextual Empty States** | Explains *why* no results found, with clear-filters CTA |
| 10 | **Image Zoom** | Cursor-following `transform-origin` zoom on product detail images |

### UI & Navigation

| # | Feature | Description |
|---|---------|-------------|
| 11 | **Price Statistics Bar** | Min/max/avg price display for current filter set |
| 12 | **Active Filter Chips** | Removable badges showing all active filters at a glance |
| 13 | **Grid/List View Toggle** | Switchable layouts with localStorage persistence |
| 14 | **Dynamic Routing** | Clean `/product/[sku]` URLs with backward-compatible redirect from `/product?sku=` |
| 15 | **Wishlist** | Full wishlist system with React Context, localStorage persistence, heart overlays |
| 16 | **Toast Notifications** | Success/error/info toasts with auto-dismiss, slide-in animations |
| 17 | **Breadcrumb Navigation** | `Home > Category > Subcategory > Product` with clickable filter links |
| 18 | **Recently Viewed** | Tracks last 8 viewed products in localStorage, displayed on product pages |
| 19 | **Share Button** | Web Share API with clipboard fallback |
| 20 | **Custom Animations** | `fadeInUp`, `slideDown`, `popIn`, `shimmer`, `heartPulse`, stagger delays |

### Advanced Features

| # | Feature | Description |
|---|---------|-------------|
| 21 | **Footer** | 4-column responsive footer with branding, links, customer service, about |
| 22 | **Shopping Cart** | Full cart with quantity controls, order summary, tax calculation, trust badges |
| 23 | **Cart Page** | Dedicated `/cart` page with item management, free shipping, estimated totals |
| 24 | **Quick View Modal** | Preview products without navigation — image dots, quantity, add-to-cart |
| 25 | **Scroll Progress Bar** | Fixed progress indicator at viewport top showing page scroll position |
| 26 | **Hero Section** | Welcoming landing banner with product count and CTAs (shown when no filters active) |
| 27 | **Sale Badges** | Green sale badges and compare-at (strikethrough) pricing on product cards |
| 28 | **Trust Badges** | Free Shipping, Secure Checkout, 30-Day Returns, Fast Delivery indicators |
| 29 | **Stock Indicator** | "In Stock — Ready to Ship" with green checkmark on product detail page |
| 30 | **Tabbed Product Info** | Features / Details / Shipping tabs replacing plain feature bullets |
| 31 | **Search Suggestions** | Real-time autocomplete dropdown with product thumbnails, prices, category links |
| 32 | **Category Browse Page** | Dedicated `/categories` page with product counts, expandable subcategories |
| 33 | **Newsletter Signup** | Email subscription banner in footer with validation and success feedback |
| 34 | **Deals Page** | `/deals` page with countdown timer, sale pricing, and quick add-to-cart |

---

## Pages & Routes

| Route | Description |
|-------|-------------|
| `/` | Home page — product listing with search, filters, sorting, pagination, hero section |
| `/product/[sku]` | Product detail — zoom, breadcrumbs, cart, wishlist, tabs, trust badges, related products |
| `/cart` | Shopping cart — quantity management, order summary, tax calculation |
| `/wishlist` | Wishlist — all saved products with add-to-cart and remove actions |
| `/categories` | Category browser — all categories with product counts and subcategory drill-down |
| `/deals` | Deals page — discounted products with countdown timer and sale badges |
| `/api/products` | Products API — supports `category`, `subCategory`, `search`, `sort`, `minPrice`, `maxPrice`, `limit`, `offset` |
| `/api/products/[sku]` | Single product API |
| `/api/categories` | Categories list API |
| `/api/subcategories` | Subcategories API (filtered by category) |
| `/api/search-suggestions` | Search suggestions API — returns products, categories, subcategories |

---

## Key Technical Decisions

### 1. Dynamic Routes Over Query Params
Moved from `/product?sku=ABC` to `/product/[sku]` for SEO, shareability, and Next.js best practices. Added a redirect handler at `/product` for backward compatibility.

### 2. Context + localStorage Over External State Libraries
Used React Context for cart, wishlist, and theme state. localStorage provides persistence across sessions without the overhead of Redux or Zustand.

### 3. AbortController for Race Conditions
Every filter change triggers a new API call. AbortController ensures only the latest request's response is applied, preventing UI flicker from stale data.

### 4. Server-Side Filtering and Sorting
All filtering, sorting, and pagination logic lives in `ProductService` (server-side), not in the client. This pattern scales to real databases without changing the API contract.

### 5. FOUC Prevention for Dark Mode
An inline `<script>` in `layout.tsx` reads the theme from localStorage before React hydrates, applying the `.dark` class synchronously to prevent flash of wrong theme.

### 6. Tailwind CSS v4 with oklch Color Space
Uses the latest Tailwind v4 with `@custom-variant dark` and oklch perceptually uniform colors for consistent appearance across light and dark modes.

---

## Project Structure

```
fullstack-assessment/
├── app/
│   ├── api/
│   │   ├── categories/          # GET /api/categories
│   │   ├── products/
│   │   │   ├── route.ts         # GET /api/products (with filters)
│   │   │   └── [sku]/route.ts   # GET /api/products/:sku
│   │   ├── subcategories/       # GET /api/subcategories
│   │   └── search-suggestions/  # GET /api/search-suggestions
│   ├── cart/page.tsx             # Shopping cart page
│   ├── categories/page.tsx       # Category browser
│   ├── deals/page.tsx            # Deals & offers
│   ├── product/
│   │   ├── [sku]/page.tsx        # Dynamic product detail
│   │   └── page.tsx              # Redirect handler
│   ├── wishlist/page.tsx         # Wishlist page
│   ├── globals.css               # Theme + custom animations
│   ├── layout.tsx                # Root layout with providers
│   └── page.tsx                  # Home page
├── components/
│   ├── ui/                       # shadcn/ui primitives
│   ├── cart-provider.tsx         # Cart context + localStorage
│   ├── footer.tsx                # Footer with newsletter
│   ├── quick-view-modal.tsx      # Product quick view overlay
│   ├── scroll-progress.tsx       # Scroll progress bar
│   ├── search-suggestions.tsx    # Autocomplete dropdown
│   ├── theme-provider.tsx        # Dark mode context
│   ├── toast.tsx                 # Toast notification system
│   └── wishlist-provider.tsx     # Wishlist context
├── lib/
│   └── products.ts               # ProductService (data access layer)
├── sample-products.json           # Product dataset
└── package.json
```

---

## Performance Optimizations

- **Turbopack** for fast dev server and production builds
- **Debounced inputs** reduce unnecessary API calls
- **AbortController** cancels stale requests
- **`next/image`** with responsive `sizes` for automatic optimization
- **Passive scroll listeners** for back-to-top and scroll progress
- **Layout-matching skeletons** prevent layout shift during loading
- **localStorage caching** for view preferences, recently viewed, cart, wishlist

---

**Built by Kalyan Raja Kadari** | Next.js 15 | React 19 | TypeScript | Tailwind CSS v4 | shadcn/ui

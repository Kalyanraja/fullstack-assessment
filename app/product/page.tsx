// Author: Kalyan Raja Kadari
// Bug fix #13: Redirect handler for the old /product?sku=XXX URL pattern.
// Now that proper dynamic routing exists at /product/[sku], this page catches
// any legacy links using query-param routing and redirects them to the new
// clean URL. Wrapped in Suspense to satisfy Next.js 15's useSearchParams rule.

'use client';

import { Suspense, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

function RedirectHandler() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sku = searchParams.get('sku');

  useEffect(() => {
    if (sku) {
      router.replace(`/product/${sku}`);
    } else {
      router.replace('/');
    }
  }, [sku, router]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <p className="text-muted-foreground">Redirecting…</p>
    </div>
  );
}

export default function ProductRedirectPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p className="text-muted-foreground">Loading…</p>
        </div>
      }
    >
      <RedirectHandler />
    </Suspense>
  );
}

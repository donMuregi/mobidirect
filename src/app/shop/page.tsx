import React, { Suspense } from 'react';
import { readCategories, readProducts } from '@/lib/db';
import { ShopCatalog } from '@/components/ShopCatalog';

export const dynamic = 'force-dynamic';

export default function ShopPage() {
  const products = readProducts();
  const categories = readCategories();
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1380px] p-12 text-center text-sm text-slate-500">Loading catalog...</div>}>
      <ShopCatalog products={products} categories={categories} />
    </Suspense>
  );
}

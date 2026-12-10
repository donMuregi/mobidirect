import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { getCachedCategories, getCachedProducts } from '@/lib/db';
import { ShopCatalog } from '@/components/ShopCatalog';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Shop Smartphones — MobiDirect Kenya',
  description:
    'Browse genuine smartphones, flagships, foldables, and flash deals in Kenya at MobiDirect.',
};

export default async function ShopPage() {
  const [products, categories] = await Promise.all([
    getCachedProducts(),
    getCachedCategories(),
  ]);

  // Strip heavy PDP-only longDescription from the shop catalog RSC payload
  const lightProducts = products.map(({ longDescription: _omit, ...rest }) => {
    void _omit;
    return rest;
  });

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1380px] p-12 text-center text-sm text-slate-500">
          Loading catalog...
        </div>
      }
    >
      <ShopCatalog products={lightProducts} categories={categories} />
    </Suspense>
  );
}

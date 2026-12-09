import React from 'react';
import {
  getCachedCategories,
  getCachedHomepageSettings,
  getCachedProducts,
} from '@/lib/db';
import { HomeStorefront } from '@/components/HomeStorefront';

export const revalidate = 60;

export default async function HomePage() {
  const [products, categories, homepageSettings] = await Promise.all([
    getCachedProducts(),
    getCachedCategories(),
    getCachedHomepageSettings(),
  ]);

  return (
    <HomeStorefront
      products={products}
      categories={categories}
      settings={homepageSettings}
    />
  );
}

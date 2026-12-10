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

  // Strip heavy PDP-only longDescription from the homepage RSC payload
  const lightProducts = products.map(({ longDescription: _omit, ...rest }) => {
    void _omit;
    return rest;
  });

  return (
    <HomeStorefront
      products={lightProducts}
      categories={categories}
      settings={homepageSettings}
    />
  );
}

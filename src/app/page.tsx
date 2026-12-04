import React from 'react';
import { readCategories, readProducts } from '@/lib/db';
import { HomeStorefront } from '@/components/HomeStorefront';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const products = readProducts();
  const categories = readCategories();
  return <HomeStorefront products={products} categories={categories} />;
}

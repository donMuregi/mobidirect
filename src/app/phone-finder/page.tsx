import React from 'react';
import type { Metadata } from 'next';
import { getCachedProducts } from '@/lib/db';
import { mapProductsToFinderPhones } from '@/lib/phone-finder';
import { PhoneFinderClient } from '@/components/PhoneFinderClient';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Phone Finder — MobiDirect Kenya',
  description:
    'Answer 4 quick questions and get up to 3 tailored smartphone recommendations from live in-stock phones at MobiDirect.',
};

export default async function PhoneFinderPage() {
  const products = await getCachedProducts();
  const inStockPhones = mapProductsToFinderPhones(products);
  return <PhoneFinderClient phones={inStockPhones} />;
}

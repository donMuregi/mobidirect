import React from 'react';
import type { Metadata } from 'next';
import { readProducts } from '@/lib/db';
import { mapProductsToFinderPhones } from '@/lib/phone-finder';
import { PhoneFinderClient } from '@/components/PhoneFinderClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Phone Finder — MobiDirect Kenya',
  description:
    'Answer 4 quick questions and get up to 3 tailored smartphone recommendations from live in-stock phones at MobiDirect.',
};

export default function PhoneFinderPage() {
  const products = readProducts();
  const inStockPhones = mapProductsToFinderPhones(products);
  return <PhoneFinderClient phones={inStockPhones} />;
}

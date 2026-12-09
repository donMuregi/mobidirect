import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getCachedProducts } from '@/lib/db';
import { getProductPriceRange } from '@/lib/types';
import { ProductDetailClient } from '@/components/ProductDetailClient';

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const products = await getCachedProducts();
  const product = products.find((p) => p.slug === slug);
  if (!product) {
    return { title: 'Product Not Found — MobiDirect' };
  }

  const { minPrice } = getProductPriceRange(product);
  const image = product.variations[0]?.image;
  return {
    title: `${product.name} — KSH ${minPrice.toLocaleString('en-KE')} | MobiDirect`,
    description: product.description.slice(0, 160),
    openGraph: {
      title: `${product.name} | MobiDirect Kenya`,
      description: product.description.slice(0, 160),
      images: image ? [{ url: image }] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allProducts = await getCachedProducts();
  const product = allProducts.find((p) => p.slug === slug);
  if (!product) {
    notFound();
  }

  const related = allProducts.filter((p) => p.id !== product.id).slice(0, 4);
  const { minPrice } = getProductPriceRange(product);
  const inStock = product.variations.some((v) => v.stock > 0);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mobidirect.co.ke';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    brand: { '@type': 'Brand', name: product.brand },
    description: product.description,
    image: product.variations[0]?.image ? `${siteUrl}${product.variations[0].image}` : undefined,
    sku: product.variations[0]?.sku,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'KES',
      price: minPrice,
      availability: inStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
      url: `${siteUrl}/product/${product.slug}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient product={product} relatedProducts={related} />
    </>
  );
}

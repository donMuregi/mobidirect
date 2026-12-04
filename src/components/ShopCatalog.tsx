'use client';

import React, { useMemo, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { SlidersHorizontal, X, Flame, Heart, ArrowLeftRight } from 'lucide-react';
import { Category, Product, getProductPriceRange } from '@/lib/types';
import { ProductCard } from './ProductCard';
import { SaleProductCard } from './SaleProductCard';
import { useStore } from '@/context/StoreContext';

interface ShopCatalogProps {
  products: Product[];
  categories: Category[];
}

export function ShopCatalog({ products, categories }: ShopCatalogProps) {
  const categoryOptions = useMemo(
    () => [
      { key: 'all', label: 'All Devices' },
      ...categories.map((c) => ({ key: c.slug, label: c.name })),
    ],
    [categories]
  );
  const searchParams = useSearchParams();
  const router = useRouter();
  const { wishlist, compareIds, clearCompare } = useStore();

  const initialCategory = searchParams.get('category') || 'all';
  const initialBrand = searchParams.get('brand') || 'all';
  const initialSale = searchParams.get('sale') === 'true';
  const initialWishlist = searchParams.get('wishlist') === 'true';
  const initialCompare = searchParams.get('compare') === 'true';
  const initialQuery = searchParams.get('q') || '';

  const [category, setCategory] = useState(initialCategory);
  const [brand, setBrand] = useState(initialBrand);
  const [onlySale, setOnlySale] = useState(initialSale);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');

  const brands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand));
    return ['all', ...Array.from(set)];
  }, [products]);

  const filtered = useMemo(() => {
    let list = [...products];

    if (initialWishlist) {
      list = list.filter((p) => wishlist.includes(p.id));
    }
    if (initialCompare) {
      list = list.filter((p) => compareIds.includes(p.id));
    }
    if (category !== 'all') {
      list = list.filter((p) => p.category === category);
    }
    if (brand !== 'all') {
      list = list.filter((p) => p.brand.toLowerCase() === brand.toLowerCase());
    }
    if (onlySale) {
      list = list.filter((p) => p.isOnSale);
    }
    if (initialQuery.trim()) {
      const q = initialQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (sortBy === 'price-asc') {
      list.sort((a, b) => getProductPriceRange(a).minPrice - getProductPriceRange(b).minPrice);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => getProductPriceRange(b).minPrice - getProductPriceRange(a).minPrice);
    } else if (sortBy === 'rating') {
      list.sort((a, b) => b.rating - a.rating);
    }

    return list;
  }, [
    products,
    category,
    brand,
    onlySale,
    sortBy,
    initialQuery,
    initialWishlist,
    initialCompare,
    wishlist,
    compareIds,
  ]);

  const resetFilters = () => {
    setCategory('all');
    setBrand('all');
    setOnlySale(false);
    setSortBy('featured');
    router.push('/shop');
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6">
      {/* Page Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#E84C0E]">
            {initialWishlist ? (
              <>
                <Heart className="h-3.5 w-3.5 fill-current" />
                Saved Wishlist
              </>
            ) : initialCompare ? (
              <>
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Compare Devices
              </>
            ) : onlySale ? (
              <>
                <Flame className="h-3.5 w-3.5 fill-current" />
                MobiDirect Flash Deals
              </>
            ) : (
              'MobiDirect Catalog'
            )}
          </div>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">
            {initialQuery
              ? `Search results for "${initialQuery}"`
              : initialWishlist
              ? 'Your Saved Phones'
              : initialCompare
              ? 'Compare Smartphones'
              : onlySale
              ? 'Hot Deals & Discounts'
              : 'Shop All Smartphones'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Showing <strong className="text-slate-900">{filtered.length}</strong> unlocked devices
          </p>
        </div>

        {/* Sort + Reset */}
        <div className="flex flex-wrap items-center gap-3">
          {initialCompare && compareIds.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="rounded-full border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-600 hover:border-red-400 hover:text-red-600"
            >
              Clear Compare
            </button>
          )}
          <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#003B73]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="bg-transparent outline-none font-bold text-slate-800"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F6F7F9] p-4">
        <div className="flex flex-wrap items-center gap-2">
          {categoryOptions.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setCategory(c.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                category === c.key
                  ? 'bg-[#003B73] text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:text-[#E84C0E]'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={brand}
            onChange={(e) => setBrand(e.target.value)}
            className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 outline-none"
          >
            {brands.map((b) => (
              <option key={b} value={b}>
                {b === 'all' ? 'All Brands' : b}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setOnlySale((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
              onlySale
                ? 'bg-[#E84C0E] text-white'
                : 'border border-slate-200 bg-white text-slate-700 hover:border-[#E84C0E] hover:text-[#E84C0E]'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            On Sale Only
          </button>

          {(category !== 'all' || brand !== 'all' || onlySale || initialQuery || initialWishlist || initialCompare) && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-slate-500 hover:text-slate-900"
            >
              <X className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Compare Table if compare=true */}
      {initialCompare && filtered.length > 0 && (
        <div className="mb-10 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-[#F8FAFC]">
                <th className="p-4 font-bold text-slate-500">Specification</th>
                {filtered.map((p) => (
                  <th key={p.id} className="p-4 font-extrabold text-[#003B73]">
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="p-4 font-semibold text-slate-500">Display</td>
                {filtered.map((p) => (
                  <td key={p.id} className="p-4 text-slate-800">{p.specs.display}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-500">Processor</td>
                {filtered.map((p) => (
                  <td key={p.id} className="p-4 text-slate-800">{p.specs.chip}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-500">Camera</td>
                {filtered.map((p) => (
                  <td key={p.id} className="p-4 text-slate-800">{p.specs.camera}</td>
                ))}
              </tr>
              <tr>
                <td className="p-4 font-semibold text-slate-500">Battery</td>
                {filtered.map((p) => (
                  <td key={p.id} className="p-4 text-slate-800">{p.specs.battery}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-200 bg-[#F9FAFB] py-16 text-center">
          <p className="text-lg font-bold text-slate-900">No devices match your filters</p>
          <p className="mt-1 text-sm text-slate-500">Try clearing your filters or searching for another brand.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-full bg-[#003B73] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#E84C0E]"
          >
            View All Devices
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((product) =>
            onlySale && product.isOnSale ? (
              <SaleProductCard key={product.id} product={product} />
            ) : (
              <ProductCard key={product.id} product={product} />
            )
          )}
        </div>
      )}
    </div>
  );
}

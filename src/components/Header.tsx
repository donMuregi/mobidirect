'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  LayoutGrid,
  Heart,
  ShoppingCart,
  ArrowLeftRight,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Layers,
  Tag,
  Headphones,
  ChevronDown,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from '@/context/StoreContext';
import { Category, Product, formatCurrency, getProductPriceRange } from '@/lib/types';

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'cat-flagships', slug: 'flagships', name: 'Flagship Phones' },
  { id: 'cat-smartphones', slug: 'smartphones', name: 'Smartphones' },
  { id: 'cat-foldables', slug: 'foldables', name: 'Foldable Phones' },
  { id: 'cat-budget', slug: 'budget', name: 'Budget & Value' },
  { id: 'cat-accessories', slug: 'accessories', name: 'Audio & Accessories' },
];

export function Header() {
  const router = useRouter();
  const { cartCount, wishlist, compareIds, setIsCartOpen } = useStore();
  const [query, setQuery] = useState('');
  const [catOpen, setCatOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [results, setResults] = useState<Product[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const catRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!catOpen) return;
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
        }
      })
      .catch(() => {});
  }, [catOpen]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (catRef.current && !catRef.current.contains(e.target as Node)) {
        setCatOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(trimmed)}`);
        const data = await res.json();
        setResults((data.products || []).slice(0, 5));
      } catch {
        setResults([]);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    if (query.trim()) {
      router.push(`/shop?q=${encodeURIComponent(query.trim())}`);
    } else {
      router.push('/shop');
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#EAECEF]">
      {/* Top Utility Bar (Woodmart-inspired) */}
      <div className="bg-[#F6F7F9] border-b border-[#EAECEF]">
        <div className="mx-auto flex max-w-[1380px] items-center justify-between px-4 py-1.5 text-[11px] font-medium text-slate-600 sm:px-6">
          <p className="tracking-wide uppercase">
            FREE EXPRESS SHIPPING FOR ALL ORDERS OVER <strong className="text-[#003B73]">$500</strong> · 2-YEAR WARRANTY
          </p>
          <div className="hidden items-center gap-5 sm:flex">
            <Link href="/shop?sale=true" className="hover:text-[#E84C0E] transition-colors">
              Flash Deals
            </Link>
            <Link href="/shop" className="hover:text-[#E84C0E] transition-colors">
              All Devices
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 font-semibold text-[#003B73] hover:text-[#E84C0E] transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin Portal
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:flex-nowrap lg:gap-5">
        {/* Logo */}
        <BrandLogo />

        {/* Dark Categories Pill Button */}
        <div className="relative hidden md:block" ref={catRef}>
          <button
            type="button"
            onClick={() => setCatOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-full bg-[#003B73] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#002C57]"
          >
            <LayoutGrid className="h-4 w-4 text-[#00AEEF]" />
            <span>Categories</span>
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${catOpen ? 'rotate-180' : ''}`} />
          </button>

          {catOpen && (
            <div className="absolute left-0 top-full mt-2 w-64 rounded-2xl border border-[#EAECEF] bg-white p-2 shadow-xl">
              <Link
                href="/shop"
                onClick={() => setCatOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-[#FFF4EF] hover:text-[#E84C0E]"
              >
                <Smartphone className="h-4 w-4 text-[#003B73]" />
                <span>All Phones & Tech</span>
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/shop?category=${encodeURIComponent(cat.slug)}`}
                  onClick={() => setCatOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-[#FFF4EF] hover:text-[#E84C0E]"
                >
                  <Sparkles className="h-4 w-4 text-[#003B73]" />
                  <span>{cat.name}</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Rounded Search Bar with Brand Orange Circular Search Button */}
        <div className="relative order-last w-full lg:order-none lg:flex-1" ref={searchRef}>
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <input
              type="text"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for iPhone, Galaxy, Pixel, Foldables..."
              className="w-full rounded-full border border-[#E2E6EC] bg-[#F8F9FB] py-2.5 pl-5 pr-14 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all focus:border-[#003B73] focus:bg-white focus:ring-2 focus:ring-[#003B73]/10"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-12 text-slate-400 hover:text-slate-600"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <button
              type="submit"
              aria-label="Search products"
              className="absolute right-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#E84C0E] text-white transition-colors hover:bg-[#D04109]"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {/* Live Search Dropdown */}
          {searchFocused && query.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 overflow-hidden rounded-2xl border border-[#EAECEF] bg-white shadow-2xl">
              {results.length === 0 ? (
                <div className="p-4 text-center text-sm text-slate-500">
                  No phones found matching &ldquo;{query}&rdquo;
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {results.map((prod) => {
                    const { minPrice } = getProductPriceRange(prod);
                    return (
                      <Link
                        key={prod.id}
                        href={`/product/${prod.slug}`}
                        onClick={() => {
                          setSearchFocused(false);
                          setQuery('');
                        }}
                        className="flex items-center gap-3 px-4 py-2.5 transition-colors hover:bg-slate-50"
                      >
                        <img
                          src={prod.variations[0]?.image}
                          alt={prod.name}
                          className="h-11 w-11 rounded-lg border border-slate-100 object-contain bg-white p-1"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">{prod.name}</p>
                          <p className="text-xs text-slate-500">
                            {prod.brand} · {prod.variations.length} variations
                          </p>
                        </div>
                        <span className="text-sm font-extrabold text-[#E84C0E]">
                          {formatCurrency(minPrice)}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <Link
            href="/shop?sale=true"
            className="hidden items-center rounded-full border-2 border-[#E84C0E] px-4 py-1.5 text-xs font-bold text-[#E84C0E] transition-colors hover:bg-[#E84C0E] hover:text-white xl:inline-flex"
          >
            Discounts
          </Link>

          <Link
            href="/admin"
            title="Admin Product Manager"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#EAECEF] bg-white text-slate-700 transition-colors hover:border-[#003B73] hover:text-[#003B73]"
          >
            <ShieldCheck className="h-[18px] w-[18px]" />
          </Link>

          <Link
            href="/shop?compare=true"
            title="Compare Phones"
            className="relative hidden h-10 w-10 items-center justify-center rounded-full border border-[#EAECEF] bg-white text-slate-700 transition-colors hover:border-[#003B73] hover:text-[#003B73] sm:flex"
          >
            <ArrowLeftRight className="h-[18px] w-[18px]" />
            {compareIds.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#003B73] px-1 text-[10px] font-bold text-white">
                {compareIds.length}
              </span>
            )}
          </Link>

          <Link
            href="/shop?wishlist=true"
            title="Wishlist"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#EAECEF] bg-white text-slate-700 transition-colors hover:border-[#E84C0E] hover:text-[#E84C0E]"
          >
            <Heart className="h-[18px] w-[18px]" />
            {wishlist.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#E84C0E] px-1 text-[10px] font-bold text-white">
                {wishlist.length}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="Open shopping cart"
            className="relative flex h-10 items-center gap-2 rounded-full bg-[#111827] px-3.5 text-white shadow-sm transition-colors hover:bg-[#E84C0E]"
          >
            <ShoppingCart className="h-[18px] w-[18px]" />
            <span className="text-xs font-bold">{cartCount}</span>
          </button>
        </div>
      </div>
    </header>
  );
}

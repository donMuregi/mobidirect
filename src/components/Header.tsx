'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  Search,
  Heart,
  ShoppingCart,
  ArrowLeftRight,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from '@/context/StoreContext';
import { Product, formatCurrency, getProductPriceRange } from '@/lib/types';

export function Header() {
  const router = useRouter();
  const { cartCount, wishlist, compareIds, setIsCartOpen } = useStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setResults((data.products || []).slice(0, 5));
      } catch {
        if (!controller.signal.aborted) {
          setResults([]);
        }
      }
    }, 180);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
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
            CHRISTMAS SPECIAL: <strong className="text-[#E84C0E]">FREE 1-YEAR PHONE INSURANCE</strong> UNTIL DEC 25TH · PAYBILL <strong className="text-[#003B73]">247 247</strong> · AC/NO <strong className="text-[#003B73]">552535</strong>
          </p>
          <div className="hidden items-center gap-5 sm:flex">
            <Link href="/shop?sale=true" className="hover:text-[#E84C0E] transition-colors">
              Flash Deals
            </Link>
            <Link href="/shop" className="hover:text-[#E84C0E] transition-colors">
              All Devices
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:flex-nowrap lg:gap-5">
        {/* Logo */}
        <BrandLogo />

        {/* Rounded Search Bar with Brand Orange Circular Search Button */}
        <div className="relative order-last w-full lg:order-none lg:flex-1" ref={searchRef}>
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <input
              type="text"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => {
                const next = e.target.value;
                setQuery(next);
                if (!next.trim()) setResults([]);
              }}
              placeholder="Search for iPhone, Galaxy, Pixel, Foldables..."
              className="w-full rounded-full border border-[#E2E6EC] bg-[#F8F9FB] py-2.5 pl-5 pr-14 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition-all focus:border-[#003B73] focus:bg-white focus:ring-2 focus:ring-[#003B73]/10"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setResults([]);
                }}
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
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-white p-1">
                          <Image
                            src={prod.variations[0]?.image || '/images/products/iphone-17-pro-titanium.jpg'}
                            alt={prod.name}
                            fill
                            sizes="44px"
                            className="object-contain p-1"
                          />
                        </div>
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
            href="/phone-finder"
            className="hidden items-center rounded-full border-2 border-[#E84C0E] px-4 py-1.5 text-xs font-bold text-[#E84C0E] transition-colors hover:bg-[#E84C0E] hover:text-white xl:inline-flex"
          >
            Phone Finder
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

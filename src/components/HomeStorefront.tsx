'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Flame,
  Smartphone,
  Sparkles,
  Layers,
  Tag,
  Headphones,
  Cpu,
  Shield,
  ArrowRight,
  Star,
  Zap,
} from 'lucide-react';
import { Category, Product, formatCurrency } from '@/lib/types';
import { ProductCard } from './ProductCard';
import { SaleProductCard } from './SaleProductCard';

interface HomeStorefrontProps {
  products: Product[];
  categories: Category[];
}

const SIDEBAR_CATEGORIES = [
  { label: 'Flagship Phones', href: '/shop?category=flagships', icon: Sparkles },
  { label: 'Smartphones', href: '/shop?category=smartphones', icon: Smartphone },
  { label: 'Foldable Phones', href: '/shop?category=foldables', icon: Layers },
  { label: 'Budget & Value', href: '/shop?category=budget', icon: Tag },
  { label: 'Audio & Accessories', href: '/shop?category=accessories', icon: Headphones },
  { label: 'Apple iPhones', href: '/shop?brand=Apple', icon: Cpu },
  { label: 'Samsung Galaxy', href: '/shop?brand=Samsung', icon: Shield },
  { label: 'Flash Deals', href: '/shop?sale=true', icon: Flame },
];

const HERO_SLIDES = [
  {
    id: 'flagships',
    tabLabel: 'iPhone 17 Pro',
    title: 'Meet the new Flagship Series',
    subtitle: 'Titanium precision. Pro camera clarity at every angle.',
    ctaText: 'Buy Now',
    ctaHref: '/product/apple-iphone-17-pro',
    image: '/images/hero-flagships.jpg',
    bgClass: 'bg-[#F2F4F7]',
  },
  {
    id: 'galaxy-s25',
    tabLabel: 'Galaxy S25 Ultra',
    title: 'Galaxy S25 Ultra Titanium',
    subtitle: '200MP zoom brilliance with integrated S Pen and Galaxy AI.',
    ctaText: 'Shop Galaxy S25',
    ctaHref: '/product/samsung-galaxy-s25-ultra',
    image: '/images/products/galaxy-s25-ultra.jpg',
    bgClass: 'bg-white',
  },
  {
    id: 'fold-7',
    tabLabel: 'Galaxy Z Fold 7',
    title: 'Unfold Next-Gen Power',
    subtitle: '7.8-inch Dynamic AMOLED canvas. Save $250 this week.',
    ctaText: 'Explore Fold 7',
    ctaHref: '/product/samsung-galaxy-z-fold-7',
    image: '/images/products/galaxy-z-fold-7.jpg',
    bgClass: 'bg-white',
  },
];

const BRAND_STRIP = [
  { name: 'Apple', style: 'font-extrabold tracking-tight text-slate-900' },
  { name: 'Samsung', style: 'font-black tracking-widest uppercase text-[#003B73]' },
  { name: 'Google', style: 'font-bold tracking-tight text-slate-800' },
  { name: 'Nothing', style: 'font-mono font-bold tracking-widest uppercase text-slate-900' },
  { name: 'OnePlus', style: 'font-extrabold tracking-wide text-[#E84C0E]' },
  { name: 'Motorola', style: 'font-bold italic tracking-tight text-[#003B73]' },
  { name: 'MobiDirect', style: 'font-extrabold tracking-tight text-[#E84C0E]' },
];

const BESTSELLER_TABS = [
  { key: 'all', label: 'All Phones' },
  { key: 'flagships', label: 'Flagships' },
  { key: 'foldables', label: 'Foldables' },
  { key: 'smartphones', label: 'Smartphones' },
  { key: 'accessories', label: 'Accessories' },
];

export function HomeStorefront({ products, categories }: HomeStorefrontProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [bestsellerTab, setBestsellerTab] = useState('all');
  const [timeLeft, setTimeLeft] = useState({ d: 2, h: 14, m: 36, s: 19 });

  const dynamicBestsellerTabs = useMemo(
    () => [
      { key: 'all', label: 'All Phones' },
      ...categories.map((c) => ({ key: c.slug, label: c.name })),
    ],
    [categories]
  );

  const dynamicSidebarLinks = useMemo(
    () => [
      ...categories.map((c, idx) => ({
        label: c.name,
        href: `/shop?category=${encodeURIComponent(c.slug)}`,
        icon: SIDEBAR_CATEGORIES[idx % SIDEBAR_CATEGORIES.length]?.icon || Smartphone,
      })),
      { label: 'Apple iPhones', href: '/shop?brand=Apple', icon: Cpu },
      { label: 'Samsung Galaxy', href: '/shop?brand=Samsung', icon: Shield },
      { label: 'Flash Deals', href: '/shop?sale=true', icon: Flame },
    ],
    [categories]
  );

  // Live ticking countdown for Hot Deals
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.s > 0) return { ...prev, s: prev.s - 1 };
        if (prev.m > 0) return { ...prev, m: prev.m - 1, s: 59 };
        if (prev.h > 0) return { ...prev, h: prev.h - 1, m: 59, s: 59 };
        if (prev.d > 0) return { d: prev.d - 1, h: 23, m: 59, s: 59 };
        return { d: 1, h: 23, m: 59, s: 59 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const hotDealProduct = useMemo(() => {
    return (
      products.find((p) => p.isHotDeal) ||
      products.find((p) => p.isOnSale) ||
      products[0]
    );
  }, [products]);

  const bestsellerProducts = useMemo(() => {
    const filtered =
      bestsellerTab === 'all'
        ? products
        : products.filter((p) => p.category === bestsellerTab);
    return filtered.slice(0, 10);
  }, [products, bestsellerTab]);

  const saleProducts = useMemo(() => {
    return products.filter((p) => p.isOnSale).slice(0, 4);
  }, [products]);

  const slide = HERO_SLIDES[activeSlide];
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-6 sm:px-6 space-y-10">
      {/* HERO BENTO GRID (3-Column Woodmart Layout) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Vertical Category Sidebar */}
        <aside className="hidden lg:col-span-3 lg:flex flex-col rounded-2xl bg-[#F6F7F9] p-3 border border-[#EAECEF]">
          <nav className="flex flex-1 flex-col justify-between gap-1">
            {dynamicSidebarLinks.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.label}
                  href={cat.href}
                  className="group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold text-slate-700 transition-all hover:bg-white hover:text-[#E84C0E] hover:shadow-xs"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#003B73] shadow-2xs transition-colors group-hover:bg-[#FFF4EF] group-hover:text-[#E84C0E]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <span>{cat.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Center: Main Hero Carousel Banner */}
        <div
          className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#EAECEF] ${slide.bgClass} p-6 sm:p-8 lg:col-span-6 min-h-[430px]`}
        >
          <div className="relative z-10 text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[34px]">
              {slide.title}
            </h1>
            <p className="mt-1.5 text-sm font-medium text-slate-500 sm:text-base">
              {slide.subtitle}
            </p>
            <div className="mt-4">
              <Link
                href={slide.ctaHref}
                className="inline-flex items-center gap-2 rounded-full bg-[#E84C0E] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-[#E84C0E]/20 transition-all hover:bg-[#D04109] hover:scale-[1.02]"
              >
                {slide.ctaText}
              </Link>
            </div>
          </div>

          <div className="relative mx-auto my-4 flex h-56 w-full max-w-lg items-center justify-center sm:h-64">
            <img
              src={slide.image}
              alt={slide.title}
              className="h-full w-full object-contain transition-all duration-500"
            />
          </div>

          {/* Bottom Interactive Slide Tabs */}
          <div className="relative z-10 flex items-center justify-center gap-5 border-t border-slate-200/70 pt-3">
            {HERO_SLIDES.map((s, idx) => {
              const isActive = idx === activeSlide;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  className={`pb-1 text-xs font-bold transition-all sm:text-[13px] ${
                    isActive
                      ? 'border-b-2 border-[#003B73] text-[#003B73]'
                      : 'text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {s.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Hot Deals Card with Live Countdown */}
        {hotDealProduct && (
          <div className="flex flex-col justify-between rounded-2xl border border-[#EAECEF] bg-white p-4 shadow-xs lg:col-span-3">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Flame className="h-4 w-4 fill-[#E84C0E] text-[#E84C0E]" />
                <h2 className="text-base font-extrabold text-slate-900">Hot Deals</h2>
              </div>
              <div className="rounded-full bg-[#003B73] px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-white">
                {pad(timeLeft.d)} : {pad(timeLeft.h)} : {pad(timeLeft.m)} : {pad(timeLeft.s)}
              </div>
            </div>

            {/* Featured Deal Image Card */}
            <Link
              href={`/product/${hotDealProduct.slug}`}
              className="group relative mb-4 flex-1 overflow-hidden rounded-2xl bg-slate-900 min-h-[250px]"
            >
              <img
                src={hotDealProduct.variations[0]?.image}
                alt={hotDealProduct.name}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-950/20 to-slate-950/40 p-5 text-center flex flex-col items-center">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
                  {hotDealProduct.name}
                </span>
                <p className="mt-1 text-lg font-extrabold leading-tight text-white">
                  Only today, 25% discount
                </p>
                <span className="mt-3 inline-flex items-center rounded-full bg-white px-4 py-1.5 text-xs font-bold text-slate-900 shadow-sm transition-colors group-hover:bg-[#E84C0E] group-hover:text-white">
                  Buy Now
                </span>
              </div>
            </Link>

            {/* Bottom Mini Product Summary */}
            <Link
              href={`/product/${hotDealProduct.slug}`}
              className="flex items-center gap-3 rounded-xl bg-[#F8F9FB] p-2.5 transition-colors hover:bg-[#FFF4EF]"
            >
              <img
                src={hotDealProduct.variations[0]?.image}
                alt={hotDealProduct.name}
                className="h-12 w-12 rounded-lg border border-slate-200 bg-white object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-slate-900">{hotDealProduct.name}</p>
                <div className="my-0.5 flex items-center gap-0.5 text-amber-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-3 w-3 fill-current" />
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-extrabold text-[#E84C0E]">
                    {formatCurrency(
                      hotDealProduct.variations[0]?.salePrice ||
                        hotDealProduct.variations[0]?.price
                    )}
                  </span>
                  {hotDealProduct.variations[0]?.salePrice && (
                    <span className="text-[11px] text-slate-400 line-through">
                      {formatCurrency(hotDealProduct.variations[0].price)}
                    </span>
                  )}
                </div>
              </div>
            </Link>
          </div>
        )}
      </section>

      {/* BRAND LOGO STRIP */}
      <section className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {BRAND_STRIP.map((brand) => (
          <Link
            key={brand.name}
            href={`/shop?brand=${encodeURIComponent(brand.name)}`}
            className="flex h-14 items-center justify-center rounded-xl bg-[#F6F7F9] px-4 text-sm transition-all hover:bg-white hover:shadow-md hover:ring-1 hover:ring-[#003B73]/20"
          >
            <span className={brand.style}>{brand.name}</span>
          </Link>
        ))}
      </section>

      {/* BESTSELLERS IN CATEGORY (Global Product Card Grid) */}
      <section>
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[26px]">
            <span className="text-[#E84C0E]">Bestsellers</span> in Category
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            {dynamicBestsellerTabs.map((tab) => {
              const isActive = bestsellerTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setBestsellerTab(tab.key)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-[#003B73] text-white shadow-sm'
                      : 'bg-[#F3F4F6] text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {bestsellerProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* FLASH SALES & SPECIAL OFFERS (Sale Global Product Card Grid) */}
      {saleProducts.length > 0 && (
        <section className="rounded-3xl border border-[#E84C0E]/15 bg-gradient-to-br from-[#FFF8F5] via-white to-[#F2F7FC] p-6 sm:p-8">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E84C0E] text-white shadow-sm">
                <Zap className="h-5 w-5 fill-white" />
              </span>
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                  <span className="text-[#E84C0E]">Flash Sales</span> & Special Offers
                </h2>
                <p className="text-xs font-medium text-slate-500">
                  Limited-time markdowns on unlocked flagships & audio gear
                </p>
              </div>
            </div>

            <Link
              href="/shop?sale=true"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#003B73] px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#E84C0E]"
            >
              View All Deals
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {saleProducts.map((product) => (
              <SaleProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

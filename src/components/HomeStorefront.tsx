'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Flame,
  Smartphone,
  Sparkles,
  Layers,
  Tag,
  Headphones,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Category, HomepageSettings, Product, formatCurrency } from '@/lib/types';
import { ProductCard } from './ProductCard';
import { SaleProductCard } from './SaleProductCard';
import { DealCountdown } from './DealCountdown';

interface HomeStorefrontProps {
  products: Product[];
  categories: Category[];
  settings: HomepageSettings;
}

const SIDEBAR_ICONS = [Sparkles, Smartphone, Layers, Tag, Headphones];

const PROMO_CARD_THEMES = {
  'dark-navy': 'bg-gradient-to-b from-[#1A2138] via-[#2D3856] to-[#4A5578] text-white',
  'light-gray': 'bg-[#F3F4F6] text-slate-900 border border-[#EAECEF]',
  'soft-blue': 'bg-[#DDEBF6] text-slate-900',
  obsidian: 'bg-[#07090D] text-white',
  'soft-orange': 'bg-[#FFF3EC] text-slate-900 border border-[#E84C0E]/15',
} as const;

const PROMO_BADGE_COLORS = {
  blue: 'bg-[#2B4EFF] text-white',
  red: 'bg-[#E12D39] text-white',
  green: 'bg-[#5CB85C] text-white',
  orange: 'bg-[#E84C0E] text-white',
} as const;

export function HomeStorefront({ products, categories, settings }: HomeStorefrontProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeOfferIdx, setActiveOfferIdx] = useState(0);
  const [bestsellerTab, setBestsellerTab] = useState('all');

  const slides = settings.heroSlides;
  const safeSlideIdx = activeSlide < slides.length ? activeSlide : 0;
  const slide = slides[safeSlideIdx];

  // Autoplay hero slider every 8 seconds
  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [slides.length, safeSlideIdx]);

  const dynamicBestsellerTabs = useMemo(
    () => [
      { key: 'all', label: 'All Phones' },
      ...categories.map((c) => ({ key: c.slug, label: c.name })),
    ],
    [categories]
  );

  const dynamicSidebarLinks = useMemo(() => {
    const selectedCats = settings.sidebarCategorySlugs
      .map((slug) => categories.find((c) => c.slug === slug))
      .filter((c): c is Category => Boolean(c));
    const list = selectedCats.length > 0 ? selectedCats : categories;
    return list.map((c, idx) => ({
      label: c.name,
      href: `/shop?category=${encodeURIComponent(c.slug)}`,
      image: c.image,
      icon: SIDEBAR_ICONS[idx % SIDEBAR_ICONS.length] || Smartphone,
    }));
  }, [categories, settings.sidebarCategorySlugs]);

  // Ordered Hot Deals Offer Slot Products
  const offerProducts = useMemo(() => {
    const picked = settings.hotDealProductIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
    if (picked.length > 0) return picked;
    const fallback =
      products.find((p) => p.isHotDeal) || products.find((p) => p.isOnSale) || products[0];
    return fallback ? [fallback] : [];
  }, [products, settings.hotDealProductIds]);

  const safeOfferIdx = activeOfferIdx < offerProducts.length ? activeOfferIdx : 0;
  const hotDealProduct = offerProducts[safeOfferIdx];

  // Ordered Bestseller Showcase Products
  const orderedBestsellers = useMemo(() => {
    const ordered = settings.bestsellerProductIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
    const source = ordered.length > 0 ? ordered : products;
    return bestsellerTab === 'all'
      ? source
      : source.filter((p) => p.category === bestsellerTab);
  }, [products, settings.bestsellerProductIds, bestsellerTab]);

  // Ordered Flash Sale Showcase Products
  const orderedFlashSales = useMemo(() => {
    const ordered = settings.flashSaleProductIds
      .map((id) => products.find((p) => p.id === id))
      .filter((p): p is Product => Boolean(p));
    if (ordered.length > 0) return ordered;
    return products.filter((p) => p.isOnSale).slice(0, 4);
  }, [products, settings.flashSaleProductIds]);

  const banner = settings.promoBanner;

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 space-y-14 sm:space-y-16">
      {/* HERO BENTO GRID (3-Column Woodmart Layout) */}
      <section className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-[245px_minmax(0,1fr)_300px]">
        {/* Left: Vertical Category Sidebar */}
        <aside className="hidden lg:flex flex-col justify-center rounded-2xl bg-[#F6F7F9] p-3 border border-[#EAECEF]">
          <nav className="flex flex-col gap-3.5">
            {dynamicSidebarLinks.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.label}
                  href={cat.href}
                  className="group flex items-center gap-3 rounded-xl px-2.5 py-1.5 text-[14.5px] font-bold leading-snug text-slate-800 transition-all hover:bg-white hover:text-[#E84C0E] hover:shadow-xs"
                >
                  <span className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-0.5 text-[#003B73] shadow-xs transition-transform duration-300 group-hover:scale-105">
                    {cat.image ? (
                      <Image
                        src={cat.image}
                        alt={cat.label}
                        fill
                        sizes="48px"
                        className="scale-110 object-contain p-0.5"
                      />
                    ) : (
                      <Icon className="h-6 w-6" />
                    )}
                  </span>
                  <span>{cat.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Center: Main Hero Carousel Banner */}
        {slide && (() => {
          const hasText = Boolean(slide.title || slide.subtitle || slide.ctaText);
          const isFullBleed = Boolean(slide.fullBleed || !hasText);

          return (
            <div
              className={`relative min-w-0 w-full flex flex-col justify-between overflow-hidden rounded-2xl border border-[#EAECEF] ${
                slide.bgClass || 'bg-[#F2F4F7]'
              } ${
                isFullBleed
                  ? 'p-0 aspect-[4/3] sm:aspect-auto sm:min-h-[380px]'
                  : 'p-5 sm:p-6 min-h-[340px] sm:min-h-[380px]'
              }`}
            >
              {isFullBleed ? (
                <>
                  {/* Full-bleed edge-to-edge banner image (uses mobileImage on <640px when set) */}
                  <Link
                    href={slide.ctaHref || '/shop'}
                    className="absolute inset-0 block h-full w-full"
                    aria-label={slide.title || slide.tabLabel}
                  >
                    {slide.mobileImage ? (
                      <>
                        <Image
                          src={slide.mobileImage}
                          alt={slide.title || slide.tabLabel}
                          fill
                          priority={safeSlideIdx === 0}
                          sizes="100vw"
                          className="object-cover transition-all duration-500 sm:hidden"
                        />
                        <Image
                          src={slide.image}
                          alt={slide.title || slide.tabLabel}
                          fill
                          priority={safeSlideIdx === 0}
                          sizes="(max-width: 1024px) 100vw, 760px"
                          className="hidden object-cover transition-all duration-500 sm:block"
                        />
                      </>
                    ) : (
                      <Image
                        src={slide.image}
                        alt={slide.title || slide.tabLabel}
                        fill
                        priority={safeSlideIdx === 0}
                        sizes="(max-width: 1024px) 100vw, 760px"
                        className="object-cover transition-all duration-500"
                      />
                    )}
                  </Link>

                  {/* Optional overlay text if user chooses to add text on top of full-bleed banner */}
                  {hasText && (
                    <div className="pointer-events-none relative z-10 flex flex-1 flex-col items-center justify-start bg-gradient-to-b from-slate-950/55 via-slate-950/15 to-transparent p-6 text-center sm:p-8">
                      {slide.title && (
                        <h1 className="text-2xl font-extrabold tracking-tight text-white drop-shadow-xs sm:text-3xl lg:text-[34px]">
                          {slide.title}
                        </h1>
                      )}
                      {slide.subtitle && (
                        <p className="mt-1.5 text-sm font-medium text-white/90 sm:text-base">
                          {slide.subtitle}
                        </p>
                      )}
                      {slide.ctaText && (
                        <div className="pointer-events-auto mt-4">
                          <Link
                            href={slide.ctaHref || '/shop'}
                            className="inline-flex items-center gap-2 rounded-full bg-[#E84C0E] px-6 py-2.5 text-sm font-bold text-white shadow-md transition-all hover:bg-[#D04109]"
                          >
                            {slide.ctaText}
                          </Link>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Floating Bottom Interactive Slide Tabs */}
                  {slides.length > 1 && (
                    <div className="relative z-10 mt-auto flex justify-center pb-4">
                      <div className="inline-flex flex-wrap items-center justify-center gap-4 rounded-full bg-white/90 px-5 py-2 shadow-md backdrop-blur-sm">
                        {slides.map((s, idx) => {
                          const isActive = idx === safeSlideIdx;
                          return (
                            <button
                              key={s.id}
                              type="button"
                              onClick={() => setActiveSlide(idx)}
                              className={`pb-0.5 text-xs font-bold transition-all sm:text-[13px] ${
                                isActive
                                  ? 'border-b-2 border-[#003B73] text-[#003B73]'
                                  : 'text-slate-500 hover:text-slate-800'
                              }`}
                            >
                              {s.tabLabel}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {hasText && (
                    <div className="relative z-10 text-center">
                      {slide.title && (
                        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-[34px]">
                          {slide.title}
                        </h1>
                      )}
                      {slide.subtitle && (
                        <p className="mt-1.5 text-sm font-medium text-slate-500 sm:text-base">
                          {slide.subtitle}
                        </p>
                      )}
                      {slide.ctaText && (
                        <div className="mt-4">
                          <Link
                            href={slide.ctaHref || '/shop'}
                            className="inline-flex items-center gap-2 rounded-full bg-[#E84C0E] px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-[#E84C0E]/20 transition-all hover:bg-[#D04109] hover:scale-[1.02]"
                          >
                            {slide.ctaText}
                          </Link>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="relative mx-auto my-4 flex h-56 w-full max-w-lg items-center justify-center sm:h-64">
                    <Image
                      src={slide.image}
                      alt={slide.title || slide.tabLabel}
                      fill
                      priority={safeSlideIdx === 0}
                      sizes="(max-width: 1024px) 90vw, 512px"
                      className="object-contain transition-all duration-500"
                    />
                  </div>

                  {/* Bottom Interactive Slide Tabs */}
                  {slides.length > 1 && (
                    <div className="relative z-10 flex flex-wrap items-center justify-center gap-5 border-t border-slate-200/70 pt-3">
                      {slides.map((s, idx) => {
                        const isActive = idx === safeSlideIdx;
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
                  )}
                </>
              )}
            </div>
          );
        })()}

        {/* Right: Hot Deals Offer Slot with Live Countdown */}
        {hotDealProduct && (
          <div className="flex flex-col justify-between rounded-2xl border border-[#EAECEF] bg-white p-3.5 shadow-xs">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Flame className="h-4 w-4 fill-[#E84C0E] text-[#E84C0E]" />
                <h2 className="text-base font-extrabold text-slate-900">Hot Deals</h2>
              </div>
              <DealCountdown />
            </div>

            {/* Featured Deal Image Card */}
            <Link
              href={`/product/${hotDealProduct.slug}`}
              className="group relative mb-3 flex-1 overflow-hidden rounded-2xl bg-slate-900 min-h-[165px]"
            >
              <Image
                src={hotDealProduct.variations[0]?.image || '/images/products/hot-deal-buds.jpg'}
                alt={hotDealProduct.name}
                fill
                sizes="(max-width: 1024px) 100vw, 300px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-slate-950/65 via-slate-950/20 to-slate-950/40 p-5 text-center flex flex-col items-center">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
                  {hotDealProduct.name}
                </span>
                <p className="mt-1 text-lg font-extrabold leading-tight text-white">
                  {settings.hotDealBadgeText || 'Only today, 25% discount'}
                </p>
                <span className="mt-3 inline-flex items-center rounded-full bg-white px-4 py-1.5 text-xs font-bold text-slate-900 shadow-sm transition-colors group-hover:bg-[#E84C0E] group-hover:text-white">
                  Buy Now
                </span>
              </div>
            </Link>

            {/* Bottom Mini Product Summary + Multi-Offer Switcher */}
            <div className="space-y-2">
              <Link
                href={`/product/${hotDealProduct.slug}`}
                className="flex items-center gap-3 rounded-xl bg-[#F8F9FB] p-2.5 transition-colors hover:bg-[#FFF4EF]"
              >
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-white">
                  <Image
                    src={hotDealProduct.variations[0]?.image || '/images/products/hot-deal-buds.jpg'}
                    alt={hotDealProduct.name}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-slate-900">
                    {hotDealProduct.name}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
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

              {offerProducts.length > 1 && (
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-semibold text-slate-400">
                    Offer {safeOfferIdx + 1} of {offerProducts.length}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setActiveOfferIdx(
                          (safeOfferIdx - 1 + offerProducts.length) % offerProducts.length
                        )
                      }
                      aria-label="Previous offer"
                      className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:border-[#003B73] hover:text-[#003B73]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveOfferIdx((safeOfferIdx + 1) % offerProducts.length)}
                      aria-label="Next offer"
                      className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 text-slate-500 hover:border-[#003B73] hover:text-[#003B73]"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* PROMO FEATURE CARDS GRID (Below Hero Sliders — Configurable in Admin) */}
      {settings.promoCards && settings.promoCards.length > 0 && (
        <section className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {settings.promoCards.map((card) => {
            const isDark = card.theme === 'dark-navy' || card.theme === 'obsidian';
            const themeClass =
              PROMO_CARD_THEMES[card.theme] || PROMO_CARD_THEMES['light-gray'];
            const badgeClass =
              PROMO_BADGE_COLORS[card.badgeColor] || PROMO_BADGE_COLORS.blue;

            return (
              <Link
                key={card.id}
                href={card.href || '/shop'}
                className={`group relative flex min-h-[240px] sm:min-h-[330px] flex-col justify-between overflow-hidden rounded-2xl px-3.5 pt-4 sm:px-6 sm:pt-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${themeClass}`}
              >
                <div className="relative z-10">
                  {card.badgeText && (
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 sm:px-2.5 sm:py-1 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider shadow-2xs ${badgeClass}`}
                    >
                      {card.badgeText}
                    </span>
                  )}
                  <h3 className="mt-2 sm:mt-3 text-base sm:text-xl font-extrabold tracking-tight leading-snug">
                    {card.title}
                  </h3>
                  {card.subtitle && (
                    <p
                      className={`mt-0.5 sm:mt-1 text-xs sm:text-sm font-medium ${
                        isDark ? 'text-white/80' : 'text-slate-600'
                      }`}
                    >
                      {card.subtitle}
                    </p>
                  )}
                </div>

                {/* Rising Phone Visual at Bottom */}
                <div className="relative mt-2 sm:mt-3 flex h-36 sm:h-56 w-full items-end justify-center">
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    sizes="(max-width: 640px) 46vw, (max-width: 1024px) 45vw, 300px"
                    className={`origin-bottom scale-110 object-contain object-bottom transition-transform duration-500 group-hover:scale-[1.15] ${
                      isDark ? 'rounded-2xl bg-white/95 p-2 shadow-lg' : 'mix-blend-multiply'
                    }`}
                  />
                </div>
              </Link>
            );
          })}
        </section>
      )}

      {/* BESTSELLERS IN CATEGORY (Ordered by Admin Homepage Settings) */}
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

        <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {orderedBestsellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* PROMO BANNER SECTION (Directly Under Bestsellers in Category — Configurable in Admin) */}
      {banner.enabled && (
        <section
          className={`relative overflow-hidden rounded-3xl p-7 sm:p-10 ${
            banner.theme === 'orange'
              ? 'bg-gradient-to-r from-[#E84C0E] via-[#F05A1F] to-[#FF8A3D] text-white'
              : banner.theme === 'light'
              ? 'border border-[#EAECEF] bg-[#F6F7F9] text-slate-900'
              : 'bg-gradient-to-r from-[#002247] via-[#003B73] to-[#0059A8] text-white'
          }`}
        >
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-2xl font-extrabold tracking-tight sm:text-4xl">
                {banner.title}
              </h2>
              {banner.subtitle && (
                <p
                  className={`mt-2.5 max-w-xl text-sm leading-relaxed sm:text-base ${
                    banner.theme === 'light' ? 'text-slate-600' : 'text-white/85'
                  }`}
                >
                  {banner.subtitle}
                </p>
              )}
              <div className="mt-6">
                <Link
                  href={banner.ctaHref || '/shop'}
                  className={`inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold shadow-md transition-all hover:scale-[1.02] ${
                    banner.theme === 'orange'
                      ? 'bg-white text-[#003B73] hover:bg-slate-100'
                      : 'bg-[#E84C0E] text-white hover:bg-[#D04109]'
                  }`}
                >
                  {banner.ctaText || 'Shop Now'}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="flex justify-center lg:col-span-5 lg:justify-end">
              <div className="relative h-48 w-full max-w-sm overflow-hidden rounded-2xl bg-white/95 p-3 shadow-xl sm:h-56">
                <Image
                  src={banner.image}
                  alt={banner.title}
                  fill
                  sizes="(max-width: 1024px) 90vw, 384px"
                  className="object-contain p-3"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FLASH SALES & SPECIAL OFFERS (Ordered by Admin Homepage Settings) */}
      {orderedFlashSales.length > 0 && (
        <section className="rounded-2xl sm:rounded-3xl border border-[#E84C0E]/15 bg-gradient-to-br from-[#FFF8F5] via-white to-[#F2F7FC] px-2.5 py-5 sm:p-8">
          <div className="mb-5 sm:mb-6 flex flex-col justify-between gap-3 sm:gap-4 px-1 sm:px-0 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900">
                <span className="text-[#E84C0E]">Flash Sales</span> & Special Offers
              </h2>
              <p className="text-xs font-medium text-slate-500">
                Limited-time markdowns on unlocked flagships & audio gear
              </p>
            </div>

            <Link
              href="/shop?sale=true"
              className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#003B73] px-5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#E84C0E]"
            >
              View All Deals
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-4">
            {orderedFlashSales.map((product) => (
              <SaleProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

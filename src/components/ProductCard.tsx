'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Heart, ShoppingCart, Star, ArrowLeftRight, Check } from 'lucide-react';
import { Product, formatCurrency, buildWhatsAppUrl } from '@/lib/types';
import { useStore } from '@/context/StoreContext';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, toggleWishlist, toggleCompare, wishlist, compareIds } = useStore();

  // Deduplicate variations by color for clean Woodmart-style swatch dots
  const colorSwatches = useMemo(() => {
    const map = new Map<string, (typeof product.variations)[0]>();
    for (const v of product.variations) {
      if (!map.has(v.colorName)) {
        map.set(v.colorName, v);
      }
    }
    return Array.from(map.values());
  }, [product.variations]);

  const [selectedColor, setSelectedColor] = useState(
    colorSwatches[0]?.colorName || product.variations[0]?.colorName
  );
  const [justAdded, setJustAdded] = useState(false);

  const activeVariation = useMemo(() => {
    return (
      product.variations.find((v) => v.colorName === selectedColor) || product.variations[0]
    );
  }, [product.variations, selectedColor]);

  const isWishlisted = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  const displayPrice =
    product.isOnSale && activeVariation.salePrice && activeVariation.salePrice < activeVariation.price
      ? activeVariation.salePrice
      : activeVariation.price;

  const hasSale =
    product.isOnSale &&
    Boolean(activeVariation.salePrice) &&
    (activeVariation.salePrice as number) < activeVariation.price;

  const discountPct = hasSale
    ? Math.round(
        ((activeVariation.price - (activeVariation.salePrice as number)) / activeVariation.price) *
          100
      )
    : 0;

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, activeVariation, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div className="group relative flex flex-col rounded-2xl border border-[#EAECEF] bg-white p-4 transition-all duration-300 hover:border-[#003B73]/25 hover:shadow-[0_12px_32px_rgba(0,59,115,0.08)]">
      {/* Top badges & hover actions */}
      <div className="absolute top-3.5 left-3.5 z-10 flex flex-col gap-1.5">
        {hasSale && (
          <span className="inline-flex items-center rounded-full bg-[#E84C0E] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
            -{discountPct}%
          </span>
        )}
      </div>

      <div className="absolute top-3.5 right-3.5 z-10 flex flex-col gap-1.5 opacity-0 translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0">
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle wishlist"
          className={`flex h-8 w-8 items-center justify-center rounded-full border bg-white shadow-sm transition-colors ${
            isWishlisted
              ? 'border-[#E84C0E] text-[#E84C0E]'
              : 'border-slate-200 text-slate-500 hover:border-[#E84C0E] hover:text-[#E84C0E]'
          }`}
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
        <button
          type="button"
          onClick={() => toggleCompare(product.id)}
          aria-label="Compare phone"
          className={`flex h-8 w-8 items-center justify-center rounded-full border bg-white shadow-sm transition-colors ${
            isCompared
              ? 'border-[#003B73] bg-[#003B73] text-white'
              : 'border-slate-200 text-slate-500 hover:border-[#003B73] hover:text-[#003B73]'
          }`}
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Product Studio Image */}
      <Link
        href={`/product/${product.slug}`}
        className="relative mb-4 flex aspect-square w-full items-center justify-center overflow-hidden rounded-xl bg-white p-2"
      >
        <img
          src={activeVariation.image}
          alt={`${product.name} - ${activeVariation.colorName}`}
          className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
        />
      </Link>

      {/* Category & Rating Row */}
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-medium capitalize text-slate-400">
          {product.category === 'flagships' ? 'Smartphones' : product.category}
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
          {product.rating.toFixed(1)}
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
        </span>
      </div>

      {/* Product Title */}
      <Link
        href={`/product/${product.slug}`}
        className="mb-2.5 line-clamp-1 text-[14px] font-bold text-slate-900 transition-colors hover:text-[#E84C0E]"
      >
        {product.name}
      </Link>

      {/* Interactive Color Swatch Dots */}
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {colorSwatches.map((swatch) => {
            const isActive = swatch.colorName === selectedColor;
            return (
              <button
                key={swatch.id}
                type="button"
                title={swatch.colorName}
                onClick={() => setSelectedColor(swatch.colorName)}
                className={`h-3.5 w-3.5 rounded-full border transition-all ${
                  isActive
                    ? 'scale-110 ring-2 ring-[#003B73] ring-offset-1 border-white'
                    : 'border-slate-300 hover:scale-110'
                }`}
                style={{ backgroundColor: swatch.colorHex }}
              />
            );
          })}
        </div>
        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-500">
          {activeVariation.storage}
        </span>
      </div>

      {/* Divider + Price + Quick Add to Cart */}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#F1F3F5] pt-3">
        <div className="flex flex-col">
          {hasSale && (
            <span className="text-[11px] font-medium text-slate-400 line-through">
              {formatCurrency(activeVariation.price)}
            </span>
          )}
          <span
            className={`text-[15px] font-extrabold ${
              hasSale ? 'text-[#E84C0E]' : 'text-[#003B73]'
            }`}
          >
            {formatCurrency(displayPrice)}
          </span>
        </div>

        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={activeVariation.stock <= 0}
          aria-label="Add to cart"
          className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all ${
            justAdded
              ? 'border-emerald-500 bg-emerald-500 text-white'
              : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-[#E84C0E] hover:bg-[#E84C0E] hover:text-white'
          }`}
        >
          {justAdded ? <Check className="h-4 w-4" /> : <ShoppingCart className="h-4 w-4" />}
        </button>
      </div>

      {/* Full-width Buy on WhatsApp Button */}
      <a
        href={buildWhatsAppUrl(
          `Hi MobiDirect, I'm interested in ${product.name} (${activeVariation.colorName}, ${activeVariation.storage}) listed at ${formatCurrency(displayPrice)}.`
        )}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-3 py-2 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-[#1EB858]"
      >
        <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
        <span>Buy on WhatsApp</span>
      </a>
    </div>
  );
}

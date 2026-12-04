'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Flame, Heart, ShoppingCart, Star, Check, Zap } from 'lucide-react';
import { Product, formatCurrency, buildWhatsAppUrl } from '@/lib/types';
import { useStore } from '@/context/StoreContext';
import { WhatsAppIcon } from './WhatsAppIcon';

interface SaleProductCardProps {
  product: Product;
}

export function SaleProductCard({ product }: SaleProductCardProps) {
  const { addToCart, toggleWishlist, wishlist } = useStore();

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

  const salePrice =
    activeVariation.salePrice && activeVariation.salePrice < activeVariation.price
      ? activeVariation.salePrice
      : Math.round(activeVariation.price * 0.88);
  const savings = activeVariation.price - salePrice;
  const discountPct = Math.round((savings / activeVariation.price) * 100);

  const totalStock = product.variations.reduce((s, v) => s + v.stock, 0);
  const soldCount = product.soldCount || 45;
  const progressPct = Math.min(92, Math.max(25, Math.round((soldCount / (soldCount + totalStock)) * 100)));
  const isWishlisted = wishlist.includes(product.id);

  const handleQuickAdd = () => {
    addToCart(product, activeVariation, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E84C0E]/20 bg-white p-4 shadow-[0_4px_20px_rgba(232,76,14,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E84C0E]/45 hover:shadow-[0_14px_34px_rgba(232,76,14,0.12)]">
      {/* Top Deal Strip */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1 rounded-full bg-[#E84C0E] px-2.5 py-1 text-[11px] font-bold tracking-wide text-white">
          <Flame className="h-3 w-3 fill-white" />
          <span>{product.saleBadge || `-${discountPct}% OFF`}</span>
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label="Toggle wishlist"
          className={`flex h-7 w-7 items-center justify-center rounded-full border transition-colors ${
            isWishlisted
              ? 'border-[#E84C0E] bg-[#FFF4EF] text-[#E84C0E]'
              : 'border-slate-200 text-slate-400 hover:border-[#E84C0E] hover:text-[#E84C0E]'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Product Studio Image */}
      <Link
        href={`/product/${product.slug}`}
        className="relative mb-3 flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-xl bg-white p-2"
      >
        <img
          src={activeVariation.image}
          alt={product.name}
          className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute bottom-1 right-1 inline-flex items-center gap-1 rounded-full bg-[#003B73] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
          <Zap className="h-3 w-3 fill-[#00AEEF] text-[#00AEEF]" />
          Save {formatCurrency(savings)}
        </span>
      </Link>

      {/* Brand + Rating */}
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-semibold text-[#003B73]">{product.brand}</span>
        <span className="inline-flex items-center gap-1 font-semibold text-slate-600">
          {product.rating.toFixed(1)}
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
        </span>
      </div>

      {/* Title */}
      <Link
        href={`/product/${product.slug}`}
        className="mb-2 line-clamp-1 text-[15px] font-bold text-slate-900 transition-colors hover:text-[#E84C0E]"
      >
        {product.name}
      </Link>

      {/* Swatches + Storage */}
      <div className="mb-3 flex items-center justify-between">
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
                    ? 'scale-110 ring-2 ring-[#E84C0E] ring-offset-1 border-white'
                    : 'border-slate-300 hover:scale-110'
                }`}
                style={{ backgroundColor: swatch.colorHex }}
              />
            );
          })}
        </div>
        <span className="text-[11px] font-semibold text-slate-500">{activeVariation.storage}</span>
      </div>

      {/* Stock Progress Bar */}
      <div className="mb-3.5">
        <div className="mb-1 flex items-center justify-between text-[11px] font-medium">
          <span className="text-slate-500">
            Claimed: <strong className="text-slate-700">{progressPct}%</strong>
          </span>
          <span className="font-semibold text-[#E84C0E]">Only {activeVariation.stock} left</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#E84C0E] to-[#FF9E2C]"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Price + Add to Cart Button */}
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-lg font-extrabold text-[#E84C0E]">
              {formatCurrency(salePrice)}
            </span>
            <span className="text-xs font-medium text-slate-400 line-through">
              {formatCurrency(activeVariation.price)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={activeVariation.stock <= 0}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-bold text-white transition-all ${
            justAdded
              ? 'bg-emerald-600'
              : 'bg-[#003B73] hover:bg-[#E84C0E]'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Added
            </>
          ) : (
            <>
              <ShoppingCart className="h-3.5 w-3.5" />
              Add
            </>
          )}
        </button>
      </div>

      {/* Full-width Buy on WhatsApp Button */}
      <a
        href={buildWhatsAppUrl(
          `Hi MobiDirect, I'd like to grab the flash deal on ${product.name} (${activeVariation.colorName}, ${activeVariation.storage}) for ${formatCurrency(salePrice)}.`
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

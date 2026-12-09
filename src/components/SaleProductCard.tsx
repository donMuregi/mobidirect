'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Heart, ShoppingCart, Check } from 'lucide-react';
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
  }, [product]);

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
  const isWishlisted = wishlist.includes(product.id);

  const handleQuickAdd = () => {
    addToCart(product, activeVariation, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#E84C0E]/20 bg-white p-2.5 sm:p-4 shadow-[0_4px_20px_rgba(232,76,14,0.06)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E84C0E]/45 hover:shadow-[0_14px_34px_rgba(232,76,14,0.12)]">
      {/* Top Deal Strip */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-[#E84C0E] px-2.5 py-1 text-[11px] font-bold tracking-wide text-white">
          -{discountPct}% OFF
        </span>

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
        <Image
          src={activeVariation.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 46vw, (max-width: 1024px) 30vw, 280px"
          className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"
        />
      </Link>

      {/* Brand */}
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-semibold text-[#003B73]">{product.brand}</span>
      </div>

      {/* Title */}
      <Link
        href={`/product/${product.slug}`}
        className="mb-2 line-clamp-1 text-[15px] font-bold text-slate-900 transition-colors hover:text-[#E84C0E]"
      >
        {product.name}
      </Link>

      {/* Swatches + Storage (only shown when product has multiple variations) */}
      {product.variations.length > 1 && (
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {colorSwatches.length > 1 &&
              colorSwatches.map((swatch) => {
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
      )}

      {/* Price */}
      <div className="mt-auto border-t border-slate-100 pt-2.5 sm:pt-3">
        <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-2">
          <span className="whitespace-nowrap text-sm sm:text-lg font-extrabold text-[#E84C0E]">
            {formatCurrency(salePrice)}
          </span>
          <span className="whitespace-nowrap text-[11px] sm:text-xs font-medium text-slate-400 line-through">
            {formatCurrency(activeVariation.price)}
          </span>
        </div>
      </div>

      {/* Stacked Full-Width Pill Buttons: Add to Cart (Logo Navy) on top of Buy on WhatsApp */}
      <div className="mt-2.5 sm:mt-3 flex flex-col gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={activeVariation.stock <= 0}
          className={`flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2 py-2 sm:px-4 sm:py-2.5 text-[11px] sm:text-xs font-bold text-white shadow-2xs transition-colors disabled:opacity-50 ${
            justAdded
              ? 'bg-emerald-600'
              : 'bg-[#003B73] hover:bg-[#002C57]'
          }`}
        >
          {justAdded ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0" />
              <span>Added</span>
            </>
          ) : (
            <>
              <ShoppingCart className="h-3.5 w-3.5 shrink-0" />
              <span>Add to Cart</span>
            </>
          )}
        </button>

        <a
          href={buildWhatsAppUrl(
            `Hi MobiDirect, I'd like to grab the flash deal on ${product.name} (${activeVariation.colorName}, ${activeVariation.storage}) for ${formatCurrency(salePrice)}.`
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-[#25D366] px-2 py-2 sm:px-4 sm:py-2.5 text-[10.5px] sm:text-xs font-bold text-white shadow-2xs transition-colors hover:bg-[#1EB858]"
        >
          <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
          <span>Buy on WhatsApp</span>
        </a>
      </div>
    </div>
  );
}

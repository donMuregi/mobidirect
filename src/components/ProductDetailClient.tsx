'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Star,
  ShoppingCart,
  Zap,
  Heart,
  ArrowLeftRight,
  ShieldCheck,
  Truck,
  RefreshCw,
  Check,
  Cpu,
  Camera,
  BatteryCharging,
  Smartphone,
  ChevronRight,
  Minus,
  Plus,
} from 'lucide-react';
import { Product, formatCurrency, buildWhatsAppUrl } from '@/lib/types';
import { useStore } from '@/context/StoreContext';
import { ProductCard } from './ProductCard';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ProductDetailClientProps {
  product: Product;
  relatedProducts: Product[];
}

export function ProductDetailClient({ product, relatedProducts }: ProductDetailClientProps) {
  const router = useRouter();
  const { addToCart, toggleWishlist, toggleCompare, wishlist, compareIds } = useStore();

  const uniqueColors = useMemo(() => {
    const map = new Map<string, { colorName: string; colorHex: string; image: string }>();
    for (const v of product.variations) {
      if (!map.has(v.colorName)) {
        map.set(v.colorName, { colorName: v.colorName, colorHex: v.colorHex, image: v.image });
      }
    }
    return Array.from(map.values());
  }, [product.variations]);

  const uniqueStorages = useMemo(() => {
    return Array.from(new Set(product.variations.map((v) => v.storage)));
  }, [product.variations]);

  const [selectedColor, setSelectedColor] = useState(product.variations[0].colorName);
  const [selectedStorage, setSelectedStorage] = useState(product.variations[0].storage);
  const [quantity, setQuantity] = useState(1);

  // Resolve exact matching variation or closest fallback for the chosen color
  const activeVariation = useMemo(() => {
    const exact = product.variations.find(
      (v) => v.colorName === selectedColor && v.storage === selectedStorage
    );
    if (exact) return exact;
    return (
      product.variations.find((v) => v.colorName === selectedColor) ||
      product.variations.find((v) => v.storage === selectedStorage) ||
      product.variations[0]
    );
  }, [product.variations, selectedColor, selectedStorage]);

  const handleSelectColor = (colorName: string) => {
    setSelectedColor(colorName);
    const hasCurrentStorage = product.variations.some(
      (v) => v.colorName === colorName && v.storage === selectedStorage
    );
    if (!hasCurrentStorage) {
      const firstForColor = product.variations.find((v) => v.colorName === colorName);
      if (firstForColor) setSelectedStorage(firstForColor.storage);
    }
  };

  const handleSelectStorage = (storage: string) => {
    setSelectedStorage(storage);
    const hasCurrentColor = product.variations.some(
      (v) => v.colorName === selectedColor && v.storage === storage
    );
    if (!hasCurrentColor) {
      const firstForStorage = product.variations.find((v) => v.storage === storage);
      if (firstForStorage) setSelectedColor(firstForStorage.colorName);
    }
  };

  const hasSale =
    product.isOnSale &&
    Boolean(activeVariation.salePrice) &&
    (activeVariation.salePrice as number) < activeVariation.price;
  const displayPrice = hasSale ? (activeVariation.salePrice as number) : activeVariation.price;
  const savings = hasSale ? activeVariation.price - displayPrice : 0;
  const discountPct = hasSale ? Math.round((savings / activeVariation.price) * 100) : 0;

  const isWishlisted = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  const handleBuyNow = () => {
    addToCart(product, activeVariation, quantity);
    router.push('/checkout');
  };

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-[#E84C0E]">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/shop" className="hover:text-[#E84C0E]">Phones</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href={`/shop?brand=${encodeURIComponent(product.brand)}`} className="hover:text-[#E84C0E]">
          {product.brand}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-900">{product.name}</span>
      </nav>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Studio Gallery */}
        <div className="lg:col-span-6">
          <div className="relative flex aspect-square items-center justify-center overflow-hidden rounded-3xl border border-[#EAECEF] bg-white p-8 shadow-xs">
            {hasSale && (
              <span className="absolute left-5 top-5 rounded-full bg-[#E84C0E] px-3.5 py-1 text-xs font-extrabold text-white shadow-sm">
                SAVE {discountPct}% ({formatCurrency(savings)})
              </span>
            )}
            <img
              src={activeVariation.image}
              alt={`${product.name} - ${activeVariation.colorName}`}
              className="h-full w-full object-contain transition-all duration-300"
            />
          </div>

          {/* Color Thumbnail Strip */}
          {uniqueColors.length > 1 && (
            <div className="mt-4 flex items-center gap-3">
              {uniqueColors.map((c) => {
                const isSelected = c.colorName === activeVariation.colorName;
                return (
                  <button
                    key={c.colorName}
                    type="button"
                    onClick={() => handleSelectColor(c.colorName)}
                    className={`flex h-20 w-20 items-center justify-center rounded-2xl border-2 bg-white p-2 transition-all ${
                      isSelected
                        ? 'border-[#E84C0E] shadow-sm'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <img src={c.image} alt={c.colorName} className="h-full w-full object-contain" />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Details & Variations */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {product.name}
            </h1>
            <div className="mt-1 flex shrink-0 items-center gap-1.5 text-sm font-semibold text-slate-700">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span>{product.rating.toFixed(1)}</span>
              <span className="text-slate-400 font-normal">({product.reviewCount})</span>
            </div>
          </div>

          {/* Short Description */}
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{product.description}</p>

          {/* Long Description Section (just below short description) */}
          <div className="mt-4 rounded-2xl border border-[#EAECEF] bg-[#F8FAFC] p-4">
            <h2 className="mb-1.5 text-xs font-extrabold uppercase tracking-wider text-[#003B73]">
              Detailed Overview
            </h2>
            <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
              {product.longDescription ||
                `${product.name} combines flagship ${product.brand} engineering with a ${product.specs.display} display and ${product.specs.chip} performance. Designed for creators and everyday power users alike, it features ${product.specs.camera} and ${product.specs.battery} — factory unlocked and backed by our official 2-year MobiDirect warranty.`}
            </p>
          </div>

          {/* Price Display */}
          <div className="mt-6 flex items-baseline gap-3 border-y border-slate-100 py-4">
            <span className="text-3xl font-extrabold text-[#003B73]">
              {formatCurrency(displayPrice)}
            </span>
            {hasSale && (
              <>
                <span className="text-lg font-medium text-slate-400 line-through">
                  {formatCurrency(activeVariation.price)}
                </span>
                <span className="rounded-full bg-[#FFF4EF] px-2.5 py-1 text-xs font-bold text-[#E84C0E]">
                  Save {formatCurrency(savings)}
                </span>
              </>
            )}
          </div>

          {/* VARIATION 1: Color Swatches */}
          <div className="mt-6">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Finish / Color:{' '}
                <strong className="text-slate-900">{activeVariation.colorName}</strong>
              </span>
              <span className="font-mono text-xs text-slate-400">SKU: {activeVariation.sku}</span>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {uniqueColors.map((c) => {
                const isSelected = c.colorName === activeVariation.colorName;
                return (
                  <button
                    key={c.colorName}
                    type="button"
                    onClick={() => handleSelectColor(c.colorName)}
                    className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-bold transition-all ${
                      isSelected
                        ? 'border-[#003B73] bg-[#EEF5FC] text-[#003B73] shadow-2xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <span
                      className="h-4 w-4 rounded-full border border-slate-300"
                      style={{ backgroundColor: c.colorHex }}
                    />
                    <span>{c.colorName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* VARIATION 2: Storage Capacity */}
          <div className="mt-6">
            <span className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Storage Capacity:{' '}
              <strong className="text-slate-900">{activeVariation.storage}</strong>
            </span>
            <div className="flex flex-wrap gap-2.5">
              {uniqueStorages.map((storage) => {
                const matchingVar =
                  product.variations.find(
                    (v) => v.colorName === activeVariation.colorName && v.storage === storage
                  ) || product.variations.find((v) => v.storage === storage);
                const isSelected = storage === activeVariation.storage;
                const varPrice =
                  matchingVar && product.isOnSale && matchingVar.salePrice
                    ? matchingVar.salePrice
                    : matchingVar?.price;

                return (
                  <button
                    key={storage}
                    type="button"
                    onClick={() => handleSelectStorage(storage)}
                    className={`flex flex-col items-start rounded-2xl border-2 px-4 py-2.5 text-left transition-all ${
                      isSelected
                        ? 'border-[#E84C0E] bg-[#FFF4EF]'
                        : 'border-slate-200 bg-white hover:border-[#003B73]/40'
                    }`}
                  >
                    <span className="text-sm font-extrabold text-slate-900">{storage}</span>
                    {varPrice && (
                      <span className="text-xs font-semibold text-slate-500">
                        {formatCurrency(varPrice)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stock Status */}
          <div className="mt-5 flex items-center gap-2 text-xs font-semibold">
            {activeVariation.stock > 0 ? (
              <>
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <Check className="h-3 w-3" />
                </span>
                <span className="text-emerald-700">
                  In Stock — {activeVariation.stock} units ready to ship today
                </span>
              </>
            ) : (
              <span className="text-red-600">Out of stock for this variation</span>
            )}
          </div>

          {/* Quantity + Add to Cart + Buy Now */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex h-12 items-center rounded-full border border-slate-200 bg-[#F8F9FB] px-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-white hover:text-[#E84C0E]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-extrabold text-slate-900">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(activeVariation.stock || 10, q + 1))}
                className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-white hover:text-[#E84C0E]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={activeVariation.stock <= 0}
              onClick={() => addToCart(product, activeVariation, quantity)}
              className="flex h-12 flex-1 min-w-[180px] items-center justify-center gap-2 rounded-full bg-[#003B73] px-6 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#002C57] disabled:opacity-50"
            >
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </button>

            <button
              type="button"
              disabled={activeVariation.stock <= 0}
              onClick={handleBuyNow}
              className="flex h-12 flex-1 min-w-[160px] items-center justify-center gap-2 rounded-full bg-[#E84C0E] px-6 text-sm font-bold text-white shadow-md shadow-[#E84C0E]/20 transition-colors hover:bg-[#D04109] disabled:opacity-50"
            >
              <Zap className="h-4 w-4 fill-white" />
              Buy Now
            </button>
          </div>

          {/* WhatsApp Direct Order Button */}
          <a
            href={buildWhatsAppUrl(
              `Hi MobiDirect, I want to order ${quantity}x ${product.name} (${activeVariation.colorName}, ${activeVariation.storage}) at ${formatCurrency(displayPrice)} each.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex h-12 w-full items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-6 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#1EB858]"
          >
            <WhatsAppIcon className="h-5 w-5" />
            Buy on WhatsApp
          </a>

          {/* Secondary Actions */}
          <div className="mt-4 flex items-center gap-4">
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`inline-flex items-center gap-1.5 text-xs font-bold transition-colors ${
                isWishlisted ? 'text-[#E84C0E]' : 'text-slate-500 hover:text-[#E84C0E]'
              }`}
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-current' : ''}`} />
              {isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
            </button>
            <button
              type="button"
              onClick={() => toggleCompare(product.id)}
              className={`inline-flex items-center gap-1.5 text-xs font-bold transition-colors ${
                isCompared ? 'text-[#003B73]' : 'text-slate-500 hover:text-[#003B73]'
              }`}
            >
              <ArrowLeftRight className="h-4 w-4" />
              {isCompared ? 'In Compare List' : 'Compare Specs'}
            </button>
          </div>

          {/* Key Specs Grid */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl bg-[#F6F7F9] p-3.5">
              <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-[#E84C0E]" />
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400">Display</p>
                <p className="text-xs font-bold text-slate-800">{product.specs.display}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl bg-[#F6F7F9] p-3.5">
              <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-[#003B73]" />
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400">Processor</p>
                <p className="text-xs font-bold text-slate-800">{product.specs.chip}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl bg-[#F6F7F9] p-3.5">
              <Camera className="mt-0.5 h-4 w-4 shrink-0 text-[#E84C0E]" />
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400">Camera System</p>
                <p className="text-xs font-bold text-slate-800">{product.specs.camera}</p>
              </div>
            </div>
            <div className="flex items-start gap-3 rounded-2xl bg-[#F6F7F9] p-3.5">
              <BatteryCharging className="mt-0.5 h-4 w-4 shrink-0 text-[#003B73]" />
              <div>
                <p className="text-[11px] font-bold uppercase text-slate-400">Battery</p>
                <p className="text-xs font-bold text-slate-800">{product.specs.battery}</p>
              </div>
            </div>
          </div>

          {/* Guarantees */}
          <div className="mt-6 flex flex-wrap gap-4 border-t border-slate-100 pt-5 text-xs font-medium text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-[#003B73]" /> Free express shipping
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-[#E84C0E]" /> 2-Year MobiDirect warranty
            </span>
            <span className="inline-flex items-center gap-1.5">
              <RefreshCw className="h-4 w-4 text-[#003B73]" /> 30-day returns
            </span>
          </div>
        </div>
      </div>

      {/* Related Devices */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-slate-100 pt-12">
          <h2 className="mb-6 text-2xl font-extrabold text-slate-900">
            <span className="text-[#E84C0E]">You May</span> Also Like
          </h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

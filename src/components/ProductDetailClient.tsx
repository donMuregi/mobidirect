'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ShoppingCart,
  Heart,
  ArrowLeftRight,
  Check,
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

  // Derive RAM options from variations (or sensible flagship defaults if existing JSON lacks `ram`)
  const uniqueRams = useMemo(() => {
    const explicit = Array.from(
      new Set(product.variations.map((v) => v.ram).filter((r): r is string => Boolean(r)))
    );
    if (explicit.length > 0) return explicit;
    if (product.category === 'accessories') return [];
    return ['8GB', '12GB'];
  }, [product.variations, product.category]);

  const uniqueWarranties = useMemo(() => {
    return Array.from(
      new Set(product.variations.map((v) => v.warranty).filter((w): w is string => Boolean(w)))
    );
  }, [product.variations]);

  const [selectedColor, setSelectedColor] = useState(product.variations[0].colorName);
  const [selectedStorage, setSelectedStorage] = useState(product.variations[0].storage);
  const [selectedRam, setSelectedRam] = useState(
    product.variations[0].ram || (product.category === 'accessories' ? '' : '8GB')
  );
  const [selectedWarranty, setSelectedWarranty] = useState(product.variations[0].warranty || '');
  const [quantity, setQuantity] = useState(1);
  const [activeDetailTab, setActiveDetailTab] = useState<'description' | 'specs'>('description');

  // Resolve exact matching variation or closest fallback
  const activeVariation = useMemo(() => {
    const exactAll = product.variations.find(
      (v) =>
        v.colorName === selectedColor &&
        v.storage === selectedStorage &&
        (!selectedRam || !v.ram || v.ram === selectedRam) &&
        (!selectedWarranty || !v.warranty || v.warranty === selectedWarranty)
    );
    if (exactAll) return exactAll;

    const exactStorageWarranty = product.variations.find(
      (v) =>
        v.storage === selectedStorage &&
        (!selectedWarranty || v.warranty === selectedWarranty) &&
        (!selectedRam || !v.ram || v.ram === selectedRam)
    );
    if (exactStorageWarranty) return exactStorageWarranty;

    const exactColorStorage = product.variations.find(
      (v) => v.colorName === selectedColor && v.storage === selectedStorage
    );
    if (exactColorStorage) return exactColorStorage;

    return (
      product.variations.find((v) => selectedWarranty && v.warranty === selectedWarranty) ||
      product.variations.find((v) => v.storage === selectedStorage) ||
      product.variations.find((v) => v.colorName === selectedColor) ||
      product.variations[0]
    );
  }, [product.variations, selectedColor, selectedStorage, selectedRam, selectedWarranty]);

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
    const matching =
      product.variations.find(
        (v) =>
          v.storage === storage &&
          (!selectedWarranty || v.warranty === selectedWarranty) &&
          (!selectedRam || !v.ram || v.ram === selectedRam)
      ) ||
      product.variations.find(
        (v) => v.storage === storage && (!selectedWarranty || v.warranty === selectedWarranty)
      ) ||
      product.variations.find((v) => v.storage === storage);
    if (matching) {
      setSelectedColor(matching.colorName);
      if (matching.ram) setSelectedRam(matching.ram);
      if (matching.warranty) setSelectedWarranty(matching.warranty);
    }
  };

  const handleSelectRam = (ram: string) => {
    setSelectedRam(ram);
    const matching =
      product.variations.find(
        (v) =>
          v.ram === ram &&
          v.storage === selectedStorage &&
          (!selectedWarranty || v.warranty === selectedWarranty)
      ) ||
      product.variations.find((v) => v.ram === ram && v.storage === selectedStorage) ||
      product.variations.find((v) => v.ram === ram);
    if (matching) {
      setSelectedStorage(matching.storage);
      setSelectedColor(matching.colorName);
      if (matching.warranty) setSelectedWarranty(matching.warranty);
    }
  };

  const handleSelectWarranty = (warranty: string) => {
    setSelectedWarranty(warranty);
    const matching =
      product.variations.find(
        (v) =>
          v.warranty === warranty &&
          v.storage === selectedStorage &&
          (!selectedRam || !v.ram || v.ram === selectedRam)
      ) ||
      product.variations.find((v) => v.warranty === warranty && v.storage === selectedStorage) ||
      product.variations.find((v) => v.warranty === warranty);
    if (matching) {
      setSelectedStorage(matching.storage);
      setSelectedColor(matching.colorName);
      if (matching.ram) setSelectedRam(matching.ram);
    }
  };

  // Build crisp bullet-point Key Features list (matching reference screenshot)
  const keyFeatureBullets = useMemo(() => {
    const rawLines = product.description
      .split('\n')
      .map((l) => l.replace(/^[•\-*]\s*/, '').trim())
      .filter(Boolean);

    // If the admin wrote structured bullet lines (multiple lines or Label: Value lines), use them directly
    if (rawLines.length > 1 || (rawLines.length === 1 && rawLines[0].includes(':'))) {
      return rawLines.map((line) => {
        const colonIdx = line.indexOf(':');
        if (colonIdx > 0 && colonIdx < 28) {
          return {
            label: line.slice(0, colonIdx).trim(),
            value: line.slice(colonIdx + 1).trim(),
          };
        }
        return { label: '', value: line };
      });
    }

    // Otherwise auto-generate the structured Key Features bullets from specs & variations
    const bullets: { label: string; value: string }[] = [];
    if (uniqueRams.length > 0) {
      bullets.push({ label: 'RAM', value: uniqueRams.join(', ') });
    }
    if (uniqueStorages.length > 0) {
      bullets.push({ label: 'Internal Storage', value: uniqueStorages.join(', ') });
    }
    if (product.specs.display) {
      bullets.push({ label: 'Display', value: product.specs.display });
    }
    if (product.specs.chip) {
      bullets.push({ label: 'Chipset', value: product.specs.chip });
    }
    if (product.specs.camera) {
      bullets.push({ label: 'Cameras', value: product.specs.camera });
    }
    if (product.category !== 'accessories') {
      bullets.push({ label: 'Network', value: '5G, 4G LTE, Unlocked' });
    }
    if (product.specs.battery) {
      bullets.push({ label: 'Battery', value: product.specs.battery });
    }
    if (uniqueColors.length > 0) {
      bullets.push({
        label: 'Colors',
        value: uniqueColors.map((c) => c.colorName).join(', '),
      });
    }
    return bullets;
  }, [product, uniqueRams, uniqueStorages, uniqueColors]);

  const hasSale =
    product.isOnSale &&
    Boolean(activeVariation.salePrice) &&
    (activeVariation.salePrice as number) < activeVariation.price;
  const displayPrice = hasSale ? (activeVariation.salePrice as number) : activeVariation.price;
  const savings = hasSale ? activeVariation.price - displayPrice : 0;
  const discountPct = hasSale ? Math.round((savings / activeVariation.price) * 100) : 0;

  const isWishlisted = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  const variationForCart = {
    ...activeVariation,
    ram: selectedRam || activeVariation.ram,
  };

  const handleBuyNow = () => {
    addToCart(product, variationForCart, quantity);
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
            <Image
              src={activeVariation.image}
              alt={`${product.name} - ${activeVariation.colorName}`}
              fill
              priority
              sizes="(max-width: 1024px) 92vw, 640px"
              className="object-contain p-8 transition-all duration-300"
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
                    className={`relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl border-2 bg-white p-2 transition-all ${
                      isSelected
                        ? 'border-slate-900 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <Image
                      src={c.image}
                      alt={c.colorName}
                      fill
                      sizes="80px"
                      className="object-contain p-2"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Title, SKU, Bullet Short Description, Long Description, Price & Variations */}
        <div className="flex flex-col lg:col-span-6">
          {/* Title & SKU */}
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-1.5 text-xs font-medium text-slate-400">
              SKU: {activeVariation.sku}
            </p>
          </div>

          {/* Short Description in Bullet Point Form (Key Features) */}
          <div className="mt-5">
            <h2 className="mb-2.5 text-sm font-extrabold text-slate-800">
              {product.name} Key Features
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-600 marker:text-slate-700">
              {keyFeatureBullets.map((item, idx) => (
                <li key={idx} className="leading-relaxed">
                  {item.label ? (
                    <>
                      <strong className="font-bold text-slate-800">{item.label}:</strong>{' '}
                      {item.value}
                    </>
                  ) : (
                    item.value
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Price Display (Directly above variations, bold navy like reference) */}
          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-2xl font-extrabold tracking-tight text-[#003B73] sm:text-[28px]">
              {formatCurrency(displayPrice)}
            </span>
            {hasSale && (
              <>
                <span className="text-base font-medium text-slate-400 line-through">
                  {formatCurrency(activeVariation.price)}
                </span>
                <span className="rounded-full bg-[#FFF4EF] px-2.5 py-0.5 text-xs font-bold text-[#E84C0E]">
                  Save {formatCurrency(savings)}
                </span>
              </>
            )}
          </div>

          {/* VARIATION 1: Storage (Wide Rounded-Rectangle Grid — only when product has >1 variation) */}
          {product.variations.length > 1 && uniqueStorages.length > 1 && (
            <div className="mt-5">
              <span className="mb-2.5 block text-sm font-extrabold text-slate-900">Storage</span>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {uniqueStorages.map((storage) => {
                  const isSelected = storage === activeVariation.storage;
                  return (
                    <button
                      key={storage}
                      type="button"
                      onClick={() => handleSelectStorage(storage)}
                      className={`rounded-xl border px-4 py-3.5 text-center text-sm font-bold transition-all ${
                        isSelected
                          ? 'border-slate-900 bg-[#F3F4F6] text-slate-900 ring-1 ring-slate-900'
                          : 'border-slate-200 bg-white text-slate-500 hover:border-slate-400 hover:text-slate-800'
                      }`}
                    >
                      {storage}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* VARIATION 2: RAM (Wide Rounded-Rectangle Grid — only when product has >1 variation) */}
          {product.variations.length > 1 && uniqueRams.length > 0 && (
            <div className="mt-5">
              <span className="mb-2.5 block text-sm font-extrabold text-slate-900">RAM</span>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {uniqueRams.map((ram) => {
                  const isSelected = ram === selectedRam;
                  return (
                    <button
                      key={ram}
                      type="button"
                      onClick={() => handleSelectRam(ram)}
                      className={`rounded-xl border px-4 py-3.5 text-center text-sm font-bold transition-all ${
                        isSelected
                          ? 'border-slate-900 bg-[#F3F4F6] text-slate-900 ring-1 ring-slate-900'
                          : 'border-slate-200 bg-white text-slate-500 hover:border-slate-400 hover:text-slate-800'
                      }`}
                    >
                      {ram}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* VARIATION 3: Warranty (Wide Rounded-Rectangle Grid — no color dots) */}
          {uniqueWarranties.length > 0 && (
            <div className="mt-5">
              <span className="mb-2.5 block text-sm font-extrabold text-slate-900">Warranty</span>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {uniqueWarranties.map((warranty) => {
                  const isSelected = warranty === activeVariation.warranty;
                  return (
                    <button
                      key={warranty}
                      type="button"
                      onClick={() => handleSelectWarranty(warranty)}
                      className={`rounded-xl border px-4 py-3.5 text-center text-sm font-bold transition-all ${
                        isSelected
                          ? 'border-slate-900 bg-[#F3F4F6] text-slate-900 ring-1 ring-slate-900'
                          : 'border-slate-200 bg-white text-slate-500 hover:border-slate-400 hover:text-slate-800'
                      }`}
                    >
                      {warranty}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* VARIATION 4: Color (Matching Wide Rounded-Rectangle Grid with Color Dot) */}
          {uniqueColors.length > 1 && (
            <div className="mt-5">
              <span className="mb-2.5 block text-sm font-extrabold text-slate-900">Color</span>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {uniqueColors.map((c) => {
                  const isSelected = c.colorName === activeVariation.colorName;
                  return (
                    <button
                      key={c.colorName}
                      type="button"
                      onClick={() => handleSelectColor(c.colorName)}
                      className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition-all ${
                        isSelected
                          ? 'border-slate-900 bg-[#F3F4F6] text-slate-900 ring-1 ring-slate-900'
                          : 'border-slate-200 bg-white text-slate-500 hover:border-slate-400 hover:text-slate-800'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-300"
                        style={{ backgroundColor: c.colorHex }}
                      />
                      <span className="truncate">{c.colorName}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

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
          <div className="mt-5 flex flex-wrap items-center gap-3">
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
              onClick={() => addToCart(product, variationForCart, quantity)}
              className="flex h-12 flex-1 min-w-[180px] items-center justify-center gap-2 rounded-full bg-[#003B73] px-6 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#002C57] disabled:opacity-50"
            >
              <ShoppingCart className="h-4 w-4" />
              Add to Cart
            </button>

            <button
              type="button"
              disabled={activeVariation.stock <= 0}
              onClick={handleBuyNow}
              className="flex h-12 flex-1 min-w-[160px] items-center justify-center rounded-full bg-[#E84C0E] px-6 text-sm font-bold text-white shadow-md shadow-[#E84C0E]/20 transition-colors hover:bg-[#D04109] disabled:opacity-50"
            >
              Buy Now
            </button>
          </div>

          {/* WhatsApp Direct Order Button */}
          <a
            href={buildWhatsAppUrl(
              `Hi MobiDirect, I want to order ${quantity}x ${product.name} (${[
                activeVariation.colorName !== 'Standard' ? activeVariation.colorName : '',
                activeVariation.storage,
                selectedRam ? `${selectedRam} RAM` : '',
                activeVariation.warranty ? `${activeVariation.warranty} Warranty` : '',
              ]
                .filter(Boolean)
                .join(', ')}) at ${formatCurrency(displayPrice)} each.`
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
        </div>
      </div>

      {/* FULL-WIDTH LONG DESCRIPTION & SPECIFICATIONS SECTION */}
      <section className="mt-14 rounded-3xl border border-[#EAECEF] bg-white p-6 sm:p-8 shadow-2xs">
        <div className="flex items-center gap-6 border-b border-slate-200 pb-3">
          <button
            type="button"
            onClick={() => setActiveDetailTab('description')}
            className={`relative pb-3 -mb-[13px] text-sm font-extrabold transition-colors sm:text-base ${
              activeDetailTab === 'description'
                ? 'border-b-2 border-[#E84C0E] text-[#003B73]'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            Description
          </button>
          <button
            type="button"
            onClick={() => setActiveDetailTab('specs')}
            className={`relative pb-3 -mb-[13px] text-sm font-extrabold transition-colors sm:text-base ${
              activeDetailTab === 'specs'
                ? 'border-b-2 border-[#E84C0E] text-[#003B73]'
                : 'text-slate-400 hover:text-slate-700'
            }`}
          >
            Full Specifications
          </button>
        </div>

        {activeDetailTab === 'description' ? (
          <div className="mt-6 space-y-4">
            <h2 className="text-xl font-extrabold text-slate-900">
              About the {product.name}
            </h2>
            <div className="whitespace-pre-line text-sm leading-7 text-slate-600 sm:text-[15px]">
              {product.longDescription ||
                `${product.description}\n\nBuilt by ${product.brand} for everyday speed, photography excellence, and lasting durability, the ${product.name} features a ${product.specs.display} display powered by ${product.specs.chip}. Capture sharp, vibrant detail in any lighting condition with ${product.specs.camera}, and stay powered all day with ${product.specs.battery}.\n\nEvery ${product.name} sold at MobiDirect is 100% genuine, factory unlocked for all networks, and includes our official 2-year warranty with fast nationwide delivery.`}
            </div>
          </div>
        ) : (
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-100">
            <table className="w-full text-left text-sm">
              <tbody className="divide-y divide-slate-100">
                <tr className="bg-[#F8FAFC]">
                  <th className="w-1/3 p-4 font-bold text-slate-700">Brand</th>
                  <td className="p-4 text-slate-600">{product.brand}</td>
                </tr>
                <tr>
                  <th className="p-4 font-bold text-slate-700">Display</th>
                  <td className="p-4 text-slate-600">{product.specs.display}</td>
                </tr>
                <tr className="bg-[#F8FAFC]">
                  <th className="p-4 font-bold text-slate-700">Processor / Chipset</th>
                  <td className="p-4 text-slate-600">{product.specs.chip}</td>
                </tr>
                <tr>
                  <th className="p-4 font-bold text-slate-700">Camera System</th>
                  <td className="p-4 text-slate-600">{product.specs.camera}</td>
                </tr>
                <tr className="bg-[#F8FAFC]">
                  <th className="p-4 font-bold text-slate-700">Battery & Charging</th>
                  <td className="p-4 text-slate-600">{product.specs.battery}</td>
                </tr>
                <tr>
                  <th className="p-4 font-bold text-slate-700">Available Storage</th>
                  <td className="p-4 text-slate-600">{uniqueStorages.join(', ')}</td>
                </tr>
                {uniqueRams.length > 0 && (
                  <tr className="bg-[#F8FAFC]">
                    <th className="p-4 font-bold text-slate-700">Available RAM</th>
                    <td className="p-4 text-slate-600">{uniqueRams.join(', ')}</td>
                  </tr>
                )}
                <tr>
                  <th className="p-4 font-bold text-slate-700">Available Colors</th>
                  <td className="p-4 text-slate-600">
                    {uniqueColors.map((c) => c.colorName).join(', ')}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Related Devices */}
      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-slate-100 pt-12">
          <h2 className="mb-6 text-2xl font-extrabold text-slate-900">
            <span className="text-[#E84C0E]">You May</span> Also Like
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

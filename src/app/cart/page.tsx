'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag, Tag, ShieldCheck } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatCurrency } from '@/lib/types';

export default function CartPage() {
  const { cart, updateQuantity, removeFromCart, cartSubtotal, showToast } = useStore();
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);

  const shipping = cartSubtotal === 0 || cartSubtotal >= 50000 ? 0 : 500;
  const discount = promoApplied ? Math.round(cartSubtotal * 0.1) : 0;
  const total = Math.max(0, cartSubtotal + shipping - discount);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    if (promoInput.trim().toUpperCase() === 'MOBI10') {
      setPromoApplied(true);
      showToast('Promo code MOBI10 applied (10% off)!', 'success');
    } else {
      showToast('Try promo code MOBI10 for 10% off', 'error');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-[1380px] px-4 py-20 text-center sm:px-6">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-[#FFF4EF] text-[#E84C0E]">
          <ShoppingBag className="h-10 w-10" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">Your shopping cart is empty</h1>
        <p className="mt-2 text-sm text-slate-500">
          Discover flagship smartphones, foldables, and flash offers in our store.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#003B73] px-7 py-3 text-sm font-bold text-white hover:bg-[#E84C0E] transition-colors"
        >
          Start Shopping
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight text-slate-900">
        Shopping <span className="text-[#E84C0E]">Cart</span>
      </h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Cart Items List */}
        <div className="space-y-4 lg:col-span-8">
          {cart.map((item) => (
            <div
              key={item.variationId}
              className="flex flex-col gap-4 rounded-2xl border border-[#EAECEF] bg-white p-5 sm:flex-row sm:items-center"
            >
              <Link
                href={`/product/${item.slug}`}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-white p-2"
              >
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="96px"
                  className="object-contain p-2"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold uppercase text-[#003B73]">{item.brand}</p>
                <Link
                  href={`/product/${item.slug}`}
                  className="text-base font-extrabold text-slate-900 hover:text-[#E84C0E]"
                >
                  {item.name}
                </Link>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  {item.colorName && item.colorName !== 'Standard' && (
                    <>
                      <span
                        className="inline-block h-3 w-3 rounded-full border border-slate-300"
                        style={{ backgroundColor: item.colorHex }}
                      />
                      <span className="font-medium text-slate-700">{item.colorName}</span>
                      <span>·</span>
                    </>
                  )}
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-bold text-slate-700">
                    {item.storage}
                  </span>
                  {item.warranty && (
                    <>
                      <span>·</span>
                      <span className="rounded bg-blue-50 px-2 py-0.5 font-semibold text-[#003B73]">
                        {item.warranty} Warranty
                      </span>
                    </>
                  )}
                  <span>·</span>
                  <span className="font-mono text-[11px]">{item.sku}</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-5 sm:justify-end">
                <div className="inline-flex items-center rounded-full border border-slate-200 bg-[#F8F9FB]">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.variationId, item.quantity - 1)}
                    className="flex h-9 w-9 items-center justify-center text-slate-600 hover:text-[#E84C0E]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.variationId, item.quantity + 1)}
                    className="flex h-9 w-9 items-center justify-center text-slate-600 hover:text-[#E84C0E]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="min-w-[90px] text-right">
                  <p className="text-base font-extrabold text-[#003B73]">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </p>
                  <p className="text-xs text-slate-400">
                    {formatCurrency(item.unitPrice)} each
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.variationId)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-slate-400 hover:bg-red-50 hover:text-red-500"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <div className="lg:col-span-4">
          <div className="sticky top-28 rounded-3xl border border-[#EAECEF] bg-[#F8F9FB] p-6">
            <h2 className="text-lg font-extrabold text-slate-900">Order Summary</h2>

            {/* Promo Code */}
            <form onSubmit={handleApplyPromo} className="mt-4 flex gap-2">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (MOBI10)"
                  className="w-full rounded-full border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-semibold outline-none focus:border-[#003B73]"
                />
              </div>
              <button
                type="submit"
                className="rounded-full bg-[#003B73] px-4 py-2 text-xs font-bold text-white hover:bg-[#E84C0E] transition-colors"
              >
                Apply
              </button>
            </form>

            <div className="mt-6 space-y-3 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-bold text-slate-900">{formatCurrency(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Express Shipping</span>
                <span className="font-bold text-emerald-600">
                  {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#E84C0E]">
                  <span>Discount (MOBI10)</span>
                  <span className="font-bold">-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
                <span>Total</span>
                <span className="text-[#003B73]">{formatCurrency(total)}</span>
              </div>
            </div>

            <Link
              href={promoApplied ? '/checkout?promo=MOBI10' : '/checkout'}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#E84C0E] py-3.5 text-sm font-bold text-white shadow-md shadow-[#E84C0E]/20 transition-colors hover:bg-[#D04109]"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-[#003B73]" />
              <span>Encrypted checkout · 2-Year Warranty Included</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { formatCurrency } from '@/lib/types';

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    cartSubtotal,
    cartCount,
  } = useStore();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      {/* Drawer Panel */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#E84C0E]" />
            <h2 className="text-base font-extrabold text-slate-900">
              Your Cart <span className="text-slate-400 font-semibold">({cartCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF4EF] text-[#E84C0E]">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <p className="text-base font-bold text-slate-900">Your cart is empty</p>
              <p className="mt-1 max-w-xs text-sm text-slate-500">
                Explore our flagship smartphones, foldables, and flash deals to get started.
              </p>
              <Link
                href="/shop"
                onClick={() => setIsCartOpen(false)}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#003B73] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#E84C0E] transition-colors"
              >
                Browse Phones
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={item.variationId}
                  className="flex gap-3.5 rounded-2xl border border-slate-100 bg-white p-3 shadow-xs"
                >
                  <Link
                    href={`/product/${item.slug}`}
                    onClick={() => setIsCartOpen(false)}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-white p-1.5"
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="80px"
                      className="object-contain p-1.5"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setIsCartOpen(false)}
                        className="truncate text-sm font-bold text-slate-900 hover:text-[#E84C0E]"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.variationId)}
                        className="text-slate-400 hover:text-red-500"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      {item.colorName && item.colorName !== 'Standard' && (
                        <>
                          <span
                            className="inline-block h-2.5 w-2.5 rounded-full border border-slate-300"
                            style={{ backgroundColor: item.colorHex }}
                          />
                          <span>{item.colorName}</span>
                          <span>·</span>
                        </>
                      )}
                      <span className="font-semibold text-slate-700">{item.storage}</span>
                      {item.warranty && (
                        <>
                          <span>·</span>
                          <span className="font-medium text-slate-600">{item.warranty} Warranty</span>
                        </>
                      )}
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variationId, item.quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center text-slate-600 hover:text-[#E84C0E]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-bold text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.variationId, item.quantity + 1)}
                          className="flex h-7 w-7 items-center justify-center text-slate-600 hover:text-[#E84C0E]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <p className="text-sm font-extrabold text-[#003B73]">
                          {formatCurrency(item.unitPrice * item.quantity)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-slate-100 bg-white px-6 py-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">Subtotal</span>
              <span className="text-lg font-extrabold text-slate-900">
                {formatCurrency(cartSubtotal)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={() => setIsCartOpen(false)}
                className="flex items-center justify-center rounded-full border border-slate-300 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:border-[#003B73] hover:text-[#003B73]"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-full bg-[#E84C0E] py-2.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#D04109]"
              >
                Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

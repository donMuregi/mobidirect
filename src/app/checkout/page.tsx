'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  CreditCard,
  Smartphone,
  Banknote,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Lock,
  Package,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { Order, formatCurrency } from '@/lib/types';

function CheckoutContent() {
  const searchParams = useSearchParams();
  const { cart, cartSubtotal, clearCart, showToast } = useStore();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Kenya');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'mpesa' | 'cod'>('card');
  const [promoCode, setPromoCode] = useState(searchParams.get('promo') || '');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const isPromoValid = promoCode.trim().toUpperCase() === 'MOBI10';
  const shipping = cartSubtotal === 0 || cartSubtotal >= 500 ? 0 : 19;
  const discount = isPromoValid ? Math.round(cartSubtotal * 0.1) : 0;
  const total = Math.max(0, cartSubtotal + shipping - discount);

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmitting(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: { fullName, email, phone, address, city, country, postalCode },
          paymentMethod,
          items: cart,
          subtotal: cartSubtotal,
          shipping,
          discount,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not complete order', 'error');
        setSubmitting(false);
        return;
      }

      setConfirmedOrder(data.order);
      clearCart();
      showToast(`Order ${data.order.orderNumber} confirmed!`, 'success');
    } catch {
      showToast('Network error submitting order', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Order Confirmation Screen
  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
        <div className="rounded-3xl border border-[#EAECEF] bg-white p-8 text-center shadow-lg">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <span className="inline-block rounded-full bg-[#EEF5FC] px-3 py-1 text-xs font-bold text-[#003B73]">
            Order Confirmed
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-slate-900">
            Thank you, {confirmedOrder.customer.fullName}!
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Your MobiDirect order <strong className="text-slate-900">{confirmedOrder.orderNumber}</strong> has been placed and is being prepared for express dispatch.
          </p>

          <div className="mt-6 rounded-2xl bg-[#F8F9FB] p-5 text-left">
            <div className="mb-3 flex items-center justify-between border-b border-slate-200 pb-3 text-xs font-bold uppercase text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Package className="h-4 w-4 text-[#E84C0E]" /> Order Items
              </span>
              <span>{confirmedOrder.items.length} item(s)</span>
            </div>
            <div className="space-y-3">
              {confirmedOrder.items.map((item) => (
                <div key={item.variationId} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-bold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.colorName} · {item.storage} × {item.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-[#003B73]">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
              <span>Total Paid</span>
              <span className="text-[#E84C0E]">{formatCurrency(confirmedOrder.total)}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-full bg-[#003B73] px-6 py-3 text-sm font-bold text-white hover:bg-[#E84C0E] transition-colors"
            >
              Continue Shopping
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-6 py-3 text-sm font-bold text-slate-700 hover:border-[#003B73] hover:text-[#003B73]"
            >
              View in Admin Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">No items to check out</h1>
        <p className="mt-2 text-sm text-slate-500">Add a smartphone to your cart before proceeding to checkout.</p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#E84C0E] px-6 py-3 text-sm font-bold text-white"
        >
          Browse Phones
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-3xl font-extrabold tracking-tight text-slate-900">
        Secure <span className="text-[#E84C0E]">Checkout</span>
      </h1>

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Shipping + Payment */}
        <div className="space-y-6 lg:col-span-7">
          {/* Contact & Shipping */}
          <div className="rounded-3xl border border-[#EAECEF] bg-white p-6">
            <h2 className="mb-5 text-lg font-extrabold text-[#003B73]">
              1. Contact & Shipping Address
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Full Name *</label>
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Alex Mwangi"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Email Address *</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Phone Number *</label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+254 712 345 678"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#003B73]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Street Address *</label>
                <input
                  required
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Westlands Commercial Centre, Suite 4B"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">City *</label>
                <input
                  required
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Nairobi"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#003B73]"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">Postal Code</label>
                <input
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="00100"
                  className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-[#003B73]"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-3xl border border-[#EAECEF] bg-white p-6">
            <h2 className="mb-5 text-lg font-extrabold text-[#003B73]">2. Payment Method</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {[
                { id: 'card', label: 'Credit / Debit Card', sub: 'Visa, Mastercard', icon: CreditCard },
                { id: 'mpesa', label: 'M-Pesa Express', sub: 'Instant STK push', icon: Smartphone },
                { id: 'cod', label: 'Pay on Delivery', sub: 'Cash or POS', icon: Banknote },
              ].map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as typeof paymentMethod)}
                    className={`flex flex-col items-start rounded-2xl border-2 p-4 text-left transition-all ${
                      active
                        ? 'border-[#E84C0E] bg-[#FFF4EF]'
                        : 'border-slate-200 bg-white hover:border-[#003B73]/40'
                    }`}
                  >
                    <Icon className={`h-5 w-5 ${active ? 'text-[#E84C0E]' : 'text-[#003B73]'}`} />
                    <span className="mt-2.5 text-sm font-bold text-slate-900">{m.label}</span>
                    <span className="text-xs text-slate-500">{m.sub}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 rounded-3xl border border-[#EAECEF] bg-[#F8F9FB] p-6">
            <h2 className="mb-4 text-lg font-extrabold text-slate-900">Order Summary</h2>

            <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={item.variationId}
                  className="flex items-center gap-3 rounded-2xl bg-white p-3 border border-slate-100"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-14 rounded-lg object-contain border border-slate-100 p-1"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {item.colorName} · {item.storage} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-extrabold text-[#003B73]">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-xs font-bold text-slate-600">Promo Code</label>
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                placeholder="Enter MOBI10 for 10% off"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold outline-none focus:border-[#003B73]"
              />
            </div>

            <div className="mt-5 space-y-2.5 border-t border-slate-200 pt-4 text-sm">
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
              <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-extrabold text-slate-900">
                <span>Total</span>
                <span className="text-[#E84C0E]">{formatCurrency(total)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#E84C0E] py-3.5 text-sm font-bold text-white shadow-md shadow-[#E84C0E]/20 transition-colors hover:bg-[#D04109] disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {submitting ? 'Placing Order...' : `Complete Purchase · ${formatCurrency(total)}`}
            </button>

            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-[#003B73]" />
              256-bit SSL encrypted MobiDirect checkout
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1380px] p-12 text-center text-sm text-slate-500">Loading checkout...</div>}>
      <CheckoutContent />
    </Suspense>
  );
}

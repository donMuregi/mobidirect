'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Lock,
  Package,
  Copy,
  Check,
  Gift,
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { Order, formatCurrency } from '@/lib/types';
import { isChristmasInsuranceFree } from '@/lib/pricing';

function CheckoutContent() {
  const searchParams = useSearchParams();
  const { cart, cartSubtotal, clearCart, showToast } = useStore();

  const isFreeInsurancePromo = isChristmasInsuranceFree();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('Kenya');
  const [postalCode, setPostalCode] = useState('');
  const [mpesaCode, setMpesaCode] = useState('');
  const [includeInsurance, setIncludeInsurance] = useState(isFreeInsurancePromo);
  const [promoCode, setPromoCode] = useState(searchParams.get('promo') || '');
  const [copiedField, setCopiedField] = useState<'paybill' | 'account' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const isPromoValid = promoCode.trim().toUpperCase() === 'MOBI10';
  const shipping = cartSubtotal === 0 || cartSubtotal >= 50000 ? 0 : 500;
  const discount = isPromoValid ? Math.round(cartSubtotal * 0.1) : 0;

  // 5% of device value — FREE until December 25th
  const standardInsuranceValue = Math.round(cartSubtotal * 0.05);
  const insuranceFee = includeInsurance
    ? isFreeInsurancePromo
      ? 0
      : standardInsuranceValue
    : 0;

  const total = Math.max(0, cartSubtotal + shipping + insuranceFee - discount);

  const handleCopy = (value: string, field: 'paybill' | 'account') => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(field);
    showToast(`Copied ${value}`, 'info');
    setTimeout(() => setCopiedField(null), 1600);
  };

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
          mpesaCode: mpesaCode.trim() || undefined,
          promoCode: promoCode.trim() || undefined,
          insuranceAdded: includeInsurance,
          items: cart.map((item) => ({
            productId: item.productId,
            variationId: item.variationId,
            quantity: item.quantity,
          })),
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
            Your MobiDirect order <strong className="text-slate-900">{confirmedOrder.orderNumber}</strong> has been placed and is being prepared for dispatch.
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
                      {[
                        item.colorName && item.colorName !== 'Standard' ? item.colorName : '',
                        item.storage,
                        item.warranty ? `${item.warranty} Warranty` : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}{' '}
                      × {item.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-[#003B73]">
                    {formatCurrency(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {confirmedOrder.insuranceAdded && (
              <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 text-xs font-semibold text-emerald-700">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  1-Year Smartphone Insurance
                </span>
                <span>
                  {confirmedOrder.insuranceFee && confirmedOrder.insuranceFee > 0
                    ? formatCurrency(confirmedOrder.insuranceFee)
                    : 'FREE (Christmas Promo)'}
                </span>
              </div>
            )}

            <div className="mt-4 flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
              <span>Total Amount</span>
              <span className="text-[#E84C0E]">{formatCurrency(confirmedOrder.total)}</span>
            </div>

            <div className="mt-4 rounded-xl bg-[#003B73] p-3.5 text-xs text-white">
              <p className="font-bold uppercase tracking-wider text-white/80">
                M-Pesa Paybill Details
              </p>
              <p className="mt-1 font-extrabold">
                PAYBILL: 247 247 &nbsp;·&nbsp; AC/NO: 552535
              </p>
              {confirmedOrder.mpesaCode && (
                <p className="mt-1 text-white/90">
                  Reference Code: <strong className="font-mono">{confirmedOrder.mpesaCode}</strong>
                </p>
              )}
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
        {/* Left: Shipping + Insurance + M-Pesa Paybill */}
        <div className="space-y-6 lg:col-span-7">
          {/* 1. Contact & Shipping */}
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

          {/* 2. 1-Year Smartphone Insurance Add-on (5% of value — FREE until Dec 25th) */}
          <div className="rounded-3xl border border-[#EAECEF] bg-white p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#003B73]">
                2. 1-Year Smartphone Insurance
              </h2>
              {isFreeInsurancePromo && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF4EF] px-3 py-1 text-xs font-extrabold text-[#E84C0E] ring-1 ring-[#E84C0E]/20">
                  <Gift className="h-3.5 w-3.5" />
                  FREE until Dec 25th!
                </span>
              )}
            </div>

            {isFreeInsurancePromo && (
              <div className="mb-4 rounded-2xl border border-[#E84C0E]/25 bg-[#FFF4EF] px-4 py-3 text-xs font-semibold text-slate-800">
                <span className="font-extrabold text-[#E84C0E]">Christmas Special Offer:</span>{' '}
                1-Year Phone Insurance (normally 5% of device value) is{' '}
                <strong className="text-[#E84C0E]">100% FREE</strong> on all orders placed from now until{' '}
                <strong>December 25th</strong>!
              </div>
            )}

            <label
              className={`flex cursor-pointer items-start gap-4 rounded-2xl border-2 p-4 transition-all ${
                includeInsurance
                  ? 'border-[#E84C0E] bg-[#FFF8F5]'
                  : 'border-slate-200 bg-white hover:border-[#003B73]/40'
              }`}
            >
              <input
                type="checkbox"
                checked={includeInsurance}
                onChange={(e) => setIncludeInsurance(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-[#E84C0E]"
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-5 w-5 shrink-0 text-[#E84C0E]" />
                    <span className="text-sm font-extrabold text-slate-900">
                      Add 1-Year Smartphone Insurance
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {isFreeInsurancePromo ? (
                      <>
                        <span className="text-xs font-semibold text-slate-400 line-through">
                          {formatCurrency(standardInsuranceValue)}
                        </span>
                        <span className="rounded-full bg-[#E84C0E] px-2.5 py-0.5 text-xs font-extrabold text-white">
                          FREE
                        </span>
                      </>
                    ) : (
                      <span className="text-sm font-extrabold text-[#003B73]">
                        +{formatCurrency(standardInsuranceValue)} (5%)
                      </span>
                    )}
                  </div>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  Covering accidental &amp; liquid damage, theft, total loss, plus pickup &amp; drop-off logistics.
                </p>
              </div>
            </label>
          </div>

          {/* 3. Payment Method — M-Pesa Paybill Only */}
          <div className="rounded-3xl border border-[#EAECEF] bg-white p-6">
            <h2 className="mb-4 text-lg font-extrabold text-[#003B73]">
              3. Payment Method — M-Pesa Paybill
            </h2>

            {/* Branded Paybill Card matching attached graphic */}
            <div className="rounded-2xl border-2 border-[#E84C0E] bg-[#003B73] p-5 text-white shadow-md">
              <p className="text-xs font-bold uppercase tracking-widest text-white/80">
                PAYMENT DETAILS:
              </p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-white/75">Paybill Number</p>
                    <p className="text-xl font-black tracking-wide">247 247</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('247247', 'paybill')}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#E84C0E] transition-colors"
                  >
                    {copiedField === 'paybill' ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedField === 'paybill' ? 'Copied' : 'Copy'}
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3">
                  <div>
                    <p className="text-[11px] font-bold uppercase text-white/75">Account Number (AC/NO)</p>
                    <p className="text-xl font-black tracking-wide">552535</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy('552535', 'account')}
                    className="inline-flex items-center gap-1 rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-[#E84C0E] transition-colors"
                  >
                    {copiedField === 'account' ? (
                      <Check className="h-3.5 w-3.5" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedField === 'account' ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <ol className="mt-4 space-y-1 text-xs text-white/90 list-decimal pl-4">
                <li>Go to <strong>M-Pesa</strong> → <strong>Lipa na M-Pesa</strong> → <strong>Pay Bill</strong></li>
                <li>Enter Business Number <strong>247 247</strong> and Account Number <strong>552535</strong></li>
                <li>Enter Amount <strong>{formatCurrency(total)}</strong> and complete with your M-Pesa PIN</li>
              </ol>
            </div>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-bold text-slate-700">
                M-Pesa Transaction Code (Optional — enter after paying)
              </label>
              <input
                type="text"
                value={mpesaCode}
                onChange={(e) => setMpesaCode(e.target.value.toUpperCase())}
                placeholder="e.g. SJK8X2M9P1"
                className="w-full rounded-xl border border-slate-200 px-4 py-2.5 font-mono text-sm uppercase outline-none focus:border-[#003B73]"
              />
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
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-slate-100 bg-white p-1">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="56px"
                      className="object-contain p-1"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {[
                        item.colorName && item.colorName !== 'Standard' ? item.colorName : '',
                        item.storage,
                        item.warranty ? `${item.warranty} Warranty` : '',
                      ]
                        .filter(Boolean)
                        .join(' · ')}{' '}
                      × {item.quantity}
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
                <span>Delivery</span>
                <span className="font-bold text-emerald-600">
                  {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
                </span>
              </div>
              {includeInsurance && (
                <div className="flex justify-between text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-[#E84C0E]" />
                    1-Year Phone Insurance
                  </span>
                  {isFreeInsurancePromo ? (
                    <span className="font-bold text-[#E84C0E]">
                      <span className="mr-1.5 text-xs text-slate-400 line-through">
                        {formatCurrency(standardInsuranceValue)}
                      </span>
                      FREE
                    </span>
                  ) : (
                    <span className="font-bold text-slate-900">
                      {formatCurrency(insuranceFee)}
                    </span>
                  )}
                </div>
              )}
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
              M-Pesa Paybill 247 247 · Ac/No 552535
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

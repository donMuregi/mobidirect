import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Truck, RefreshCw, Headphones } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="mt-16 border-t border-[#EAECEF] bg-[#F8F9FB]">
      {/* Trust Highlights Bar */}
      <div className="border-b border-[#EAECEF] bg-white">
        <div className="mx-auto grid max-w-[1380px] grid-cols-2 gap-4 px-4 py-7 sm:px-6 lg:grid-cols-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFF4EF] text-[#E84C0E]">
              <Truck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Free Express Delivery</p>
              <p className="text-xs text-slate-500">On all orders over $500</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EEF5FC] text-[#003B73]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">2-Year Official Warranty</p>
              <p className="text-xs text-slate-500">100% genuine sealed devices</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFF4EF] text-[#E84C0E]">
              <RefreshCw className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">30-Day Easy Returns</p>
              <p className="text-xs text-slate-500">Hassle-free device exchange</p>
            </div>
          </div>
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#EEF5FC] text-[#003B73]">
              <Headphones className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">24/7 Device Specialists</p>
              <p className="text-xs text-slate-500">Live setup & trade-in help</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-8 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        <div className="space-y-4">
          <BrandLogo showTagline />
          <p className="text-sm leading-relaxed text-slate-500">
            MobiDirect is your trusted destination for unlocked flagship smartphones, foldables, and precision audio accessories with rapid nationwide delivery.
          </p>
        </div>

        <div>
          <h4 className="mb-3.5 text-sm font-extrabold text-[#003B73]">Shop Categories</h4>
          <ul className="space-y-2 text-sm text-slate-600">
            <li><Link href="/shop?category=flagships" className="hover:text-[#E84C0E]">Flagship Smartphones</Link></li>
            <li><Link href="/shop?category=foldables" className="hover:text-[#E84C0E]">Foldable Phones</Link></li>
            <li><Link href="/shop?category=smartphones" className="hover:text-[#E84C0E]">Everyday Smartphones</Link></li>
            <li><Link href="/shop?category=budget" className="hover:text-[#E84C0E]">Value & Budget</Link></li>
            <li><Link href="/shop?category=accessories" className="hover:text-[#E84C0E]">Audio & Accessories</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3.5 text-sm font-extrabold text-[#003B73]">Customer Care</h4>
          <ul className="space-y-2 text-sm text-slate-600">
            <li><Link href="/cart" className="hover:text-[#E84C0E]">Shopping Cart</Link></li>
            <li><Link href="/checkout" className="hover:text-[#E84C0E]">Checkout & Payments</Link></li>
            <li><Link href="/shop?sale=true" className="hover:text-[#E84C0E]">Flash Sales & Discounts</Link></li>
            <li><Link href="/admin" className="hover:text-[#E84C0E]">Admin Product Backend</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3.5 text-sm font-extrabold text-[#003B73]">Promo Code</h4>
          <p className="text-sm text-slate-600">
            Use code <span className="rounded bg-[#FFF4EF] px-2 py-0.5 font-mono font-bold text-[#E84C0E]">MOBI10</span> at checkout for 10% off your order.
          </p>
          <p className="mt-4 text-xs text-slate-400">
            © {new Date().getFullYear()} MobiDirect Commerce. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

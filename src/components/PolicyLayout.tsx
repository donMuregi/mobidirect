import React from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface PolicyLayoutProps {
  title: string;
  eyebrow: string;
  subtitle: string;
  lastUpdated?: string;
  children: React.ReactNode;
}

export function PolicyLayout({
  title,
  eyebrow,
  subtitle,
  lastUpdated = '11 December 2026',
  children,
}: PolicyLayoutProps) {
  return (
    <div className="mx-auto max-w-[960px] px-4 py-10 sm:px-6 sm:py-14">
      <nav className="mb-6 flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-[#E84C0E]">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-900">{title}</span>
      </nav>

      <div className="mb-10 rounded-3xl border border-[#EAECEF] bg-gradient-to-br from-[#0D1526] to-[#003B73] p-7 text-white sm:p-10">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF9E2C]">
          {eyebrow}
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
          {subtitle}
        </p>
        <p className="mt-4 text-xs font-medium text-slate-300">
          Last updated: {lastUpdated}
        </p>
      </div>

      <div className="space-y-8 text-sm leading-relaxed text-slate-600 sm:text-[15px]">
        {children}
      </div>

      {/* Standard Business Information Card */}
      <div className="mt-12 rounded-2xl border border-[#EAECEF] bg-[#F8F9FB] p-6 sm:p-8">
        <h2 className="text-base font-extrabold text-[#003B73]">Business Information</h2>
        <dl className="mt-4 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Business Name</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">MobiDirect (Energy Bora Ltd)</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Website</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">mobidirect.co.ke</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Physical Address</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">
              Energy Bora House, Thika Road Exit 7, USIU Road, Nairobi
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">City / Country</dt>
            <dd className="mt-0.5 font-semibold text-slate-800">Nairobi, Nairobi County, Kenya</dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Email</dt>
            <dd className="mt-0.5 font-semibold text-[#003B73]">
              <a href="mailto:info@mobidirect.co.ke" className="hover:text-[#E84C0E]">
                info@mobidirect.co.ke
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-bold uppercase tracking-wider text-slate-400">Phone / WhatsApp</dt>
            <dd className="mt-0.5 font-semibold text-[#003B73]">
              <a href="tel:+254759095561" className="hover:text-[#E84C0E]">
                +254 759 095 561
              </a>
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-200 pt-5 text-xs font-bold text-[#003B73]">
          <Link href="/privacy" className="hover:text-[#E84C0E]">Privacy Policy</Link>
          <span className="text-slate-300">·</span>
          <Link href="/terms" className="hover:text-[#E84C0E]">Terms of Service</Link>
          <span className="text-slate-300">·</span>
          <Link href="/shipping" className="hover:text-[#E84C0E]">Shipping &amp; Delivery Policy</Link>
          <span className="text-slate-300">·</span>
          <Link href="/returns" className="hover:text-[#E84C0E]">Refund &amp; Returns Policy</Link>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight, ShieldCheck, Truck, Smartphone, Sparkles } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us — MobiDirect Kenya',
  description:
    'Learn about MobiDirect (Energy Bora Ltd) — your trusted destination for genuine smartphones in Kenya with fast delivery and 1-year insurance.',
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1040px] px-4 py-10 sm:px-6 sm:py-14">
      <nav className="mb-6 flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-[#E84C0E]">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-900">About Us</span>
      </nav>

      <div className="mb-10 rounded-3xl bg-gradient-to-br from-[#0D1526] to-[#003B73] p-8 text-white sm:p-12">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF9E2C]">
          Smart Devices. Smarter Access.
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          About MobiDirect
        </h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-slate-200 sm:text-base">
          Operated by <strong>Energy Bora Ltd</strong> in Nairobi, MobiDirect is built to make
          buying genuine smartphones in Kenya transparent, fast, and worry-free—combining honest
          cash pricing, nationwide delivery, smart Phone Finder recommendations, and 1-Year
          Smartphone Insurance.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Smartphone,
            title: '100% Genuine Phones',
            desc: 'Curated Samsung, Apple, Xiaomi/Redmi, Tecno, and Infinix smartphones sourced from verified distributors.',
          },
          {
            icon: ShieldCheck,
            title: '1-Year Phone Insurance',
            desc: 'Optional protection covering accidental & liquid damage, theft, total loss, and pickup/drop-off logistics.',
          },
          {
            icon: Truck,
            title: 'Kenya-Wide Delivery',
            desc: 'Same-day dispatch in Nairobi and reliable 1–3 business day courier delivery across all 47 counties.',
          },
          {
            icon: Sparkles,
            title: 'Phone Finder',
            desc: 'Answer 4 quick questions and instantly see the best-matching phones for your budget and daily needs.',
          },
        ].map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-[#EAECEF] bg-white p-6 shadow-2xs"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF4EF] text-[#E84C0E]">
              <item.icon className="h-5 w-5" />
            </div>
            <h2 className="text-base font-extrabold text-[#003B73]">{item.title}</h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-[#EAECEF] bg-[#F8F9FB] p-6 sm:p-8">
          <h2 className="text-lg font-extrabold text-[#003B73]">Our Mission</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            To give every Kenyan shopper direct access to genuine smartphones at transparent KSH
            prices—with clear warranty options, simple M-Pesa checkout, and responsive after-sales
            support from our Nairobi team.
          </p>
        </div>
        <div className="rounded-2xl border border-[#EAECEF] bg-[#F8F9FB] p-6 sm:p-8">
          <h2 className="text-lg font-extrabold text-[#003B73]">Need Monthly Payments?</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Through our sister platform{' '}
            <a
              href="https://mobiplan.co.ke"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-[#E84C0E] hover:underline"
            >
              MobiPlan
            </a>
            , SACCO and MFI members can finance smartphones and electronics with no upfront cash.
          </p>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EAECEF] bg-white p-6">
        <div>
          <p className="text-sm font-extrabold text-slate-900">Visit Our Nairobi Office</p>
          <p className="text-xs text-slate-600">
            Energy Bora House, Thika Road Exit 7, USIU Road, Nairobi · +254 759 095 561
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            href="/shop"
            className="rounded-full bg-[#003B73] px-5 py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-[#002C57]"
          >
            Browse Phones
          </Link>
          <Link
            href="/phone-finder"
            className="rounded-full bg-[#E84C0E] px-5 py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-[#D04109]"
          >
            Try Phone Finder
          </Link>
        </div>
      </div>
    </div>
  );
}

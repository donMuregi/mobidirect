import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions — MobiDirect Kenya',
  description:
    'Answers to common questions about buying smartphones at MobiDirect Kenya: M-Pesa Paybill, delivery, warranty, insurance, and returns.',
};

const FAQS = [
  {
    q: 'How do I pay for my order on MobiDirect?',
    a: 'We accept M-Pesa Paybill payments. Go to M-Pesa → Lipa na M-Pesa → Paybill, enter Business Number 247 247 and Account Number 552535, enter the exact order total, and paste your M-Pesa confirmation code at checkout.',
  },
  {
    q: 'Are all smartphones sold on MobiDirect genuine?',
    a: 'Yes. Every device sold at MobiDirect is 100% genuine, sourced through verified distributors, and backed by manufacturer warranty.',
  },
  {
    q: 'What is the difference between Dubai and East Africa warranty?',
    a: 'Both are genuine factory devices. East Africa warranty is serviced directly through local East Africa authorized centers, while Dubai warranty units are sourced from UAE distributors with warranty routed through our Nairobi service desk.',
  },
  {
    q: 'How does the 1-Year Smartphone Insurance work?',
    a: 'You can opt into 1-Year Smartphone Insurance at checkout (normally 5% of device value, and FREE during our Christmas special until December 25th). It covers accidental and liquid damage, theft, and total loss, plus pickup & drop-off logistics.',
  },
  {
    q: 'How fast is delivery across Kenya?',
    a: 'Nairobi CBD & environs deliveries take same day to 1 business day. Major towns (Mombasa, Kisumu, Nakuru, Eldoret) take 1–2 business days, and other counties take 2–3 business days. Standard shipping is KSH 400.',
  },
  {
    q: 'Can I return a phone if there is an issue?',
    a: 'Yes. Defective or damaged items reported within 48 hours of delivery qualify for a free replacement or full refund. Unused, factory-sealed items can also be returned within 7 days under our Refund & Returns Policy.',
  },
  {
    q: 'Can I pay in monthly installments?',
    a: 'MobiDirect is our cash/M-Pesa direct store. If you prefer to spread payments monthly through your SACCO or employer with no upfront cash, visit our sister platform at mobiplan.co.ke.',
  },
];

export default function FaqsPage() {
  return (
    <div className="mx-auto max-w-[960px] px-4 py-10 sm:px-6 sm:py-14">
      <nav className="mb-6 flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-[#E84C0E]">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-900">FAQs</span>
      </nav>

      <div className="mb-10 rounded-3xl bg-gradient-to-br from-[#0D1526] to-[#003B73] p-8 text-white sm:p-10">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF9E2C]">
          Help Center
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
          Frequently Asked Questions
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
          Quick answers on ordering, M-Pesa Paybill checkout, nationwide delivery, warranty, and
          1-Year Smartphone Insurance.
        </p>
      </div>

      <div className="space-y-4">
        {FAQS.map((item) => (
          <div
            key={item.q}
            className="rounded-2xl border border-[#EAECEF] bg-white p-6 shadow-2xs"
          >
            <h2 className="text-base font-extrabold text-[#003B73]">{item.q}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.a}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EAECEF] bg-[#F8F9FB] p-6">
        <div>
          <p className="text-sm font-extrabold text-slate-900">Still have a question?</p>
          <p className="text-xs text-slate-600">
            Our Nairobi team is ready to help on +254 759 095 561 or info@mobidirect.co.ke.
          </p>
        </div>
        <Link
          href="/contact"
          className="rounded-full bg-[#E84C0E] px-6 py-2.5 text-xs font-extrabold text-white transition-colors hover:bg-[#D04109]"
        >
          Contact Support
        </Link>
      </div>
    </div>
  );
}

import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Phone, Mail, MapPin, Clock, ChevronRight } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/types';
import { WhatsAppIcon } from '@/components/WhatsAppIcon';

export const metadata: Metadata = {
  title: 'Contact Us — MobiDirect Kenya',
  description:
    'Get in touch with MobiDirect in Nairobi for smartphone orders, delivery updates, warranty support, and inquiries.',
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 sm:py-14">
      <nav className="mb-6 flex items-center gap-1.5 text-xs font-medium text-slate-500">
        <Link href="/" className="hover:text-[#E84C0E]">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-900">Contact Us</span>
      </nav>

      <div className="mb-10 rounded-3xl bg-gradient-to-br from-[#0D1526] to-[#003B73] p-8 text-white sm:p-10">
        <p className="text-xs font-extrabold uppercase tracking-widest text-[#FF9E2C]">
          We&apos;re Here To Help
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Contact Us</h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base">
          Have a question about a phone, delivery, warranty, or M-Pesa payment? Reach out to our
          Nairobi team and we&apos;ll respond as quickly as possible.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Direct Contact Details */}
        <div className="space-y-4 lg:col-span-5">
          <div className="rounded-2xl border border-[#EAECEF] bg-white p-6 shadow-2xs">
            <h2 className="mb-5 text-lg font-extrabold text-[#003B73]">Get in Touch</h2>
            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF4EF] text-[#E84C0E]">
                  <Phone className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Phone</p>
                  <a href="tel:+254759095561" className="font-bold text-slate-900 hover:text-[#E84C0E]">
                    +254 759 095 561
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FC] text-[#003B73]">
                  <Mail className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Email</p>
                  <a
                    href="mailto:info@mobidirect.co.ke"
                    className="font-bold text-slate-900 hover:text-[#E84C0E]"
                  >
                    info@mobidirect.co.ke
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF4EF] text-[#E84C0E]">
                  <MapPin className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Location</p>
                  <p className="font-semibold text-slate-800">
                    Energy Bora House, Thika Road Exit 7, USIU Road, Nairobi
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF5FC] text-[#003B73]">
                  <Clock className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Business Hours
                  </p>
                  <p className="font-medium text-slate-700">Monday – Friday: 8:00 AM – 6:00 PM</p>
                  <p className="font-medium text-slate-700">Saturday: 9:00 AM – 4:00 PM</p>
                  <p className="text-slate-500">Sunday: Closed</p>
                </div>
              </div>
            </div>
          </div>

          <a
            href={buildWhatsAppUrl('Hi MobiDirect, I have a question about a phone.')}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#25D366] px-6 py-4 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#1EB858]"
          >
            <WhatsAppIcon className="h-5 w-5" />
            Chat With Us on WhatsApp
          </a>
        </div>

        {/* Right: Quick Support Channels & Payment Info */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-[#EAECEF] bg-white p-6 sm:p-8 shadow-2xs">
            <h2 className="text-lg font-extrabold text-slate-900">How Can We Help?</h2>
            <p className="mt-2 text-sm text-slate-600">
              For the fastest response on stock availability, same-day Nairobi delivery, or order
              confirmation, reach us directly on WhatsApp or call <strong>+254 759 095 561</strong>.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-100 bg-[#F8F9FB] p-4">
                <h3 className="text-sm font-extrabold text-[#003B73]">Order &amp; Delivery Support</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Track your shipment, confirm your M-Pesa payment (Paybill 247 247, Ac/No 552535),
                  or schedule pickup at Energy Bora House.
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-[#F8F9FB] p-4">
                <h3 className="text-sm font-extrabold text-[#003B73]">Warranty &amp; Insurance</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Need help with a manufacturer warranty claim or 1-Year Smartphone Insurance? Our
                  Nairobi team coordinates directly with authorized service centers.
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-[#F8F9FB] p-4">
                <h3 className="text-sm font-extrabold text-[#003B73]">Not Sure Which Phone?</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Try our instant{' '}
                  <Link href="/phone-finder" className="font-bold text-[#E84C0E] hover:underline">
                    Phone Finder
                  </Link>{' '}
                  to get top 3 recommendations matched to your budget and daily use.
                </p>
              </div>
              <div className="rounded-xl border border-slate-100 bg-[#F8F9FB] p-4">
                <h3 className="text-sm font-extrabold text-[#003B73]">Monthly Payments (MobiPlan)</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  Looking to pay monthly through your SACCO or employer? Visit our sister platform{' '}
                  <a
                    href="https://mobiplan.co.ke"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-[#E84C0E] hover:underline"
                  >
                    mobiplan.co.ke
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import Link from 'next/link';
import { Phone, Mail, MapPin } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="mt-16 bg-[#0B1220] text-slate-300">
      {/* Main 4-Column Dark Footer */}
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-6 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
        {/* Column 1: Brand + Contact + Socials */}
        <div className="space-y-5">
          <div className="inline-block">
            <BrandLogo variant="light" stacked showTagline />
          </div>

          <p className="max-w-[260px] text-sm leading-relaxed text-slate-400">
            Your trusted destination for genuine smartphones in Kenya with fast nationwide delivery
            and 1-year phone insurance.
          </p>

          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-slate-400" />
              <a href="tel:+254759095561" className="transition-colors hover:text-white">
                +254 759 095 561
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-slate-400" />
              <a href="mailto:info@mobidirect.co.ke" className="transition-colors hover:text-white">
                info@mobidirect.co.ke
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <span>Energy Bora House, Thika Road Exit 7, USIU Road, Nairobi</span>
            </li>
          </ul>

          {/* Social Icons */}
          <div className="flex items-center gap-4 pt-1 text-slate-400">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="transition-colors hover:text-white"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
              </svg>
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X / Twitter"
              className="transition-colors hover:text-white"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
              </svg>
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="transition-colors hover:text-white"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </a>
            <a
              href="https://youtube.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="transition-colors hover:text-white"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" viewBox="0 0 24 24">
                <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                <path d="m10 15 5-3-5-3z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Column 2: SHOP */}
        <div>
          <h4 className="mb-5 text-xs font-extrabold uppercase tracking-wider text-white">
            SHOP
          </h4>
          <ul className="space-y-3.5 text-sm text-slate-400">
            <li>
              <Link href="/shop" className="transition-colors hover:text-white">
                All Products
              </Link>
            </li>
            <li>
              <Link href="/shop?category=samsung-smartphones" className="transition-colors hover:text-white">
                Samsung Smartphones
              </Link>
            </li>
            <li>
              <Link href="/shop?category=apple-iphones" className="transition-colors hover:text-white">
                Apple iPhones
              </Link>
            </li>
            <li>
              <Link href="/shop?category=redmi-smartphones" className="transition-colors hover:text-white">
                Redmi Smartphones
              </Link>
            </li>
            <li>
              <Link href="/shop?category=tecno-smartphones" className="transition-colors hover:text-white">
                Tecno Smartphones
              </Link>
            </li>
            <li>
              <Link href="/phone-finder" className="transition-colors hover:text-white">
                Phone Finder
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: SUPPORT */}
        <div>
          <h4 className="mb-5 text-xs font-extrabold uppercase tracking-wider text-white">
            SUPPORT
          </h4>
          <ul className="space-y-3.5 text-sm text-slate-400">
            <li>
              <Link href="/contact" className="transition-colors hover:text-white">
                Contact Us
              </Link>
            </li>
            <li>
              <Link href="/faqs" className="transition-colors hover:text-white">
                FAQs
              </Link>
            </li>
            <li>
              <Link href="/shipping" className="transition-colors hover:text-white">
                Shipping Info
              </Link>
            </li>
            <li>
              <Link href="/returns" className="transition-colors hover:text-white">
                Returns Policy
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 4: COMPANY */}
        <div>
          <h4 className="mb-5 text-xs font-extrabold uppercase tracking-wider text-white">
            COMPANY
          </h4>
          <ul className="space-y-3.5 text-sm text-slate-400">
            <li>
              <Link href="/about" className="transition-colors hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <a
                href="https://mobiplan.co.ke"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                Pay Monthly (MobiPlan)
              </a>
            </li>
            <li>
              <Link href="/privacy" className="transition-colors hover:text-white">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="transition-colors hover:text-white">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="border-t border-slate-800/80">
        <div className="mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-3 px-6 py-5 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} MobiDirect (Energy Bora Ltd). All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link href="/privacy" className="transition-colors hover:text-slate-300">
              Privacy Policy
            </Link>
            <Link href="/terms" className="transition-colors hover:text-slate-300">
              Terms of Service
            </Link>
            <Link href="/shipping" className="transition-colors hover:text-slate-300">
              Shipping
            </Link>
            <Link href="/returns" className="transition-colors hover:text-slate-300">
              Returns
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

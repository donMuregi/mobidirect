import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <span className="text-6xl font-black text-[#E84C0E]">404</span>
      <h1 className="mt-3 text-2xl font-extrabold text-slate-900">Page not found</h1>
      <p className="mt-2 text-sm text-slate-500">
        The smartphone or page you&apos;re looking for may have moved or is no longer available.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-[#003B73] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#E84C0E] transition-colors"
        >
          Back to Home
          <ArrowRight className="h-4 w-4" />
        </Link>
        <Link
          href="/phone-finder"
          className="inline-flex items-center rounded-full border border-slate-200 px-6 py-2.5 text-sm font-bold text-slate-700 hover:border-[#E84C0E] hover:text-[#E84C0E]"
        >
          Try Phone Finder
        </Link>
      </div>
    </div>
  );
}

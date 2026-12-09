'use client';

import React from 'react';
import Link from 'next/link';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="text-2xl font-extrabold text-[#003B73]">Something went wrong</h1>
      <p className="mt-2 text-sm text-slate-500">
        We hit an unexpected snag loading this page. Please try again.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-full bg-[#E84C0E] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#D04109]"
        >
          Try Again
        </button>
        <Link
          href="/"
          className="rounded-full border border-slate-200 px-6 py-2.5 text-sm font-bold text-slate-700 hover:border-[#003B73]"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
}

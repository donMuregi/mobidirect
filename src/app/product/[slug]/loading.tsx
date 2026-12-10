import React from 'react';

export default function ProductDetailLoading() {
  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 animate-pulse">
      {/* Breadcrumb skeleton */}
      <div className="mb-6 flex items-center gap-2">
        <div className="h-3.5 w-12 rounded bg-slate-200/80" />
        <div className="h-3.5 w-14 rounded bg-slate-100" />
        <div className="h-3.5 w-36 rounded bg-slate-200/80" />
      </div>

      {/* Main 2-column PDP skeleton */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="aspect-square w-full rounded-3xl border border-slate-100 bg-slate-100/80" />
        </div>

        <div className="flex flex-col lg:col-span-6">
          <div className="h-9 w-3/4 rounded-xl bg-slate-200/80" />
          <div className="mt-2 h-3.5 w-32 rounded bg-slate-100" />

          {/* Key features bullets */}
          <div className="mt-6 space-y-2.5">
            <div className="h-4 w-44 rounded bg-slate-200/80" />
            <div className="h-3.5 w-full rounded bg-slate-100" />
            <div className="h-3.5 w-5/6 rounded bg-slate-100" />
            <div className="h-3.5 w-4/6 rounded bg-slate-100" />
            <div className="h-3.5 w-3/4 rounded bg-slate-100" />
          </div>

          {/* Price */}
          <div className="mt-7 h-8 w-44 rounded-lg bg-slate-200/90" />

          {/* Variation buttons */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="h-12 rounded-xl bg-slate-100" />
            <div className="h-12 rounded-xl bg-slate-100" />
            <div className="h-12 rounded-xl bg-slate-100" />
          </div>

          {/* CTA buttons */}
          <div className="mt-6 flex gap-3">
            <div className="h-12 w-32 rounded-full bg-slate-100" />
            <div className="h-12 flex-1 rounded-full bg-slate-200/80" />
            <div className="h-12 flex-1 rounded-full bg-slate-200/80" />
          </div>
          <div className="mt-3 h-12 w-full rounded-full bg-slate-100" />
        </div>
      </div>
    </div>
  );
}

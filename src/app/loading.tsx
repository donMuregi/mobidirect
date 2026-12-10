import React from 'react';

export default function GlobalLoading() {
  return (
    <div className="mx-auto max-w-[1380px] px-4 py-8 sm:px-6 animate-pulse">
      <div className="mb-6 h-8 w-56 rounded-xl bg-slate-200/80" />
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col rounded-2xl border border-slate-100 bg-white p-4"
          >
            <div className="mb-4 aspect-square w-full rounded-xl bg-slate-100" />
            <div className="mb-2 h-3 w-16 rounded bg-slate-100" />
            <div className="mb-3 h-4 w-3/4 rounded bg-slate-200/80" />
            <div className="mt-auto space-y-2 pt-3">
              <div className="h-5 w-1/2 rounded bg-slate-200/80" />
              <div className="h-9 w-full rounded-full bg-slate-200/70" />
              <div className="h-9 w-full rounded-full bg-slate-100" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

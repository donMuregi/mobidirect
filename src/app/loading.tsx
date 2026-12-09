import React from 'react';

export default function Loading() {
  return (
    <div className="mx-auto max-w-[1380px] px-4 py-10 sm:px-6 space-y-6 animate-pulse">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[245px_minmax(0,1fr)_300px]">
        <div className="hidden lg:block h-[380px] rounded-2xl bg-slate-100" />
        <div className="h-[380px] rounded-2xl bg-slate-100" />
        <div className="h-[380px] rounded-2xl bg-slate-100" />
      </div>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-64 rounded-2xl bg-slate-100" />
        ))}
      </div>
    </div>
  );
}

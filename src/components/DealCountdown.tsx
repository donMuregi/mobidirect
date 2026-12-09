'use client';

import React, { useEffect, useState } from 'react';

export function DealCountdown() {
  const [timeLeft, setTimeLeft] = useState({ d: 2, h: 14, m: 36, s: 19 });

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.s > 0) return { ...prev, s: prev.s - 1 };
        if (prev.m > 0) return { ...prev, m: prev.m - 1, s: 59 };
        if (prev.h > 0) return { ...prev, h: prev.h - 1, m: 59, s: 59 };
        if (prev.d > 0) return { d: prev.d - 1, h: 23, m: 59, s: 59 };
        return { d: 1, h: 23, m: 59, s: 59 };
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <div className="rounded-full bg-[#003B73] px-3 py-1 font-mono text-[11px] font-bold tracking-wider text-white">
      {pad(timeLeft.d)} : {pad(timeLeft.h)} : {pad(timeLeft.m)} : {pad(timeLeft.s)}
    </div>
  );
}

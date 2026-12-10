'use client';

import React, { useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export function TopLoadingBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showPill, setShowPill] = useState(false);

  const trickleTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const pillTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const safetyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeRef = useRef(false);

  const clearTimers = () => {
    if (trickleTimer.current) clearInterval(trickleTimer.current);
    if (pillTimer.current) clearTimeout(pillTimer.current);
    if (safetyTimer.current) clearTimeout(safetyTimer.current);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    trickleTimer.current = null;
    pillTimer.current = null;
    safetyTimer.current = null;
    hideTimer.current = null;
  };

  const finish = () => {
    if (!activeRef.current) return;
    activeRef.current = false;
    clearTimers();
    setProgress(100);
    setShowPill(false);
    hideTimer.current = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 220);
  };

  const start = () => {
    clearTimers();
    activeRef.current = true;
    setVisible(true);
    setProgress(18);
    setShowPill(false);

    // Show subtle floating pill only if navigation takes >220ms
    pillTimer.current = setTimeout(() => {
      if (activeRef.current) setShowPill(true);
    }, 220);

    // Smoothly advance bar up to 88% while waiting for the route
    trickleTimer.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev;
        const step = prev < 50 ? 10 : prev < 75 ? 5 : 2;
        return Math.min(88, prev + step);
      });
    }, 180);

    // Safety net so the bar can never get stuck
    safetyTimer.current = setTimeout(() => {
      finish();
    }, 10000);
  };

  // Complete whenever Next.js commits the new route
  const routeKey = `${pathname}?${searchParams.toString()}`;
  useEffect(() => {
    finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeKey]);

  // Listen for clicks on any internal navigation link
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target === '_blank' || anchor.hasAttribute('download')) return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      try {
        const dest = new URL(anchor.href, window.location.href);
        if (dest.origin !== window.location.origin) return;
        const current = window.location.pathname + window.location.search;
        const next = dest.pathname + dest.search;
        if (current === next) return;
        start();
      } catch {
        // Ignore malformed URLs
      }
    };

    document.addEventListener('click', handleClick, true);
    return () => {
      document.removeEventListener('click', handleClick, true);
      clearTimers();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!visible) return null;

  return (
    <>
      {/* Top 3px brand-orange progress bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-[9999] h-[3px] bg-transparent"
      >
        <div
          className="h-full bg-gradient-to-r from-[#003B73] via-[#E84C0E] to-[#FF6B2B] shadow-[0_0_10px_rgba(232,76,14,0.65)] transition-all duration-200 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Subtle floating loading indicator if route takes >220ms */}
      {showPill && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed left-1/2 top-4 z-[9999] -translate-x-1/2 flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/95 px-3.5 py-1.5 text-xs font-bold text-[#003B73] shadow-lg backdrop-blur-sm"
        >
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#003B73]/25 border-t-[#E84C0E]" />
          <span>Loading...</span>
        </div>
      )}
    </>
  );
}

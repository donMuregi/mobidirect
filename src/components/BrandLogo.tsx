import React from 'react';
import Link from 'next/link';

interface BrandLogoProps {
  compact?: boolean;
  showTagline?: boolean;
  variant?: 'default' | 'light';
  stacked?: boolean;
}

export function BrandLogo({
  compact = false,
  showTagline = false,
  variant = 'default',
  stacked = false,
}: BrandLogoProps) {
  const isLight = variant === 'light';
  return (
    <Link
      href="/"
      className={`inline-flex ${stacked ? 'flex-col items-center gap-1.5 text-center' : 'items-center gap-2.5'} group select-none`}
    >
      {/* Smartphone + Orbit Swoosh Mark inspired by MobiPlan brand identity */}
      <svg
        width={compact ? 34 : stacked ? 54 : 40}
        height={compact ? 34 : stacked ? 54 : 40}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-300 group-hover:scale-105"
      >
        <defs>
          <linearGradient id="md-frame" x1="16" y1="6" x2="48" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0A192F" />
            <stop offset="35%" stopColor="#E84C0E" />
            <stop offset="65%" stopColor="#FF9E2C" />
            <stop offset="100%" stopColor="#00AEEF" />
          </linearGradient>
          <linearGradient id="md-swoosh-top" x1="4" y1="36" x2="60" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#003B73" />
            <stop offset="45%" stopColor="#E84C0E" />
            <stop offset="100%" stopColor="#FF9E2C" />
          </linearGradient>
          <linearGradient id="md-swoosh-bot" x1="8" y1="54" x2="60" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FF9E2C" />
            <stop offset="50%" stopColor="#00AEEF" />
            <stop offset="100%" stopColor="#003B73" />
          </linearGradient>
        </defs>
        {/* Phone Body */}
        <rect
          x="19"
          y="7"
          width="26"
          height="50"
          rx="6"
          stroke={isLight ? '#FFFFFF' : 'url(#md-frame)'}
          strokeWidth="3.2"
          fill={isLight ? 'transparent' : '#FFFFFF'}
        />
        {/* Dynamic island notch */}
        <rect x="28" y="11" width="8" height="2.4" rx="1.2" fill={isLight ? '#FFFFFF' : '#E84C0E'} />
        {/* Upper orbit swoosh */}
        <path
          d="M8 34C10 22 30 14 56 14C37 18 19 25 14 35C11 36 8 35.5 8 34Z"
          fill={isLight ? '#FFFFFF' : 'url(#md-swoosh-top)'}
        />
        {/* Cyan inner accent */}
        <path
          d="M13 33C18 24 33 18 52 16C36 20 22 26 17 34Z"
          fill={isLight ? '#FFFFFF' : '#00AEEF'}
          opacity={isLight ? '0.6' : '0.9'}
        />
        {/* Lower orbit swoosh */}
        <path
          d="M56 30C54 42 34 50 8 50C27 46 45 39 50 29C53 28 56 28.5 56 30Z"
          fill={isLight ? '#FFFFFF' : 'url(#md-swoosh-bot)'}
        />
      </svg>

      <div className={`flex flex-col leading-none ${stacked ? 'items-center' : ''}`}>
        <span className={`${compact ? 'text-xl' : 'text-[23px]'} font-extrabold tracking-tight`}>
          {isLight ? (
            <span className="text-white">MOBIDIRECT</span>
          ) : (
            <>
              <span className="text-[#E84C0E]">MOBI</span>
              <span className="text-[#003B73]">DIRECT</span>
            </>
          )}
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-[9px] font-semibold tracking-wider uppercase ${
              isLight ? 'text-slate-300' : 'text-slate-500'
            }`}
          >
            Smart Devices. Smarter Access.
          </span>
        )}
      </div>
    </Link>
  );
}

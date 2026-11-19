"use client";

import * as React from "react";

/**
 * Logo Yayasan Al-Maghfirah
 * Diamond/rhombus-shaped emblem with Islamic geometric pattern & crescent-star motif.
 * Reproduces the visual language of the reference design.
 */
export function MosqueLogo({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 96 96"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="55%" stopColor="#0ea5a4" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id="logoGradInner" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </linearGradient>
      </defs>
      {/* Outer rhombus / diamond */}
      <rect
        x="20"
        y="20"
        width="56"
        height="56"
        rx="14"
        transform="rotate(45 48 48)"
        fill="url(#logoGrad)"
      />
      <rect
        x="24"
        y="24"
        width="48"
        height="48"
        rx="11"
        transform="rotate(45 48 48)"
        fill="white"
        fillOpacity="0.95"
      />
      {/* Inner geometric star */}
      <path
        d="M48 28 L54 42 L68 48 L54 54 L48 68 L42 54 L28 48 L42 42 Z"
        fill="url(#logoGradInner)"
        opacity="0.95"
      />
      {/* Small mosque dome silhouette */}
      <path
        d="M48 40c-3 0-5 2-5 5v3h10v-3c0-3-2-5-5-5z"
        fill="#10b981"
      />
      <rect x="42" y="48" width="12" height="8" rx="1.5" fill="#0ea5a4" />
      {/* Crescent */}
      <path
        d="M58 36a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm0 2a4 4 0 1 1 0 8 4 4 0 0 1 0-8z"
        fill="#1e3a8a"
      />
    </svg>
  );
}

/**
 * Flat illustration of a mosque with domes and minarets, used in sidebar footer
 * and login branding panel. Matches the pastel teal/cream palette of the design.
 */
export function MosqueIllustration({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 200"
      className={className}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mi-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#dbeafe" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#ecfdf5" stopOpacity="0.4" />
        </linearGradient>
        <linearGradient id="mi-dome" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="60%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id="mi-dome-small" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
        <linearGradient id="mi-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
        <linearGradient id="mi-hill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#16a34a" />
          <stop offset="100%" stopColor="#15803d" />
        </linearGradient>
      </defs>

      <rect width="320" height="200" fill="url(#mi-sky)" />

      {/* Clouds */}
      <ellipse cx="60" cy="40" rx="22" ry="7" fill="white" opacity="0.7" />
      <ellipse cx="250" cy="32" rx="28" ry="8" fill="white" opacity="0.7" />
      <ellipse cx="180" cy="50" rx="18" ry="5" fill="white" opacity="0.5" />

      {/* Left minaret */}
      <rect x="58" y="70" width="12" height="100" fill="url(#mi-body)" />
      <rect x="56" y="62" width="16" height="10" rx="2" fill="url(#mi-dome-small)" />
      <path d="M64 50 L70 62 L58 62 Z" fill="url(#mi-dome-small)" />
      <circle cx="64" cy="48" r="2.5" fill="#fbbf24" />
      <rect x="60" y="100" width="8" height="14" rx="6" fill="#1e40af" opacity="0.7" />

      {/* Right minaret */}
      <rect x="250" y="70" width="12" height="100" fill="url(#mi-body)" />
      <rect x="248" y="62" width="16" height="10" rx="2" fill="url(#mi-dome-small)" />
      <path d="M256 50 L262 62 L250 62 Z" fill="url(#mi-dome-small)" />
      <circle cx="256" cy="48" r="2.5" fill="#fbbf24" />
      <rect x="252" y="100" width="8" height="14" rx="6" fill="#1e40af" opacity="0.7" />

      {/* Main mosque body */}
      <rect x="110" y="110" width="100" height="60" fill="url(#mi-body)" />

      {/* Main dome */}
      <path
        d="M110 115 C110 80 130 60 160 60 C190 60 210 80 210 115 Z"
        fill="url(#mi-dome)"
      />
      <rect x="156" y="50" width="8" height="14" rx="2" fill="#fbbf24" />
      <circle cx="160" cy="46" r="4" fill="#fbbf24" />
      <path d="M160 38 L165 46 L155 46 Z" fill="#fbbf24" />

      {/* Side small domes */}
      <path d="M120 115 C120 95 130 85 140 85 C150 85 140 95 140 115 Z" fill="url(#mi-dome-small)" />
      <path d="M180 115 C180 95 190 85 200 85 C210 85 200 95 200 115 Z" fill="url(#mi-dome-small)" />

      {/* Arched door */}
      <path
        d="M150 170 L150 145 C150 135 156 130 160 130 C164 130 170 135 170 145 L170 170 Z"
        fill="#1e40af"
      />

      {/* Side windows */}
      <path d="M122 150 L122 130 C122 126 127 124 130 124 C133 124 138 126 138 130 L138 150 Z" fill="#1e40af" opacity="0.7" />
      <path d="M182 150 L182 130 C182 126 187 124 190 124 C193 124 198 126 198 130 L198 150 Z" fill="#1e40af" opacity="0.7" />

      {/* Foreground hills */}
      <ellipse cx="60" cy="190" rx="70" ry="22" fill="url(#mi-hill)" opacity="0.95" />
      <ellipse cx="270" cy="192" rx="80" ry="20" fill="url(#mi-hill)" opacity="0.95" />
      <ellipse cx="160" cy="195" rx="100" ry="14" fill="#15803d" opacity="0.85" />

      {/* Trees */}
      <circle cx="40" cy="160" r="10" fill="#16a34a" />
      <rect x="38" y="165" width="4" height="14" fill="#78350f" />
      <circle cx="290" cy="155" r="12" fill="#16a34a" />
      <rect x="288" y="162" width="4" height="16" fill="#78350f" />
    </svg>
  );
}

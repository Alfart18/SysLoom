import React from 'react';

export default function BrandLogo({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="SysLoom"
      style={{ flexShrink: 0 }}
    >
      <rect width="40" height="40" rx="9" fill="var(--brand-logo-bg)" />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="8.25"
        stroke="var(--brand-logo-border)"
        strokeWidth="1.5"
      />
      <path
        d="M9 21H14.5L17.5 13L22.5 27L25.5 18.5L27.5 21H31"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

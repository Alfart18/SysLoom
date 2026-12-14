import React from 'react';

export default function BrandLogo({ size = 34 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="SysLoom"
    >
      <rect width="40" height="40" rx="11" fill="rgba(255,255,255,0.18)" />
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="10.25" stroke="rgba(255,255,255,0.32)" strokeWidth="1.5" />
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

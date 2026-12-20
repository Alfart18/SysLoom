import React from 'react';

export default function DonutGauge({
  percent = 0,
  label = 'Uso',
  centerValue = '0%',
  subText = '',
  size = 152,
  strokeWidth = 12,
  color = 'var(--primary)',
}) {
  const safePct = Math.max(0, Math.min(100, Number(percent) || 0));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (safePct / 100) * circumference;

  return (
    <div className="donut-wrap">
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--bg-input)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{ transition: 'stroke-dashoffset 0.45s ease, stroke 0.25s ease' }}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            padding: '0 14px',
          }}
        >
          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            {label}
          </span>
          <span
            className="tabular"
            style={{ fontSize: '1.42rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}
          >
            {centerValue}
          </span>
        </div>
      </div>
      {subText && (
        <span style={{ fontSize: '0.77rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
          {subText}
        </span>
      )}
    </div>
  );
}

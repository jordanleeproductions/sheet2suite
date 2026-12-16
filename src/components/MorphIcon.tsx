'use client';

import React from 'react';

export interface MorphIconProps {
  /** Changing this key triggers a crisp 180ms blur-crossfade transition on the icon. */
  iconKey: string | number | boolean;
  children: React.ReactNode;
  /** Optional fixed square container size in px to guarantee zero layout shift during swaps. */
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * MorphIcon — Pure-CSS blur-crossfade icon transition wrapper.
 * Automatically respects @media (prefers-reduced-motion: reduce) via globals.css.
 */
export default function MorphIcon({
  iconKey,
  children,
  size,
  className = '',
  style,
}: MorphIconProps) {
  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        ...(size ? { width: `${size}px`, height: `${size}px` } : {}),
        ...style,
      }}
    >
      <span
        key={String(iconKey)}
        className="anim-icon-blur-in"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          lineHeight: 1,
        }}
      >
        {children}
      </span>
    </span>
  );
}

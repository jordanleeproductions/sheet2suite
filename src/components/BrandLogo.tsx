'use client';

import React from 'react';
import { useSheet2Theme } from '@/lib/core/theme/ThemeProvider';

export type BrandVariant = 'suite' | 'vow' | 'vault';
export type BrandLogoMode = 'wordmark' | 'icon' | 'lockup';
export type BrandSurface = 'auto' | 'light' | 'dark';

export interface BrandLogoProps {
  /** Which brand identity to render (defaults to 'suite'). */
  brand?: BrandVariant;
  /** 'wordmark' = horizontal text SVG, 'icon' = square icon SVG, 'lockup' = icon + wordmark. */
  mode?: BrandLogoMode;
  /**
   * Controls light vs dark wordmark selection.
   * 'auto' follows the active Sheet2ThemeProvider color mode ('dark' -> white wordmark, 'light' -> black wordmark).
   * Pass 'dark' explicitly for always-dark containers (e.g. Editorial or Botanical Romance sidebars).
   */
  surface?: BrandSurface;
  /** Target rendered height in pixels for the wordmark (or icon when mode='icon'). */
  height?: number;
  /** Optional explicit icon size in pixels (used in 'lockup' and 'icon' modes). */
  iconSize?: number;
  /** Gap in pixels between icon and wordmark when mode='lockup'. */
  gap?: number;
  className?: string;
  style?: React.CSSProperties;
  alt?: string;
}

const BRAND_ASSETS = {
  icon: '/brand/sheet2suite-icon.svg',
  suite: {
    light: '/brand/sheet2suite-logo.svg',
    dark: '/brand/sheet2suite-white.svg',
    label: 'Sheet2Suite',
  },
  vow: {
    light: '/brand/sheet2vow-logo.svg',
    dark: '/brand/sheet2vow-white.svg',
    label: 'Sheet2Vow',
  },
  vault: {
    light: '/brand/sheet2vault-logo.svg',
    dark: '/brand/sheet2vault-white.svg',
    label: 'Sheet2Vault',
  },
} as const;

export default function BrandLogo({
  brand = 'suite',
  mode = 'wordmark',
  surface = 'auto',
  height = 26,
  iconSize,
  gap = 8,
  className,
  style,
  alt,
}: BrandLogoProps) {
  const { theme } = useSheet2Theme();
  const isDarkSurface = surface === 'dark' || (surface === 'auto' && theme === 'dark');

  const brandConfig = BRAND_ASSETS[brand];
  const wordmarkSrc = isDarkSurface ? brandConfig.dark : brandConfig.light;
  const resolvedAlt = alt || brandConfig.label;

  if (mode === 'icon') {
    const size = iconSize ?? height;
    return (
      <img
        src={BRAND_ASSETS.icon}
        alt={resolvedAlt}
        width={size}
        height={size}
        className={className}
        draggable={false}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          objectFit: 'contain',
          display: 'block',
          flexShrink: 0,
          ...style,
        }}
      />
    );
  }

  if (mode === 'wordmark') {
    return (
      <img
        src={wordmarkSrc}
        alt={resolvedAlt}
        className={className}
        draggable={false}
        style={{
          height: `${height}px`,
          width: 'auto',
          maxWidth: '100%',
          objectFit: 'contain',
          display: 'block',
          flexShrink: 0,
          ...style,
        }}
      />
    );
  }

  // Lockup: square brand icon + horizontal wordmark
  const resolvedIconSize = iconSize ?? Math.round(height * 1.15);

  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: `${gap}px`,
        minWidth: 0,
        lineHeight: 1,
        ...style,
      }}
    >
      <img
        src={BRAND_ASSETS.icon}
        alt=""
        aria-hidden="true"
        width={resolvedIconSize}
        height={resolvedIconSize}
        draggable={false}
        style={{
          width: `${resolvedIconSize}px`,
          height: `${resolvedIconSize}px`,
          objectFit: 'contain',
          display: 'block',
          flexShrink: 0,
        }}
      />
      <img
        src={wordmarkSrc}
        alt={resolvedAlt}
        draggable={false}
        style={{
          height: `${height}px`,
          width: 'auto',
          maxWidth: '100%',
          objectFit: 'contain',
          display: 'block',
          minWidth: 0,
        }}
      />
    </span>
  );
}

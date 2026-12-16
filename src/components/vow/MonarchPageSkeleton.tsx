'use client';

import React from 'react';

export interface MonarchPageSkeletonProps {
  activeTab?: string;
  isMobile?: boolean;
}

/**
 * Layout-matched Monarch hairline skeleton loader.
 * Mirrors PageHeaderCard + 4-tile PageMetricStrip + tab-specific content geometry
 * so first-time workspace loads feel structured and immediate instead of blank.
 */
export default function MonarchPageSkeleton({
  activeTab = 'home',
  isMobile = false,
}: MonarchPageSkeletonProps) {
  const isKanban = activeTab === 'tasks';
  const isCardGrid = activeTab === 'tables' || activeTab === 'vendors' || activeTab === 'photos';
  const isOverview = activeTab === 'home' || activeTab === 'metrics';

  const cardSurface: React.CSSProperties = {
    backgroundColor: 'var(--color-surface, #FFFFFF)',
    border: '1px solid var(--color-border, #E2E8F0)',
    borderRadius: 'var(--border-radius-md, 8px)',
    boxShadow: 'none',
  };

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading workspace content"
      className="anim-fade-in"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: isMobile ? '0.85rem' : '1.1rem',
        width: '100%',
        paddingBottom: '2rem',
      }}
    >
      {/* 1. PageHeaderCard Skeleton */}
      <div
        style={{
          ...cardSurface,
          padding: isMobile ? '1rem' : '1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: isMobile ? 'flex-start' : 'center',
          flexDirection: isMobile ? 'column' : 'row',
          gap: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: isMobile ? '100%' : '55%' }}>
          <div className="s2v-skeleton-shimmer" style={{ height: '24px', width: isMobile ? '68%' : '260px', maxWidth: '100%' }} />
          <div className="s2v-skeleton-shimmer" style={{ height: '13px', width: isMobile ? '90%' : '360px', maxWidth: '100%' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <div className="s2v-skeleton-shimmer" style={{ height: '36px', width: '96px', borderRadius: 'var(--border-radius-sm, 4px)' }} />
          <div className="s2v-skeleton-shimmer" style={{ height: '36px', width: '124px', borderRadius: 'var(--border-radius-sm, 4px)' }} />
        </div>
      </div>

      {/* 2. PageMetricStrip Skeleton (4-tile desktop / 2x2 mobile) */}
      <div
        style={{
          ...cardSurface,
          padding: isMobile ? '0.85rem' : '0.95rem 1.1rem',
          display: 'grid',
          gridTemplateColumns: isMobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(4, minmax(0, 1fr))',
          gap: isMobile ? '0.85rem' : '1rem',
        }}
      >
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', padding: '0.2rem 0.25rem' }}>
            <div className="s2v-skeleton-shimmer" style={{ height: '11px', width: '58%' }} />
            <div className="s2v-skeleton-shimmer" style={{ height: '24px', width: '46%' }} />
            <div className="s2v-skeleton-shimmer" style={{ height: '10px', width: '74%' }} />
          </div>
        ))}
      </div>

      {/* 3. Tab-Specific Content Body Skeleton */}
      {isOverview ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, minmax(0, 1fr))',
            gap: isMobile ? '0.85rem' : '1.1rem',
          }}
        >
          {[0, 1].map((panel) => (
            <div
              key={panel}
              style={{
                ...cardSurface,
                padding: isMobile ? '1rem' : '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.85rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="s2v-skeleton-shimmer" style={{ height: '16px', width: '42%' }} />
                <div className="s2v-skeleton-shimmer" style={{ height: '14px', width: '72px' }} />
              </div>
              {[0, 1, 2, 3].map((row) => (
                <div
                  key={row}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    paddingTop: row === 0 ? 0 : '0.65rem',
                    borderTop: row === 0 ? 'none' : '1px solid var(--color-border, #E2E8F0)',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
                    <div className="s2v-skeleton-shimmer" style={{ height: '13px', width: `${62 + (row % 3) * 10}%` }} />
                    <div className="s2v-skeleton-shimmer" style={{ height: '10px', width: '40%' }} />
                  </div>
                  <div className="s2v-skeleton-shimmer" style={{ height: '22px', width: '64px', borderRadius: '9999px' }} />
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : isKanban ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, minmax(0, 1fr))',
            gap: '1rem',
          }}
        >
          {[0, 1, 2].map((col) => (
            <div
              key={col}
              style={{
                ...cardSurface,
                padding: '1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="s2v-skeleton-shimmer" style={{ height: '14px', width: '110px' }} />
                <div className="s2v-skeleton-shimmer" style={{ height: '18px', width: '28px', borderRadius: '9999px' }} />
              </div>
              {[0, 1, 2].map((card) => (
                <div
                  key={card}
                  style={{
                    border: '1px solid var(--color-border, #E2E8F0)',
                    borderRadius: 'var(--border-radius-sm, 6px)',
                    padding: '0.8rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.5rem',
                  }}
                >
                  <div className="s2v-skeleton-shimmer" style={{ height: '14px', width: `${72 + (card % 2) * 15}%` }} />
                  <div className="s2v-skeleton-shimmer" style={{ height: '11px', width: '50%' }} />
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : isCardGrid ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, minmax(0, 1fr))',
            gap: '1rem',
          }}
        >
          {[0, 1, 2, 3, 4, 5].map((card) => (
            <div
              key={card}
              style={{
                ...cardSurface,
                padding: '1.1rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.65rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="s2v-skeleton-shimmer" style={{ height: '16px', width: '55%' }} />
                <div className="s2v-skeleton-shimmer" style={{ height: '20px', width: '56px', borderRadius: '9999px' }} />
              </div>
              <div className="s2v-skeleton-shimmer" style={{ height: '12px', width: '80%' }} />
              <div className="s2v-skeleton-shimmer" style={{ height: '12px', width: '48%' }} />
            </div>
          ))}
        </div>
      ) : (
        /* Ledger / Table Rows Skeleton (Guests, Budget, Schedule, Music, Menu, Thank You) */
        <div
          style={{
            ...cardSurface,
            overflow: 'hidden',
          }}
        >
          {/* Toolbar bar */}
          <div
            style={{
              padding: '0.85rem 1.1rem',
              borderBottom: '1px solid var(--color-border, #E2E8F0)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '0.75rem',
            }}
          >
            <div className="s2v-skeleton-shimmer" style={{ height: '32px', width: isMobile ? '65%' : '260px' }} />
            <div className="s2v-skeleton-shimmer" style={{ height: '32px', width: '96px' }} />
          </div>
          {/* Table rows */}
          {[0, 1, 2, 3, 4, 5].map((row) => (
            <div
              key={row}
              style={{
                padding: isMobile ? '0.85rem 1rem' : '0.9rem 1.1rem',
                borderTop: row === 0 ? 'none' : '1px solid var(--color-border, #E2E8F0)',
                display: 'grid',
                gridTemplateColumns: isMobile ? '1.5fr 1fr' : '2fr 1.2fr 1fr 0.8fr',
                alignItems: 'center',
                gap: '0.85rem',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <div className="s2v-skeleton-shimmer" style={{ height: '14px', width: `${55 + (row % 3) * 14}%` }} />
                <div className="s2v-skeleton-shimmer" style={{ height: '10px', width: '38%' }} />
              </div>
              {!isMobile && <div className="s2v-skeleton-shimmer" style={{ height: '13px', width: '68%' }} />}
              {!isMobile && <div className="s2v-skeleton-shimmer" style={{ height: '22px', width: '74px', borderRadius: '9999px' }} />}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <div className="s2v-skeleton-shimmer" style={{ height: '14px', width: '64px' }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

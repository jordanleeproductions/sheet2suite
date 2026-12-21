'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { MoreHorizontal } from 'lucide-react';

export interface RowActionItem {
  id: string;
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  tone?: 'default' | 'warning' | 'danger';
  disabled?: boolean;
  dividerBefore?: boolean;
}

interface RowActionMenuProps {
  items: RowActionItem[];
  ariaLabel?: string;
  triggerSize?: number;
}

/**
 * Portal-safe "..." overflow action menu for dense data tables.
 * Renders into document.body with fixed viewport-aware coordinates so
 * overflow-x: auto table wrappers never clip the menu.
 */
export default function RowActionMenu({
  items,
  ariaLabel = 'Row actions',
  triggerSize = 15,
}: RowActionMenuProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; openUp: boolean }>({
    top: 0,
    left: 0,
    openUp: false,
  });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const visibleItems = items.filter(Boolean);

  const updatePosition = useCallback(() => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const menuWidth = 188;
    const estimatedHeight = visibleItems.length * 36 + 14;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estimatedHeight + 12 && rect.top > estimatedHeight;

    const rawLeft = rect.right - menuWidth;
    const left = Math.max(8, Math.min(rawLeft, window.innerWidth - menuWidth - 8));
    const top = openUp ? Math.max(8, rect.top - estimatedHeight - 4) : rect.bottom + 4;

    setCoords({ top, left, openUp });
  }, [visibleItems.length]);

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!open) {
      updatePosition();
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        menuRef.current &&
        !menuRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleViewportChange = () => setOpen(false);

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleViewportChange, true);
    window.addEventListener('resize', handleViewportChange);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleViewportChange, true);
      window.removeEventListener('resize', handleViewportChange);
    };
  }, [open]);

  if (visibleItems.length === 0) return null;

  const getToneColor = (tone?: RowActionItem['tone']) => {
    if (tone === 'danger') return '#DC2626';
    if (tone === 'warning') return '#B45309';
    return 'var(--color-text, #0F172A)';
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        title={ariaLabel}
        className="s2v-btn-ghost btn-pressable"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '30px',
          height: '30px',
          borderRadius: 'var(--border-radius-sm, 3px)',
          border: open
            ? '1px solid var(--color-primary, #0F172A)'
            : '1px solid var(--color-border, #E2E8F0)',
          backgroundColor: open
            ? 'var(--color-bg-subtle, #F1F5F9)'
            : 'var(--color-surface, #FFFFFF)',
          color: open
            ? 'var(--color-primary, #0F172A)'
            : 'var(--color-muted, #64748B)',
          cursor: 'pointer',
          padding: 0,
        }}
      >
        <MoreHorizontal size={triggerSize} />
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            className="s2v-menu-pop"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: '188px',
              zIndex: 9999,
              backgroundColor: 'var(--color-surface, #FFFFFF)',
              border: '1px solid var(--color-border, #CBD5E1)',
              borderRadius: 'var(--border-radius-md, 4px)',
              padding: '0.25rem',
              boxShadow: '0 8px 24px rgba(15, 23, 42, 0.14)',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
            }}
          >
            {visibleItems.map((item) => (
              <React.Fragment key={item.id}>
                {item.dividerBefore && (
                  <div
                    style={{
                      height: '1px',
                      backgroundColor: 'var(--color-border, #E2E8F0)',
                      margin: '0.2rem 0.25rem',
                    }}
                  />
                )}
                <button
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onClick={() => {
                    setOpen(false);
                    item.onClick();
                  }}
                  className="s2v-btn-ghost"
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.45rem 0.6rem',
                    border: 'none',
                    borderRadius: 'var(--border-radius-xs, 2px)',
                    background: 'transparent',
                    color: getToneColor(item.tone),
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.78rem',
                    fontWeight: item.tone === 'danger' ? 600 : 500,
                    textAlign: 'left',
                    cursor: item.disabled ? 'not-allowed' : 'pointer',
                    opacity: item.disabled ? 0.5 : 1,
                  }}
                >
                  {item.icon && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        flexShrink: 0,
                        opacity: 0.85,
                      }}
                    >
                      {item.icon}
                    </span>
                  )}
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {item.label}
                  </span>
                </button>
              </React.Fragment>
            ))}
          </div>,
          document.body
        )}
    </>
  );
}

'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, X } from 'lucide-react';

export interface MultiSelectOption {
  value: string;
  label: string;
  count?: number;
  dotColor?: string;
}

interface MultiSelectFilterProps {
  /** Default label shown when nothing is selected (means "All") */
  allLabel: string;
  selected: string[];
  options: MultiSelectOption[];
  onChange: (nextSelected: string[]) => void;
  icon?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  ariaLabel?: string;
}

/**
 * Reusable portal-safe multi-select filter dropdown.
 * Empty `selected` array represents "All" (unfiltered).
 */
export default function MultiSelectFilter({
  allLabel,
  selected,
  options,
  onChange,
  icon,
  className = '',
  style,
  ariaLabel,
}: MultiSelectFilterProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number; width: number }>({
    top: 0,
    left: 0,
    width: 220,
  });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const updatePosition = useCallback(() => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const menuWidth = Math.max(220, Math.min(280, rect.width + 44));
    const estimatedHeight = Math.min(320, (options.length + 2) * 36 + 24);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUp = spaceBelow < estimatedHeight + 12 && rect.top > estimatedHeight;

    const left = Math.max(8, Math.min(rect.left, window.innerWidth - menuWidth - 8));
    const top = openUp ? Math.max(8, rect.top - estimatedHeight - 6) : rect.bottom + 6;

    setCoords({ top, left, width: menuWidth });
  }, [options.length]);

  const handleToggle = () => {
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

    const handleResize = () => updatePosition();

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [open, updatePosition]);

  const toggleValue = (val: string) => {
    const exists = selected.includes(val);
    const next = exists ? selected.filter((v) => v !== val) : [...selected, val];
    // If every single option is selected, normalize back to [] ("All")
    if (next.length === options.length && options.length > 0) {
      onChange([]);
    } else {
      onChange(next);
    }
  };

  const hasSelection = selected.length > 0;

  const displayLabel = (() => {
    if (!hasSelection) return allLabel;
    if (selected.length === 1) {
      const match = options.find((o) => o.value === selected[0]);
      return match ? match.label : selected[0];
    }
    return `${selected.length} Selected`;
  })();

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={handleToggle}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel || allLabel}
        className={`s2v-multiselect-trigger btn-pressable ${className}`.trim()}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.45rem',
          minHeight: '38px',
          padding: '0.42rem 0.8rem',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.74rem',
          fontWeight: hasSelection ? 700 : 600,
          color: hasSelection ? 'var(--color-accent, var(--color-primary, #0F172A))' : 'var(--color-text, #0F172A)',
          backgroundColor: 'var(--color-input-bg, #FFFFFF)',
          border: hasSelection
            ? '1.5px solid var(--color-accent, var(--color-primary, #0F172A))'
            : '1px solid var(--color-border, #CBD5E1)',
          borderRadius: 'var(--border-radius-full, 9999px)',
          boxShadow: 'var(--neu-shadow-inset-sm, none)',
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          maxWidth: '100%',
          boxSizing: 'border-box',
          transition: 'border-color 0.16s ease, color 0.16s ease, background-color 0.16s ease',
          ...style,
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', minWidth: 0 }}>
          {icon && <span style={{ display: 'inline-flex', flexShrink: 0, opacity: 0.78 }}>{icon}</span>}
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {displayLabel}
          </span>
        </span>

        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', flexShrink: 0 }}>
          {hasSelection && (
            <span
              role="button"
              tabIndex={-1}
              title={`Clear ${allLabel}`}
              onClick={(e) => {
                e.stopPropagation();
                onChange([]);
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '16px',
                height: '16px',
                borderRadius: '9999px',
                backgroundColor: 'var(--color-accent-muted, rgba(224, 90, 71, 0.14))',
                color: 'var(--color-accent, var(--color-primary, #0F172A))',
              }}
            >
              <X size={10} />
            </span>
          )}
          <ChevronDown
            size={14}
            style={{
              opacity: 0.65,
              transition: 'transform 0.18s cubic-bezier(0.16, 1, 0.3, 1)',
              transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
            }}
          />
        </span>
      </button>

      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-multiselectable="true"
            className="s2v-menu-pop"
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              maxHeight: '320px',
              overflowY: 'auto',
              zIndex: 9999,
              backgroundColor: 'var(--color-surface, #FFFFFF)',
              border: '1px solid var(--color-border, #CBD5E1)',
              borderRadius: 'var(--border-radius-md, 14px)',
              padding: '0.35rem',
              boxShadow: 'var(--neu-shadow-raised, 0 10px 28px rgba(15, 23, 42, 0.14))',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
            }}
          >
            {/* Header row: Select All / Clear */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.3rem 0.5rem 0.4rem',
                borderBottom: '1px solid var(--color-border, #E2E8F0)',
                marginBottom: '0.15rem',
              }}
            >
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--color-muted, #64748B)',
                }}
              >
                {hasSelection ? `${selected.length} active` : 'Multi-select'}
              </span>
              {hasSelection && (
                <button
                  type="button"
                  onClick={() => onChange([])}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '0.1rem 0.25rem',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.62rem',
                    fontWeight: 700,
                    color: 'var(--color-accent, var(--color-primary, #0F172A))',
                    cursor: 'pointer',
                  }}
                >
                  Reset All
                </button>
              )}
            </div>

            {/* "All" reset option */}
            <button
              type="button"
              role="option"
              aria-selected={!hasSelection}
              onClick={() => {
                onChange([]);
                setOpen(false);
              }}
              className="s2v-btn-ghost"
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.5rem',
                padding: '0.45rem 0.55rem',
                border: 'none',
                borderRadius: 'var(--border-radius-sm, 8px)',
                background: !hasSelection ? 'var(--color-bg-subtle, rgba(0,0,0,0.04))' : 'transparent',
                color: 'var(--color-text, #0F172A)',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.78rem',
                fontWeight: !hasSelection ? 700 : 500,
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              <span>{allLabel}</span>
              {!hasSelection && (
                <Check size={13} className="anim-spring-check" style={{ color: 'var(--color-accent, var(--color-primary))', flexShrink: 0 }} />
              )}
            </button>

            <div style={{ height: '1px', backgroundColor: 'var(--color-border, #E2E8F0)', margin: '0.15rem 0.35rem' }} />

            {/* Multi-select options */}
            {options.map((opt) => {
              const isChecked = selected.includes(opt.value);
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isChecked}
                  onClick={() => toggleValue(opt.value)}
                  className="s2v-btn-ghost"
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.55rem',
                    padding: '0.45rem 0.55rem',
                    border: 'none',
                    borderRadius: 'var(--border-radius-sm, 8px)',
                    background: isChecked ? 'var(--color-accent-muted, rgba(224, 90, 71, 0.1))' : 'transparent',
                    color: isChecked ? 'var(--color-primary, #0F172A)' : 'var(--color-text, #0F172A)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.78rem',
                    fontWeight: isChecked ? 600 : 500,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
                    <span
                      style={{
                        width: '16px',
                        height: '16px',
                        borderRadius: '4px',
                        border: isChecked
                          ? '1.5px solid var(--color-accent, var(--color-primary, #0F172A))'
                          : '1.5px solid var(--color-border, #CBD5E1)',
                        backgroundColor: isChecked
                          ? 'var(--color-accent, var(--color-primary, #0F172A))'
                          : 'transparent',
                        color: '#FFFFFF',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        transition: 'all 0.14s ease',
                      }}
                    >
                      {isChecked && <Check size={11} strokeWidth={3} className="anim-spring-check" />}
                    </span>
                    {opt.dotColor && (
                      <span
                        style={{
                          width: '7px',
                          height: '7px',
                          borderRadius: '9999px',
                          backgroundColor: opt.dotColor,
                          flexShrink: 0,
                        }}
                      />
                    )}
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {opt.label}
                    </span>
                  </span>

                  {opt.count !== undefined && (
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        color: 'var(--color-muted, #64748B)',
                        flexShrink: 0,
                      }}
                    >
                      {opt.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </>
  );
}

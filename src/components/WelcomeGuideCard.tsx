'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Palette,
  Sun,
  Moon,
  Layout,
  ExternalLink,
  Sliders,
  FileSpreadsheet,
  Check,
  ArrowRight,
} from 'lucide-react';
import { StyleTheme, ColorTheme } from '@/lib/core/theme/ThemeProvider';

interface WelcomeGuideCardProps {
  weddingName: string;
  spreadsheetId?: string;
  styleTheme: StyleTheme;
  colorTheme: ColorTheme;
  showTopNav?: boolean;
  onDismiss: () => void;
  onSelectStyleTheme?: (style: StyleTheme) => void;
  onToggleColorTheme?: () => void;
  onToggleTopNav?: () => void;
  onOpenSettings?: () => void;
}

export default function WelcomeGuideCard({
  weddingName,
  spreadsheetId,
  styleTheme,
  colorTheme,
  showTopNav = false,
  onDismiss,
  onSelectStyleTheme,
  onToggleColorTheme,
  onToggleTopNav,
  onOpenSettings,
}: WelcomeGuideCardProps) {
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const googleSheetUrl = spreadsheetId
    ? (spreadsheetId.startsWith('mock')
        ? 'https://docs.google.com'
        : `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`)
    : undefined;

  const handleDismiss = () => {
    if (dontShowAgain && typeof window !== 'undefined') {
      localStorage.setItem('s2v_welcome_dismissed', 'true');
    }
    onDismiss();
  };

  return (
    <div
      className="welcome-guide-card"
      style={{
        backgroundColor: 'var(--color-surface, #FFFFFF)',
        color: 'var(--color-text, #0F172A)',
        border: '1px solid var(--color-border, #E2E8F0)',
        borderRadius: 'var(--border-radius-md, 8px)',
        padding: '1.25rem 1.4rem',
        marginBottom: '1.25rem',
        boxShadow: 'var(--box-shadow-subtle, none)',
        position: 'relative',
        boxSizing: 'border-box',
      }}
    >
      <style>{`
        .wgc-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1rem;
          margin-bottom: 1rem;
        }
        .wgc-panels-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 0.85rem;
          margin-bottom: 1rem;
        }
        .wgc-panel {
          background-color: var(--color-bg-pane, var(--color-bg-subtle, #F8FAFC));
          border: 1px solid var(--color-border, #E2E8F0);
          border-radius: var(--border-radius-sm, 6px);
          padding: 0.85rem 1rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 0.7rem;
          transition: border-color 0.15s ease, background-color 0.15s ease;
        }
        .wgc-panel:hover {
          border-color: var(--color-primary, #0F172A);
        }
        .wgc-btn {
          padding: 0.35rem 0.7rem;
          min-height: 32px;
          font-size: 0.68rem;
          font-family: var(--font-technical-mono, monospace);
          font-weight: 700;
          letter-spacing: 0.03em;
          background-color: var(--color-surface, #FFFFFF);
          color: var(--color-text, #0F172A);
          border: 1px solid var(--color-border, #E2E8F0);
          border-radius: var(--border-radius-sm, 6px);
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.35rem;
          text-transform: uppercase;
          transition: background-color 0.15s ease, border-color 0.15s ease, color 0.15s ease;
        }
        .wgc-btn:hover {
          background-color: var(--color-bg-hover, #F1F5F9);
          border-color: var(--color-primary, #0F172A);
        }
        .wgc-btn-active {
          background-color: var(--color-btn-selected-bg, var(--color-primary, #0F172A)) !important;
          color: var(--color-btn-selected-text, var(--color-on-primary, #FFFFFF)) !important;
          border-color: var(--color-btn-selected-bg, var(--color-primary, #0F172A)) !important;
        }
        .wgc-btn-active:hover {
          opacity: 0.92;
        }
        .wgc-dismiss-btn {
          background-color: var(--color-bg-pane, transparent);
          border: 1px solid var(--color-border, #E2E8F0);
          border-radius: var(--border-radius-sm, 6px);
          color: var(--color-text, #0F172A);
          padding: 0.38rem 0.75rem;
          min-height: 34px;
          font-size: 0.68rem;
          font-family: var(--font-technical-mono, monospace);
          font-weight: 700;
          letter-spacing: 0.04em;
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
          cursor: pointer;
          flex-shrink: 0;
          transition: background-color 0.15s ease, border-color 0.15s ease;
        }
        .wgc-dismiss-btn:hover {
          background-color: var(--color-bg-hover, #F1F5F9);
          border-color: var(--color-primary, #0F172A);
        }
        .wgc-primary-btn {
          background-color: var(--color-primary, #0F172A);
          color: var(--color-on-primary, #FFFFFF);
          border: 1px solid var(--color-primary, #0F172A);
          border-radius: var(--border-radius-sm, 6px);
          padding: 0.45rem 1.05rem;
          min-height: 38px;
          font-size: 0.72rem;
          font-family: var(--font-technical-mono, monospace);
          font-weight: 700;
          letter-spacing: 0.05em;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.45rem;
          transition: opacity 0.15s ease, transform 0.15s ease;
        }
        .wgc-primary-btn:hover {
          opacity: 0.9;
        }
        .wgc-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.85rem;
          padding-top: 0.85rem;
          border-top: 1px solid var(--color-border, #E2E8F0);
        }
        .wgc-footer-links {
          display: flex;
          align-items: center;
          gap: 1.15rem;
          flex-wrap: wrap;
        }
        .wgc-link:hover {
          opacity: 0.82;
        }
        @media (max-width: 640px) {
          .welcome-guide-card {
            padding: 1rem !important;
          }
          .wgc-header {
            flex-direction: column;
            align-items: stretch;
            gap: 0.65rem;
          }
          .wgc-dismiss-btn {
            align-self: flex-start;
            min-height: 38px;
          }
          .wgc-panels-grid {
            grid-template-columns: 1fr;
          }
          .wgc-btn {
            min-height: 38px;
            padding: 0.4rem 0.75rem;
          }
          .wgc-footer {
            flex-direction: column;
            align-items: stretch;
          }
          .wgc-primary-btn {
            width: 100%;
            min-height: 44px;
          }
        }
      `}</style>

      {/* Header Row: Editorial Title & Direct Dismiss Action */}
      <div className="wgc-header">
        <div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              backgroundColor: 'var(--color-bg-pane, var(--color-bg-subtle, #F8FAFC))',
              border: '1px solid var(--color-border, #E2E8F0)',
              borderRadius: 'var(--border-radius-xs, 4px)',
              padding: '0.2rem 0.55rem',
              fontSize: '0.64rem',
              fontFamily: 'var(--font-technical-mono, monospace)',
              fontWeight: 700,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
              color: 'var(--color-text-secondary, var(--color-text, #0F172A))',
              marginBottom: '0.45rem',
            }}
          >
            <Sparkles size={11} style={{ color: 'var(--color-primary, #0F172A)' }} />
            <span>GETTING STARTED GUIDE</span>
          </div>

          <h2
            style={{
              margin: '0 0 0.3rem 0',
              fontSize: '1.35rem',
              fontWeight: 700,
              fontFamily: 'var(--font-editorial-serif, var(--font-serif, serif))',
              color: 'var(--color-primary, #0F172A)',
              letterSpacing: '-0.015em',
              lineHeight: 1.2,
            }}
          >
            Welcome to {weddingName || 'Your Wedding Planner'}
          </h2>

          <p
            style={{
              margin: 0,
              fontSize: '0.82rem',
              color: 'var(--color-text-secondary, var(--color-muted, #64748B))',
              lineHeight: 1.5,
              maxWidth: '820px',
            }}
          >
            Your wedding workspace is synchronized live. All guest RSVPs, catering tallies, expenses, and timeline events update in real time with zero vendor lock-in.
          </p>
        </div>

        {/* Clean Dismiss Button */}
        <button
          type="button"
          className="wgc-dismiss-btn"
          onClick={handleDismiss}
          title="Dismiss getting started guide"
        >
          <X size={13} />
          <span>DISMISS GUIDE</span>
        </button>
      </div>

      {/* 3 Quick Configuration Panels */}
      <div className="wgc-panels-grid">
        {/* Panel 1: Design Aesthetics */}
        <div className="wgc-panel">
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                marginBottom: '0.3rem',
                color: 'var(--color-primary, #0F172A)',
              }}
            >
              <Palette size={14} />
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  fontFamily: 'var(--font-technical-mono, monospace)',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                1. Design Style
              </span>
            </div>
            <p
              style={{
                margin: 0,
                fontSize: '0.75rem',
                color: 'var(--color-text-secondary, var(--color-muted, #64748B))',
                lineHeight: 1.4,
              }}
            >
              Editorial serif, Botanical, or Midnight Tuxedo.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
            {(['editorial', 'botanical-romance', 'midnight-tuxedo'] as StyleTheme[]).map((st) => {
              const isSelected = styleTheme === st;
              return (
                <button
                  key={st}
                  type="button"
                  className={`wgc-btn${isSelected ? ' wgc-btn-active' : ''}`}
                  onClick={() => onSelectStyleTheme && onSelectStyleTheme(st)}
                  aria-pressed={isSelected}
                >
                  {isSelected && <Check size={11} strokeWidth={2.75} />}
                  <span>
                    {st === 'editorial' ? 'Editorial' : st === 'botanical-romance' ? 'Botanical' : 'Formal'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Panel 2: Color Mode */}
        <div className="wgc-panel">
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                marginBottom: '0.3rem',
                color: 'var(--color-primary, #0F172A)',
              }}
            >
              {colorTheme === 'light' ? <Sun size={14} /> : <Moon size={14} />}
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  fontFamily: 'var(--font-technical-mono, monospace)',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                2. Color Mode
              </span>
            </div>
            <p
              style={{
                margin: 0,
                fontSize: '0.75rem',
                color: 'var(--color-text-secondary, var(--color-muted, #64748B))',
                lineHeight: 1.4,
              }}
            >
              High-contrast light parchment or technical dark mode.
            </p>
          </div>

          <button
            type="button"
            className="wgc-btn"
            onClick={onToggleColorTheme}
            style={{ width: 'fit-content' }}
          >
            {colorTheme === 'light' ? <Moon size={12} /> : <Sun size={12} />}
            <span>SWITCH TO {colorTheme === 'light' ? 'DARK MODE' : 'LIGHT MODE'}</span>
          </button>
        </div>

        {/* Panel 3: Layout Structure */}
        <div className="wgc-panel">
          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                marginBottom: '0.3rem',
                color: 'var(--color-primary, #0F172A)',
              }}
            >
              <Layout size={14} />
              <span
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  fontFamily: 'var(--font-technical-mono, monospace)',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                3. Navigation Shell
              </span>
            </div>
            <p
              style={{
                margin: 0,
                fontSize: '0.75rem',
                color: 'var(--color-text-secondary, var(--color-muted, #64748B))',
                lineHeight: 1.4,
              }}
            >
              Compact left utility rail on desktop with persistent bottom bar on mobile.
            </p>
          </div>

          <button
            type="button"
            className="wgc-btn"
            onClick={onToggleTopNav}
            style={{ width: 'fit-content' }}
          >
            <Layout size={12} />
            <span>NAV BAR: {showTopNav ? 'TOP HORIZONTAL' : 'LEFT UTILITY RAIL'}</span>
          </button>
        </div>
      </div>

      {/* Footer Controls & Don't Show Again */}
      <div className="wgc-footer">
        <div className="wgc-footer-links">
          {googleSheetUrl && (
            <a
              href={googleSheetUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="wgc-link"
              style={{
                fontFamily: 'var(--font-technical-mono, monospace)',
                fontSize: '0.7rem',
                fontWeight: 700,
                color: 'var(--color-primary, #0F172A)',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
            >
              <FileSpreadsheet size={13} />
              <span>OPEN GOOGLE SPREADSHEET</span>
              <ExternalLink size={10} />
            </a>
          )}

          {onOpenSettings && (
            <button
              type="button"
              className="wgc-link"
              onClick={onOpenSettings}
              style={{
                fontSize: '0.7rem',
                fontFamily: 'var(--font-technical-mono, monospace)',
                fontWeight: 600,
                color: 'var(--color-text-secondary, var(--color-muted, #64748B))',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                textDecoration: 'underline',
                padding: 0,
              }}
            >
              <Sliders size={11} />
              <span>Advanced Settings</span>
            </button>
          )}

          <label
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontSize: '0.7rem',
              fontFamily: 'var(--font-technical-mono, monospace)',
              color: 'var(--color-text-secondary, var(--color-muted, #64748B))',
              cursor: 'pointer',
              userSelect: 'none',
            }}
          >
            <input
              type="checkbox"
              checked={dontShowAgain}
              onChange={(e) => setDontShowAgain(e.target.checked)}
              style={{
                cursor: 'pointer',
                width: '14px',
                height: '14px',
                accentColor: 'var(--color-primary, #0F172A)',
              }}
            />
            <span>Don&apos;t show again</span>
          </label>
        </div>

        <button
          type="button"
          className="wgc-primary-btn"
          onClick={handleDismiss}
        >
          <span>PROCEED TO PLANNING</span>
          <ArrowRight size={14} />
        </button>
      </div>
    </div>
  );
}

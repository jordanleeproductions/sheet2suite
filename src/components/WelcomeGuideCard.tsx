'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Palette,
  Sun,
  Moon,
  PanelLeft,
  PanelTop,
  ExternalLink,
  Sliders,
  FileSpreadsheet,
  Check,
  ArrowRight,
  ArrowUpRight,
  Users,
  DollarSign,
  ListTodo,
  Calendar,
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
  onNavigateTab?: (tab: string, filter?: string) => void;
  guestCount?: number;
  openTaskCount?: number;
  enabledModules?: {
    guests?: boolean;
    budget?: boolean;
    tasks?: boolean;
    schedule?: boolean;
  };
}

const STYLE_OPTIONS: Array<{
  id: StyleTheme;
  label: string;
  swatchA: string;
  swatchB: string;
}> = [
  { id: 'soft-ceramic', label: 'Soft Ceramic', swatchA: '#F0EFEA', swatchB: '#E05A47' },
  { id: 'editorial', label: 'Editorial', swatchA: '#0F172A', swatchB: '#D4AF37' },
  { id: 'botanical-romance', label: 'Botanical', swatchA: '#2D5A43', swatchB: '#D4A373' },
  { id: 'midnight-tuxedo', label: 'Formal', swatchA: '#111111', swatchB: '#ECC94B' },
];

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
  onNavigateTab,
  guestCount,
  openTaskCount,
  enabledModules,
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

  const isDark = colorTheme === 'dark';
  const isFormal = styleTheme === 'midnight-tuxedo';

  // Theme-aware hero border & elevation so the Welcome Guide visually stands out above dashboard cards
  const heroBorder = isFormal
    ? '1px solid color-mix(in srgb, var(--color-highlight, #D4AF37) 55%, var(--color-border, #CBD5E0))'
    : '1px solid color-mix(in srgb, var(--color-primary, #0F172A) 30%, var(--color-border, #E2E8F0))';

  const heroShadow = isDark
    ? '0 14px 34px -14px rgba(0, 0, 0, 0.55), 0 2px 8px rgba(0, 0, 0, 0.25)'
    : '0 12px 30px -14px rgba(15, 23, 42, 0.14), 0 2px 6px rgba(15, 23, 42, 0.05)';

  // Build Recommended First Steps respecting enabled modules
  const quickSteps: Array<{
    id: string;
    tab: string;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
  }> = [];

  if (enabledModules?.guests !== false) {
    quickSteps.push({
      id: 'guests',
      tab: 'guests',
      title: 'Build Guest List',
      subtitle: guestCount && guestCount > 0 ? `${guestCount} guests in roster` : 'Add households & RSVPs',
      icon: <Users size={15} />,
    });
  }
  if (enabledModules?.budget !== false) {
    quickSteps.push({
      id: 'budget',
      tab: 'budget',
      title: 'Set Budget & Deposits',
      subtitle: 'Track target cap & payments',
      icon: <DollarSign size={15} />,
    });
  }
  if (enabledModules?.tasks !== false) {
    quickSteps.push({
      id: 'tasks',
      tab: 'tasks',
      title: 'Review Checklist',
      subtitle: openTaskCount && openTaskCount > 0 ? `${openTaskCount} open milestones` : 'Organize planning tasks',
      icon: <ListTodo size={15} />,
    });
  }
  if (quickSteps.length < 3 && enabledModules?.schedule !== false) {
    quickSteps.push({
      id: 'schedule',
      tab: 'schedule',
      title: 'Plan Day-Of Timeline',
      subtitle: 'Map ceremony & reception cues',
      icon: <Calendar size={15} />,
    });
  }

  return (
    <div
      className="welcome-guide-card"
      style={{
        backgroundColor: 'var(--color-surface, #FFFFFF)',
        color: 'var(--color-text, #0F172A)',
        border: heroBorder,
        borderRadius: 'var(--border-radius-md, 8px)',
        marginBottom: '1.25rem',
        boxShadow: heroShadow,
        position: 'relative',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {/* Top Hero Accent Stripe (Primary -> Highlight Gold) */}
      <div
        aria-hidden="true"
        style={{
          height: '4px',
          width: '100%',
          background: isFormal
            ? 'linear-gradient(90deg, var(--color-highlight, #ECC94B) 0%, var(--color-primary, #111111) 60%, var(--color-highlight, #ECC94B) 100%)'
            : 'linear-gradient(90deg, var(--color-primary, #0F172A) 0%, var(--color-highlight, #D4AF37) 100%)',
        }}
      />

      {/* Subtle Ambient Corner Glow (Non-Interactive, Preserves Full Text Contrast) */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '460px',
          height: '260px',
          background: isDark
            ? 'radial-gradient(circle at top right, color-mix(in srgb, var(--color-primary, #93b397) 16%, transparent), transparent 68%)'
            : 'radial-gradient(circle at top right, color-mix(in srgb, var(--color-highlight, #D4AF37) 14%, transparent), transparent 68%)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      <style>{`
        .wgc-inner {
          position: relative;
          z-index: 1;
          padding: 1.35rem 1.5rem 1.25rem 1.5rem;
        }
        .wgc-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 1rem;
          margin-bottom: 1.1rem;
        }
        .wgc-badges-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 0.45rem;
          margin-bottom: 0.5rem;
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
          padding: 0.9rem 1rem;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 0.75rem;
          transition: border-color 0.15s ease, transform 0.15s ease;
        }
        .wgc-panel:hover {
          border-color: color-mix(in srgb, var(--color-primary, #0F172A) 55%, var(--color-border, #E2E8F0));
        }
        .wgc-step-badge {
          width: 20px;
          height: 20px;
          border-radius: 9999px;
          background-color: color-mix(in srgb, var(--color-primary, #0F172A) 15%, var(--color-surface, #FFFFFF));
          color: var(--color-primary, #0F172A);
          border: 1px solid color-mix(in srgb, var(--color-primary, #0F172A) 35%, transparent);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-technical-mono, monospace);
          font-size: 0.65rem;
          font-weight: 800;
          flex-shrink: 0;
        }
        .wgc-btn {
          padding: 0.35rem 0.65rem;
          min-height: 32px;
          font-size: 0.67rem;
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
        .wgc-segment-track {
          display: inline-grid;
          grid-template-columns: 1fr 1fr;
          gap: 3px;
          padding: 3px;
          background-color: var(--color-surface, #FFFFFF);
          border: 1px solid var(--color-border, #E2E8F0);
          border-radius: var(--border-radius-sm, 6px);
          width: 100%;
          box-sizing: border-box;
        }
        .wgc-segment-opt {
          padding: 0.35rem 0.5rem;
          min-height: 30px;
          font-size: 0.66rem;
          font-family: var(--font-technical-mono, monospace);
          font-weight: 700;
          letter-spacing: 0.03em;
          text-transform: uppercase;
          border: none;
          border-radius: calc(var(--border-radius-sm, 6px) - 2px);
          background-color: transparent;
          color: var(--color-text-secondary, var(--color-muted, #64748B));
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.35rem;
          transition: background-color 0.15s ease, color 0.15s ease;
        }
        .wgc-segment-opt:hover:not(.wgc-segment-opt-active) {
          background-color: var(--color-bg-hover, #F1F5F9);
          color: var(--color-text, #0F172A);
        }
        .wgc-segment-opt-active {
          background-color: var(--color-btn-selected-bg, var(--color-primary, #0F172A)) !important;
          color: var(--color-btn-selected-text, var(--color-on-primary, #FFFFFF)) !important;
        }
        .wgc-quick-section {
          margin-bottom: 1.05rem;
          padding-top: 0.85rem;
          border-top: 1px dashed var(--color-border, #E2E8F0);
        }
        .wgc-quick-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
          gap: 0.65rem;
        }
        .wgc-quick-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.65rem;
          padding: 0.65rem 0.85rem;
          background-color: var(--color-bg-pane, var(--color-bg-subtle, #F8FAFC));
          border: 1px solid var(--color-border, #E2E8F0);
          border-radius: var(--border-radius-sm, 6px);
          color: var(--color-text, #0F172A);
          cursor: pointer;
          text-align: left;
          transition: border-color 0.15s ease, background-color 0.15s ease, transform 0.15s ease;
        }
        .wgc-quick-card:hover {
          background-color: var(--color-bg-hover, #F1F5F9);
          border-color: var(--color-primary, #0F172A);
          transform: translateY(-1px);
        }
        .wgc-quick-icon {
          width: 32px;
          height: 32px;
          border-radius: var(--border-radius-sm, 6px);
          background-color: color-mix(in srgb, var(--color-primary, #0F172A) 13%, var(--color-surface, #FFFFFF));
          color: var(--color-primary, #0F172A);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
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
          padding: 0.52rem 1.2rem;
          min-height: 40px;
          font-size: 0.74rem;
          font-family: var(--font-technical-mono, monospace);
          font-weight: 700;
          letter-spacing: 0.05em;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.45rem;
          box-shadow: 0 4px 12px -2px color-mix(in srgb, var(--color-primary, #0F172A) 35%, transparent);
          transition: opacity 0.15s ease, transform 0.15s ease;
        }
        .wgc-primary-btn:hover {
          opacity: 0.92;
          transform: translateY(-1px);
        }
        .wgc-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 0.85rem;
          padding-top: 0.9rem;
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
          .wgc-inner {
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
          .wgc-panels-grid,
          .wgc-quick-grid {
            grid-template-columns: 1fr;
          }
          .wgc-btn,
          .wgc-segment-opt {
            min-height: 38px;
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

      <div className="wgc-inner">
        {/* Header Row: Badges, Editorial Title & Dismiss Action */}
        <div className="wgc-header">
          <div>
            <div className="wgc-badges-row">
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                  backgroundColor: 'color-mix(in srgb, var(--color-primary, #0F172A) 12%, var(--color-bg-pane, #F8FAFC))',
                  border: '1px solid color-mix(in srgb, var(--color-primary, #0F172A) 28%, var(--color-border, #E2E8F0))',
                  borderRadius: 'var(--border-radius-xs, 4px)',
                  padding: '0.2rem 0.55rem',
                  fontSize: '0.64rem',
                  fontFamily: 'var(--font-technical-mono, monospace)',
                  fontWeight: 700,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: 'var(--color-primary, #0F172A)',
                }}
              >
                <Sparkles size={11} />
                <span>GETTING STARTED GUIDE</span>
              </div>

              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  backgroundColor: 'var(--color-green-muted, rgba(16, 185, 129, 0.12))',
                  border: '1px solid color-mix(in srgb, var(--color-green, #059669) 30%, transparent)',
                  borderRadius: 'var(--border-radius-xs, 4px)',
                  padding: '0.2rem 0.5rem',
                  fontSize: '0.62rem',
                  fontFamily: 'var(--font-technical-mono, monospace)',
                  fontWeight: 700,
                  letterSpacing: '0.05em',
                  textTransform: 'uppercase',
                  color: 'var(--color-green, #059669)',
                }}
              >
                <span
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '9999px',
                    backgroundColor: 'var(--color-green, #059669)',
                    display: 'inline-block',
                  }}
                />
                <span>LIVE SYNC ACTIVE</span>
              </div>
            </div>

            <h2
              style={{
                margin: '0 0 0.3rem 0',
                fontSize: '1.45rem',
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
                fontSize: '0.83rem',
                color: 'var(--color-text-secondary, var(--color-muted, #64748B))',
                lineHeight: 1.5,
                maxWidth: '800px',
              }}
            >
              Personalize your workspace below—every guest RSVP, budget line item, and timeline cue syncs live to your private Google Sheet with zero vendor lock-in.
            </p>
          </div>

          <button
            type="button"
            className="wgc-dismiss-btn"
            onClick={handleDismiss}
            title="Dismiss getting started guide"
          >
            <X size={13} />
            <span>DISMISS</span>
          </button>
        </div>

        {/* 3 Quick Workspace Personalization Panels */}
        <div className="wgc-panels-grid">
          {/* Panel 1: Design Aesthetics with Color Swatches */}
          <div className="wgc-panel">
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  marginBottom: '0.35rem',
                  color: 'var(--color-primary, #0F172A)',
                }}
              >
                <span className="wgc-step-badge">1</span>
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
                  Design Style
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
                Choose your visual aesthetic and typography.
              </p>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
              {STYLE_OPTIONS.map((opt) => {
                const isSelected = styleTheme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`wgc-btn${isSelected ? ' wgc-btn-active' : ''}`}
                    onClick={() => onSelectStyleTheme && onSelectStyleTheme(opt.id)}
                    aria-pressed={isSelected}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        marginRight: '1px',
                      }}
                    >
                      <span
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '9999px',
                          backgroundColor: opt.swatchA,
                          border: '1px solid rgba(255,255,255,0.45)',
                        }}
                      />
                      <span
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '9999px',
                          backgroundColor: opt.swatchB,
                          marginLeft: '-3px',
                          border: '1px solid rgba(0,0,0,0.2)',
                        }}
                      />
                    </span>
                    <span>{opt.label}</span>
                    {isSelected && <Check size={11} strokeWidth={2.75} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Panel 2: Color Mode (2-Way Segmented Toggle) */}
          <div className="wgc-panel">
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  marginBottom: '0.35rem',
                  color: 'var(--color-primary, #0F172A)',
                }}
              >
                <span className="wgc-step-badge">2</span>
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
                  Color Mode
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
                High-contrast parchment light or calm dark mode.
              </p>
            </div>

            <div className="wgc-segment-track" role="group" aria-label="Color Mode">
              <button
                type="button"
                className={`wgc-segment-opt${colorTheme === 'light' ? ' wgc-segment-opt-active' : ''}`}
                onClick={() => {
                  if (colorTheme !== 'light' && onToggleColorTheme) onToggleColorTheme();
                }}
                aria-pressed={colorTheme === 'light'}
              >
                <Sun size={12} />
                <span>Light</span>
              </button>
              <button
                type="button"
                className={`wgc-segment-opt${colorTheme === 'dark' ? ' wgc-segment-opt-active' : ''}`}
                onClick={() => {
                  if (colorTheme !== 'dark' && onToggleColorTheme) onToggleColorTheme();
                }}
                aria-pressed={colorTheme === 'dark'}
              >
                <Moon size={12} />
                <span>Dark</span>
              </button>
            </div>
          </div>

          {/* Panel 3: Navigation Shell (2-Way Segmented Toggle) */}
          <div className="wgc-panel">
            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  marginBottom: '0.35rem',
                  color: 'var(--color-primary, #0F172A)',
                }}
              >
                <span className="wgc-step-badge">3</span>
                {showTopNav ? <PanelTop size={14} /> : <PanelLeft size={14} />}
                <span
                  style={{
                    fontSize: '0.72rem',
                    fontWeight: 700,
                    fontFamily: 'var(--font-technical-mono, monospace)',
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                  }}
                >
                  Navigation Shell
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
                Choose a left utility rail or top horizontal bar on desktop.
              </p>
            </div>

            <div className="wgc-segment-track" role="group" aria-label="Navigation Shell">
              <button
                type="button"
                className={`wgc-segment-opt${!showTopNav ? ' wgc-segment-opt-active' : ''}`}
                onClick={() => {
                  if (showTopNav && onToggleTopNav) onToggleTopNav();
                }}
                aria-pressed={!showTopNav}
              >
                <PanelLeft size={12} />
                <span>Left Rail</span>
              </button>
              <button
                type="button"
                className={`wgc-segment-opt${showTopNav ? ' wgc-segment-opt-active' : ''}`}
                onClick={() => {
                  if (!showTopNav && onToggleTopNav) onToggleTopNav();
                }}
                aria-pressed={showTopNav}
              >
                <PanelTop size={12} />
                <span>Top Bar</span>
              </button>
            </div>
          </div>
        </div>

        {/* Option B: Recommended First Steps Quick-Jump Row */}
        {onNavigateTab && quickSteps.length > 0 && (
          <div className="wgc-quick-section">
            <div
              style={{
                fontSize: '0.64rem',
                fontFamily: 'var(--font-technical-mono, monospace)',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                color: 'var(--color-muted, #64748B)',
                marginBottom: '0.55rem',
              }}
            >
              Recommended First Steps
            </div>
            <div className="wgc-quick-grid">
              {quickSteps.map((step) => (
                <button
                  key={step.id}
                  type="button"
                  className="wgc-quick-card"
                  onClick={() => onNavigateTab(step.tab)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                    <div className="wgc-quick-icon">{step.icon}</div>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          color: 'var(--color-text, #0F172A)',
                          lineHeight: 1.25,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {step.title}
                      </div>
                      <div
                        style={{
                          fontSize: '0.7rem',
                          color: 'var(--color-text-secondary, var(--color-muted, #64748B))',
                          lineHeight: 1.3,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {step.subtitle}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={15}
                    style={{ color: 'var(--color-primary, #0F172A)', flexShrink: 0, opacity: 0.8 }}
                  />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Footer Controls & Primary CTA */}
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
    </div>
  );
}

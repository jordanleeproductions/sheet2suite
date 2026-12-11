'use client';

import React, { useState } from 'react';
import {
  DollarSign,
  Users,
  Armchair,
  Check,
  Sparkles,
  Calendar,
  HardDrive,
  Share2,
  ShieldCheck,
} from 'lucide-react';

type PreviewTab = 'seating' | 'budget' | 'guests';

interface SampleBudgetRow {
  id: string;
  vendor: string;
  category: string;
  amount: number;
  paid: boolean;
}

interface SampleGuestRow {
  id: string;
  name: string;
  party: string;
  meal: string;
  status: 'Attending' | 'Invited' | 'Declined';
}

const INITIAL_BUDGET: SampleBudgetRow[] = [
  { id: 'b1', vendor: 'Botanical Conservatory', category: 'Venue', amount: 8500, paid: true },
  { id: 'b2', vendor: 'Harvest Table Catering', category: 'Food & Bar', amount: 9200, paid: true },
  { id: 'b3', vendor: 'Lumen Film & Photo', category: 'Photography', amount: 4200, paid: false },
  { id: 'b4', vendor: 'Wildflower Studio', category: 'Florals', amount: 2600, paid: false },
];

const TOTAL_BUDGET_TARGET = 30000;

const INITIAL_SEATED = ['Maya R.', 'Lucas T.', 'Elena M.', 'Noah K.', 'Sofia P.'];
const INITIAL_UNASSIGNED = ['Chloe W.', 'Marcus B.', 'Hannah L.'];

const INITIAL_GUESTS: SampleGuestRow[] = [
  { id: 'g1', name: 'Maya & Lucas Reynolds', party: 'Bride Family', meal: 'Short Rib', status: 'Attending' },
  { id: 'g2', name: 'Elena Morales', party: 'College Friends', meal: 'Vegan Risotto', status: 'Attending' },
  { id: 'g3', name: 'Marcus Bennett', party: 'Groom Friends', meal: 'Herb Salmon', status: 'Invited' },
  { id: 'g4', name: 'Hannah Lin', party: 'Work Crew', meal: 'Gluten-Free', status: 'Invited' },
];

export default function InteractiveFeatureShowcase() {
  const [activeTab, setActiveTab] = useState<PreviewTab>('seating');

  // Interactive Budget state
  const [budgetRows, setBudgetRows] = useState<SampleBudgetRow[]>(INITIAL_BUDGET);

  // Interactive Seating state
  const [seatedGuests, setSeatedGuests] = useState<string[]>(INITIAL_SEATED);
  const [unassignedGuests, setUnassignedGuests] = useState<string[]>(INITIAL_UNASSIGNED);

  // Interactive Guest RSVP state
  const [guests, setGuests] = useState<SampleGuestRow[]>(INITIAL_GUESTS);

  // Budget calculations
  const totalCommitted = budgetRows.reduce((sum, r) => sum + r.amount, 0);
  const totalPaid = budgetRows.filter((r) => r.paid).reduce((sum, r) => sum + r.amount, 0);
  const leftToSpend = Math.max(0, TOTAL_BUDGET_TARGET - totalCommitted);
  const paidPct = Math.round((totalPaid / TOTAL_BUDGET_TARGET) * 100);

  const toggleBudgetPaid = (id: string) => {
    setBudgetRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, paid: !row.paid } : row))
    );
  };

  // Seating handlers
  const handleSeatGuest = (guestName: string) => {
    if (seatedGuests.length >= 8) return;
    setUnassignedGuests((prev) => prev.filter((g) => g !== guestName));
    setSeatedGuests((prev) => [...prev, guestName]);
  };

  const handleUnseatGuest = (guestName: string) => {
    setSeatedGuests((prev) => prev.filter((g) => g !== guestName));
    setUnassignedGuests((prev) => [...prev, guestName]);
  };

  // Guest RSVP handlers
  const setGuestStatus = (id: string, status: 'Attending' | 'Invited' | 'Declined') => {
    setGuests((prev) => prev.map((g) => (g.id === id ? { ...g, status } : g)));
  };

  const attendingCount = guests.filter((g) => g.status === 'Attending').length;
  const awaitingCount = guests.filter((g) => g.status === 'Invited').length;
  const declinedCount = guests.filter((g) => g.status === 'Declined').length;

  const tabs: { id: PreviewTab; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
    { id: 'seating', label: 'Seating Chart', icon: Armchair },
    { id: 'budget', label: 'Budget Tracker', icon: DollarSign },
    { id: 'guests', label: 'Guests & RSVPs', icon: Users },
  ];

  return (
    <section style={{ marginTop: '2.5rem' }} aria-label="Interactive Feature Previews">
      <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.7rem',
            fontWeight: 700,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: '#1B4332',
            backgroundColor: '#ECFDF5',
            border: '1px solid #A7F3D0',
            padding: '0.3rem 0.7rem',
            borderRadius: '3px',
            marginBottom: '0.75rem',
          }}
        >
          <Sparkles size={13} />
          <span>TRY IT RIGHT HERE</span>
        </div>
        <h2
          style={{
            fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)',
            fontSize: 'clamp(1.6rem, 4vw, 2.15rem)',
            fontWeight: 700,
            color: 'var(--color-text, #0F172A)',
            margin: '0 0 0.5rem 0',
            letterSpacing: '-0.02em',
          }}
        >
          Everything you need for the big day, in one calm workspace.
        </h2>
        <p
          style={{
            fontSize: '0.95rem',
            color: 'var(--color-muted, #475569)',
            maxWidth: '580px',
            margin: '0 auto',
            lineHeight: 1.55,
          }}
        >
          Tap through the live mini-previews below to see how Sheet2Vow turns a plain Google Sheet into an effortless wedding planner.
        </p>
      </div>

      {/* Interactive Tab Bar */}
      <div
        role="tablist"
        aria-label="Feature Preview Tabs"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: '0.5rem',
          maxWidth: '560px',
          margin: '0 auto 1.25rem auto',
          padding: '0.35rem',
          backgroundColor: 'var(--color-bg-subtle, #F4EFEA)',
          border: '1px solid var(--color-border, #E2E8F0)',
          borderRadius: '4px',
        }}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              style={{
                minHeight: '44px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                padding: '0.5rem 0.65rem',
                borderRadius: '3px',
                border: isActive ? '1px solid #1B4332' : '1px solid transparent',
                backgroundColor: isActive ? '#1B4332' : 'transparent',
                color: isActive ? '#FFFFFF' : 'var(--color-text, #1F2E26)',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.82rem',
                fontWeight: isActive ? 700 : 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <Icon size={15} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Preview Stage Container */}
      <div
        style={{
          backgroundColor: 'var(--color-surface, #FFFFFF)',
          border: '1px solid var(--color-border, #CBD5E1)',
          borderRadius: '4px',
          padding: 'clamp(1.25rem, 3vw, 2rem)',
          marginBottom: '1.5rem',
        }}
      >
        {/* SEATING CHART PREVIEW */}
        {activeTab === 'seating' && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))',
              gap: '1.75rem',
              alignItems: 'center',
            }}
          >
            {/* Interactive Round Table SVG */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <svg
                viewBox="0 0 280 280"
                style={{ width: '100%', maxWidth: '270px', height: 'auto', overflow: 'visible' }}
                role="img"
                aria-label="Interactive Wedding Table Seating Chart Preview"
              >
                {/* Outer guide ring */}
                <circle
                  cx="140"
                  cy="140"
                  r="102"
                  fill="none"
                  stroke="#E2E8F0"
                  strokeDasharray="4 4"
                  strokeWidth="1.5"
                />
                {/* Banquet table center */}
                <circle
                  cx="140"
                  cy="140"
                  r="58"
                  fill="#FAF7F2"
                  stroke="#1B4332"
                  strokeWidth="2"
                />
                <text
                  x="140"
                  y="134"
                  textAnchor="middle"
                  style={{
                    fontFamily: 'var(--font-serif, Georgia, serif)',
                    fontSize: '14px',
                    fontWeight: 700,
                    fill: '#1F2E26',
                  }}
                >
                  Table 1
                </text>
                <text
                  x="140"
                  y="153"
                  textAnchor="middle"
                  style={{
                    fontFamily: 'var(--font-mono, monospace)',
                    fontSize: '11px',
                    fontWeight: 700,
                    fill: '#1B4332',
                  }}
                >
                  {seatedGuests.length}/8 SEATS
                </text>

                {/* 8 Radial Seats */}
                {Array.from({ length: 8 }).map((_, idx) => {
                  const angle = (idx * 2 * Math.PI) / 8 - Math.PI / 2;
                  const cx = 140 + Math.cos(angle) * 102;
                  const cy = 140 + Math.sin(angle) * 102;
                  const guest = seatedGuests[idx];
                  const initials = guest
                    ? guest
                        .split(' ')
                        .map((p) => p[0])
                        .join('')
                    : '+';

                  return (
                    <g
                      key={idx}
                      onClick={() => guest && handleUnseatGuest(guest)}
                      style={{ cursor: guest ? 'pointer' : 'default' }}
                    >
                      <circle
                        cx={cx}
                        cy={cy}
                        r="20"
                        fill={guest ? '#1B4332' : '#FFFFFF'}
                        stroke={guest ? '#1B4332' : '#CBD5E1'}
                        strokeWidth={guest ? '2' : '1.5'}
                        strokeDasharray={guest ? undefined : '3 2'}
                      />
                      <text
                        x={cx}
                        y={cy + 4}
                        textAnchor="middle"
                        style={{
                          fontFamily: 'var(--font-mono, monospace)',
                          fontSize: '11px',
                          fontWeight: 700,
                          fill: guest ? '#FFFFFF' : '#94A3B8',
                        }}
                      >
                        {initials}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  color: 'var(--color-muted, #64748B)',
                  marginTop: '0.25rem',
                }}
              >
                Tip: Click any filled seat to unseat a guest
              </span>
            </div>

            {/* Seating Controls */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <h3
                  style={{
                    fontFamily: 'var(--font-serif, Georgia, serif)',
                    fontSize: '1.3rem',
                    fontWeight: 700,
                    margin: '0 0 0.35rem 0',
                    color: 'var(--color-text, #0F172A)',
                  }}
                >
                  Visual Table Seating Canvas
                </h3>
                <p
                  style={{
                    fontSize: '0.875rem',
                    color: 'var(--color-muted, #475569)',
                    margin: 0,
                    lineHeight: 1.5,
                  }}
                >
                  Arrange round, rectangular, or sweetheart tables visually and export ready-to-print place cards for Canva in one click.
                </p>
              </div>

              <div
                style={{
                  backgroundColor: 'var(--color-bg-subtle, #FAF7F2)',
                  border: '1px solid var(--color-border, #E2E8F0)',
                  borderRadius: '3px',
                  padding: '0.9rem',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    color: 'var(--color-muted, #64748B)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    marginBottom: '0.6rem',
                  }}
                >
                  Unassigned Guests ({unassignedGuests.length}) — Tap to seat:
                </div>

                {unassignedGuests.length === 0 ? (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.45rem',
                      color: '#059669',
                      fontSize: '0.84rem',
                      fontWeight: 700,
                    }}
                  >
                    <Check size={16} />
                    <span>Table 1 is completely seated! Tap a seat to move someone.</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {unassignedGuests.map((guest) => (
                      <button
                        key={guest}
                        type="button"
                        onClick={() => handleSeatGuest(guest)}
                        style={{
                          minHeight: '44px',
                          padding: '0.45rem 0.85rem',
                          borderRadius: '3px',
                          border: '1px solid #1B4332',
                          backgroundColor: '#FFFFFF',
                          color: '#1B4332',
                          fontSize: '0.82rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                        }}
                      >
                        <span>+ Seat {guest}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* BUDGET TRACKER PREVIEW */}
        {activeTab === 'budget' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: '0.75rem',
              }}
            >
              {[
                { label: 'TOTAL BUDGET', value: `$${TOTAL_BUDGET_TARGET.toLocaleString()}`, accent: 'var(--color-text, #0F172A)' },
                { label: 'PAID SO FAR', value: `$${totalPaid.toLocaleString()}`, accent: '#059669' },
                { label: 'LEFT TO SPEND', value: `$${leftToSpend.toLocaleString()}`, accent: '#1B4332' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  style={{
                    backgroundColor: 'var(--color-bg-subtle, #FAF7F2)',
                    border: '1px solid var(--color-border, #E2E8F0)',
                    borderRadius: '3px',
                    padding: '0.85rem 1rem',
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                      color: 'var(--color-muted, #64748B)',
                      letterSpacing: '0.06em',
                    }}
                  >
                    {stat.label}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '1.35rem',
                      fontWeight: 800,
                      color: stat.accent,
                      fontVariantNumeric: 'tabular-nums slashed-zero',
                      marginTop: '0.2rem',
                    }}
                  >
                    {stat.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Progress Bar */}
            <div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  color: 'var(--color-muted, #64748B)',
                  marginBottom: '0.35rem',
                }}
              >
                <span>Paid Progress</span>
                <span>{paidPct}% of target budget paid</span>
              </div>
              <div
                style={{
                  height: '8px',
                  backgroundColor: 'var(--color-bg-subtle, #E2E8F0)',
                  borderRadius: '2px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${Math.min(100, paidPct)}%`,
                    backgroundColor: '#059669',
                    transition: 'width 0.25s ease',
                  }}
                />
              </div>
            </div>

            {/* Clickable Budget Rows */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {budgetRows.map((row) => (
                <div
                  key={row.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                    flexWrap: 'wrap',
                    padding: '0.75rem 0.9rem',
                    border: '1px solid var(--color-border, #E2E8F0)',
                    borderRadius: '3px',
                    backgroundColor: 'var(--color-surface, #FFFFFF)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-text, #0F172A)' }}>
                      {row.vendor}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-muted, #64748B)' }}>
                      {row.category}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 700,
                        fontSize: '0.9rem',
                        fontVariantNumeric: 'tabular-nums',
                        color: 'var(--color-text, #0F172A)',
                      }}
                    >
                      ${row.amount.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleBudgetPaid(row.id)}
                      style={{
                        minHeight: '44px',
                        minWidth: '96px',
                        padding: '0.35rem 0.75rem',
                        borderRadius: '3px',
                        border: row.paid ? '1px solid #059669' : '1px solid #D97706',
                        backgroundColor: row.paid ? '#ECFDF5' : '#FFFBEB',
                        color: row.paid ? '#047857' : '#B45309',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.74rem',
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      {row.paid ? '✓ PAID' : 'MARK PAID'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* GUESTS & RSVPS PREVIEW */}
        {activeTab === 'guests' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '0.65rem',
              }}
            >
              {[
                { label: 'ATTENDING', count: attendingCount, color: '#059669' },
                { label: 'AWAITING', count: awaitingCount, color: '#D97706' },
                { label: 'DECLINED', count: declinedCount, color: '#64748B' },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    backgroundColor: 'var(--color-bg-subtle, #FAF7F2)',
                    border: '1px solid var(--color-border, #E2E8F0)',
                    borderRadius: '3px',
                    padding: '0.75rem',
                    textAlign: 'center',
                  }}
                >
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.66rem',
                      fontWeight: 700,
                      color: 'var(--color-muted, #64748B)',
                    }}
                  >
                    {item.label}
                  </div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '1.35rem',
                      fontWeight: 800,
                      color: item.color,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {item.count}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              {guests.map((guest) => (
                <div
                  key={guest.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '0.75rem',
                    padding: '0.75rem 0.9rem',
                    border: '1px solid var(--color-border, #E2E8F0)',
                    borderRadius: '3px',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--color-text, #0F172A)' }}>
                      {guest.name}
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--color-muted, #64748B)' }}>
                      {guest.party} • Meal: {guest.meal}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                    {(['Attending', 'Invited', 'Declined'] as const).map((status) => {
                      const active = guest.status === status;
                      const activeBg =
                        status === 'Attending' ? '#059669' : status === 'Invited' ? '#D97706' : '#475569';
                      return (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setGuestStatus(guest.id, status)}
                          style={{
                            minHeight: '44px',
                            padding: '0.35rem 0.7rem',
                            borderRadius: '3px',
                            border: active ? `1px solid ${activeBg}` : '1px solid var(--color-border, #CBD5E1)',
                            backgroundColor: active ? activeBg : 'var(--color-bg-subtle, #F8FAFC)',
                            color: active ? '#FFFFFF' : 'var(--color-text, #334155)',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                          }}
                        >
                          {status}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Supporting Highlights Strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))',
          gap: '1rem',
        }}
      >
        {[
          {
            icon: Calendar,
            title: 'Day-of Timeline & Vendor Portals',
            desc: 'Share clean, read-only schedule and DJ song-request links with vendors—no account or spreadsheet access needed.',
          },
          {
            icon: Share2,
            title: 'Plan Together (Pro Included)',
            desc: 'Your complimentary Pro pass lets you invite your partner, parents, or wedding coordinator to collaborate live.',
          },
          {
            icon: HardDrive,
            title: '100% Private to Your Google Drive',
            desc: 'Your wedding data lives in a standard Google Sheet you own forever. Zero vendor lock-in and zero monthly fees.',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              style={{
                backgroundColor: 'var(--color-surface, #FFFFFF)',
                border: '1px solid var(--color-border, #E2E8F0)',
                borderRadius: '4px',
                padding: '1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              }}
            >
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '3px',
                  backgroundColor: '#ECFDF5',
                  border: '1px solid #A7F3D0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#1B4332',
                }}
              >
                <Icon size={18} />
              </div>
              <h3
                style={{
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.98rem',
                  fontWeight: 700,
                  color: 'var(--color-text, #0F172A)',
                  margin: 0,
                }}
              >
                {card.title}
              </h3>
              <p
                style={{
                  fontSize: '0.84rem',
                  color: 'var(--color-muted, #475569)',
                  lineHeight: 1.5,
                  margin: 0,
                }}
              >
                {card.desc}
              </p>
            </div>
          );
        })}
      </div>

      {/* Privacy reassurance bar */}
      <div
        style={{
          marginTop: '1rem',
          padding: '0.85rem 1.1rem',
          backgroundColor: 'var(--color-bg-subtle, #FAF7F2)',
          border: '1px solid var(--color-border, #E2E8F0)',
          borderRadius: '3px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.5rem',
          fontSize: '0.8rem',
          color: 'var(--color-muted, #475569)',
          textAlign: 'center',
          flexWrap: 'wrap',
        }}
      >
        <ShieldCheck size={16} style={{ color: '#059669', flexShrink: 0 }} />
        <span>
          Sheet2Vow uses Google&apos;s restricted <code>drive.file</code> scope — it can only access the wedding spreadsheet it creates for you, never the rest of your Drive.
        </span>
      </div>
    </section>
  );
}

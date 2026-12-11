'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Gift,
  ArrowRight,
  Zap,
  CheckCircle2,
  Sparkles,
  Heart,
  AlertCircle,
  Loader2,
  Lock,
} from 'lucide-react';
import BrandLogo from '@/components/BrandLogo';
import InteractiveFeatureShowcase from '@/components/invite/InteractiveFeatureShowcase';
import { getDemoWorkspaceUrl } from '@/lib/config/storefrontLinks';

interface InviteData {
  success: boolean;
  valid: boolean;
  status: 'active' | 'used' | 'revoked' | 'expired' | 'not_found' | 'rate_limited' | 'error';
  code?: string;
  productCode?: string;
  licenseTier?: 'pro' | 'standard' | 'unlimited';
  recipientName?: string;
  inviteMessage?: string;
  invitedBy?: string;
  singleUse?: boolean;
  requiresBoundEmail?: boolean;
  error?: string;
}

export default function InviteLandingClient({ code }: { code: string }) {
  const [invite, setInvite] = useState<InviteData | null>(null);
  const [loading, setLoading] = useState(true);

  const demoUrl = getDemoWorkspaceUrl('vip_invite');
  const cleanCode = decodeURIComponent(code || '').trim().toUpperCase();

  useEffect(() => {
    let cancelled = false;
    async function loadInvite() {
      try {
        const res = await fetch(`/api/invite/${encodeURIComponent(cleanCode)}`, {
          cache: 'no-store',
        });
        const data: InviteData = await res.json();
        if (!cancelled) {
          setInvite(data);
        }
      } catch {
        if (!cancelled) {
          setInvite({
            success: false,
            valid: false,
            status: 'error',
            error: 'Could not verify your invite right now. Please refresh and try again.',
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadInvite();
    return () => {
      cancelled = true;
    };
  }, [cleanCode]);

  const claimHref = `/activate?orderId=${encodeURIComponent(cleanCode)}&product=SHEET2VOW&invite=1`;
  const isPro = !invite?.licenseTier || invite.licenseTier !== 'standard';
  const tierLabel = isPro ? 'Sheet2Vow Pro' : 'Sheet2Vow Standard';
  const senderName = invite?.invitedBy || 'a friend';

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--color-bg, #FAF7F2)',
        color: 'var(--color-text, #1F2E26)',
        padding: 'clamp(1.25rem, 3vw, 2.5rem) clamp(1rem, 3vw, 1.5rem) 4rem',
      }}
    >
      <div style={{ maxWidth: '920px', margin: '0 auto' }}>
        {/* Minimal Top Brand Header */}
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            paddingBottom: '1.25rem',
            marginBottom: '2rem',
            borderBottom: '1px solid var(--color-border, #D6CFC7)',
          }}
        >
          <Link
            href="/"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              textDecoration: 'none',
            }}
          >
            <BrandLogo brand="vow" mode="lockup" height={24} iconSize={28} gap={8} />
          </Link>

          <Link
            href={demoUrl}
            style={{
              minHeight: '44px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.45rem 0.9rem',
              borderRadius: '3px',
              border: '1px solid var(--color-border, #CBD5E1)',
              backgroundColor: 'var(--color-surface, #FFFFFF)',
              color: 'var(--color-text, #1F2E26)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.74rem',
              fontWeight: 700,
              textDecoration: 'none',
            }}
          >
            <Zap size={14} style={{ color: '#D97706' }} />
            <span>TRY LIVE DEMO</span>
          </Link>
        </header>

        {/* Loading State */}
        {loading && (
          <div
            style={{
              backgroundColor: 'var(--color-surface, #FFFFFF)',
              border: '1px solid var(--color-border, #D6CFC7)',
              borderRadius: '4px',
              padding: '3.5rem 1.5rem',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.85rem',
            }}
          >
            <Loader2 size={28} style={{ color: '#1B4332', animation: 'spin 1s linear infinite' }} />
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', color: 'var(--color-muted, #64748B)' }}>
              Opening your personal invitation...
            </div>
          </div>
        )}

        {/* ACTIVE INVITE HERO */}
        {!loading && invite?.valid && invite.status === 'active' && (
          <section
            style={{
              backgroundColor: 'var(--color-surface, #FFFFFF)',
              border: '1px solid #1B4332',
              borderRadius: '4px',
              overflow: 'hidden',
            }}
          >
            {/* Subtle Botanical Accent Bar */}
            <div
              style={{
                backgroundColor: '#1B4332',
                color: '#FAF7F2',
                padding: '0.6rem 1.25rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '0.5rem',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.06em',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <Gift size={14} style={{ color: '#EAB308' }} />
                <span>PERSONAL VIP WEDDING INVITATION</span>
              </span>
              <span style={{ color: '#A7F3D0' }}>
                COMPLIMENTARY {tierLabel.toUpperCase()} PASS • $0 FOREVER
              </span>
            </div>

            <div style={{ padding: 'clamp(1.75rem, 4vw, 3rem) clamp(1.25rem, 4vw, 2.5rem)', textAlign: 'center' }}>
              <h1
                style={{
                  fontFamily: 'var(--font-serif, "Playfair Display", Georgia, serif)',
                  fontSize: 'clamp(2rem, 5.5vw, 3rem)',
                  fontWeight: 700,
                  lineHeight: 1.15,
                  letterSpacing: '-0.02em',
                  color: 'var(--color-text, #1F2E26)',
                  margin: '0 0 0.85rem 0',
                }}
              >
                {invite.recipientName
                  ? `Congratulations, ${invite.recipientName}!`
                  : "You're Invited to Sheet2Vow."}
              </h1>

              <p
                style={{
                  fontSize: '1.02rem',
                  color: 'var(--color-muted, #475569)',
                  maxWidth: '610px',
                  margin: '0 auto 1.5rem auto',
                  lineHeight: 1.6,
                }}
              >
                You&apos;ve been gifted complimentary lifetime access to <strong>{tierLabel}</strong> — a calm, Google Sheets-powered wedding planning studio that lives 100% privately in your own Google Drive.
              </p>

              {/* Optional Personal Note Card */}
              {invite.inviteMessage && (
                <div
                  style={{
                    maxWidth: '580px',
                    margin: '0 auto 1.75rem auto',
                    padding: '1.15rem 1.35rem',
                    backgroundColor: '#FAF7F2',
                    border: '1px solid #D6CFC7',
                    borderLeft: '3px solid #1B4332',
                    borderRadius: '3px',
                    textAlign: 'left',
                  }}
                >
                  <p
                    style={{
                      fontFamily: 'var(--font-serif, Georgia, serif)',
                      fontSize: '1.02rem',
                      fontStyle: 'italic',
                      color: '#1F2E26',
                      margin: '0 0 0.45rem 0',
                      lineHeight: 1.55,
                    }}
                  >
                    &ldquo;{invite.inviteMessage}&rdquo;
                  </p>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.74rem',
                      fontWeight: 700,
                      color: '#1B4332',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                    }}
                  >
                    <Heart size={12} />
                    <span>— {senderName}</span>
                  </div>
                </div>
              )}

              {/* Included Perks Row */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  gap: '0.6rem 1.25rem',
                  marginBottom: '2rem',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  color: 'var(--color-text, #1F2E26)',
                }}
              >
                {[
                  'Lifetime Pro Access (Free)',
                  'Unlimited Co-Planners',
                  'Lives in Your Google Drive',
                  'No Subscriptions Ever',
                ].map((perk) => (
                  <span key={perk} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <CheckCircle2 size={15} style={{ color: '#059669', flexShrink: 0 }} />
                    <span>{perk}</span>
                  </span>
                ))}
              </div>

              {/* Primary + Secondary CTAs */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.85rem',
                  flexWrap: 'wrap',
                }}
              >
                <Link
                  href={claimHref}
                  style={{
                    minHeight: '50px',
                    padding: '0.85rem 1.75rem',
                    borderRadius: '3px',
                    backgroundColor: '#1B4332',
                    color: '#FFFFFF',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.86rem',
                    fontWeight: 800,
                    letterSpacing: '0.03em',
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.6rem',
                  }}
                >
                  <Sparkles size={17} />
                  <span>CLAIM YOUR FREE WORKSPACE</span>
                  <ArrowRight size={17} />
                </Link>

                <Link
                  href={demoUrl}
                  style={{
                    minHeight: '50px',
                    padding: '0.85rem 1.35rem',
                    borderRadius: '3px',
                    backgroundColor: 'var(--color-bg-subtle, #FAF7F2)',
                    color: 'var(--color-text, #1F2E26)',
                    border: '1px solid var(--color-border, #CBD5E1)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    textDecoration: 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                  }}
                >
                  <Zap size={16} style={{ color: '#D97706' }} />
                  <span>EXPLORE FULL DEMO FIRST</span>
                </Link>
              </div>

              {/* 3-Step Quick Setup Explainer */}
              <div
                style={{
                  marginTop: '2.25rem',
                  paddingTop: '1.5rem',
                  borderTop: '1px solid var(--color-border, #E2E8F0)',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                  gap: '1rem',
                  textAlign: 'left',
                }}
              >
                {[
                  {
                    step: '01',
                    title: 'Connect Google Drive',
                    desc: 'Sign in with Google so Sheet2Vow can create your private wedding sheet.',
                  },
                  {
                    step: '02',
                    title: 'Add Wedding Details',
                    desc: 'Enter your names, target date, and budget — takes under 60 seconds.',
                  },
                  {
                    step: '03',
                    title: 'Start Planning Together',
                    desc: 'Invite your partner, parents, or coordinator right inside the app.',
                  },
                ].map((item) => (
                  <div key={item.step} style={{ display: 'flex', gap: '0.7rem', alignItems: 'flex-start' }}>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.75rem',
                        fontWeight: 800,
                        color: '#1B4332',
                        backgroundColor: '#ECFDF5',
                        border: '1px solid #A7F3D0',
                        borderRadius: '3px',
                        padding: '0.2rem 0.45rem',
                        flexShrink: 0,
                      }}
                    >
                      {item.step}
                    </span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--color-text, #0F172A)' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--color-muted, #64748B)', lineHeight: 1.45, marginTop: '0.15rem' }}>
                        {item.desc}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ALREADY CLAIMED STATE */}
        {!loading && invite?.status === 'used' && (
          <section
            style={{
              backgroundColor: 'var(--color-surface, #FFFFFF)',
              border: '1px solid #059669',
              borderRadius: '4px',
              padding: '2.5rem 1.75rem',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '4px',
                backgroundColor: '#ECFDF5',
                border: '1px solid #A7F3D0',
                color: '#059669',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              <CheckCircle2 size={24} />
            </div>
            <h1
              style={{
                fontFamily: 'var(--font-serif, Georgia, serif)',
                fontSize: '1.85rem',
                fontWeight: 700,
                margin: '0 0 0.6rem 0',
              }}
            >
              This VIP Invite Has Already Been Claimed
            </h1>
            <p
              style={{
                fontSize: '0.95rem',
                color: 'var(--color-muted, #475569)',
                maxWidth: '520px',
                margin: '0 auto 1.5rem auto',
                lineHeight: 1.55,
              }}
            >
              Good news — if you or your partner already activated this pass, you can sign straight into your Sheet2Vow wedding workspace anytime.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link
                href="/vow"
                style={{
                  minHeight: '48px',
                  padding: '0.8rem 1.5rem',
                  borderRadius: '3px',
                  backgroundColor: '#1B4332',
                  color: '#FFFFFF',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.84rem',
                  fontWeight: 800,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <span>OPEN MY WORKSPACE</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                href={demoUrl}
                style={{
                  minHeight: '48px',
                  padding: '0.8rem 1.25rem',
                  borderRadius: '3px',
                  border: '1px solid var(--color-border, #CBD5E1)',
                  backgroundColor: 'var(--color-bg-subtle, #FAF7F2)',
                  color: 'var(--color-text, #1F2E26)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                }}
              >
                <Zap size={15} style={{ color: '#D97706' }} />
                <span>EXPLORE DEMO</span>
              </Link>
            </div>
          </section>
        )}

        {/* INVALID / REVOKED / ERROR STATE */}
        {!loading && invite && !invite.valid && invite.status !== 'used' && (
          <section
            style={{
              backgroundColor: 'var(--color-surface, #FFFFFF)',
              border: '1px solid var(--color-border, #CBD5E1)',
              borderRadius: '4px',
              padding: '2.5rem 1.75rem',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '4px',
                backgroundColor: '#FEF2F2',
                border: '1px solid #FECACA',
                color: '#DC2626',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem',
              }}
            >
              {invite.status === 'rate_limited' ? <Lock size={22} /> : <AlertCircle size={24} />}
            </div>
            <h1
              style={{
                fontFamily: 'var(--font-serif, Georgia, serif)',
                fontSize: '1.75rem',
                fontWeight: 700,
                margin: '0 0 0.6rem 0',
              }}
            >
              {invite.status === 'rate_limited'
                ? 'Please Wait a Moment'
                : "We Couldn't Find That Invite Link"}
            </h1>
            <p
              style={{
                fontSize: '0.94rem',
                color: 'var(--color-muted, #475569)',
                maxWidth: '500px',
                margin: '0 auto 1.5rem auto',
                lineHeight: 1.55,
              }}
            >
              {invite.error ||
                'Double-check the link you received, or explore the full interactive Sheet2Vow demo workspace right now.'}
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link
                href={demoUrl}
                style={{
                  minHeight: '48px',
                  padding: '0.8rem 1.5rem',
                  borderRadius: '3px',
                  backgroundColor: '#1B4332',
                  color: '#FFFFFF',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.84rem',
                  fontWeight: 800,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <Zap size={16} />
                <span>EXPLORE LIVE DEMO</span>
              </Link>
              <Link
                href="/activate"
                style={{
                  minHeight: '48px',
                  padding: '0.8rem 1.25rem',
                  borderRadius: '3px',
                  border: '1px solid var(--color-border, #CBD5E1)',
                  backgroundColor: 'var(--color-bg-subtle, #FAF7F2)',
                  color: 'var(--color-text, #1F2E26)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                }}
              >
                <span>ACTIVATION PORTAL</span>
              </Link>
            </div>
          </section>
        )}

        {/* Interactive Feature Showcase (always visible so visitors can explore Sheet2Vow!) */}
        <InteractiveFeatureShowcase />

        {/* Bottom Repeat CTA for Active Invites */}
        {!loading && invite?.valid && invite.status === 'active' && (
          <div
            style={{
              marginTop: '2.5rem',
              padding: '2rem 1.5rem',
              backgroundColor: '#1B4332',
              color: '#FAF7F2',
              borderRadius: '4px',
              textAlign: 'center',
            }}
          >
            <h2
              style={{
                fontFamily: 'var(--font-serif, Georgia, serif)',
                fontSize: 'clamp(1.45rem, 4vw, 1.9rem)',
                fontWeight: 700,
                margin: '0 0 0.5rem 0',
                color: '#FFFFFF',
              }}
            >
              Ready to set up your wedding workspace?
            </h2>
            <p
              style={{
                fontSize: '0.9rem',
                color: '#D1FAE5',
                maxWidth: '500px',
                margin: '0 auto 1.35rem auto',
                lineHeight: 1.5,
              }}
            >
              Your complimentary {tierLabel} pass is pre-loaded. Connect Google Drive and start planning in under a minute.
            </p>
            <Link
              href={claimHref}
              style={{
                minHeight: '50px',
                padding: '0.85rem 1.75rem',
                borderRadius: '3px',
                backgroundColor: '#FAF7F2',
                color: '#1B4332',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.86rem',
                fontWeight: 800,
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.55rem',
              }}
            >
              <span>CLAIM YOUR FREE WORKSPACE</span>
              <ArrowRight size={17} />
            </Link>
          </div>
        )}

        {/* Footer */}
        <footer
          style={{
            marginTop: '3rem',
            paddingTop: '1.25rem',
            borderTop: '1px solid var(--color-border, #D6CFC7)',
            textAlign: 'center',
            fontSize: '0.78rem',
            color: 'var(--color-muted, #64748B)',
          }}
        >
          <p style={{ margin: '0 0 0.4rem 0' }}>
            Sheet2Vow by Sheet2Suite • 100% Private to Your Personal Google Drive
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link href="/support" style={{ color: 'inherit', textDecoration: 'none' }}>Help Center</Link>
            <span>•</span>
            <Link href="/privacy" style={{ color: 'inherit', textDecoration: 'none' }}>Privacy</Link>
            <span>•</span>
            <Link href="/terms" style={{ color: 'inherit', textDecoration: 'none' }}>Terms</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}

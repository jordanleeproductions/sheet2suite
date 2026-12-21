'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  FileSpreadsheet,
  PanelLeftClose,
  PanelLeftOpen,
  LayoutDashboard,
  Users,
  Utensils,
  Armchair,
  DollarSign,
  Calendar,
  Briefcase,
  ListTodo,
  Music,
  Camera,
  Heart,
  Printer,
  Download,
  Settings,
  Share2,
  Search,
} from 'lucide-react';
import AppVersionBadge from '@/components/AppVersionBadge';
import BrandLogo from '@/components/BrandLogo';
import MorphIcon from '@/components/MorphIcon';
import { loadPlanningToolsOrder } from '@/lib/dashboardLayout';

export interface VowSidebarProps {
  isSidebarCollapsed: boolean;
  onToggleCollapse: () => void;
  activeTab: string;
  onSwitchTab: (tab: any) => void;
  enabledModules: Record<string, any>;
  onOpenPrintStudio?: () => void;
  onOpenShareModal: () => void;
  onOpenSettings: () => void;
  onOpenCommandPalette?: () => void;
  onExportCSV: () => void;
  theme?: 'light' | 'dark';
  styleTheme?: 'soft-ceramic' | 'editorial' | 'botanical-romance' | 'midnight-tuxedo';
  planningToolsOrder?: string[];
}

const NAV_ITEMS = [
  { id: 'home', label: 'Summary', icon: LayoutDashboard, group: 'planning' as const },
  { id: 'guests', label: 'Guest List', icon: Users, group: 'planning' as const },
  { id: 'tables', label: 'Seating', icon: Armchair, group: 'planning' as const },
  { id: 'budget', label: 'Financials', icon: DollarSign, group: 'logistics' as const },
  { id: 'vendors', label: 'Vendors', icon: Briefcase, group: 'logistics' as const },
  { id: 'schedule', label: 'Timeline', icon: Calendar, group: 'logistics' as const },
  { id: 'tasks', label: 'Tasks', icon: ListTodo, group: 'logistics' as const },
  { id: 'menu', label: 'Catering', icon: Utensils, group: 'details' as const },
  { id: 'music', label: 'Music', icon: Music, group: 'details' as const },
  { id: 'photos', label: 'Photos', icon: Camera, group: 'details' as const },
  { id: 'thanks', label: 'Thanks', icon: Heart, group: 'details' as const },
];

const NAV_GROUPS: Array<{ id: 'planning' | 'logistics' | 'details'; label: string }> = [
  { id: 'planning', label: 'Planning' },
  { id: 'logistics', label: 'Logistics' },
  { id: 'details', label: 'Details' },
];

export default function VowSidebar({
  isSidebarCollapsed,
  onToggleCollapse,
  activeTab,
  onSwitchTab,
  enabledModules,
  onOpenPrintStudio,
  onOpenShareModal,
  onOpenSettings,
  onOpenCommandPalette,
  onExportCSV,
  theme = 'light',
  styleTheme = 'soft-ceramic',
  planningToolsOrder,
}: VowSidebarProps) {
  const [toolsOrder, setToolsOrder] = useState<string[]>(() => planningToolsOrder || loadPlanningToolsOrder());

  useEffect(() => {
    if (planningToolsOrder) {
      setToolsOrder(planningToolsOrder);
    }
  }, [planningToolsOrder]);

  useEffect(() => {
    const handleOrderChange = (e: Event) => {
      const customEvent = e as CustomEvent<string[]>;
      if (customEvent.detail) {
        setToolsOrder(customEvent.detail);
      } else {
        setToolsOrder(loadPlanningToolsOrder());
      }
    };
    window.addEventListener('s2v:tools-order-updated', handleOrderChange);
    return () => window.removeEventListener('s2v:tools-order-updated', handleOrderChange);
  }, []);

  const isSoftCeramic = styleTheme === 'soft-ceramic';
  const isBotanical = styleTheme === 'botanical-romance';
  const isDarkTheme = (!isSoftCeramic && styleTheme === 'editorial') || theme === 'dark';
  const isDarkSidebar = isBotanical || isDarkTheme;

  // Theme-Specific Sidebar Palette
  const sidebarBg = isSoftCeramic
    ? 'var(--color-bg-pane, #EAE8E3)'
    : isBotanical
      ? '#1B4332'
      : (isDarkTheme ? '#090D16' : 'var(--color-surface, #FFFFFF)');
  const sidebarBorder = isSoftCeramic
    ? 'var(--color-border, rgba(28, 28, 30, 0.08))'
    : isBotanical
      ? '#25583E'
      : (isDarkTheme ? '#1E293B' : 'var(--color-border, #E2E8F0)');
  const buttonBorder = isSoftCeramic
    ? 'var(--color-card-border, rgba(28, 28, 30, 0.05))'
    : isBotanical
      ? 'rgba(255, 255, 255, 0.16)'
      : (isDarkTheme ? '#334155' : 'var(--color-border, #E2E8F0)');
  const activeItemBg = isSoftCeramic
    ? 'var(--color-surface, #F0EFEA)'
    : isBotanical
      ? '#2D6A4F'
      : (isDarkTheme ? '#1E293B' : 'var(--color-primary, #0F172A)');
  const activeItemBorder = isSoftCeramic
    ? '1px solid var(--color-card-border, rgba(28, 28, 30, 0.05))'
    : isBotanical
      ? '1px solid rgba(255, 255, 255, 0.22)'
      : (isDarkTheme ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid transparent');
  const textPrimary = isSoftCeramic
    ? 'var(--color-primary, #1C1C1E)'
    : (isDarkSidebar ? '#FFFFFF' : 'var(--color-primary, #0F172A)');
  const textMuted = isSoftCeramic
    ? 'var(--color-muted, #7A7874)'
    : isBotanical
      ? '#A3C9A8'
      : (isDarkTheme ? '#94A3B8' : 'var(--color-muted, #64748B)');
  const textSecondary = isSoftCeramic
    ? 'var(--color-text-secondary, #484642)'
    : isBotanical
      ? '#D8E8DC'
      : (isDarkTheme ? '#CBD5E1' : 'var(--color-text, #0F172A)');
  const logoBg = isSoftCeramic
    ? 'var(--color-surface, #F0EFEA)'
    : isBotanical
      ? '#2D6A4F'
      : (isDarkTheme ? '#1E293B' : 'var(--color-primary, #0F172A)');
  const logoColor = isSoftCeramic
    ? 'var(--color-primary, #1C1C1E)'
    : (isDarkSidebar ? '#FFFFFF' : 'var(--color-on-primary, #FFFFFF)');
  const logoBorder = isSoftCeramic
    ? '1px solid var(--color-card-border, rgba(28, 28, 30, 0.05))'
    : isBotanical
      ? '1px solid rgba(255, 255, 255, 0.2)'
      : (isDarkTheme ? '1px solid #334155' : 'none');
  const searchBg = isSoftCeramic
    ? 'var(--color-input-bg, #EAE8E3)'
    : isBotanical
      ? 'rgba(255, 255, 255, 0.08)'
      : (isDarkTheme ? 'rgba(255, 255, 255, 0.05)' : 'var(--color-background-subtle, #F1F5F9)');
  const searchBorder = isSoftCeramic
    ? '1px solid var(--color-card-border, rgba(28, 28, 30, 0.05))'
    : isBotanical
      ? '1px solid rgba(255, 255, 255, 0.14)'
      : (isDarkTheme ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid var(--color-border, #E2E8F0)');

  const orderedNavItems = useMemo(() => {
    const homeItem = NAV_ITEMS.find((item) => item.id === 'home');
    const toolItems = NAV_ITEMS.filter((item) => item.id !== 'home');

    // Sort tool items according to user toolsOrder
    toolItems.sort((a, b) => {
      const aKey = a.id === 'thanks' ? 'gifts' : a.id;
      const bKey = b.id === 'thanks' ? 'gifts' : b.id;
      const aIdx = toolsOrder.indexOf(aKey) !== -1 ? toolsOrder.indexOf(aKey) : (toolsOrder.indexOf(a.id) !== -1 ? toolsOrder.indexOf(a.id) : 999);
      const bIdx = toolsOrder.indexOf(bKey) !== -1 ? toolsOrder.indexOf(bKey) : (toolsOrder.indexOf(b.id) !== -1 ? toolsOrder.indexOf(b.id) : 999);
      return aIdx - bIdx;
    });

    return homeItem ? [homeItem, ...toolItems] : toolItems;
  }, [toolsOrder]);

  const visibleTabs = orderedNavItems.filter((tab) =>
    tab.id === 'home'
      ? (enabledModules.home ?? enabledModules.metrics ?? true)
      : (enabledModules[tab.id] ?? true)
  );

  // Group visible modules into 3 scannable clusters (Hick's Law) while preserving user toolsOrder inside each group
  const groupedTabs = useMemo(() => {
    return NAV_GROUPS.map((grp) => ({
      ...grp,
      items: visibleTabs.filter((tab) => tab.group === grp.id),
    })).filter((grp) => grp.items.length > 0);
  }, [visibleTabs]);

  // Shared anchored-label reveal style so the sidebar expands the same element instead of swapping DOM nodes
  const labelRevealStyle: React.CSSProperties = {
    letterSpacing: '0.04em',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: isSidebarCollapsed ? '0px' : '145px',
    opacity: isSidebarCollapsed ? 0 : 1,
    transform: isSidebarCollapsed ? 'translateX(-4px)' : 'translateX(0)',
    transition: 'max-width 0.2s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.16s ease, transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
    pointerEvents: isSidebarCollapsed ? 'none' : 'auto',
  };

  return (
    <aside
      className="app-sidebar"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        width: isSidebarCollapsed ? '60px' : '210px',
        backgroundColor: sidebarBg,
        borderRight: `1px solid ${sidebarBorder}`,
        padding: isSidebarCollapsed ? '0.85rem 0.45rem' : '0.85rem 0.6rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        transition: 'width 0.22s cubic-bezier(0.16, 1, 0.3, 1), padding 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
        zIndex: 90,
        boxShadow: 'none',
        boxSizing: 'border-box',
        overflowX: 'hidden',
      }}
    >
      {/* Top Group: Brand Lockup & Navigation */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem', minHeight: 0, flex: 1, overflowY: 'auto' }} className="scroll-mask-y">
        {/* Anchored Brand Lockup: icon stays pinned while wordmark smoothly reveals/clips */}
        <div
          title="Sheet2Vow"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-start',
            paddingLeft: isSidebarCollapsed ? '0.45rem' : '0.25rem',
            paddingRight: '0.25rem',
            paddingBottom: '0.75rem',
            borderBottom: `1px solid ${sidebarBorder}`,
            transition: 'padding-left 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
            overflow: 'hidden',
            flexShrink: 0,
          }}
        >
          <BrandLogo brand="vow" mode="icon" height={27} />
          <div
            style={{
              marginLeft: isSidebarCollapsed ? '0px' : '7px',
              maxWidth: isSidebarCollapsed ? '0px' : '145px',
              opacity: isSidebarCollapsed ? 0 : 1,
              transform: isSidebarCollapsed ? 'translateX(-6px)' : 'translateX(0)',
              overflow: 'hidden',
              transition:
                'max-width 0.22s cubic-bezier(0.16, 1, 0.3, 1), margin-left 0.22s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.16s ease, transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)',
              flexShrink: 0,
            }}
          >
            <BrandLogo
              brand="vow"
              mode="wordmark"
              surface={isDarkSidebar ? 'dark' : 'light'}
              height={22}
            />
          </div>
        </div>

        {/* Command Palette / Search Trigger */}
        {onOpenCommandPalette && (
          <button
            type="button"
            onClick={onOpenCommandPalette}
            title="Search anything"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-start',
              gap: isSidebarCollapsed ? '0px' : '0.5rem',
              padding: isSidebarCollapsed ? '0.5rem 0 0.5rem 0.9rem' : '0.45rem 0.6rem',
              borderRadius: isSoftCeramic ? '9999px' : '4px',
              backgroundColor: searchBg,
              border: searchBorder,
              boxShadow: isSoftCeramic ? 'var(--neu-shadow-inset-sm)' : 'none',
              color: textMuted,
              cursor: 'pointer',
              fontSize: '0.75rem',
              width: '100%',
              transition: 'padding 0.22s cubic-bezier(0.16, 1, 0.3, 1), gap 0.22s ease, background-color 0.15s ease, color 0.15s ease',
              boxSizing: 'border-box',
              flexShrink: 0,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = isBotanical ? 'rgba(255, 255, 255, 0.14)' : (isDarkTheme ? 'rgba(255, 255, 255, 0.09)' : '#E2E8F0');
              e.currentTarget.style.color = isDarkSidebar ? '#FFFFFF' : '#0F172A';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = searchBg;
              e.currentTarget.style.color = textMuted;
            }}
          >
            <Search size={14} style={{ flexShrink: 0 }} />
            <span
              style={{
                ...labelRevealStyle,
                fontWeight: 500,
                letterSpacing: '0.01em',
              }}
            >
              Search...
            </span>
          </button>
        )}

        {/* Categorized Navigation Rail (Hick's Law: Planning / Logistics / Details) */}
        <nav
          aria-label="Wedding planning modules"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.55rem',
          }}
        >
          {groupedTabs.map((group, groupIdx) => (
            <div key={group.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.16rem' }}>
              {groupIdx > 0 && isSidebarCollapsed && (
                <div
                  style={{
                    height: '1px',
                    backgroundColor: sidebarBorder,
                    margin: '0.15rem 0.45rem 0.25rem',
                    opacity: 0.75,
                  }}
                />
              )}
              <div
                style={{
                  fontFamily: 'var(--font-technical-mono, var(--font-mono))',
                  fontSize: '0.58rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                  color: textMuted,
                  paddingLeft: '0.55rem',
                  maxHeight: isSidebarCollapsed ? '0px' : '18px',
                  marginBottom: isSidebarCollapsed ? '0px' : '0.12rem',
                  opacity: isSidebarCollapsed ? 0 : 0.72,
                  overflow: 'hidden',
                  transition: 'max-height 0.2s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.16s ease, margin-bottom 0.2s ease',
                  userSelect: 'none',
                }}
              >
                {group.label}
              </div>

              {group.items.map((tab) => {
                const IconComp = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onSwitchTab(tab.id as any)}
                    title={tab.label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: isSidebarCollapsed ? '0px' : '0.55rem',
                      padding: isSidebarCollapsed ? '0.48rem 0 0.48rem 0.85rem' : '0.45rem 0.55rem',
                      borderRadius: isSoftCeramic ? '9999px' : '3px',
                      backgroundColor: isActive
                        ? activeItemBg
                        : 'transparent',
                      color: isActive
                        ? (isSoftCeramic ? 'var(--color-accent, #E05A47)' : '#FFFFFF')
                        : textSecondary,
                      border: isActive && (isDarkSidebar || isSoftCeramic) ? activeItemBorder : '1px solid transparent',
                      boxShadow: isSoftCeramic && isActive ? 'var(--neu-shadow-raised-sm)' : 'none',
                      cursor: 'pointer',
                      fontFamily: 'var(--font-technical-mono, var(--font-mono))',
                      fontSize: '0.72rem',
                      fontWeight: isActive ? 700 : 500,
                      justifyContent: 'flex-start',
                      transition:
                        'padding 0.22s cubic-bezier(0.16, 1, 0.3, 1), gap 0.22s ease, background-color 0.12s ease, color 0.12s ease',
                      width: '100%',
                      textAlign: 'left',
                      boxSizing: 'border-box',
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = isBotanical ? 'rgba(255, 255, 255, 0.08)' : (isDarkTheme ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.05)');
                        e.currentTarget.style.color = isDarkSidebar ? '#FFFFFF' : 'var(--color-primary, #0F172A)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive) {
                        e.currentTarget.style.backgroundColor = 'transparent';
                        e.currentTarget.style.color = textSecondary;
                      }
                    }}
                  >
                    <IconComp
                      size={15}
                      style={{
                        flexShrink: 0,
                        strokeWidth: isActive ? 2.3 : 1.9,
                      }}
                    />
                    <span style={labelRevealStyle}>
                      {tab.label.toUpperCase()}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Group: Utility Actions (Export CSV, Sync Settings), Collapse Toggle & Version Badge */}
      <div
        style={{
          marginTop: 'auto',
          paddingTop: '0.65rem',
          borderTop: `1px solid ${sidebarBorder}`,
          display: 'flex',
          flexDirection: 'column',
          gap: '0.25rem',
        }}
      >
        {/* Print Studio */}
        {onOpenPrintStudio && (
          <button
            type="button"
            onClick={onOpenPrintStudio}
            title="Print Studio & Templates"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: isSidebarCollapsed ? '0.45rem 0' : '0.42rem 0.55rem',
              borderRadius: '2px',
              backgroundColor: isBotanical ? 'rgba(255, 255, 255, 0.04)' : 'transparent',
              color: textSecondary,
              border: `1px solid ${buttonBorder}`,
              cursor: 'pointer',
              fontFamily: 'var(--font-technical-mono, var(--font-mono))',
              fontSize: '0.68rem',
              fontWeight: 600,
              justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
              transition: 'background-color 0.1s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = isBotanical ? 'rgba(255, 255, 255, 0.12)' : (isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : '#F1F5F9');
              e.currentTarget.style.color = isDarkSidebar ? '#FFFFFF' : 'var(--color-primary, #0F172A)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = isBotanical ? 'rgba(255, 255, 255, 0.04)' : 'transparent';
              e.currentTarget.style.color = textSecondary;
            }}
          >
            <Printer size={14} style={{ color: textMuted, flexShrink: 0 }} />
            {!isSidebarCollapsed && <span style={{ letterSpacing: '0.04em' }}>PRINT STUDIO</span>}
          </button>
        )}

        {/* Export CSV */}
        <button
          type="button"
          onClick={onExportCSV}
          title="Export CSV Data"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: isSidebarCollapsed ? '0.45rem 0' : '0.42rem 0.55rem',
            borderRadius: '2px',
            backgroundColor: isBotanical ? 'rgba(255, 255, 255, 0.04)' : 'transparent',
            color: textSecondary,
            border: `1px solid ${buttonBorder}`,
            cursor: 'pointer',
            fontFamily: 'var(--font-technical-mono, var(--font-mono))',
            fontSize: '0.68rem',
            fontWeight: 600,
            justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
            transition: 'background-color 0.1s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = isBotanical ? 'rgba(255, 255, 255, 0.12)' : (isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : '#F1F5F9');
            e.currentTarget.style.color = isDarkSidebar ? '#FFFFFF' : 'var(--color-primary, #0F172A)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = isBotanical ? 'rgba(255, 255, 255, 0.04)' : 'transparent';
            e.currentTarget.style.color = textSecondary;
          }}
        >
          <Download size={14} style={{ color: textMuted, flexShrink: 0 }} />
          {!isSidebarCollapsed && <span style={{ letterSpacing: '0.04em' }}>EXPORT CSV</span>}
        </button>

        {/* Settings */}
        {(() => {
          const isSettingsActive = activeTab === 'settings';
          return (
            <button
              type="button"
              onClick={() => (onSwitchTab ? onSwitchTab('settings') : onOpenSettings())}
              title="Settings"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: isSidebarCollapsed ? '0.45rem 0' : '0.42rem 0.55rem',
                borderRadius: '3px',
                backgroundColor: isSettingsActive
                  ? activeItemBg
                  : (isBotanical ? 'rgba(255, 255, 255, 0.04)' : 'transparent'),
                color: isSettingsActive
                  ? '#FFFFFF'
                  : textSecondary,
                border: isSettingsActive
                  ? (isBotanical
                      ? '1px solid rgba(255, 255, 255, 0.28)'
                      : (isDarkTheme ? '1px solid rgba(255, 255, 255, 0.18)' : '1px solid var(--color-primary, #0F172A)'))
                  : `1px solid ${buttonBorder}`,
                cursor: 'pointer',
                fontFamily: 'var(--font-technical-mono, var(--font-mono))',
                fontSize: '0.68rem',
                fontWeight: isSettingsActive ? 700 : 600,
                justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                transition: 'all 0.12s ease',
              }}
              onMouseEnter={(e) => {
                if (!isSettingsActive) {
                  e.currentTarget.style.backgroundColor = isBotanical ? 'rgba(255, 255, 255, 0.12)' : (isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : '#F1F5F9');
                  e.currentTarget.style.color = isDarkSidebar ? '#FFFFFF' : 'var(--color-primary, #0F172A)';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSettingsActive) {
                  e.currentTarget.style.backgroundColor = isBotanical ? 'rgba(255, 255, 255, 0.04)' : 'transparent';
                  e.currentTarget.style.color = textSecondary;
                }
              }}
            >
              <Settings
                size={14}
                style={{
                  color: isSettingsActive
                    ? '#FFFFFF'
                    : textMuted,
                  flexShrink: 0,
                  strokeWidth: isSettingsActive ? 2.3 : 1.9,
                }}
              />
              {!isSidebarCollapsed && <span style={{ letterSpacing: '0.04em' }}>SETTINGS</span>}
            </button>
          );
        })()}

        {/* Sidebar Collapse Toggle Button */}
        <button
          type="button"
          onClick={onToggleCollapse}
          title={isSidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: isSidebarCollapsed ? '0.45rem 0' : '0.42rem 0.55rem',
            borderRadius: '2px',
            backgroundColor: isBotanical ? 'rgba(255, 255, 255, 0.04)' : 'transparent',
            color: textSecondary,
            border: `1px solid ${buttonBorder}`,
            cursor: 'pointer',
            fontFamily: 'var(--font-technical-mono, var(--font-mono))',
            fontSize: '0.68rem',
            fontWeight: 600,
            justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
            transition: 'background-color 0.1s ease, color 0.1s ease',
            width: '100%',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = isBotanical ? 'rgba(255, 255, 255, 0.12)' : (isDarkTheme ? 'rgba(255, 255, 255, 0.08)' : '#F1F5F9');
            e.currentTarget.style.color = isDarkSidebar ? '#FFFFFF' : 'var(--color-primary, #0F172A)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = isBotanical ? 'rgba(255, 255, 255, 0.04)' : 'transparent';
            e.currentTarget.style.color = textSecondary;
          }}
        >
          <MorphIcon iconKey={isSidebarCollapsed ? 'collapsed' : 'expanded'} size={14}>
            {isSidebarCollapsed ? (
              <PanelLeftOpen size={14} style={{ color: textMuted, flexShrink: 0 }} />
            ) : (
              <PanelLeftClose size={14} style={{ color: textMuted, flexShrink: 0 }} />
            )}
          </MorphIcon>
          {!isSidebarCollapsed && <span style={{ letterSpacing: '0.04em' }}>COLLAPSE</span>}
        </button>

        {/* App Version & Deployment Badge */}
        <div style={{ marginTop: '0.35rem' }}>
          <AppVersionBadge collapsed={isSidebarCollapsed} variant="sidebar" isDark={isDarkSidebar} />
        </div>
      </div>
    </aside>
  );
}

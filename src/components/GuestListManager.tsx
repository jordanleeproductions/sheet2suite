'use client';

import React, { useState } from 'react';
import { Guest, AgeCategory, RSVPStatus, MenuItem, TableConfig } from '@/lib/sheets/types';
import { calculateRelationalCateringSummary } from '@/lib/sheets/relationalSync';
import { User, Mail, Phone, MapPin, Coffee, Tag, Plus, Edit2, Check, X, Utensils, Users, Grid, AlertTriangle, Download, Printer, Heart, ChevronDown, ChevronUp, List, Armchair, CheckCircle2 } from 'lucide-react';
import MobileFAB from '@/components/MobileFAB';
import MultiSelectFilter from '@/components/vow/MultiSelectFilter';
import SlideOverDrawer from '@/components/vow/SlideOverDrawer';
import { DrawerSection, DrawerField, DrawerRow } from '@/components/vow/MonarchForm';
import PageSearchInput from '@/components/PageSearchInput';
import PageHeaderCard from '@/components/vow/PageHeaderCard';
import PageMetricStrip from '@/components/vow/PageMetricStrip';
import { verifyActiveSession } from '@/lib/core/sessionCheck';

interface GuestListManagerProps {
  guests: Guest[];
  catering?: MenuItem[];
  tables?: TableConfig[];
  onUpdate: (updatedGuests: Guest[]) => Promise<void>;
  isSyncing: boolean;
  availableTables?: string[];
  onOpenPrintStudio?: (template: 'place_cards' | 'table_cards' | 'timeline' | 'vendors') => void;
  initialRsvpFilter?: RSVPStatus | 'All';
  initialMealFilter?: string;
  initialDietFilter?: string;
  partner1Name?: string;
  partner2Name?: string;
}

export default function GuestListManager({
  guests,
  catering,
  tables = [],
  onUpdate,
  isSyncing,
  availableTables,
  onOpenPrintStudio,
  initialRsvpFilter,
  initialMealFilter,
  initialDietFilter,
  partner1Name,
  partner2Name,
}: GuestListManagerProps) {
  const p1 = partner1Name?.trim() || 'Partner 1';
  const p2 = partner2Name?.trim() || 'Partner 2';

  // Search & Multi-Select Filter State (empty array === All)
  const [searchTerm, setSearchTerm] = useState('');
  const [rsvpFilters, setRsvpFilters] = useState<string[]>(() =>
    initialRsvpFilter && initialRsvpFilter !== 'All' ? [initialRsvpFilter] : []
  );
  const [groupFilters, setGroupFilters] = useState<string[]>([]);
  
  // Inclusive (OR) Quick Filters for Catering Meals & Dietary Restrictions
  const [selectedMealFilters, setSelectedMealFilters] = useState<string[]>(() => {
    if (initialMealFilter && initialMealFilter !== 'All') return [initialMealFilter];
    return [];
  });
  const [selectedDietFilters, setSelectedDietFilters] = useState<string[]>(() => {
    if (initialDietFilter && initialDietFilter !== 'All') return [initialDietFilter];
    return [];
  });
  const [isCateringCollapsed, setIsCateringCollapsed] = useState<boolean>(false);

  React.useEffect(() => {
    if (initialRsvpFilter) {
      setRsvpFilters(initialRsvpFilter === 'All' ? [] : [initialRsvpFilter]);
    }
  }, [initialRsvpFilter]);

  React.useEffect(() => {
    if (initialMealFilter !== undefined) {
      if (initialMealFilter && initialMealFilter !== 'All') {
        setSelectedMealFilters([initialMealFilter]);
      } else {
        setSelectedMealFilters([]);
      }
    }
  }, [initialMealFilter]);

  React.useEffect(() => {
    if (initialDietFilter !== undefined) {
      if (initialDietFilter && initialDietFilter !== 'All') {
        setSelectedDietFilters([initialDietFilter]);
      } else {
        setSelectedDietFilters([]);
      }
    }
  }, [initialDietFilter]);

  // Toggle meal filter with inclusive OR behavior
  const toggleMealFilter = (meal: string) => {
    setSelectedMealFilters(prev => {
      const exists = prev.some(m => m.toLowerCase() === meal.toLowerCase());
      if (exists) {
        return prev.filter(m => m.toLowerCase() !== meal.toLowerCase());
      } else {
        return [...prev, meal];
      }
    });
  };

  // Toggle dietary filter with inclusive OR behavior
  const toggleDietFilter = (restriction: string) => {
    if (restriction === 'HAS_DIET') {
      setSelectedDietFilters(prev => prev.includes('HAS_DIET') ? [] : ['HAS_DIET']);
      return;
    }
    setSelectedDietFilters(prev => {
      const cleaned = prev.filter(f => f !== 'HAS_DIET');
      const exists = cleaned.some(f => f.toLowerCase() === restriction.toLowerCase());
      if (exists) {
        return cleaned.filter(f => f.toLowerCase() !== restriction.toLowerCase());
      } else {
        return [...cleaned, restriction];
      }
    });
  };
  
  // Edit Dialog State
  const [editingGuest, setEditingGuest] = useState<Guest | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formState, setFormState] = useState<Partial<Guest>>({});

  // Helper to resolve table display name from tableId or legacy tableName
  const getTableDisplayName = (tableIdOrName?: string): string => {
    if (!tableIdOrName || tableIdOrName === 'Unassigned') return 'Unassigned';
    const found = tables.find(t => t.tableId === tableIdOrName || t.tableName === tableIdOrName);
    if (found) {
      return found.tableName ? `${found.tableName} (${found.tableId})` : found.tableId;
    }
    return tableIdOrName;
  };

  const getTableShortName = (tableIdOrName?: string): string => {
    if (!tableIdOrName || tableIdOrName === 'Unassigned') return 'Unassigned';
    const found = tables.find(t => t.tableId === tableIdOrName || t.tableName === tableIdOrName);
    return found ? (found.tableName || found.tableId) : tableIdOrName;
  };

  // Derive known tables from props and existing guests
  const existingTablesList = tables.filter(t => Boolean(t && t.tableId && t.tableId.trim() !== ''));
  const existingTables = existingTablesList.length > 0
    ? existingTablesList.map(t => ({ id: t.tableId, label: t.tableName ? `${t.tableName} (${t.tableId})` : t.tableId }))
    : Array.from(new Set([
        ...(availableTables || []),
        ...guests.map(g => (g.tableAssignment || '').trim()).filter(Boolean)
      ])).sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))
        .map(t => ({ id: t, label: t }));

  // View Display State: Grouping Mode ('all' | 'seating' | 'party') & Layout Mode ('cards' | 'list') [GUEST-6]
  const [groupingMode, setGroupingMode] = useState<'all' | 'seating' | 'party'>('all');
  const [layoutMode, setLayoutMode] = useState<'cards' | 'list'>('cards');

  // Dynamic Catering Menu Entree Options
  const [menuOptions, setMenuOptions] = useState<string[]>([]);

  React.useEffect(() => {
    if (catering && catering.length > 0) {
      const entrees = catering
        .filter(i => (i.category || '').toLowerCase() === 'entree' && i.isGuestChoice !== false)
        .map(i => i.name);
      if (entrees.length > 0) {
        setMenuOptions(entrees);
        return;
      }
    }
    try {
      const saved = localStorage.getItem('s2v_catering_menu');
      if (saved) {
        const parsed = JSON.parse(saved);
        const entrees = parsed
          .filter((i: any) => (i.category || '').toLowerCase() === 'entree' && i.isGuestChoice !== false)
          .map((i: any) => i.name);
        if (entrees.length > 0) {
          setMenuOptions(entrees);
          return;
        }
      }
    } catch (e) {}
    // If no menu configured, collect distinct meal choices from existing guests
    const distinctGuestMeals = Array.from(new Set(guests.map(g => (g.mealChoice || '').trim()).filter(Boolean)));
    setMenuOptions(distinctGuestMeals);
  }, [guests, catering]);

  // Unique list of groups for filtering
  const groups = Array.from(new Set(guests.map(g => g.partyGroup).filter(Boolean)));

  // Filtered Guests
  const filteredGuests = guests.filter(guest => {
    const fullName = `${guest.firstName} ${guest.lastName}`.toLowerCase();
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = 
      fullName.includes(searchLower) || 
      (guest.emailAddress || '').toLowerCase().includes(searchLower) ||
      (guest.dietaryRestrictions || '').toLowerCase().includes(searchLower) ||
      (guest.tableAssignment || '').toLowerCase().includes(searchLower) ||
      (guest.phoneNumber || '').toLowerCase().includes(searchLower);

    const matchesRsvp = rsvpFilters.length === 0 || rsvpFilters.some(rf =>
      guest.rsvpStatus === rf ||
      ((rf === 'Pending' || rf === 'No Response') &&
       (guest.rsvpStatus === 'Pending' || guest.rsvpStatus === 'No Response' || !guest.rsvpStatus))
    );
    const matchesGroup = groupFilters.length === 0 || groupFilters.includes(guest.partyGroup);
    
    // Inclusive (OR) meal filtering: matches if ANY selected meal matches guest.mealChoice
    const matchesMeal = selectedMealFilters.length === 0 || 
      selectedMealFilters.some(m => (guest.mealChoice || '').trim().toLowerCase() === m.trim().toLowerCase());

    // Inclusive (OR) dietary filtering: matches if ANY selected restriction is contained in guest.dietaryRestrictions
    const matchesDiet = selectedDietFilters.length === 0 ||
      selectedDietFilters.some(d => {
        if (d === 'HAS_DIET') {
          return Boolean((guest.dietaryRestrictions || '').trim());
        }
        return (guest.dietaryRestrictions || '').toLowerCase().includes(d.toLowerCase());
      });
    
    return matchesSearch && matchesRsvp && matchesGroup && matchesMeal && matchesDiet;
  });

  // Adjacent Guest navigation for Slide-Over Inspector [Monarch UX]
  const currentGuestIndex = editingGuest ? filteredGuests.findIndex(g => g.guestId === editingGuest.guestId) : -1;
  const handleNavigateAdjacentGuest = (direction: number) => {
    if (currentGuestIndex === -1) return;
    const nextIdx = currentGuestIndex + direction;
    if (nextIdx >= 0 && nextIdx < filteredGuests.length) {
      const targetGuest = filteredGuests[nextIdx];
      setEditingGuest(targetGuest);
      setFormState({ ...targetGuest });
    }
  };

  // Grouping helper for Seating Tables
  const tableGroupsMap = filteredGuests.reduce((acc, guest) => {
    const rawTable = (guest.tableAssignment || '').trim();
    const isUnassigned = !rawTable || rawTable === 'Unassigned';

    // Don't include guests that have declined in the Unassigned Seating
    if (guest.rsvpStatus === 'Declined' && isUnassigned) {
      return acc;
    }

    const table = rawTable || 'Unassigned';
    if (!acc[table]) acc[table] = [];
    acc[table].push(guest);
    return acc;
  }, {} as Record<string, Guest[]>);

  const tableKeys = Object.keys(tableGroupsMap).sort((a, b) => {
    if (a === 'Unassigned') return -1;
    if (b === 'Unassigned') return 1;
    return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
  });

  // Grouping helper for Party Groups
  const partyGroupsMap = filteredGuests.reduce((acc, guest) => {
    const party = (guest.partyGroup || '').trim() || 'General';
    if (!acc[party]) acc[party] = [];
    acc[party].push(guest);
    return acc;
  }, {} as Record<string, Guest[]>);

  const partyKeys = Object.keys(partyGroupsMap).sort();

  // Handle Edit Click
  const startEdit = async (guest: Guest) => {
    if (!(await verifyActiveSession())) return;
    setEditingGuest(guest);
    setFormState(guest);
    setIsAdding(false);
  };

  // Handle Add Click
  const startAdd = async () => {
    if (!(await verifyActiveSession())) return;
    const nextId = `G${guests.length + 1}`;
    setFormState({
      guestId: nextId,
      firstName: '',
      lastName: '',
      partyGroup: groups[0] || 'Friends',
      ageCategory: 'Adult',
      rsvpStatus: 'No Response',
      dietaryRestrictions: '',
      tableAssignment: '',
      mealChoice: 'Unassigned / Pending',
      emailAddress: '',
      phoneNumber: '',
      mailingAddress: '',
    });
    setIsAdding(true);
    setEditingGuest(null);
  };

  // Handle Form Input Changes
  const handleInputChange = (field: keyof Guest, value: string) => {
    setFormState(prev => {
      const updated = { ...prev, [field]: value };
      // If status changed to Declined, clear meal choice and seating
      if (field === 'rsvpStatus' && value === 'Declined') {
        updated.mealChoice = '';
        updated.tableAssignment = '';
        updated.ceremonySeating = '';
        updated.seatNumber = undefined;
      }
      return updated;
    });
  };

  // Handle Quick RSVP Change directly on card
  const handleQuickRsvp = async (guest: Guest, newStatus: RSVPStatus) => {
    if (isSyncing) return;
    const updated = guests.map(g => {
      if (g.guestId !== guest.guestId) return g;
      if (newStatus === 'Declined') {
        return {
          ...g,
          rsvpStatus: newStatus,
          mealChoice: '',
          tableAssignment: '',
          ceremonySeating: '',
          seatNumber: undefined,
        };
      }
      return { ...g, rsvpStatus: newStatus };
    });
    await onUpdate(updated);
  };

  // Save changes
  const saveGuest = async (e: React.FormEvent, continueAdding = false) => {
    e.preventDefault();
    if (isSyncing) return;

    if (!formState.firstName || !formState.lastName) {
      alert('Please enter both First Name and Last Name.');
      return;
    }

    const guestToSave: Guest = {
      ...(formState as Guest),
      ...(formState.rsvpStatus === 'Declined'
        ? {
            mealChoice: '',
            tableAssignment: '',
            ceremonySeating: '',
            seatNumber: undefined,
          }
        : {}),
    };

    let updatedGuests: Guest[];
    if (isAdding) {
      updatedGuests = [...guests, guestToSave];
    } else {
      updatedGuests = guests.map(g => 
        g.guestId === editingGuest?.guestId ? guestToSave : g
      );
    }

    await onUpdate(updatedGuests);

    if (continueAdding) {
      const nextId = `G${updatedGuests.length + 1}`;
      setFormState({
        guestId: nextId,
        firstName: '',
        lastName: '',
        partyGroup: formState.partyGroup || groups[0] || 'Friends',
        ageCategory: formState.ageCategory || 'Adult',
        rsvpStatus: 'No Response',
        dietaryRestrictions: '',
        tableAssignment: '',
        mealChoice: 'Unassigned / Pending',
        emailAddress: '',
        phoneNumber: '',
        mailingAddress: '',
      });
      setIsAdding(true);
      setEditingGuest(null);
    } else {
      setEditingGuest(null);
      setIsAdding(false);
    }
  };

  const exportToCSV = () => {
    const headers = ['Guest ID', 'First Name', 'Last Name', 'Party Group', 'Age Category', 'RSVP Status', 'Dietary Restrictions', 'Table Assignment', 'Email', 'Phone', 'Address'];
    const rows = filteredGuests.map(g => [
      `"${g.guestId || ''}"`,
      `"${g.firstName || ''}"`,
      `"${g.lastName || ''}"`,
      `"${g.partyGroup || ''}"`,
      `"${g.ageCategory || ''}"`,
      `"${g.rsvpStatus || ''}"`,
      `"${g.dietaryRestrictions || ''}"`,
      `"${g.tableAssignment || ''}"`,
      `"${g.emailAddress || ''}"`,
      `"${g.phoneNumber || ''}"`,
      `"${g.mailingAddress || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'wedding_guests.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    if (onOpenPrintStudio) {
      onOpenPrintStudio('place_cards');
    } else {
      window.print();
    }
  };

  const renderGuestCard = (guest: Guest) => {
    return (
      <div key={guest.guestId} style={styles.card} className="guest-item-card anim-slide-up anim-hover-scale anim-ripple">
        {/* Card Header: Group Badge + Age + Action */}
        <div style={styles.cardHeader}>
          <div style={styles.cardMeta}>
            <span style={styles.upNextBadge} className="anim-badge-pulse" title={`Party Group: ${guest.partyGroup}`}>
              {guest.partyGroup.toUpperCase()}
            </span>
            <span style={{ ...styles.monoBadge, backgroundColor: 'var(--color-highlight)' }}>
              {guest.ageCategory.toUpperCase()}
            </span>
          </div>
          <button style={styles.editBtn} className="anim-ripple guest-edit-btn" onClick={() => startEdit(guest)} title="Edit Guest Details">
            <Edit2 size={13} />
          </button>
        </div>

        {/* Guest Name */}
        <h3 style={styles.cardName} title={`${guest.firstName} ${guest.lastName}`}>
          {guest.firstName} {guest.lastName}
        </h3>

        {/* Contact Info Row */}
        {(guest.emailAddress || guest.phoneNumber) && (
          <div style={styles.contactRow} className="guest-contact-row">
            {guest.emailAddress && (
              <a href={`mailto:${guest.emailAddress}`} style={styles.contactItem} className="guest-contact-item" title={guest.emailAddress}>
                <Mail size={13} style={styles.icon} />
                <span style={styles.truncateText}>{guest.emailAddress}</span>
              </a>
            )}
            {guest.phoneNumber && (
              <a href={`tel:${guest.phoneNumber}`} style={styles.contactItem} className="guest-contact-item" title={guest.phoneNumber}>
                <Phone size={13} style={styles.icon} />
                <span>{guest.phoneNumber}</span>
              </a>
            )}
          </div>
        )}

        {/* Guest Key Attributes: Seating & Dining Chips Grid (Hidden when Declined) */}
        {guest.rsvpStatus !== 'Declined' && (
          <div style={styles.cardMetaGrid}>
            {/* Table Assignment Chip */}
            <div
              style={{ ...styles.metaChip, cursor: 'pointer' }}
              className="guest-clickable-chip"
              onClick={() => startEdit(guest)}
              title={`Reception Table: ${getTableDisplayName(guest.tableAssignment)} • Click to edit`}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span style={styles.metaChipLabel}>RECEPTION</span>
                <Edit2 size={9} style={{ color: 'var(--color-muted)', opacity: 0.6 }} />
              </div>
              <span style={{ ...styles.metaChipValue, color: guest.tableAssignment ? 'var(--color-primary)' : 'var(--color-muted)' }}>
                <Tag size={10} style={{ marginRight: '3px', flexShrink: 0 }} />
                <span style={styles.truncateText}>{getTableDisplayName(guest.tableAssignment)}</span>
              </span>
            </div>

            {/* Ceremony Seating Chip */}
            <div
              style={{ ...styles.metaChip, cursor: 'pointer' }}
              className="guest-clickable-chip"
              onClick={() => startEdit(guest)}
              title={`Ceremony Seating: ${guest.ceremonySeating || 'None'} • Click to edit`}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span style={styles.metaChipLabel}>CEREMONY</span>
                <Edit2 size={9} style={{ color: 'var(--color-muted)', opacity: 0.6 }} />
              </div>
              <span style={styles.metaChipValue}>
                <span style={styles.truncateText}>{guest.ceremonySeating || '—'}</span>
              </span>
            </div>

            {/* Meal Choice Chip */}
            <div
              style={{ ...styles.metaChip, cursor: 'pointer' }}
              className="guest-clickable-chip"
              onClick={() => startEdit(guest)}
              title={`Meal Choice: ${guest.mealChoice || 'None'} • Click to edit meal details`}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span style={styles.metaChipLabel}>MEAL</span>
                <Edit2 size={9} style={{ color: 'var(--color-muted)', opacity: 0.6 }} />
              </div>
              <span style={styles.metaChipValue}>
                <Utensils size={10} style={{ marginRight: '3px', flexShrink: 0 }} />
                <span style={styles.truncateText}>{guest.mealChoice || '—'}</span>
              </span>
            </div>

            {/* Dietary Restrictions Chip */}
            <div
              style={{
                ...styles.metaChip,
                borderColor: guest.dietaryRestrictions ? 'var(--color-red)' : 'var(--color-border)',
                backgroundColor: guest.dietaryRestrictions ? 'rgba(239, 68, 68, 0.06)' : 'var(--color-bg-subtle)',
                cursor: 'pointer',
              }}
              className="guest-clickable-chip"
              onClick={() => startEdit(guest)}
              title={`Dietary Restrictions: ${guest.dietaryRestrictions || 'None'} • Click to edit dietary details`}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                <span style={{
                  ...styles.metaChipLabel,
                  color: guest.dietaryRestrictions ? 'var(--color-red)' : 'var(--color-muted)',
                }}>
                  DIET
                </span>
                <Edit2 size={9} style={{ color: guest.dietaryRestrictions ? 'var(--color-red)' : 'var(--color-muted)', opacity: 0.6 }} />
              </div>
              <span style={{
                ...styles.metaChipValue,
                color: guest.dietaryRestrictions ? 'var(--color-red)' : 'var(--color-muted)',
                fontWeight: guest.dietaryRestrictions ? 700 : 500,
              }}>
                {guest.dietaryRestrictions ? (
                  <>
                    <AlertTriangle size={10} style={{ marginRight: '3px', flexShrink: 0 }} />
                    <span style={styles.truncateText}>{guest.dietaryRestrictions}</span>
                  </>
                ) : (
                  'None'
                )}
              </span>
            </div>
          </div>
        )}

        {/* RSVP Status Selector Toggle */}
        <div style={styles.rsvpToggleSection}>
          <span style={styles.rsvpLabel}>RSVP STATUS:</span>
          <div style={styles.rsvpButtonGroup}>
            {(['No Response', 'Attending', 'Declined'] as RSVPStatus[]).map((status) => {
              const isSelected = guest.rsvpStatus === status || 
                (status === 'No Response' && (guest.rsvpStatus === 'Pending' || !guest.rsvpStatus));
              let btnStyle: React.CSSProperties = styles.rsvpToggleBtn;

              if (isSelected) {
                if (status === 'Declined') {
                  btnStyle = {
                    ...styles.rsvpToggleBtn,
                    backgroundColor: 'var(--color-red)',
                    color: '#ffffff',
                    borderColor: 'var(--color-red)',
                    fontWeight: 700,
                  };
                } else if (status === 'Attending') {
                  btnStyle = {
                    ...styles.rsvpToggleBtn,
                    backgroundColor: 'var(--color-green)',
                    color: '#ffffff',
                    borderColor: 'var(--color-green)',
                    fontWeight: 700,
                  };
                } else {
                  // No Response / Pending
                  btnStyle = {
                    ...styles.rsvpToggleBtn,
                    backgroundColor: 'var(--color-gold)',
                    color: '#000000',
                    borderColor: 'var(--color-gold)',
                    fontWeight: 700,
                  };
                }
              }

              return (
                <button 
                  key={status} 
                  type="button"
                  className="rsvp-toggle-btn"
                  style={btnStyle}
                  onClick={() => handleQuickRsvp(guest, status)}
                  disabled={isSyncing}
                >
                  {status === 'No Response' ? '?' : status.toUpperCase()}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // Render reusable compact Guest List Table [GUEST-6]
  const renderGuestListTable = (targetGuests: Guest[]) => {
    return (
      <div className="s2v-table-card s2v-view-fade" style={{ overflowX: 'auto', backgroundColor: 'var(--color-surface, #ffffff)', border: '1px solid var(--color-border, #E2E8F0)', borderRadius: 'var(--border-radius-md)', marginTop: '0.5rem' }}>
        <table className="s2v-table" style={{ fontSize: '0.8rem', fontFamily: 'var(--font-sans)' }}>
          <thead>
            <tr>
              <th style={{ padding: '0.6rem 0.75rem', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-muted)', fontWeight: 700 }}>GUEST NAME</th>
              <th style={{ padding: '0.6rem 0.75rem', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-muted)', fontWeight: 700 }}>PARTY GROUP</th>
              <th style={{ padding: '0.6rem 0.75rem', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-muted)', fontWeight: 700 }}>AGE</th>
              <th style={{ padding: '0.6rem 0.75rem', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-muted)', fontWeight: 700 }}>RSVP STATUS</th>
              <th style={{ padding: '0.6rem 0.75rem', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-muted)', fontWeight: 700 }}>MEAL CHOICE</th>
              <th style={{ padding: '0.6rem 0.75rem', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-muted)', fontWeight: 700 }}>DIETARY TAGS</th>
              <th style={{ padding: '0.6rem 0.75rem', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-muted)', fontWeight: 700 }}>RECEPTION TABLE</th>
              <th style={{ padding: '0.6rem 0.75rem', textAlign: 'left', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-muted)', fontWeight: 700 }}>CEREMONY SEATING</th>
              <th style={{ padding: '0.6rem 0.75rem', textAlign: 'center', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-muted)', fontWeight: 700 }}>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {targetGuests.map(guest => (
              <tr key={guest.guestId}>
                <td style={{ padding: '0.6rem 0.75rem', fontWeight: 600, color: 'var(--color-text)' }}>
                  <div>{guest.firstName} {guest.lastName}</div>
                  {guest.emailAddress && <div style={{ fontSize: '0.7rem', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)' }}>{guest.emailAddress}</div>}
                </td>
                <td style={{ padding: '0.6rem 0.75rem', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                  <span style={{ backgroundColor: 'var(--color-bg)', padding: '0.15rem 0.4rem', borderRadius: '3px', border: '1px solid var(--color-muted)' }}>
                    {guest.partyGroup}
                  </span>
                </td>
                <td style={{ padding: '0.6rem 0.75rem', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                  {guest.ageCategory}
                </td>
                <td style={{ padding: '0.6rem 0.75rem' }}>
                  <div style={{ display: 'inline-flex', gap: '0.25rem' }}>
                    {(['No Response', 'Attending', 'Declined'] as RSVPStatus[]).map((status) => {
                      const isSelected = guest.rsvpStatus === status || 
                        (status === 'No Response' && (guest.rsvpStatus === 'Pending' || !guest.rsvpStatus));
                      return (
                        <button
                          key={status}
                          type="button"
                          className="btn-pressable"
                          onClick={() => handleQuickRsvp(guest, status)}
                          disabled={isSyncing}
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.65rem',
                            fontWeight: 700,
                            padding: '0.15rem 0.4rem',
                            borderRadius: '3px',
                            border: 'none',
                            cursor: 'pointer',
                            backgroundColor: isSelected 
                              ? (status === 'Attending' ? 'var(--color-green)' : status === 'Declined' ? 'var(--color-red)' : 'var(--color-gold)')
                              : 'var(--color-bg, #f3f4f6)',
                            color: isSelected ? '#ffffff' : 'var(--color-muted)',
                          }}
                          title={`Set RSVP to ${status}`}
                        >
                          {status === 'No Response' ? 'PENDING' : status.toUpperCase()}
                        </button>
                      );
                    })}
                  </div>
                </td>
                <td style={{ padding: '0.6rem 0.75rem', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--color-text)' }}>
                  {guest.mealChoice || '-'}
                </td>
                <td style={{ padding: '0.6rem 0.75rem', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                  {guest.dietaryRestrictions ? (
                    <span style={{ color: 'var(--color-red)', fontWeight: 700, backgroundColor: 'rgba(239,68,68,0.1)', padding: '0.15rem 0.4rem', borderRadius: '3px', border: '1px solid #ef4444' }}>
                      ⚠️ {guest.dietaryRestrictions}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--color-muted)' }}>None</span>
                  )}
                </td>
                <td style={{ padding: '0.6rem 0.75rem', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', fontWeight: 600 }}>
                  {getTableDisplayName(guest.tableAssignment)}
                </td>
                <td style={{ padding: '0.6rem 0.75rem', fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--color-muted)' }}>
                  {guest.ceremonySeating || '-'}
                </td>
                <td style={{ padding: '0.6rem 0.75rem', textAlign: 'center' }}>
                  <button
                    type="button"
                    className="s2v-btn-ghost btn-pressable"
                    onClick={() => startEdit(guest)}
                    style={{
                      backgroundColor: 'transparent',
                      border: '1px solid var(--color-border, #E2E8F0)',
                      borderRadius: '4px',
                      padding: '0.25rem 0.5rem',
                      cursor: 'pointer',
                      color: 'var(--color-text)',
                    }}
                    title="Edit Guest Details"
                  >
                    <Edit2 size={13} />
                  </button>
                </td>
              </tr>
            ))}
            {targetGuests.length === 0 && (
              <tr>
                <td colSpan={8} style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-muted)' }}>
                  No guests found matching filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div style={styles.container}>
      {/* Scoped Responsive CSS for Guest Registry Header */}
      <style>{`
        .guest-header-card {
          background-color: var(--color-surface);
          border: 1px solid var(--color-muted);
          border-radius: var(--border-radius-md);
          padding: 1.25rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
          box-shadow: var(--box-shadow-subtle);
        }
        .guest-header-actions {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          flex-wrap: wrap;
        }
        .guest-view-toggle {
          display: flex;
          border: 1px solid var(--color-muted);
          border-radius: var(--border-radius-sm);
          overflow: hidden;
          background-color: var(--color-surface);
          flex-shrink: 0;
        }
        .guest-view-toggle button {
          border: none;
          padding: 0.35rem 0.6rem;
          font-family: var(--font-mono);
          font-size: 0.7rem;
          font-weight: 700;
          cursor: pointer;
          transition: var(--transition-smooth);
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 34px;
        }
        .guest-add-row {
          display: flex;
          align-items: center;
        }
        @media (max-width: 768px) {
          .guest-add-row {
            display: none !important;
          }
        }
        .guest-add-btn {
          min-height: 36px;
          padding: 0.45rem 1.1rem;
          font-size: 0.78rem;
          font-weight: 700;
          letter-spacing: 0.04em;
          white-space: nowrap;
          cursor: pointer;
          transition: var(--transition-smooth);
        }
        .guest-add-btn:hover {
          opacity: 0.95;
          transform: translateY(-1px);
        }
        .guest-grouping-selector-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.75rem;
          margin-bottom: 0.75rem;
          flex-wrap: wrap;
        }
        .guest-grouping-left {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          flex-wrap: wrap;
        }
        .guest-layout-right {
          display: flex;
          align-items: center;
          gap: 0.6rem;
          flex-wrap: wrap;
        }
        .guest-grouping-label {
          font-family: var(--font-mono);
          font-size: 0.7rem;
          font-weight: 700;
          color: var(--color-muted);
          letter-spacing: 0.05em;
        }
        @media (max-width: 768px) {
          .guest-header-card {
            flex-direction: column !important;
            align-items: stretch !important;
            padding: 1rem !important;
            gap: 0.75rem !important;
          }
          .guest-header-actions {
            display: flex !important;
            align-items: center !important;
            justify-content: flex-end !important;
            width: 100% !important;
            gap: 0.5rem !important;
          }
          .guest-action-buttons-row {
            display: flex !important;
            gap: 0.5rem !important;
            width: 100% !important;
          }
          .guest-action-buttons-row button {
            flex: 1 1 auto !important;
            min-height: 44px !important;
            padding: 0.5rem 0.65rem !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            font-size: 0.75rem !important;
          }
          .guest-grouping-selector-bar {
            width: 100% !important;
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 0.6rem !important;
          }
          .guest-grouping-left,
          .guest-layout-right {
            width: 100% !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 0.35rem !important;
          }
          .guest-grouping-left .guest-view-toggle,
          .guest-layout-right .guest-view-toggle {
            width: 100% !important;
          }
          .guest-grouping-left .guest-view-toggle button,
          .guest-layout-right .guest-view-toggle button {
            flex: 1 1 auto !important;
            padding: 0.5rem 0.5rem !important;
            min-height: 44px !important;
            font-size: 0.75rem !important;
          }
          .rsvp-toggle-btn {
            min-height: 48px !important;
            font-size: 0.76rem !important;
            font-weight: 700 !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            border-radius: var(--border-radius-sm) !important;
            transition: all 0.15s ease !important;
          }
          .rsvp-toggle-btn:active {
            transform: scale(0.97) !important;
          }
          .guest-edit-btn {
            min-width: 44px !important;
            min-height: 44px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            border-radius: var(--border-radius-sm) !important;
            background-color: var(--color-bg-subtle, #f1f5f9) !important;
          }
          .guest-contact-row {
            display: flex !important;
            flex-direction: column !important;
            gap: 0.45rem !important;
            margin-bottom: 0.85rem !important;
          }
          .guest-contact-item {
            min-height: 44px !important;
            padding: 0.45rem 0.75rem !important;
            background-color: var(--color-bg-subtle, #f8fafc) !important;
            border: 1px solid var(--color-border, #e2e8f0) !important;
            border-radius: var(--border-radius-sm) !important;
            display: flex !important;
            align-items: center !important;
            gap: 0.55rem !important;
            font-size: 0.78rem !important;
            color: var(--color-text) !important;
            text-decoration: none !important;
            transition: all 0.15s ease !important;
          }
          .guest-contact-item:active {
            transform: scale(0.98) !important;
            background-color: var(--color-bg, #f1f5f9) !important;
          }
          .guest-clickable-chip {
            min-height: 46px !important;
            padding: 0.45rem 0.6rem !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: center !important;
          }
          .guest-form-grid {
            grid-template-columns: 1fr !important;
            gap: 0.75rem !important;
          }
          .guest-form-content input,
          .guest-form-content select,
          .guest-form-content textarea,
          .guest-form-grid input,
          .guest-form-grid select,
          .guest-form-grid textarea {
            min-height: 48px !important;
            font-size: 16px !important;
            padding: 0.65rem 0.75rem !important;
          }
        }
        .catering-desktop-pills {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }
        .catering-mobile-dropdowns {
          display: none;
        }
        .catering-dropdown-container {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }
        .catering-dropdown-label {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          font-family: var(--font-mono);
          font-size: 0.65rem;
          font-weight: 700;
          color: var(--color-muted);
          letter-spacing: 0.04em;
        }
        .catering-mobile-select {
          width: 100%;
          font-family: var(--font-mono);
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.5rem 0.6rem;
          border-radius: var(--border-radius-sm);
          border: 1px solid var(--color-muted);
          background-color: var(--color-surface, #ffffff);
          color: var(--color-text);
          cursor: pointer;
          min-height: 38px;
        }
        .guest-clickable-chip {
          cursor: pointer;
          transition: transform 0.15s ease, border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
        }
        .guest-clickable-chip:hover {
          border-color: var(--color-primary) !important;
          background-color: var(--color-bg, #f3f4f6) !important;
          transform: translateY(-1px);
        }
        .guest-clickable-chip:active {
          transform: scale(0.98);
        }
        .guest-reset-filters-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          width: 100%;
          padding-top: 0.25rem;
          flex-wrap: wrap;
        }
        .guest-active-filters-tags {
          display: flex;
          align-items: center;
          gap: 0.35rem;
          flex-wrap: wrap;
        }
        .guest-active-filter-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          font-family: var(--font-mono);
          font-size: 0.65rem;
          font-weight: 700;
          background-color: var(--color-bg);
          border: 1px solid var(--color-muted);
          color: var(--color-text);
          padding: 0.2rem 0.45rem;
          border-radius: 9999px;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .guest-active-filter-badge:hover {
          border-color: var(--color-red);
          color: var(--color-red);
          background-color: var(--color-red-muted, #fee2e2);
        }
        .guest-reset-filters-btn {
          font-family: var(--font-mono);
          font-size: 0.72rem;
          font-weight: 700;
          background-color: var(--color-red-muted, #fee2e2);
          color: var(--color-red, #ef4444);
          border: 1px solid var(--color-red);
          border-radius: var(--border-radius-sm);
          padding: 0.45rem 0.75rem;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.35rem;
          transition: all 0.2s ease;
          white-space: nowrap;
          margin-left: auto;
        }
        .guest-reset-filters-btn:hover {
          background-color: var(--color-red);
          color: #ffffff;
        }
        @media (max-width: 640px) {
          .catering-desktop-pills {
            display: none !important;
          }
          .catering-mobile-dropdowns {
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 0.5rem !important;
            padding-top: 0.25rem !important;
          }
          .guest-reset-filters-row {
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 0.5rem !important;
          }
          .guest-reset-filters-btn {
            width: 100% !important;
            min-height: 40px !important;
            font-size: 0.75rem !important;
            margin-left: 0 !important;
          }
        }
        @media (max-width: 420px) {
          .catering-mobile-dropdowns {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>

      {/* Page Header Card [Consistent Monarch UX] */}
      <PageHeaderCard
        title="Guests & RSVPs"
        subtitle="Track invitations, RSVPs, meals, and table assignments."
        actions={
          <>
            <button
              type="button"
              className="s2v-header-btn s2v-header-btn-secondary"
              onClick={exportToCSV}
              title="Export CSV"
            >
              <Download size={14} />
              <span>CSV</span>
            </button>
            {onOpenPrintStudio && (
              <button
                type="button"
                className="s2v-header-btn s2v-header-btn-secondary"
                onClick={handlePrint}
                title="Print Guest Registry"
              >
                <Printer size={14} />
                <span>PRINT</span>
              </button>
            )}
            <button
              type="button"
              className="s2v-header-btn s2v-header-btn-primary"
              onClick={startAdd}
              disabled={isSyncing}
              title="Add New Guest"
            >
              <Plus size={14} />
              <span>ADD GUEST</span>
            </button>
          </>
        }
      />

      {/* RSVP Stats KPI Metric Strip & Collapsible Catering Filters Banner */}
      {(() => {
        const summary = calculateRelationalCateringSummary(guests, []);
        const totalGuests = guests.length;
        const attendingPct = totalGuests > 0 ? Math.round((summary.attendingCount / totalGuests) * 100) : 0;
        const pendingPct = totalGuests > 0 ? Math.round((summary.pendingCount / totalGuests) * 100) : 0;
        const declinedPct = totalGuests > 0 ? Math.round((summary.declinedCount / totalGuests) * 100) : 0;

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', margin: '0.5rem 0' }}>
            {/* Monarch 4-Tile Hero Metric Strip */}
            <PageMetricStrip
              metrics={[
                {
                  id: 'attending',
                  label: 'CONFIRMED ATTENDING',
                  value: summary.attendingCount,
                  subtext: `${attendingPct}% of invited guests`,
                  statusBadge: rsvpFilters.length === 1 && rsvpFilters[0] === 'Attending' ? 'ACTIVE' : `${attendingPct}%`,
                  statusColor: 'green',
                  progress: attendingPct,
                  onClick: () => setRsvpFilters(prev => prev.length === 1 && prev[0] === 'Attending' ? [] : ['Attending']),
                  isActive: rsvpFilters.length === 1 && rsvpFilters[0] === 'Attending',
                  tooltip: 'Click to filter list by Confirmed Attending guests',
                },
                {
                  id: 'pending',
                  label: 'PENDING RESPONSES',
                  value: summary.pendingCount,
                  subtext: `${pendingPct}% awaiting reply`,
                  statusBadge: rsvpFilters.length === 1 && rsvpFilters[0] === 'No Response' ? 'ACTIVE' : `${pendingPct}%`,
                  statusColor: 'amber',
                  progress: pendingPct,
                  onClick: () => setRsvpFilters(prev => prev.length === 1 && prev[0] === 'No Response' ? [] : ['No Response']),
                  isActive: rsvpFilters.length === 1 && rsvpFilters[0] === 'No Response',
                  tooltip: 'Click to filter list by Pending RSVP guests',
                },
                {
                  id: 'declined',
                  label: 'DECLINED REGRETS',
                  value: summary.declinedCount,
                  subtext: `${declinedPct}% declined`,
                  statusBadge: rsvpFilters.length === 1 && rsvpFilters[0] === 'Declined' ? 'ACTIVE' : undefined,
                  statusColor: 'red',
                  progress: declinedPct,
                  onClick: () => setRsvpFilters(prev => prev.length === 1 && prev[0] === 'Declined' ? [] : ['Declined']),
                  isActive: rsvpFilters.length === 1 && rsvpFilters[0] === 'Declined',
                  tooltip: 'Click to filter list by Declined guests',
                },
                {
                  id: 'total',
                  label: 'TOTAL INVITED',
                  value: totalGuests,
                  subtext: rsvpFilters.length > 0 ? 'Click to show all' : 'Complete guest list',
                  statusBadge: rsvpFilters.length === 0 ? 'SHOWING ALL' : 'ALL GUESTS',
                  statusColor: 'blue',
                  onClick: () => setRsvpFilters([]),
                  isActive: rsvpFilters.length === 0,
                  tooltip: 'Click to reset filter and show all guests',
                },
              ]}
            />

            {/* Collapsible Catering Filters Banner */}
            <div style={{
              backgroundColor: 'var(--color-surface, #ffffff)',
              border: '1px solid var(--color-muted)',
              borderRadius: 'var(--border-radius-md)',
              padding: isCateringCollapsed ? '0.75rem 1.25rem' : '1rem 1.25rem',
              display: 'flex',
              flexDirection: 'column',
              gap: isCateringCollapsed ? '0' : '0.75rem',
              transition: 'all 0.25s ease',
            }}>
              <div 
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                onClick={() => setIsCateringCollapsed(!isCateringCollapsed)}
                title={isCateringCollapsed ? "Click to expand Catering Filters" : "Click to collapse Catering Filters"}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <Utensils size={18} style={{ color: 'var(--color-primary)' }} />
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 700, color: 'var(--color-text)' }}>
                    CATERING FILTERS
                  </span>
                  {(selectedMealFilters.length > 0 || selectedDietFilters.length > 0) && (
                    <span style={{
                      backgroundColor: 'var(--color-primary)',
                      color: 'var(--color-on-primary, #ffffff)',
                      fontSize: '0.65rem',
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 700,
                      padding: '0.1rem 0.45rem',
                      borderRadius: '10px',
                    }}>
                      {selectedMealFilters.length + selectedDietFilters.length} Active (OR)
                    </span>
                  )}
                  <span style={{ fontSize: '0.7rem', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)' }}>
                    ({summary.mealChoiceBreakdown.reduce((acc, m) => acc + m.count, 0)} meals selected • {summary.dietaryBreakdown.reduce((acc, d) => acc + d.count, 0)} dietary tags)
                  </span>
                </div>
                
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setIsCateringCollapsed(!isCateringCollapsed); }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--color-muted)',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    padding: '2px',
                  }}
                >
                  {isCateringCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                </button>
              </div>

              {/* Collapsible Content Body */}
              {!isCateringCollapsed && (
                <>
                  {/* Desktop View: Interactive Metric Breakdown Pills */}
                  <div className="catering-desktop-pills">
                    {/* Meal Choice Breakdown Pills [GUEST-5] */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', paddingTop: '0.25rem' }}>
                      <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--color-muted)', fontWeight: 600 }}>
                        MEAL TOTALS:
                      </span>
                      {summary.mealChoiceBreakdown.length === 0 ? (
                        <span style={{ fontSize: '0.75rem', color: 'var(--color-muted)' }}>No meal choices selected yet</span>
                      ) : (
                        summary.mealChoiceBreakdown.map((item, idx) => {
                          const isSelected = selectedMealFilters.some(m => m.toLowerCase() === item.meal.toLowerCase());
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => toggleMealFilter(item.meal)}
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                backgroundColor: isSelected ? 'var(--color-primary)' : 'var(--color-bg, #f9fafb)',
                                color: isSelected ? 'var(--color-on-primary, #ffffff)' : 'var(--color-text)',
                                border: isSelected ? '2px solid var(--color-primary)' : '1px solid var(--color-muted)',
                                borderRadius: '4px',
                                padding: '0.2rem 0.55rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.35rem',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: isSelected ? '0 2px 4px rgba(0,0,0,0.15)' : 'none',
                              }}
                              title={`Click to toggle filter for ${item.meal} (Inclusive OR)`}
                            >
                              <span>{item.icon}</span>
                              <span>{item.meal}:</span>
                              <strong style={{ color: isSelected ? '#ffffff' : 'var(--color-primary)' }}>{item.count}</strong>
                              {isSelected && <Check size={11} style={{ marginLeft: '2px' }} />}
                            </button>
                          );
                        })
                      )}
                    </div>

                    {/* Dedicated Dietary Restrictions Row [GUEST-5] */}
                    {summary.dietaryBreakdown.length > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', paddingTop: '0.25rem', borderTop: '1px dashed var(--color-muted)' }}>
                        <span style={{ fontSize: '0.7rem', fontFamily: 'var(--font-mono)', color: 'var(--color-muted)', fontWeight: 600 }}>
                          DIETARY RESTRICTIONS:
                        </span>

                        {/* ANY RESTRICTION QUICK FILTER */}
                        {(() => {
                          const isAnySelected = selectedDietFilters.includes('HAS_DIET');
                          const totalDietCount = summary.dietaryBreakdown.reduce((acc, d) => acc + d.count, 0);
                          return (
                            <button
                              type="button"
                              onClick={() => toggleDietFilter('HAS_DIET')}
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                backgroundColor: isAnySelected ? 'var(--color-red)' : 'rgba(239,68,68,0.1)',
                                color: isAnySelected ? '#ffffff' : 'var(--color-red)',
                                border: isAnySelected ? '2px solid var(--color-red)' : '1px solid #ef4444',
                                borderRadius: '4px',
                                padding: '0.2rem 0.55rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.35rem',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: isAnySelected ? '0 2px 4px rgba(239,68,68,0.25)' : 'none',
                              }}
                              title="Click to view all guests with any dietary restriction"
                            >
                              <AlertTriangle size={13} />
                              <span>ANY RESTRICTION:</span>
                              <strong style={{ color: isAnySelected ? '#ffffff' : 'var(--color-red)' }}>{totalDietCount}</strong>
                              {isAnySelected && <Check size={11} style={{ marginLeft: '2px' }} />}
                            </button>
                          );
                        })()}

                        {/* Individual Dietary Restriction Quick Filters */}
                        {summary.dietaryBreakdown.map((item, idx) => {
                          const isSelected = selectedDietFilters.some(d => d.toLowerCase() === item.restriction.toLowerCase());
                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => toggleDietFilter(item.restriction)}
                              style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.75rem',
                                fontWeight: 700,
                                backgroundColor: isSelected ? 'var(--color-red)' : 'rgba(239,68,68,0.1)',
                                color: isSelected ? '#ffffff' : 'var(--color-red)',
                                border: isSelected ? '2px solid var(--color-red)' : '1px solid #ef4444',
                                borderRadius: '4px',
                                padding: '0.2rem 0.55rem',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.35rem',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                boxShadow: isSelected ? '0 2px 4px rgba(239,68,68,0.25)' : 'none',
                              }}
                              title={`Click to toggle filter for ${item.restriction} (Inclusive OR)`}
                            >
                              <AlertTriangle size={13} />
                              <span>{item.restriction.toUpperCase()}:</span>
                              <strong style={{ color: isSelected ? '#ffffff' : 'var(--color-red)' }}>{item.count}</strong>
                              {isSelected && <Check size={11} style={{ marginLeft: '2px' }} />}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Mobile View: Compact Dropdown Filters */}
                  <div className="catering-mobile-dropdowns">
                    <div className="catering-dropdown-container">
                      <label className="catering-dropdown-label">
                        <Utensils size={12} style={{ color: 'var(--color-primary)' }} /> MEAL FILTER
                      </label>
                      <select
                        value={selectedMealFilters.length === 1 ? selectedMealFilters[0] : selectedMealFilters.length > 1 ? '__MULTI__' : 'All'}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'All') setSelectedMealFilters([]);
                          else if (val !== '__MULTI__') setSelectedMealFilters([val]);
                        }}
                        className="catering-mobile-select"
                        title="Filter guests by meal choice"
                      >
                        <option value="All">ALL MEALS ({summary.mealChoiceBreakdown.reduce((acc, m) => acc + m.count, 0)})</option>
                        {selectedMealFilters.length > 1 && (
                          <option value="__MULTI__">✓ {selectedMealFilters.length} MEALS SELECTED (OR)</option>
                        )}
                        {summary.mealChoiceBreakdown.map((item, idx) => (
                          <option key={idx} value={item.meal}>
                            {selectedMealFilters.some(m => m.toLowerCase() === item.meal.toLowerCase()) ? '✓ ' : ''}{item.meal} ({item.count})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="catering-dropdown-container">
                      <label className="catering-dropdown-label">
                        <AlertTriangle size={12} style={{ color: 'var(--color-red)' }} /> DIETARY RESTRICTIONS
                      </label>
                      <select
                        value={selectedDietFilters.includes('HAS_DIET') ? 'HAS_DIET' : selectedDietFilters.length === 1 ? selectedDietFilters[0] : selectedDietFilters.length > 1 ? '__MULTI__' : 'All'}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val === 'All') setSelectedDietFilters([]);
                          else if (val === 'HAS_DIET') setSelectedDietFilters(['HAS_DIET']);
                          else if (val !== '__MULTI__') setSelectedDietFilters([val]);
                        }}
                        className="catering-mobile-select"
                        title="Filter guests by dietary restriction"
                      >
                        <option value="All">ALL DIETARY ({summary.dietaryBreakdown.reduce((acc, d) => acc + d.count, 0)})</option>
                        {selectedDietFilters.length > 1 && !selectedDietFilters.includes('HAS_DIET') && (
                          <option value="__MULTI__">✓ {selectedDietFilters.length} RESTRICTIONS SELECTED (OR)</option>
                        )}
                        {summary.dietaryBreakdown.length > 0 && (
                          <option value="HAS_DIET">ANY RESTRICTION ({summary.dietaryBreakdown.reduce((acc, d) => acc + d.count, 0)})</option>
                        )}
                        {summary.dietaryBreakdown.map((item, idx) => (
                          <option key={idx} value={item.restriction}>
                            {selectedDietFilters.some(d => d.toLowerCase() === item.restriction.toLowerCase()) ? '✓ ' : ''}⚠️ {item.restriction.toUpperCase()} ({item.count})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        );
      })()}

      {/* Filter and Search Bar with Grouping Mode Selector above */}
      <div style={styles.filterBar}>
        {/* Grouping Mode Selector (ALL | SEATING | GROUPS) & Cards / List Layout Toggle Row */}
        <div className="guest-grouping-selector-bar">
          <div className="guest-grouping-left">
            <span className="guest-grouping-label">GROUPING VIEW:</span>
            <div className="guest-view-toggle">
              <button
                type="button"
                style={{
                  backgroundColor: groupingMode === 'all' ? 'var(--color-primary)' : 'transparent',
                  color: groupingMode === 'all' ? 'var(--color-on-primary)' : 'var(--color-muted)'
                }}
                onClick={() => setGroupingMode('all')}
                title="All Guests View"
              >
                <Grid size={13} style={{ marginRight: '0.2rem' }} /> ALL GUESTS
              </button>
              <button
                type="button"
                style={{
                  backgroundColor: groupingMode === 'seating' ? 'var(--color-primary)' : 'transparent',
                  color: groupingMode === 'seating' ? 'var(--color-on-primary)' : 'var(--color-muted)'
                }}
                onClick={() => setGroupingMode('seating')}
                title="Seating Chart Grouping View"
              >
                <Utensils size={13} style={{ marginRight: '0.2rem' }} /> BY SEATING TABLE
              </button>
              <button
                type="button"
                style={{
                  backgroundColor: groupingMode === 'party' ? 'var(--color-primary)' : 'transparent',
                  color: groupingMode === 'party' ? 'var(--color-on-primary)' : 'var(--color-muted)'
                }}
                onClick={() => setGroupingMode('party')}
                title="Party Grouping View"
              >
                <Users size={13} style={{ marginRight: '0.2rem' }} /> BY PARTY GROUP
              </button>
            </div>
          </div>

          {/* Cards & List Layout Toggle in the same row [GUEST-6] */}
          <div className="guest-layout-right">
            <span className="guest-grouping-label">VIEW:</span>
            <div className="guest-view-toggle">
              <button
                type="button"
                style={{
                  backgroundColor: layoutMode === 'cards' ? 'var(--color-primary)' : 'transparent',
                  color: layoutMode === 'cards' ? 'var(--color-on-primary)' : 'var(--color-muted)'
                }}
                onClick={() => setLayoutMode('cards')}
                title="Card Grid Cards Layout"
              >
                <Grid size={13} style={{ marginRight: '0.2rem' }} /> CARDS
              </button>
              <button
                type="button"
                style={{
                  backgroundColor: layoutMode === 'list' ? 'var(--color-primary)' : 'transparent',
                  color: layoutMode === 'list' ? 'var(--color-on-primary)' : 'var(--color-muted)'
                }}
                onClick={() => setLayoutMode('list')}
                title="Compact Desktop List Rows Layout [GUEST-6]"
              >
                <List size={13} style={{ marginRight: '0.2rem' }} /> LIST
              </button>
            </div>
          </div>
        </div>

        <PageSearchInput
          placeholder="Search guests by name, email, diet, or table..."
          value={searchTerm}
          onChange={setSearchTerm}
          resultCount={filteredGuests.length}
        />
        
        <div style={styles.filtersGroup}>
          <MultiSelectFilter
            allLabel="All RSVPs"
            selected={rsvpFilters}
            onChange={setRsvpFilters}
            options={[
              { value: 'No Response', label: 'Pending / No Response', count: guests.filter(g => !g.rsvpStatus || g.rsvpStatus === 'Pending' || g.rsvpStatus === 'No Response').length, dotColor: '#D97706' },
              { value: 'Attending', label: 'Attending', count: guests.filter(g => g.rsvpStatus === 'Attending').length, dotColor: '#059669' },
              { value: 'Declined', label: 'Declined', count: guests.filter(g => g.rsvpStatus === 'Declined').length, dotColor: '#EF4444' },
            ]}
          />

          <MultiSelectFilter
            allLabel="All Groups"
            selected={groupFilters}
            onChange={setGroupFilters}
            options={groups.map(grp => ({
              value: grp,
              label: grp,
              count: guests.filter(g => g.partyGroup === grp).length,
            }))}
          />
        </div>

        {/* Dedicated Reset Filters Row on its own row to prevent mobile bleeding */}
        {(selectedMealFilters.length > 0 || selectedDietFilters.length > 0 || rsvpFilters.length > 0 || groupFilters.length > 0 || searchTerm.trim() !== '') && (
          <div className="guest-reset-filters-row">
            <div className="guest-active-filters-tags">
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.68rem', color: 'var(--color-muted)', fontWeight: 700 }}>
                ACTIVE FILTERS:
              </span>
              {rsvpFilters.map((rf) => (
                <span key={`rsvp-${rf}`} className="guest-active-filter-badge" onClick={() => setRsvpFilters(prev => prev.filter(v => v !== rf))} title={`Click to remove ${rf} filter`}>
                  RSVP: {rf.toUpperCase()} <X size={10} />
                </span>
              ))}
              {groupFilters.map((gf) => (
                <span key={`grp-${gf}`} className="guest-active-filter-badge" onClick={() => setGroupFilters(prev => prev.filter(v => v !== gf))} title={`Click to remove ${gf} filter`}>
                  GROUP: {gf} <X size={10} />
                </span>
              ))}
              {selectedMealFilters.map((meal, idx) => (
                <span 
                  key={`meal-${idx}`} 
                  className="guest-active-filter-badge" 
                  onClick={() => toggleMealFilter(meal)} 
                  title={`Click to remove ${meal} filter`}
                >
                  MEAL: {meal} <X size={10} />
                </span>
              ))}
              {selectedDietFilters.includes('HAS_DIET') && (
                <span 
                  className="guest-active-filter-badge" 
                  onClick={() => toggleDietFilter('HAS_DIET')} 
                  title="Click to remove Any Restriction filter"
                  style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: 'var(--color-red)', color: 'var(--color-red)' }}
                >
                  DIET: ANY RESTRICTION <X size={10} />
                </span>
              )}
              {selectedDietFilters.filter(d => d !== 'HAS_DIET').map((diet, idx) => (
                <span 
                  key={`diet-${idx}`} 
                  className="guest-active-filter-badge" 
                  onClick={() => toggleDietFilter(diet)} 
                  title={`Click to remove ${diet} filter`}
                  style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', borderColor: 'var(--color-red)', color: 'var(--color-red)' }}
                >
                  DIET: {diet.toUpperCase()} <X size={10} />
                </span>
              ))}
              {searchTerm.trim() !== '' && (
                <span className="guest-active-filter-badge" onClick={() => setSearchTerm('')} title="Click to clear Search">
                  SEARCH: "{searchTerm}" <X size={10} />
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setSelectedMealFilters([]);
                setSelectedDietFilters([]);
                setRsvpFilters([]);
                setGroupFilters([]);
                setSearchTerm('');
              }}
              className="guest-reset-filters-btn"
              title="Clear all active search and filter constraints"
            >
              <X size={13} /> RESET FILTERS
            </button>
          </div>
        )}
      </div>

      {/* Stats Counter & Desktop Add Guest Action Bar */}
      <div className="guest-stats-action-bar" style={styles.statsBar}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flexWrap: 'wrap' }}>
          <span>FOUND: <strong>{filteredGuests.length}</strong> GUESTS</span>
          <span style={{ color: 'var(--color-muted)' }}>
            ATTENDING: <strong>{guests.filter(g => g.rsvpStatus === 'Attending').length}</strong> | 
            DECLINED: <strong>{guests.filter(g => g.rsvpStatus === 'Declined').length}</strong> | 
            PENDING: <strong>{guests.filter(g => g.rsvpStatus === 'No Response').length}</strong>
          </span>
        </div>
        <div className="guest-add-row">
          <button
            style={{ ...styles.addButton, ...styles.guestAddBtn }}
            className="guest-add-btn"
            onClick={startAdd}
            disabled={isSyncing}
            title="Add New Guest Invitation"
          >
            <Plus size={15} style={{ marginRight: '0.35rem' }} /> ADD GUEST
          </button>
        </div>
      </div>

      {/* View Content (ALL | SEATING | GROUPS crossed with CARDS | LIST layout) */}
      {groupingMode === 'all' && (
        layoutMode === 'cards' ? (
          <div style={styles.grid}>
            {filteredGuests.map(guest => renderGuestCard(guest))}
            {filteredGuests.length === 0 && (
              <div style={styles.emptyState}>No guests found matching filters.</div>
            )}
          </div>
        ) : (
          renderGuestListTable(filteredGuests)
        )
      )}

      {groupingMode === 'seating' && (
        <div style={styles.clustersContainer}>
          {tableKeys.map(table => {
            const tableGuests = tableGroupsMap[table];
            const attendingCount = tableGuests.filter(g => g.rsvpStatus === 'Attending').length;
            const isUnassigned = table === 'Unassigned';

            return (
              <div key={table} style={{
                ...styles.clusterCard,
                borderColor: isUnassigned ? 'var(--color-red)' : 'var(--color-muted)',
                backgroundColor: isUnassigned ? 'var(--color-red-muted)' : 'var(--color-bg)'
              }}>
                <div style={styles.clusterHeader}>
                  <div style={styles.clusterTitleRow}>
                    <Utensils size={18} style={{ color: isUnassigned ? 'var(--color-red)' : 'var(--color-primary)' }} />
                    <h3 style={{ ...styles.clusterTitle, color: isUnassigned ? 'var(--color-red)' : 'var(--color-primary)' }}>
                      {isUnassigned ? 'UNASSIGNED SEATING' : getTableDisplayName(table).toUpperCase()}
                    </h3>
                    {isUnassigned && (
                      <span style={styles.unassignedBadge}>
                        <AlertTriangle size={11} style={{ marginRight: '0.2rem' }} /> {tableGuests.length} NEED TABLES
                      </span>
                    )}
                  </div>
                  <div style={styles.clusterMeta}>
                    <span>{tableGuests.length} Guests ({attendingCount} Attending)</span>
                  </div>
                </div>

                {layoutMode === 'cards' ? (
                  <div style={styles.grid}>
                    {tableGuests.map(guest => renderGuestCard(guest))}
                  </div>
                ) : (
                  renderGuestListTable(tableGuests)
                )}
              </div>
            );
          })}
          {tableKeys.length === 0 && (
            <div style={styles.emptyState}>No guests found matching filters.</div>
          )}
        </div>
      )}

      {groupingMode === 'party' && (
        <div style={styles.clustersContainer}>
          {partyKeys.map(party => {
            const partyGuests = partyGroupsMap[party];
            const attendingCount = partyGuests.filter(g => g.rsvpStatus === 'Attending').length;

            return (
              <div key={party} style={styles.clusterCard}>
                <div style={styles.clusterHeader}>
                  <div style={styles.clusterTitleRow}>
                    <Tag size={18} style={{ color: 'var(--color-primary)' }} />
                    <h3 style={styles.clusterTitle}>{party.toUpperCase()}</h3>
                  </div>
                  <div style={styles.clusterMeta}>
                    <span>{partyGuests.length} Guests ({attendingCount} Attending)</span>
                  </div>
                </div>

                {layoutMode === 'cards' ? (
                  <div style={styles.grid}>
                    {partyGuests.map(guest => renderGuestCard(guest))}
                  </div>
                ) : (
                  renderGuestListTable(partyGuests)
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Slide-Over Guest Inspector [Monarch UX] */}
      <SlideOverDrawer
        isOpen={Boolean(editingGuest || isAdding)}
        onClose={() => { setEditingGuest(null); setIsAdding(false); }}
        title={isAdding ? 'Add New Guest' : `${formState.firstName || ''} ${formState.lastName || ''}`}
        subtitle={editingGuest ? `${formState.partyGroup || 'Individual Guest'} · ${formState.rsvpStatus || 'No Response'}` : 'New wedding guest record'}
        badge="GUEST INSPECTOR"
        badgeColor="#0284C7"
        hasPrevious={currentGuestIndex > 0}
        hasNext={currentGuestIndex >= 0 && currentGuestIndex < filteredGuests.length - 1}
        onPrevious={() => handleNavigateAdjacentGuest(-1)}
        onNext={() => handleNavigateAdjacentGuest(1)}
        width="520px"
        footer={
          (() => {
            const isGuestFormValid = Boolean(
              (formState.firstName || '').trim() && (formState.lastName || '').trim()
            );
            const isDisabled = !isGuestFormValid || Boolean(isSyncing);
            return (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '0.75rem' }}>
                <button 
                  type="button" 
                  style={styles.cancelBtn} 
                  onClick={() => { setEditingGuest(null); setIsAdding(false); }}
                >
                  CANCEL
                </button>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {isAdding && (
                    <button
                      type="button"
                      style={{
                        ...styles.saveBtn,
                        backgroundColor: 'transparent',
                        color: isDisabled ? 'var(--color-muted, #94A3B8)' : 'var(--color-primary, #0F172A)',
                        border: `1px solid ${isDisabled ? 'var(--color-border, #CBD5E1)' : 'var(--color-primary, #0F172A)'}`,
                        opacity: isDisabled ? 0.45 : 1,
                        cursor: isDisabled ? 'not-allowed' : 'pointer',
                      }}
                      disabled={isDisabled}
                      title={!isGuestFormValid ? 'Enter First Name and Last Name to enable saving' : undefined}
                      onClick={(e) => saveGuest(e as any, true)}
                    >
                      SAVE & ADD NEW
                    </button>
                  )}
                  <button
                    type="button"
                    style={{
                      ...styles.saveBtn,
                      backgroundColor: isDisabled ? 'var(--color-muted, #94A3B8)' : 'var(--color-primary)',
                      color: '#ffffff',
                      opacity: isDisabled ? 0.45 : 1,
                      cursor: isDisabled ? 'not-allowed' : 'pointer',
                    }}
                    disabled={isDisabled}
                    title={!isGuestFormValid ? 'Enter First Name and Last Name to enable saving' : undefined}
                    onClick={(e) => saveGuest(e as any)}
                  >
                    {isSyncing ? 'SAVING...' : (isAdding ? 'SAVE GUEST' : 'SAVE CHANGES')}
                  </button>
                </div>
              </div>
            );
          })()
        }
      >
        <form onSubmit={saveGuest} style={styles.form}>
          <div
            className="guest-form-content"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '0.9rem',
              padding: '1.1rem 1.25rem 2.5rem 1.25rem',
              overflowY: 'auto',
              flex: 1,
            }}
          >
            {/* Section 1: Guest Identity & Party Group */}
            <DrawerSection
              title="Guest Identity & Group"
              icon={<User size={13} style={{ color: 'var(--color-primary)' }} />}
            >
              <DrawerRow columns={2}>
                <DrawerField label="First Name" required>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Jane"
                    value={formState.firstName || ''}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    style={styles.input}
                  />
                </DrawerField>

                <DrawerField label="Last Name" required>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Doe"
                    value={formState.lastName || ''}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    style={styles.input}
                  />
                </DrawerField>
              </DrawerRow>

              <DrawerRow columns={2}>
                <DrawerField label="Party Group" hint="Family or Circle">
                  <input
                    type="text"
                    list="party-group-options"
                    value={formState.partyGroup || ''}
                    placeholder="Select or type group..."
                    onChange={(e) => handleInputChange('partyGroup', e.target.value)}
                    style={styles.input}
                  />
                  <datalist id="party-group-options">
                    {groups.map(grp => (
                      <option key={grp} value={grp} />
                    ))}
                    <option value={`${p1} Family`} />
                    <option value={`${p2} Family`} />
                    <option value="Wedding Party" />
                    <option value="Mutual Friends" />
                    <option value="Co-Workers" />
                  </datalist>
                </DrawerField>

                <DrawerField label="Age Category">
                  <select
                    value={formState.ageCategory || 'Adult'}
                    onChange={(e) => handleInputChange('ageCategory', e.target.value)}
                    style={styles.select}
                  >
                    <option value="Adult">Adult</option>
                    <option value="Youth">Youth</option>
                    <option value="Child">Child</option>
                    <option value="Infant">Infant</option>
                    <option value="Vendor">Vendor</option>
                  </select>
                </DrawerField>
              </DrawerRow>
            </DrawerSection>

            {/* Section 2: Attendance & RSVP */}
            <DrawerSection
              title="Attendance & RSVP"
              icon={<CheckCircle2 size={13} style={{ color: formState.rsvpStatus === 'Attending' ? '#10B981' : (formState.rsvpStatus === 'Declined' ? '#EF4444' : '#F59E0B') }} />}
            >
              <DrawerField label="RSVP Response Status">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem', width: '100%' }}>
                  {[
                    { value: 'No Response', label: 'Pending', icon: '⏳', color: '#F59E0B', bg: 'rgba(245, 158, 11, 0.08)', border: '#F59E0B' },
                    { value: 'Attending', label: 'Attending', icon: '✅', color: '#10B981', bg: 'rgba(16, 185, 129, 0.08)', border: '#10B981' },
                    { value: 'Declined', label: 'Declined', icon: '❌', color: '#EF4444', bg: 'rgba(239, 68, 68, 0.08)', border: '#EF4444' },
                  ].map((opt) => {
                    const isSelected = (formState.rsvpStatus || 'No Response') === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleInputChange('rsvpStatus', opt.value)}
                        style={{
                          minHeight: '46px',
                          padding: '0.5rem 0.35rem',
                          borderRadius: 'var(--border-radius-sm, 6px)',
                          border: isSelected ? `2px solid ${opt.border}` : '1px solid var(--color-border, #CBD5E1)',
                          backgroundColor: isSelected ? opt.bg : 'var(--color-surface, #FFFFFF)',
                          color: isSelected ? opt.color : 'var(--color-muted, #64748B)',
                          fontWeight: isSelected ? 700 : 500,
                          fontSize: '0.8rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '0.35rem',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                      >
                        <span>{opt.icon}</span>
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </DrawerField>
            </DrawerSection>

            {/* Section 3: Table & Seating Placement */}
            <DrawerSection
              title="Table & Seating Placement"
              icon={<Armchair size={13} style={{ color: '#0284C7' }} />}
            >
              {formState.rsvpStatus === 'Declined' ? (
                <div
                  style={{
                    padding: '0.75rem 0.85rem',
                    backgroundColor: 'var(--color-bg, #F8FAFC)',
                    border: '1px dashed var(--color-border, #CBD5E1)',
                    borderRadius: '6px',
                    fontSize: '0.78rem',
                    color: 'var(--color-muted, #64748B)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <span>Guest declined attendance — table and ceremony seating are not required.</span>
                </div>
              ) : (
                <DrawerRow columns={2}>
                  <DrawerField label="Reception Table" hint={existingTables.length ? `${existingTables.length} tables` : undefined}>
                    {existingTables.length > 0 ? (
                      <select
                        value={formState.tableAssignment || ''}
                        onChange={(e) => handleInputChange('tableAssignment', e.target.value)}
                        style={styles.select}
                      >
                        <option value="">Unassigned</option>
                        {existingTables.map(t => (
                          <option key={t.id} value={t.id}>{t.label}</option>
                        ))}
                      </select>
                    ) : (
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', padding: '0.625rem', backgroundColor: 'var(--color-bg)', border: '1px dashed var(--color-muted)', borderRadius: 'var(--border-radius-sm, 6px)' }}>
                        No tables set up yet. Go to <strong>Seating Chart</strong> to add tables.
                      </div>
                    )}
                  </DrawerField>

                  <DrawerField label="Ceremony Seating" hint="Row / Side / Aisle">
                    <input
                      type="text"
                      value={formState.ceremonySeating || ''}
                      onChange={(e) => handleInputChange('ceremonySeating', e.target.value)}
                      placeholder="e.g. Row 1 - Left Aisle"
                      style={styles.input}
                    />
                  </DrawerField>
                </DrawerRow>
              )}
            </DrawerSection>

            {/* Section 4: Catering & Dietary */}
            <DrawerSection
              title="Catering & Dietary"
              icon={<Utensils size={13} style={{ color: '#10B981' }} />}
            >
              {formState.rsvpStatus === 'Declined' ? (
                <div
                  style={{
                    padding: '0.75rem 0.85rem',
                    backgroundColor: 'var(--color-bg, #F8FAFC)',
                    border: '1px dashed var(--color-border, #CBD5E1)',
                    borderRadius: '6px',
                    fontSize: '0.78rem',
                    color: 'var(--color-muted, #64748B)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  <span>Guest declined attendance — catering and meal selections are omitted.</span>
                </div>
              ) : (
                <DrawerRow columns={2}>
                  <DrawerField label="Meal Selection">
                    <select
                      value={formState.mealChoice || 'Unassigned / Pending'}
                      onChange={(e) => handleInputChange('mealChoice', e.target.value)}
                      style={styles.select}
                    >
                      <option value="Unassigned / Pending">Unassigned / Pending</option>
                      {menuOptions.map((item) => (
                        <option key={item} value={item}>{item}</option>
                      ))}
                    </select>
                  </DrawerField>

                  <DrawerField label="Dietary Restrictions" hint="Allergies / Special Diets">
                    <input
                      type="text"
                      value={formState.dietaryRestrictions || ''}
                      placeholder="e.g. Vegetarian, Nut Allergy"
                      onChange={(e) => handleInputChange('dietaryRestrictions', e.target.value)}
                      style={styles.input}
                    />
                  </DrawerField>
                </DrawerRow>
              )}
            </DrawerSection>

            {/* Section 5: Contact Information */}
            <DrawerSection
              title="Contact Information"
              icon={<Mail size={13} style={{ color: '#6366F1' }} />}
            >
              <DrawerRow columns={2}>
                <DrawerField label="Email Address">
                  <input
                    type="email"
                    inputMode="email"
                    placeholder="guest@example.com"
                    value={formState.emailAddress || ''}
                    onChange={(e) => handleInputChange('emailAddress', e.target.value)}
                    style={styles.input}
                  />
                </DrawerField>

                <DrawerField label="Phone Number">
                  <input
                    type="tel"
                    inputMode="tel"
                    placeholder="(555) 000-0000"
                    value={formState.phoneNumber || ''}
                    onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                    style={styles.input}
                  />
                </DrawerField>
              </DrawerRow>

              <DrawerField label="Mailing Address" hint="For Invitations & Thank You Cards">
                <textarea
                  value={formState.mailingAddress || ''}
                  rows={2}
                  placeholder="Street Address, City, State, ZIP..."
                  onChange={(e) => handleInputChange('mailingAddress', e.target.value)}
                  style={styles.textarea}
                />
              </DrawerField>
            </DrawerSection>
          </div>
        </form>
      </SlideOverDrawer>

      {/* Mobile Floating Action Button (FAB) */}
      <MobileFAB onClick={startAdd} label="Add Guest" disabled={isSyncing} />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid var(--color-muted)',
    paddingBottom: '0.75rem',
  },
  title: {
    fontFamily: 'var(--font-serif)',
    fontSize: '1.5rem',
    color: 'var(--color-primary)',
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    flexWrap: 'wrap',
  },
  actionButtonGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  secondaryBtn: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.675rem',
    fontWeight: 600,
    backgroundColor: 'transparent',
    color: 'var(--color-primary)',
    border: '1px solid var(--color-primary)',
    borderRadius: 'var(--border-radius-sm)',
    padding: '0.4rem 0.6rem',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    transition: 'var(--transition-smooth)',
  },
  viewToggle: {
    display: 'flex',
    border: '1px solid var(--color-muted)',
    borderRadius: 'var(--border-radius-sm)',
    overflow: 'hidden',
  },
  toggleBtn: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.675rem',
    fontWeight: 600,
    border: 'none',
    padding: '0.4rem 0.6rem',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    transition: 'var(--transition-smooth)',
  },
  clustersContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    marginTop: '0.5rem',
  },
  clusterCard: {
    backgroundColor: 'var(--color-surface, #ffffff)',
    border: '1px solid var(--color-muted)',
    borderRadius: 'var(--border-radius-md)',
    padding: '1.25rem',
    boxShadow: 'var(--box-shadow-subtle)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  clusterHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid var(--color-muted)',
    paddingBottom: '0.75rem',
    flexWrap: 'wrap',
    gap: '0.5rem',
  },
  clusterTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  clusterTitle: {
    fontFamily: 'var(--font-serif)',
    fontSize: '1.25rem',
    fontWeight: 600,
    color: 'var(--color-primary)',
    margin: 0,
  },
  clusterMeta: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    color: 'var(--color-muted)',
    fontWeight: 600,
  },
  unassignedBadge: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.65rem',
    fontWeight: 700,
    backgroundColor: 'var(--color-red-muted)',
    color: 'var(--color-red)',
    padding: '0.2rem 0.5rem',
    borderRadius: 'var(--border-radius-sm)',
    display: 'inline-flex',
    alignItems: 'center',
  },
  addButton: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    fontWeight: 600,
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-on-primary)',
    border: 'none',
    borderRadius: 'var(--border-radius-sm)',
    padding: '0.5rem 0.75rem',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    transition: 'var(--transition-smooth)',
  },
  guestAddBtn: {
    padding: '0.45rem 1rem',
    fontSize: '0.78rem',
    fontWeight: 700,
    boxShadow: 'var(--box-shadow-subtle)',
    whiteSpace: 'nowrap',
  },
  filterBar: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  searchInput: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.875rem',
    padding: '0.75rem',
    border: '1px solid var(--color-muted)',
    borderRadius: 'var(--border-radius-sm)',
    backgroundColor: 'var(--color-input-bg, #ffffff)',
    color: 'var(--color-text)',
    width: '100%',
  },
  filtersGroup: {
    display: 'flex',
    gap: '0.5rem',
  },
  filterSelect: {
    flex: 1,
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    padding: '0.5rem',
    border: '1px solid var(--color-muted)',
    borderRadius: 'var(--border-radius-sm)',
    backgroundColor: 'var(--color-input-bg, #ffffff)',
    color: 'var(--color-text)',
    cursor: 'pointer',
  },
  statsBar: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.7rem',
    color: 'var(--color-muted)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    borderBottom: '1px dotted var(--color-muted)',
    paddingBottom: '0.5rem',
    gap: '0.5rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: '1rem',
    marginTop: '0.75rem',
  },
  card: {
    backgroundColor: 'var(--color-surface, #ffffff)',
    border: '1px solid var(--color-muted)',
    borderRadius: 'var(--border-radius-md)',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: 'var(--box-shadow-subtle)',
    position: 'relative',
    transition: 'var(--transition-smooth)',
    minWidth: 0,
    overflow: 'hidden',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem',
    gap: '0.5rem',
  },
  cardMeta: {
    display: 'flex',
    gap: '0.35rem',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  monoBadge: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.625rem',
    fontWeight: 700,
    backgroundColor: 'var(--color-bg-hover)',
    color: 'var(--color-text)',
    padding: '0.15rem 0.45rem',
    borderRadius: 'var(--border-radius-sm)',
    letterSpacing: '0.04em',
  },
  editBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--color-muted)',
    cursor: 'pointer',
    padding: '0.25rem',
    display: 'flex',
    alignItems: 'center',
    borderRadius: 'var(--border-radius-sm)',
    transition: 'color 0.15s ease',
  },
  cardName: {
    fontFamily: 'var(--font-serif)',
    fontSize: '1.3rem',
    color: 'var(--color-primary)',
    marginBottom: '0.5rem',
    fontWeight: '700',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  contactRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.3rem',
    marginBottom: '0.75rem',
    paddingBottom: '0.5rem',
    borderBottom: '1px dotted var(--color-border)',
  },
  contactItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.45rem',
    fontSize: '0.78rem',
    fontFamily: 'var(--font-mono)',
    color: 'var(--color-muted)',
    textDecoration: 'none',
    minWidth: 0,
    overflow: 'hidden',
  },
  cardMetaGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
    gap: '0.5rem',
    marginBottom: '1rem',
  },
  metaChip: {
    backgroundColor: 'var(--color-bg-subtle, #f9fafb)',
    border: '1px solid var(--color-border, #e5e7eb)',
    borderRadius: 'var(--border-radius-sm)',
    padding: '0.4rem 0.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.15rem',
    minWidth: 0,
    overflow: 'hidden',
  },
  metaChipLabel: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.6rem',
    fontWeight: 700,
    letterSpacing: '0.05em',
    color: 'var(--color-muted)',
  },
  metaChipValue: {
    fontFamily: 'var(--font-sans)',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: 'var(--color-text)',
    display: 'flex',
    alignItems: 'center',
    minWidth: 0,
    overflow: 'hidden',
  },
  truncateText: {
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    display: 'inline-block',
    maxWidth: '100%',
  },
  icon: {
    color: 'var(--color-muted)',
    flexShrink: 0,
  },
  rsvpToggleSection: {
    marginTop: 'auto',
    borderTop: '1px dotted var(--color-muted)',
    paddingTop: '0.75rem',
  },
  rsvpLabel: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.65rem',
    color: 'var(--color-muted)',
    display: 'block',
    marginBottom: '0.375rem',
  },
  rsvpButtonGroup: {
    display: 'flex',
    gap: '0.25rem',
  },
  rsvpToggleBtn: {
    flex: 1,
    fontFamily: 'var(--font-mono)',
    fontSize: '0.65rem',
    fontWeight: 600,
    padding: '0.375rem 0',
    backgroundColor: 'transparent',
    border: '1px solid var(--color-muted)',
    borderRadius: 'var(--border-radius-sm)',
    color: 'var(--color-muted)',
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(13, 27, 42, 0.4)',
    backdropFilter: 'blur(2px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
    padding: '1rem',
  },
  modalContent: {
    backgroundColor: 'var(--color-bg)',
    border: '2px solid var(--color-primary)',
    borderRadius: 'var(--border-radius-lg)',
    width: '100%',
    maxWidth: '520px',
    maxHeight: '90vh',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
    overflow: 'hidden',
  },
  modalHeader: {
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-on-primary)',
    padding: '1rem 1.25rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexShrink: 0,
  },
  modalTitle: {
    fontFamily: 'var(--font-serif)',
    fontSize: '1.15rem',
    color: 'var(--color-on-primary)',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--color-on-primary)',
    cursor: 'pointer',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.875rem',
    padding: '1.25rem',
    overflowY: 'auto',
    flex: 1,
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  label: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.65rem',
    fontWeight: 600,
    color: 'var(--color-muted)',
  },
  input: {
    minHeight: '44px',
    padding: '0.625rem 0.75rem',
    border: '1px solid var(--color-border, #CBD5E1)',
    borderRadius: 'var(--border-radius-sm, 6px)',
    fontSize: '0.9rem',
    width: '100%',
    boxSizing: 'border-box',
    backgroundColor: 'var(--color-input-bg, #ffffff)',
    color: 'var(--color-text)',
  },
  select: {
    minHeight: '44px',
    padding: '0.625rem 0.75rem',
    border: '1px solid var(--color-border, #CBD5E1)',
    borderRadius: 'var(--border-radius-sm, 6px)',
    fontSize: '0.9rem',
    width: '100%',
    boxSizing: 'border-box',
    backgroundColor: 'var(--color-input-bg, #ffffff)',
    color: 'var(--color-text)',
  },
  textarea: {
    minHeight: '70px',
    padding: '0.625rem 0.75rem',
    border: '1px solid var(--color-border, #CBD5E1)',
    borderRadius: 'var(--border-radius-sm, 6px)',
    fontSize: '0.9rem',
    fontFamily: 'var(--font-sans)',
    width: '100%',
    boxSizing: 'border-box',
    backgroundColor: 'var(--color-input-bg, #ffffff)',
    color: 'var(--color-text)',
  },
  formActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.75rem',
    padding: '0.875rem 1.25rem',
    borderTop: '1px solid var(--color-muted)',
    backgroundColor: 'var(--color-bg)',
    flexShrink: 0,
    position: 'sticky',
    bottom: 0,
    zIndex: 10,
  },
  cancelBtn: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    padding: '0.5rem 1rem',
    backgroundColor: 'transparent',
    color: 'var(--color-muted)',
    border: '1px solid var(--color-muted)',
    borderRadius: 'var(--border-radius-sm)',
    cursor: 'pointer',
  },
  saveBtn: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    fontWeight: 600,
    padding: '0.5rem 1rem',
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-on-primary)',
    border: 'none',
    borderRadius: 'var(--border-radius-sm)',
    cursor: 'pointer',
  }
};

'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Vendor, BudgetItem, ExpenseItem } from '@/lib/sheets/types';
import { Plus, Edit2, X, Trash2, Grid, List, Mail, Phone, Link2, AlertCircle, Printer, Upload, CheckCircle2, FileText, ChevronDown, Check } from 'lucide-react';
import VendorShareLinkManager from '@/components/VendorShareLinkManager';
import MobileFAB from '@/components/MobileFAB';
import MultiSelectFilter from '@/components/vow/MultiSelectFilter';
import SlideOverDrawer from '@/components/vow/SlideOverDrawer';
import PageSearchInput from '@/components/PageSearchInput';
import PageHeaderCard from '@/components/vow/PageHeaderCard';
import PageMetricStrip from '@/components/vow/PageMetricStrip';
import { formatCurrency, getCurrencySymbol } from '@/lib/currency';
import { verifyActiveSession } from '@/lib/core/sessionCheck';

// Standard Wedding Budget & Vendor Categories aligned with Master Schema / SETTINGS
export const STANDARD_VENDOR_CATEGORIES = [
  'Venue & Catering',
  'Venue',
  'Catering',
  'Photography',
  'Videography',
  'Florals & Decor',
  'Attire & Beauty',
  'Music & Entertainment',
  'Stationery & Invitations',
  'Cake & Desserts',
  'Transportation',
  'Favors & Gifts',
  'Planner & Coordination',
  'Rings & Jewelry',
  'Rehearsal & Events',
  'Miscellaneous & Contingency',
];

interface VendorCategoryComboboxProps {
  value: string;
  onChange: (val: string) => void;
  categories: string[];
  inputStyle?: React.CSSProperties;
}

function VendorCategoryCombobox({
  value,
  onChange,
  categories,
  inputStyle,
}: VendorCategoryComboboxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(value || '');
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSearchTerm(value || '');
  }, [value]);

  useEffect(() => {
    const handlePointerDownOutside = (e: MouseEvent | TouchEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDownOutside);
    document.addEventListener('touchstart', handlePointerDownOutside);
    return () => {
      document.removeEventListener('mousedown', handlePointerDownOutside);
      document.removeEventListener('touchstart', handlePointerDownOutside);
    };
  }, []);

  const filteredCategories = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return categories;
    return categories.filter(c => c.toLowerCase().includes(term));
  }, [categories, searchTerm]);

  const hasExactMatch = categories.some(
    c => c.toLowerCase() === searchTerm.trim().toLowerCase()
  );

  return (
    <div ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <input
          style={{
            ...inputStyle,
            paddingRight: '2.2rem',
            width: '100%',
          }}
          value={searchTerm}
          onChange={(e) => {
            const nextVal = e.target.value;
            setSearchTerm(nextVal);
            onChange(nextVal);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Select category or type custom..."
          required
        />
        <button
          type="button"
          tabIndex={-1}
          onClick={() => setIsOpen(prev => !prev)}
          title="Toggle categories"
          style={{
            position: 'absolute',
            right: '0.6rem',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'none',
            border: 'none',
            color: 'var(--color-muted)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 0,
          }}
        >
          <ChevronDown size={16} />
        </button>
      </div>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            right: 0,
            zIndex: 100,
            maxHeight: '220px',
            overflowY: 'auto',
            backgroundColor: 'var(--color-surface, #1e1e24)',
            border: '1px solid var(--color-border)',
            borderRadius: '8px',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
            padding: '4px',
          }}
        >
          {filteredCategories.map((cat) => {
            const isSelected = cat.toLowerCase() === (value || '').toLowerCase();
            return (
              <div
                key={cat}
                onClick={() => {
                  onChange(cat);
                  setSearchTerm(cat);
                  setIsOpen(false);
                }}
                style={{
                  padding: '0.45rem 0.65rem',
                  fontSize: '0.82rem',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  backgroundColor: isSelected ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                  color: isSelected ? 'var(--color-primary, #e29578)' : 'var(--color-text)',
                  fontWeight: isSelected ? 600 : 400,
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = isSelected ? 'rgba(255, 255, 255, 0.08)' : 'transparent';
                }}
              >
                <span>{cat}</span>
                {isSelected && <Check size={14} />}
              </div>
            );
          })}

          {searchTerm.trim() && !hasExactMatch && (
            <div
              onClick={() => {
                onChange(searchTerm.trim());
                setIsOpen(false);
              }}
              style={{
                padding: '0.45rem 0.65rem',
                fontSize: '0.8rem',
                borderRadius: '6px',
                cursor: 'pointer',
                borderTop: filteredCategories.length > 0 ? '1px solid var(--color-border)' : 'none',
                marginTop: filteredCategories.length > 0 ? '4px' : 0,
                color: 'var(--color-primary, #e29578)',
                fontStyle: 'italic',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.06)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
              }}
            >
              + Use custom: &quot;{searchTerm.trim()}&quot;
            </div>
          )}
        </div>
      )}
    </div>
  );
}

interface VendorManagerProps {
  vendors: Vendor[];
  budget?: BudgetItem[];
  expenses?: ExpenseItem[];
  onUpdate: (updatedVendors: Vendor[]) => Promise<void>;
  onUpdateBudget?: (updatedBudget: BudgetItem[]) => Promise<void>;
  onUpdateExpenses?: (updatedExpenses: ExpenseItem[]) => Promise<void>;
  isSyncing: boolean;
  currency?: string;
  onOpenPrintStudio?: (template: 'place_cards' | 'table_cards' | 'timeline' | 'vendors') => void;
  spreadsheetId?: string;
  weddingName?: string;
  driveFolder?: string;
  onOpenShareModal?: () => void;
}

export default function VendorManager({
  vendors,
  budget = [],
  expenses = [],
  onUpdate,
  onUpdateBudget,
  onUpdateExpenses,
  isSyncing,
  currency = 'USD',
  onOpenPrintStudio,
  spreadsheetId,
  weddingName,
  driveFolder,
  onOpenShareModal
}: VendorManagerProps) {
  const [viewMode, setViewMode] = useState<'table' | 'card'>('card');
  const [editingItem, setEditingItem] = useState<Vendor | null>(null);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [vendorToDelete, setVendorToDelete] = useState<Vendor | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [formState, setFormState] = useState<Partial<Vendor>>({});
  const [isUploadingContract, setIsUploadingContract] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Search & Filtering state
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilters, setCategoryFilters] = useState<string[]>([]);
  const [paymentFilters, setPaymentFilters] = useState<string[]>([]);

  const currencySymbol = getCurrencySymbol(currency);

  const categories = Array.from(new Set(vendors.map(v => v.category).filter(Boolean)));

  // Category options aligned across budget categories, vendors, and expenses
  const categoryOptions = useMemo(() => {
    const fromBudget = budget.map(b => b.category).filter(Boolean);
    const fromVendors = vendors.map(v => v.category).filter(Boolean);
    const fromExpenses = (expenses || []).map(e => e.category).filter(Boolean);
    const set = new Set([...STANDARD_VENDOR_CATEGORIES, ...fromBudget, ...fromVendors, ...fromExpenses]);
    return Array.from(set).sort();
  }, [budget, vendors, expenses]);

  // Financial summary KPI metrics
  const financialSummary = React.useMemo(() => {
    return vendors.reduce(
      (acc, v) => {
        acc.totalContracts += v.totalContractValue || 0;
        acc.totalDeposits += v.depositPaid || 0;
        acc.totalOwing += v.balanceOwing || 0;
        return acc;
      },
      { totalContracts: 0, totalDeposits: 0, totalOwing: 0 }
    );
  }, [vendors]);

  // Due Date Reminder status calculation helper [VND-2]
  const getDueDateReminder = (dueDateStr?: string, balanceOwing: number = 0) => {
    if (!dueDateStr || balanceOwing <= 0) return null;
    const dueDate = new Date(dueDateStr);
    if (isNaN(dueDate.getTime())) return null;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const diffMs = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return { label: `OVERDUE (${Math.abs(diffDays)}d)`, isUrgent: true, days: diffDays };
    } else if (diffDays <= 30) {
      return { label: `DUE IN ${diffDays}d`, isUrgent: diffDays <= 7, days: diffDays };
    }
    return null;
  };

  const filteredVendors = vendors.filter(v => {
    const hasContent = Boolean(
      (v.vendorName && v.vendorName.trim() !== '') ||
      (v.contactName && v.contactName.trim() !== '') ||
      (v.category && v.category.trim() !== '') ||
      (v.emailAddress && v.emailAddress.trim() !== '') ||
      (v.phoneNumber && v.phoneNumber.trim() !== '') ||
      (v.totalContractValue && v.totalContractValue > 0)
    );
    if (!hasContent) return false;

    const matchesSearch = 
      (v.vendorName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (v.category || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (v.contactName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (v.emailAddress || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (v.phoneNumber || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory = categoryFilters.length === 0 || categoryFilters.some(c => (v.category || '').toLowerCase() === c.toLowerCase());

    const matchesPayment = 
      paymentFilters.length === 0 ? true :
      paymentFilters.some(pf => pf === 'Paid' ? v.balanceOwing <= 0 : v.balanceOwing > 0);

    return matchesSearch && matchesCategory && matchesPayment;
  });

  // Adjacent Vendor navigation for Slide-Over Inspector [Monarch UX]
  const currentVendorIndex = editingItem ? filteredVendors.findIndex(v => v.vendorId === editingItem.vendorId) : -1;
  const handleNavigateAdjacentVendor = (direction: number) => {
    if (currentVendorIndex === -1) return;
    const nextIdx = currentVendorIndex + direction;
    if (nextIdx >= 0 && nextIdx < filteredVendors.length) {
      const targetVendor = filteredVendors[nextIdx];
      const total = Number(targetVendor.totalContractValue) || 0;
      const deposit = Number(targetVendor.depositPaid) || 0;
      const calculatedBalance = Math.max(0, Math.round((total - deposit) * 100) / 100);
      setEditingItem(targetVendor);
      setEditingIndex(nextIdx);
      setFormState({
        ...targetVendor,
        balanceOwing: calculatedBalance,
      });
    }
  };

  const startAdd = async () => {
    if (!(await verifyActiveSession())) return;
    setFormState({
      category: '',
      vendorName: '',
      contactName: '',
      emailAddress: '',
      phoneNumber: '',
      totalContractValue: 0,
      depositPaid: 0,
      balanceOwing: 0,
      paymentDueDate: '',
      contractLink: '',
      staffMealsRequired: 'No',
    });
    setUploadError(null);
    setIsAdding(true);
    setEditingItem(null);
    setEditingIndex(null);
  };

  const startEdit = async (item: Vendor, index?: number) => {
    if (!(await verifyActiveSession())) return;
    const total = Number(item.totalContractValue) || 0;
    const deposit = Number(item.depositPaid) || 0;
    const calculatedBalance = Math.max(0, Math.round((total - deposit) * 100) / 100);
    setFormState({
      ...item,
      balanceOwing: calculatedBalance,
    });
    setEditingItem(item);
    const resolvedIndex = typeof index === 'number' && index >= 0 ? index : vendors.indexOf(item);
    setEditingIndex(resolvedIndex >= 0 ? resolvedIndex : null);
    setUploadError(null);
    setIsAdding(false);
  };

  const promptDeleteVendor = async (item: Vendor | null) => {
    if (!item) return;
    if (!(await verifyActiveSession())) return;
    setVendorToDelete(item);
  };

  const closeModal = () => {
    setIsAdding(false);
    setEditingItem(null);
    setEditingIndex(null);
    setUploadError(null);
    setFormState({});
  };

  const handleContractFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingContract(true);
    setUploadError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('vendorName', formState.vendorName || 'Vendor');
      formData.append('driveFolder', driveFolder || 'Sheet2Vow');
      if (spreadsheetId) formData.append('spreadsheetId', spreadsheetId);

      const token = typeof window !== 'undefined' ? localStorage.getItem('s2v_google_token') : null;
      if (token) formData.append('accessToken', token);

      const res = await fetch('/api/upload/contract', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success || !data.contractLink) {
        throw new Error(data.error || 'Failed to upload contract file to Google Drive.');
      }

      handleFormChange('contractLink', data.contractLink);
    } catch (err: any) {
      console.error('[Contract Upload Error]:', err);
      setUploadError(err?.message || 'Error uploading contract file to Google Drive.');
    } finally {
      setIsUploadingContract(false);
    }
  };

  const handleFormChange = (field: keyof Vendor, value: any) => {
    setFormState(prev => {
      const newState = { ...prev, [field]: value };
      
      // Auto-calculate balance owing in real-time when contract value or deposit changes
      if (field === 'totalContractValue' || field === 'depositPaid') {
        const total = field === 'totalContractValue' ? (Number(value) || 0) : (Number(prev.totalContractValue) || 0);
        const deposit = field === 'depositPaid' ? (Number(value) || 0) : (Number(prev.depositPaid) || 0);
        newState.balanceOwing = Math.max(0, Math.round((total - deposit) * 100) / 100);
      }
      
      return newState;
    });
  };

  const saveItem = async (e: React.FormEvent, continueAdding = false) => {
    e.preventDefault();
    if (isSyncing) return;

    let updatedVendors: Vendor[];
    let savedVendor: Vendor;

    const contractVal = Number(formState.totalContractValue) || 0;
    const depositVal = Number(formState.depositPaid) || 0;
    const calculatedBalance = Math.max(0, Math.round((contractVal - depositVal) * 100) / 100);

    if (isAdding) {
      const newItem: Vendor = {
        vendorId: `V${vendors.length + 1}`,
        vendorName: formState.vendorName || 'New Vendor',
        category: formState.category || 'General',
        contactName: formState.contactName || '',
        emailAddress: formState.emailAddress || '',
        phoneNumber: formState.phoneNumber || '',
        totalContractValue: contractVal,
        depositPaid: depositVal,
        balanceOwing: calculatedBalance,
        paymentDueDate: formState.paymentDueDate || '',
        contractLink: formState.contractLink || '',
        staffMealsRequired: formState.staffMealsRequired || 'No',
      };
      savedVendor = newItem;
      updatedVendors = [...vendors, newItem];
    } else {
      savedVendor = {
        ...(editingItem || {}),
        ...formState,
        totalContractValue: contractVal,
        depositPaid: depositVal,
        balanceOwing: calculatedBalance,
      } as Vendor;

      // Ensure vendorId is preserved or generated if blank
      if (!savedVendor.vendorId && savedVendor.vendorName) {
        savedVendor.vendorId = `V_${savedVendor.vendorName.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`;
      }

      // Match by editingIndex first, or by vendorId, or by exact item reference, or by vendorName
      const targetIndex = (editingIndex !== null && editingIndex >= 0 && editingIndex < vendors.length)
        ? editingIndex
        : vendors.findIndex(item => 
            (editingItem?.vendorId && item.vendorId === editingItem.vendorId) ||
            item === editingItem ||
            (editingItem?.vendorName && item.vendorName?.trim().toLowerCase() === editingItem.vendorName.trim().toLowerCase())
          );

      if (targetIndex >= 0) {
        updatedVendors = vendors.map((item, idx) => idx === targetIndex ? savedVendor : item);
      } else {
        updatedVendors = vendors.map(item => 
          (editingItem?.vendorId && item.vendorId === editingItem.vendorId) ? savedVendor : item
        );
      }
    }

    await onUpdate(updatedVendors);

    // Cross-tab Relational Sync: Category Budget Target Allocation [VND-BUDGET-SYNC]
    if (onUpdateBudget && savedVendor.category) {
      const targetCategoryClean = savedVendor.category.trim().toLowerCase();
      const existingCatIdx = budget.findIndex(b => (b.category || '').trim().toLowerCase() === targetCategoryClean);

      if (existingCatIdx === -1) {
        // Category does not exist in budget -> add category entry with Contract Value as estimatedCost
        const newBudgetItem: BudgetItem = {
          itemId: `item-v-b-${savedVendor.vendorId || Date.now()}`,
          category: savedVendor.category.trim(),
          estimatedCost: contractVal,
          actualCost: 0,
          amountPaid: 0,
          notes: `Target budget initialized from vendor ${savedVendor.vendorName || ''}`.trim(),
        };
        await onUpdateBudget([newBudgetItem, ...budget]);
      } else if (contractVal > 0 && (!budget[existingCatIdx].estimatedCost || budget[existingCatIdx].estimatedCost === 0)) {
        // Category exists with $0 budget allocation -> initialize with Contract Value
        const updatedBudgetItem: BudgetItem = {
          ...budget[existingCatIdx],
          estimatedCost: contractVal,
        };
        const updatedBudgetList = budget.map((b, idx) => idx === existingCatIdx ? updatedBudgetItem : b);
        await onUpdateBudget(updatedBudgetList);
      }
    }

    // Cross-tab Relational Sync: Deposit Paid as an Expense Item [VND-EXPENSE-SYNC]
    if (onUpdateExpenses && savedVendor.vendorId) {
      const depositExpenseItemId = `EXP-V-${savedVendor.vendorId}`;
      const existingExpenseIdx = expenses.findIndex(e =>
        e.itemId === depositExpenseItemId ||
        (Boolean(e.notes) && e.notes!.includes(savedVendor.vendorId) && e.notes!.includes('Vendor deposit'))
      );

      if (depositVal > 0) {
        const todayStr = new Date().toISOString().split('T')[0];
        const updatedExpenseItem: ExpenseItem = {
          itemId: existingExpenseIdx >= 0 ? expenses[existingExpenseIdx].itemId : depositExpenseItemId,
          description: `${savedVendor.vendorName} Deposit`,
          category: savedVendor.category || 'General',
          amount: depositVal,
          actualCost: depositVal,
          amountPaid: depositVal,
          paidBy: (existingExpenseIdx >= 0 && expenses[existingExpenseIdx].paidBy)
            ? expenses[existingExpenseIdx].paidBy
            : 'Couple',
          purchaseDate: (existingExpenseIdx >= 0 && expenses[existingExpenseIdx].purchaseDate)
            ? expenses[existingExpenseIdx].purchaseDate
            : todayStr,
          notes: `Vendor deposit for ${savedVendor.vendorName} (Vendor ID: ${savedVendor.vendorId})`,
        };

        let updatedExpensesList: ExpenseItem[];
        if (existingExpenseIdx >= 0) {
          updatedExpensesList = expenses.map((e, idx) => idx === existingExpenseIdx ? updatedExpenseItem : e);
        } else {
          updatedExpensesList = [updatedExpenseItem, ...expenses];
        }
        await onUpdateExpenses(updatedExpensesList);
      } else if (existingExpenseIdx >= 0) {
        // Deposit set to 0 -> clean up linked deposit expense
        const updatedExpensesList = expenses.filter((_, idx) => idx !== existingExpenseIdx);
        await onUpdateExpenses(updatedExpensesList);
      }
    }
    
    if (continueAdding) {
      setFormState({
        vendorName: '',
        category: formState.category || '',
        contactName: '',
        emailAddress: '',
        phoneNumber: '',
        totalContractValue: 0,
        depositPaid: 0,
        balanceOwing: 0,
        paymentDueDate: '',
        contractLink: '',
        staffMealsRequired: 'No',
      });
      setIsAdding(true);
      setEditingItem(null);
      setEditingIndex(null);
    } else {
      closeModal();
    }
  };

  const confirmDeleteVendor = async () => {
    if (!vendorToDelete || isSyncing) return;
    const targetIdx = vendors.indexOf(vendorToDelete);
    const updated = vendors.filter((item, idx) => {
      if (vendorToDelete.vendorId && item.vendorId) {
        return item.vendorId !== vendorToDelete.vendorId;
      }
      if (targetIdx >= 0) {
        return idx !== targetIdx;
      }
      return item !== vendorToDelete;
    });
    await onUpdate(updated);

    // Clean up any legacy vendor-specific budget line item
    if (onUpdateBudget && vendorToDelete.vendorName) {
      const vendorNameClean = vendorToDelete.vendorName.trim().toLowerCase();
      const updatedBudget = budget.filter(b => (b.vendorName || '').trim().toLowerCase() !== vendorNameClean);
      if (updatedBudget.length !== budget.length) {
        await onUpdateBudget(updatedBudget);
      }
    }

    // Clean up linked deposit expense item if present
    if (onUpdateExpenses && vendorToDelete.vendorId) {
      const depositExpenseItemId = `EXP-V-${vendorToDelete.vendorId}`;
      const filteredExpenses = expenses.filter(e =>
        e.itemId !== depositExpenseItemId &&
        !(Boolean(e.notes) && e.notes!.includes(vendorToDelete.vendorId) && e.notes!.includes('Vendor deposit'))
      );
      if (filteredExpenses.length !== expenses.length) {
        await onUpdateExpenses(filteredExpenses);
      }
    }

    setVendorToDelete(null);
  };

  return (
    <div style={styles.container}>
      {/* Scoped CSS for Mobile Header and View Toggle */}
      <style>{`
        .vendor-header-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }
        .vendor-header-actions {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }
        .vendor-view-toggle {
          display: flex;
          border: 1px solid var(--color-muted);
          border-radius: var(--border-radius-sm);
          overflow: hidden;
          background-color: var(--color-surface);
          flex-shrink: 0;
        }
        .vendor-view-toggle button {
          border: none;
          padding: 0.375rem 0.625rem;
          cursor: pointer;
          transition: var(--transition-smooth);
          display: flex;
          align-items: center;
          justify-content: center;
          min-width: 36px;
          min-height: 34px;
        }
        @media (max-width: 768px) {
          .vendor-add-btn {
            display: none !important;
          }
          .vendor-share-links-desktop-section {
            display: none !important;
          }
        }
        @media (max-width: 640px) {
          .vendor-header-container {
            flex-direction: column !important;
            align-items: stretch !important;
            gap: 0.75rem !important;
          }
          .vendor-header-actions {
            display: flex !important;
            align-items: center !important;
            flex-wrap: wrap !important;
            gap: 0.5rem !important;
            width: 100% !important;
          }
          .vendor-view-toggle {
            flex-shrink: 0 !important;
          }
          .vendor-view-toggle button {
            padding: 0.5rem 0.75rem !important;
            min-width: 44px !important;
            min-height: 44px !important;
          }
          .vendor-action-btn {
            flex: 1 1 calc(50% - 0.25rem) !important;
            justify-content: center !important;
            min-height: 44px !important;
            padding: 0.5rem 0.75rem !important;
          }
          .vendor-card-action-btn {
            min-width: 44px !important;
            min-height: 44px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            border-radius: var(--border-radius-sm) !important;
            background-color: var(--color-bg-subtle, #f1f5f9) !important;
          }
          .vendor-contact-chips-row {
            display: flex !important;
            flex-direction: column !important;
            gap: 0.45rem !important;
            margin-top: 0.35rem !important;
          }
          .vendor-contact-chip {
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
          .vendor-contact-chip:active {
            transform: scale(0.98) !important;
            background-color: var(--color-bg, #f1f5f9) !important;
          }
          .vendor-contract-pill {
            min-height: 44px !important;
            padding: 0.45rem 0.75rem !important;
            display: inline-flex !important;
            align-items: center !important;
            font-size: 0.76rem !important;
          }
          .vendor-form-grid {
            grid-template-columns: 1fr !important;
            gap: 0.75rem !important;
          }
          .vendor-form-grid input,
          .vendor-form-grid select,
          .vendor-form-grid textarea {
            min-height: 48px !important;
            font-size: 16px !important;
            padding: 0.65rem 0.75rem !important;
          }
        }
      `}</style>

      {/* 0. Page Header Card [Consistent Monarch UX] */}
      <PageHeaderCard
        title="Vendors"
        subtitle="Keep track of your vendor contracts, payments, and contacts."
        actions={
          <>
            <div
              className="vendor-view-toggle"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                backgroundColor: 'var(--color-bg, #F8FAFC)',
                border: '1px solid var(--color-border, #CBD5E1)',
                borderRadius: '4px',
                padding: '2px',
                height: '38px',
              }}
            >
              <button
                type="button"
                style={{
                  ...styles.toggleBtn,
                  backgroundColor: viewMode === 'table' ? 'var(--color-primary)' : 'transparent',
                  color: viewMode === 'table' ? 'var(--color-on-primary, #ffffff)' : 'var(--color-muted)',
                  borderRadius: '3px',
                  border: 'none',
                  padding: '0.35rem 0.6rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
                onClick={() => setViewMode('table')}
                title="Table View"
              >
                <List size={15} />
              </button>
              <button
                type="button"
                style={{
                  ...styles.toggleBtn,
                  backgroundColor: viewMode === 'card' ? 'var(--color-primary)' : 'transparent',
                  color: viewMode === 'card' ? 'var(--color-on-primary, #ffffff)' : 'var(--color-muted)',
                  borderRadius: '3px',
                  border: 'none',
                  padding: '0.35rem 0.6rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                }}
                onClick={() => setViewMode('card')}
                title="Card View"
              >
                <Grid size={15} />
              </button>
            </div>

            {onOpenPrintStudio && (
              <button 
                type="button"
                className="s2v-header-btn s2v-header-btn-secondary"
                onClick={() => onOpenPrintStudio('vendors')}
                title="Print Emergency Vendor Contact Directory"
              >
                <Printer size={14} />
                <span>PRINT ROSTER</span>
              </button>
            )}

            <button
              type="button"
              className="s2v-header-btn s2v-header-btn-primary"
              onClick={startAdd}
              disabled={isSyncing}
              title="Add New Vendor"
            >
              <Plus size={14} />
              <span>ADD VENDOR</span>
            </button>
          </>
        }
      />

      {/* Monarch 4-Tile Hero Metric Strip */}
      {(() => {
        const totalPaidPct = financialSummary.totalContracts > 0
          ? Math.round((financialSummary.totalDeposits / financialSummary.totalContracts) * 100)
          : 0;

        return (
          <div style={{ margin: '0.5rem 0' }}>
            <PageMetricStrip
              metrics={[
                {
                  id: 'booked',
                  label: 'BOOKED VENDORS',
                  value: vendors.length,
                  subtext: `${filteredVendors.length} matching view`,
                  statusBadge: `${vendors.length} ACTIVE`,
                  statusColor: 'blue',
                },
                {
                  id: 'contracts',
                  label: 'TOTAL CONTRACTED',
                  value: formatCurrency(financialSummary.totalContracts, currency),
                  subtext: 'Agreed contract value',
                  statusColor: 'neutral',
                },
                {
                  id: 'paid',
                  label: 'PAID TO DATE',
                  value: formatCurrency(financialSummary.totalDeposits, currency),
                  subtext: `${totalPaidPct}% settled`,
                  statusBadge: `${totalPaidPct}%`,
                  statusColor: 'green',
                  progress: totalPaidPct,
                },
                {
                  id: 'owing',
                  label: 'BALANCE REMAINING',
                  value: formatCurrency(financialSummary.totalOwing, currency),
                  subtext: financialSummary.totalOwing > 0 ? 'Remaining to be paid' : 'All balances clear',
                  statusBadge: financialSummary.totalOwing > 0 ? 'OUTSTANDING' : 'CLEAR',
                  statusColor: financialSummary.totalOwing > 0 ? 'amber' : 'green',
                },
              ]}
            />
          </div>
        );
      })()}

      {/* Filter and Search Bar */}
      <div style={styles.filterBar}>
        <PageSearchInput
          placeholder="Search vendors by name, category, or contact..."
          value={searchTerm}
          onChange={setSearchTerm}
          resultCount={filteredVendors.length}
          style={{ flex: '1 1 240px' }}
        />
        
        <div style={styles.filtersGroup}>
          <MultiSelectFilter
            allLabel="All Categories"
            selected={categoryFilters}
            onChange={setCategoryFilters}
            options={categories.map(cat => ({
              value: cat,
              label: cat,
              count: vendors.filter(v => (v.category || '').toLowerCase() === cat.toLowerCase()).length,
            }))}
          />

          <MultiSelectFilter
            allLabel="All Statuses"
            selected={paymentFilters}
            onChange={setPaymentFilters}
            options={[
              { value: 'Paid', label: 'Paid in Full', count: vendors.filter(v => v.balanceOwing <= 0).length, dotColor: '#059669' },
              { value: 'Balance Due', label: 'Balance Owing', count: vendors.filter(v => v.balanceOwing > 0).length, dotColor: '#D97706' },
            ]}
          />
        </div>
      </div>

      {viewMode === 'table' ? (
        <div className="s2v-table-card s2v-view-fade" style={styles.tableWrapper}>
          <table className="s2v-table" style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>VENDOR / CATEGORY</th>
                <th style={styles.th}>CONTACT</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>CONTRACT</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>DEPOSIT</th>
                <th style={{ ...styles.th, textAlign: 'right' }}>OWING</th>
                <th style={styles.th}>DUE DATE</th>
                <th style={styles.th}>DETAILS</th>
                <th style={{ ...styles.th, textAlign: 'center' }}>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredVendors.map((item, idx) => {
                const itemKey = (item.vendorId && item.vendorId.trim() !== '')
                  ? item.vendorId
                  : `vendor-${item.vendorName ? item.vendorName.replace(/\s+/g, '_') : 'item'}-${idx}`;
                return (
                  <tr key={itemKey} style={styles.tr}>
                    <td style={styles.td}>
                      <div style={{ fontWeight: 600, color: 'var(--color-text)' }}>{item.vendorName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--color-muted)', marginTop: '2px' }}>{item.category}</div>
                    </td>
                    <td style={styles.td}>
                      <div>{item.contactName}</div>
                      {item.emailAddress && <a href={`mailto:${item.emailAddress}`} style={styles.link}>{item.emailAddress}</a>}
                    </td>
                    <td className="s2v-num" style={styles.td}>{formatCurrency(item.totalContractValue, currency, true)}</td>
                    <td className="s2v-num" style={styles.td}>{formatCurrency(item.depositPaid, currency, true)}</td>
                    <td className="s2v-num" style={{ ...styles.td, fontWeight: 700, color: item.balanceOwing > 0 ? 'var(--color-red, #ef4444)' : 'var(--color-text)' }}>
                      {formatCurrency(item.balanceOwing, currency, true)}
                    </td>
                    <td style={styles.td}>
                      {(() => {
                        const reminder = getDueDateReminder(item.paymentDueDate, item.balanceOwing);
                        return (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                            <span>{item.paymentDueDate || '-'}</span>
                            {reminder && (
                              <span style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                backgroundColor: reminder.isUrgent ? 'var(--color-red, #ef4444)' : 'var(--color-gold, #eab308)',
                                color: '#ffffff',
                                padding: '0.1rem 0.4rem',
                                borderRadius: 'var(--border-radius-sm)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                width: 'fit-content',
                              }}>
                                <AlertCircle size={10} style={{ marginRight: '0.2rem' }} /> {reminder.label}
                              </span>
                            )}
                          </div>
                        );
                      })()}
                    </td>
                    <td style={styles.td}>
                      {item.contractLink && <a href={item.contractLink} target="_blank" rel="noopener noreferrer" style={styles.iconLink}><Link2 size={14} /></a>}
                      {item.staffMealsRequired === 'Yes' && <span style={styles.pill}>Meals</span>}
                    </td>
                    <td style={{ ...styles.td, textAlign: 'center' }}>
                      <div className="s2v-row-actions">
                        <button className="s2v-btn-ghost btn-pressable" style={styles.actionBtn} onClick={() => startEdit(item, vendors.indexOf(item))} title="Edit Vendor">
                          <Edit2 size={15} />
                        </button>
                        <button className="s2v-btn-ghost btn-pressable" style={styles.actionBtn} onClick={() => promptDeleteVendor(item)} title="Delete">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredVendors.length === 0 && (
                <tr>
                  <td colSpan={8} style={styles.emptyState}>No vendors found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="s2v-view-fade" style={styles.cardGrid}>
          {filteredVendors.map((item, idx) => {
            const itemKey = (item.vendorId && item.vendorId.trim() !== '')
              ? item.vendorId
              : `vendor-${item.vendorName ? item.vendorName.replace(/\s+/g, '_') : 'item'}-${idx}`;
            return (
              <div key={itemKey} className="s2v-module-card" style={styles.card}>
              <div className="vendor-card-header" style={styles.cardHeader}>
                <div>
                  <h3 style={styles.cardTitle}>{item.vendorName}</h3>
                  <span style={styles.cardCategory}>{item.category}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button style={styles.actionBtn} className="vendor-card-action-btn" onClick={() => startEdit(item, vendors.indexOf(item))} title="Edit Vendor">
                    <Edit2 size={15} />
                  </button>
                  <button style={styles.actionBtn} className="vendor-card-action-btn" onClick={() => promptDeleteVendor(item)} title="Delete Vendor">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
              <div style={styles.cardBody}>
                <div style={styles.cardRow}>
                  <div style={styles.cardLabel}>CONTACT</div>
                  <div style={styles.cardValue}>
                    {item.contactName}
                    <div style={styles.contactLinks} className="vendor-contact-chips-row">
                      {item.phoneNumber && (
                        <a href={`tel:${item.phoneNumber}`} style={styles.iconLink} className="vendor-contact-chip"><Phone size={13} /> {item.phoneNumber}</a>
                      )}
                      {item.emailAddress && (
                        <a href={`mailto:${item.emailAddress}`} style={styles.iconLink} className="vendor-contact-chip"><Mail size={13} /> Email</a>
                      )}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--color-muted)' }}>
                  <div style={styles.cardCol}>
                    <div style={styles.cardLabel}>CONTRACT</div>
                    <div style={styles.cardValue}>{formatCurrency(item.totalContractValue, currency)}</div>
                  </div>
                  <div style={styles.cardCol}>
                    <div style={styles.cardLabel}>PAID</div>
                    <div style={styles.cardValue}>{formatCurrency(item.depositPaid, currency)}</div>
                  </div>
                  <div style={styles.cardCol}>
                    <div style={styles.cardLabel}>OWING</div>
                    <div style={{ ...styles.cardValue, fontWeight: 700, color: item.balanceOwing > 0 ? 'var(--color-red, #ef4444)' : 'var(--color-text)' }}>
                      {formatCurrency(item.balanceOwing, currency)}
                    </div>
                  </div>
                  <div>
                    <div style={styles.cardLabel}>DUE DATE</div>
                    <div style={styles.cardValue}>
                      {(() => {
                        const reminder = getDueDateReminder(item.paymentDueDate, item.balanceOwing);
                        return (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                            <span>{item.paymentDueDate || '-'}</span>
                            {reminder && (
                              <span style={{
                                fontFamily: 'var(--font-mono)',
                                fontSize: '0.65rem',
                                fontWeight: 700,
                                backgroundColor: reminder.isUrgent ? 'var(--color-red, #ef4444)' : 'var(--color-gold, #eab308)',
                                color: '#ffffff',
                                padding: '0.1rem 0.4rem',
                                borderRadius: 'var(--border-radius-sm)',
                                display: 'inline-flex',
                                alignItems: 'center',
                                width: 'fit-content',
                              }}>
                                <AlertCircle size={10} style={{ marginRight: '0.2rem' }} /> {reminder.label}
                              </span>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--color-muted)' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    {item.contractLink && (
                      <a href={item.contractLink} target="_blank" rel="noopener noreferrer" style={styles.pillLink} className="vendor-contract-pill">
                        <Link2 size={13} style={{ marginRight: '4px' }} /> Contract
                      </a>
                    )}
                    {item.staffMealsRequired === 'Yes' && <span style={styles.pill}>Meal Required</span>}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
          {vendors.length === 0 && (
            <div style={styles.emptyState}>No vendors added yet.</div>
          )}
        </div>
      )}

      {/* Embedded Vendor Share Link Manager Section [VND-4] */}
      <div className="vendor-share-links-desktop-section" style={{ marginTop: '2rem' }}>
        <VendorShareLinkManager
          spreadsheetId={spreadsheetId || 'default-wedding'}
          weddingName={weddingName || 'Our Wedding'}
          onOpenShareModal={onOpenShareModal || (() => {})}
        />
      </div>

      {/* Slide-Over Vendor Inspector [Monarch UX] */}
      <SlideOverDrawer
        isOpen={Boolean(isAdding || editingItem)}
        onClose={closeModal}
        title={isAdding ? 'Add New Vendor' : (formState.vendorName || 'Edit Vendor')}
        subtitle={editingItem ? `${formState.category || 'Vendor'} · ${formState.contactName || 'No contact named'}` : 'New wedding vendor record'}
        badge="VENDOR PROFILE"
        badgeColor="#0284C7"
        hasPrevious={currentVendorIndex > 0}
        hasNext={currentVendorIndex >= 0 && currentVendorIndex < filteredVendors.length - 1}
        onPrevious={() => handleNavigateAdjacentVendor(-1)}
        onNext={() => handleNavigateAdjacentVendor(1)}
        width="480px"
        footer={
          (() => {
            const isVendorFormValid = Boolean((formState.vendorName || '').trim());
            const isDisabled = !isVendorFormValid || Boolean(isSyncing);
            return (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', gap: '0.75rem' }}>
                <button type="button" style={styles.cancelBtn} onClick={closeModal}>Cancel</button>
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
                      title={!isVendorFormValid ? 'Enter Vendor Name to enable saving' : undefined}
                      onClick={(e) => saveItem(e, true)}
                    >
                      SAVE & ADD NEW
                    </button>
                  )}
                  <button
                    type="submit"
                    form="vendor-inspector-form"
                    style={{
                      ...styles.saveBtn,
                      backgroundColor: isDisabled ? 'var(--color-muted, #94A3B8)' : 'var(--color-primary)',
                      color: '#ffffff',
                      opacity: isDisabled ? 0.45 : 1,
                      cursor: isDisabled ? 'not-allowed' : 'pointer',
                    }}
                    disabled={isDisabled}
                    title={!isVendorFormValid ? 'Enter Vendor Name to enable saving' : undefined}
                  >
                    {isSyncing ? 'SAVING...' : (isAdding ? 'SAVE VENDOR' : 'SAVE CHANGES')}
                  </button>
                </div>
              </div>
            );
          })()
        }
      >
        <form id="vendor-inspector-form" onSubmit={saveItem} style={styles.form}>
              <div className="vendor-form-grid" style={styles.formGrid}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Vendor Name</label>
                  <input
                    style={styles.input}
                    value={formState.vendorName || ''}
                    onChange={(e) => handleFormChange('vendorName', e.target.value)}
                    required
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Category</label>
                  <VendorCategoryCombobox
                    value={formState.category || ''}
                    onChange={(val) => handleFormChange('category', val)}
                    categories={categoryOptions}
                    inputStyle={styles.input}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Contact Name</label>
                  <input
                    style={styles.input}
                    value={formState.contactName || ''}
                    onChange={(e) => handleFormChange('contactName', e.target.value)}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Email Address</label>
                  <input
                    style={styles.input}
                    type="email"
                    value={formState.emailAddress || ''}
                    onChange={(e) => handleFormChange('emailAddress', e.target.value)}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Phone Number</label>
                  <input
                    style={styles.input}
                    value={formState.phoneNumber || ''}
                    onChange={(e) => handleFormChange('phoneNumber', e.target.value)}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Contract Value</label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <span style={{
                      position: 'absolute',
                      left: '0.75rem',
                      color: 'var(--color-muted)',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      pointerEvents: 'none',
                      userSelect: 'none',
                    }}>
                      {currencySymbol}
                    </span>
                    <input
                      style={{
                        ...styles.input,
                        paddingLeft: '1.75rem',
                      }}
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={formState.totalContractValue !== undefined ? formState.totalContractValue : ''}
                      onChange={(e) => handleFormChange('totalContractValue', e.target.value)}
                    />
                  </div>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Deposit Paid</label>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <span style={{
                      position: 'absolute',
                      left: '0.75rem',
                      color: 'var(--color-muted)',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      pointerEvents: 'none',
                      userSelect: 'none',
                    }}>
                      {currencySymbol}
                    </span>
                    <input
                      style={{
                        ...styles.input,
                        paddingLeft: '1.75rem',
                      }}
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={formState.depositPaid !== undefined ? formState.depositPaid : ''}
                      onChange={(e) => handleFormChange('depositPaid', e.target.value)}
                    />
                  </div>
                </div>
                <div style={styles.formGroup}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                    <label style={{ ...styles.label, margin: 0 }}>Balance Owing</label>
                    <span style={{ fontSize: '0.68rem', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)' }}>
                      Auto-calculated
                    </span>
                  </div>
                  <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                    <span style={{
                      position: 'absolute',
                      left: '0.75rem',
                      color: (formState.balanceOwing || 0) > 0 ? 'var(--color-primary, #e29578)' : 'var(--color-muted)',
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      pointerEvents: 'none',
                      userSelect: 'none',
                    }}>
                      {currencySymbol}
                    </span>
                    <input
                      style={{
                        ...styles.input,
                        paddingLeft: '1.75rem',
                        backgroundColor: 'rgba(255, 255, 255, 0.05)',
                        cursor: 'not-allowed',
                        color: (formState.balanceOwing || 0) > 0 ? 'var(--color-primary, #e29578)' : 'var(--color-muted)',
                        fontWeight: 600,
                      }}
                      type="text"
                      value={(Number(formState.balanceOwing) || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      readOnly
                      tabIndex={-1}
                    />
                  </div>
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Payment Due Date</label>
                  <input
                    style={styles.input}
                    type="date"
                    value={formState.paymentDueDate || ''}
                    onChange={(e) => handleFormChange('paymentDueDate', e.target.value)}
                  />
                </div>
                <div style={{ ...styles.formGroup, gridColumn: '1 / -1' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
                    <label style={{ ...styles.label, margin: 0 }}>
                      📄 VENDOR CONTRACT DOCUMENT (PDF / IMAGE / DOC)
                    </label>
                    <span style={{ fontSize: '0.68rem', color: 'var(--color-muted)', fontFamily: 'var(--font-mono)' }}>
                      Uploads to Google Drive &quot;Contracts&quot; Folder
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <input
                        style={{ ...styles.input, flex: 1 }}
                        type="url"
                        value={formState.contractLink || ''}
                        onChange={(e) => handleFormChange('contractLink', e.target.value)}
                        placeholder="Paste URL or upload file (e.g. https://drive.google.com/...)"
                      />
                      <label
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.35rem',
                          padding: '0.55rem 0.85rem',
                          backgroundColor: isUploadingContract ? 'var(--color-muted)' : 'var(--color-primary)',
                          color: 'var(--color-on-primary, #ffffff)',
                          borderRadius: 'var(--border-radius-sm)',
                          fontSize: '0.725rem',
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 700,
                          cursor: isUploadingContract ? 'not-allowed' : 'pointer',
                          whiteSpace: 'nowrap',
                          transition: 'all 0.15s ease',
                          border: 'none',
                        }}
                      >
                        <Upload size={14} />
                        <span>{isUploadingContract ? 'UPLOADING TO DRIVE...' : '📤 UPLOAD CONTRACT'}</span>
                        <input
                          type="file"
                          accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx"
                          style={{ display: 'none' }}
                          disabled={isUploadingContract}
                          onChange={handleContractFileUpload}
                        />
                      </label>
                    </div>

                    {formState.contractLink && (
                      <div style={{ fontSize: '0.725rem', color: 'var(--color-green, #10b981)', display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
                        <CheckCircle2 size={14} />
                        <span>Google Drive Contract Linked: </span>
                        <a href={formState.contractLink} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}>
                          View Contract File ↗
                        </a>
                      </div>
                    )}

                    {uploadError && (
                      <div style={{ fontSize: '0.725rem', color: 'var(--color-red, #ef4444)', display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
                        <AlertCircle size={14} /> {uploadError}
                      </div>
                    )}
                  </div>
                </div>
                <div style={styles.formGroup}>
                  <label style={{ ...styles.label, display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', marginTop: '0.25rem' }}>
                    <input
                      type="checkbox"
                      checked={formState.staffMealsRequired === 'Yes'}
                      onChange={(e) => handleFormChange('staffMealsRequired', e.target.checked ? 'Yes' : 'No')}
                      style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: 'var(--color-primary)' }}
                    />
                    <span>Staff Meal Needed</span>
                  </label>
                </div>
              </div>
            </form>
      </SlideOverDrawer>

      {/* IN-APP DELETE VENDOR CONFIRMATION MODAL */}
      {vendorToDelete && (
        <div style={styles.modalOverlay} onClick={() => setVendorToDelete(null)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={{ ...styles.modalHeader, backgroundColor: 'var(--color-red)' }} className="modalHeader">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#ffffff' }}>
                <AlertCircle size={20} />
                <h3 style={{ ...styles.modalTitle, color: '#ffffff' }} className="modalTitle">
                  DELETE VENDOR CONFIRMATION
                </h3>
              </div>
              <button style={{ ...styles.closeBtn, color: '#ffffff' }} className="closeBtn" onClick={() => setVendorToDelete(null)}>
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: '1.25rem' }}>
              <p style={{ fontSize: '0.95rem', margin: 0, fontWeight: 600, color: 'var(--color-text)' }}>
                Are you sure you want to delete vendor <strong style={{ color: 'var(--color-red)' }}>"{vendorToDelete.vendorName}"</strong> ({vendorToDelete.category})?
              </p>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1.25rem' }}>
                <button
                  type="button"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    backgroundColor: 'transparent',
                    color: 'var(--color-text)',
                    border: '1px solid var(--color-muted)',
                    borderRadius: 'var(--border-radius-sm)',
                    padding: '0.625rem 1.25rem',
                    cursor: 'pointer'
                  }}
                  onClick={() => setVendorToDelete(null)}
                >
                  CANCEL
                </button>

                <button
                  type="button"
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    backgroundColor: 'var(--color-red)',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: 'var(--border-radius-sm)',
                    padding: '0.625rem 1.25rem',
                    cursor: 'pointer'
                  }}
                  onClick={confirmDeleteVendor}
                  disabled={isSyncing}
                >
                  {isSyncing ? 'DELETING...' : 'DELETE VENDOR'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Floating Action Button (FAB) */}
      <MobileFAB onClick={startAdd} label="Add Vendor" disabled={isSyncing} />
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    fontFamily: 'var(--font-sans)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  title: {
    fontSize: '1.25rem',
    fontFamily: 'var(--font-serif)',
    fontWeight: 600,
    color: 'var(--color-primary)',
    margin: 0,
  },
  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  viewToggle: {
    display: 'flex',
    border: '1px solid var(--color-muted)',
    borderRadius: 'var(--border-radius-sm)',
    overflow: 'hidden',
  },
  toggleBtn: {
    border: 'none',
    padding: '0.4rem 0.6rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'var(--transition-smooth)',
  },
  addButton: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-on-primary)',
    border: 'none',
    padding: '0.5rem 1rem',
    borderRadius: 'var(--border-radius-sm)',
    fontSize: '0.75rem',
    fontFamily: 'var(--font-mono)',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'var(--transition-smooth)',
  },
  tableWrapper: {
    backgroundColor: 'var(--color-bg)',
    borderRadius: 'var(--border-radius-md)',
    boxShadow: 'var(--box-shadow-subtle)',
    overflowX: 'auto',
    border: '1px solid rgba(0,0,0,0.05)',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    minWidth: '800px',
  },
  th: {
    textAlign: 'left',
    padding: '0.85rem 1rem',
    borderBottom: '1px solid var(--color-border, #E2E8F0)',
    fontSize: '0.72rem',
    fontFamily: 'var(--font-mono)',
    color: 'var(--color-muted)',
    textTransform: 'uppercase',
  },
  tr: {
    borderBottom: '1px solid var(--color-border, #E2E8F0)',
  },
  td: {
    padding: '1rem',
    fontSize: '0.875rem',
    color: 'var(--color-text)',
    verticalAlign: 'top',
  },
  actionBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--color-muted)',
    cursor: 'pointer',
    padding: '0.25rem',
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem',
    color: 'var(--color-muted)',
    fontStyle: 'italic',
  },
  link: {
    color: 'var(--color-primary)',
    textDecoration: 'none',
    fontSize: '0.75rem',
  },
  iconLink: {
    color: 'var(--color-primary)',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    textDecoration: 'none',
    fontSize: '0.75rem',
    marginRight: '0.5rem',
  },
  pill: {
    display: 'inline-block',
    padding: '0.15rem 0.5rem',
    backgroundColor: 'var(--color-highlight)',
    color: 'var(--color-text)',
    borderRadius: '12px',
    fontSize: '0.65rem',
    fontFamily: 'var(--font-mono)',
  },
  pillLink: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '0.15rem 0.5rem',
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-on-primary)',
    borderRadius: '12px',
    fontSize: '0.65rem',
    fontFamily: 'var(--font-mono)',
    textDecoration: 'none',
  },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '1rem',
  },
  card: {
    backgroundColor: 'var(--color-surface, #ffffff)',
    borderRadius: 'var(--border-radius-md)',
    boxShadow: 'var(--box-shadow-subtle)',
    border: '2px solid #000',
    display: 'flex',
    flexDirection: 'column',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: '1rem',
    borderBottom: '1px solid var(--color-muted)',
    backgroundColor: '#0d1b2a14',
  },
  cardTitle: {
    margin: 0,
    fontSize: '1rem',
    fontWeight: 600,
    color: 'var(--color-primary)',
  },
  cardCategory: {
    fontSize: '0.7rem',
    fontFamily: 'var(--font-mono)',
    color: 'var(--color-muted)',
    textTransform: 'uppercase',
  },
  cardBody: {
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  cardRow: {
    display: 'flex',
    flexDirection: 'column',
  },
  cardLabel: {
    fontSize: '0.65rem',
    fontFamily: 'var(--font-mono)',
    color: 'var(--color-muted)',
    textTransform: 'uppercase',
  },
  cardValue: {
    fontSize: '0.85rem',
    color: 'var(--color-text)',
  },
  contactLinks: {
    display: 'flex',
    gap: '0.75rem',
    marginTop: '0.25rem',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    backgroundColor: 'var(--color-bg)',
    borderRadius: 'var(--border-radius-md)',
    width: '100%',
    maxWidth: '600px',
    maxHeight: '90vh',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
    overflow: 'hidden',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1.25rem 1.5rem',
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-on-primary)',
    borderTopLeftRadius: 'var(--border-radius-md)',
    borderTopRightRadius: 'var(--border-radius-md)',
    flexShrink: 0,
  },
  modalTitle: {
    margin: 0,
    fontSize: '1rem',
    fontFamily: 'var(--font-mono)',
    fontWeight: 600,
    color: 'var(--color-on-primary)',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--color-on-primary)',
    cursor: 'pointer',
    padding: 0,
    display: 'flex',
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
    gap: '1rem',
    padding: '1.5rem',
    overflowY: 'auto',
    flex: 1,
  },
  filterBar: {
    display: 'flex',
    gap: '0.75rem',
    marginBottom: '0.5rem',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  searchInput: {
    flex: '1 1 240px',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    padding: '0.5rem 0.75rem',
    border: '1px solid var(--color-muted)',
    borderRadius: 'var(--border-radius-sm)',
    backgroundColor: 'var(--color-input-bg, #ffffff)',
    color: 'var(--color-text)',
  },
  filtersGroup: {
    display: 'flex',
    gap: '0.5rem',
    flexWrap: 'wrap',
  },
  filterSelect: {
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    padding: '0.5rem 0.75rem',
    border: '1px solid var(--color-muted)',
    borderRadius: 'var(--border-radius-sm)',
    backgroundColor: 'var(--color-input-bg, #ffffff)',
    color: 'var(--color-text)',
    cursor: 'pointer',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  label: {
    fontSize: '0.75rem',
    fontFamily: 'var(--font-mono)',
    color: 'var(--color-muted)',
  },
  input: {
    padding: '0.5rem',
    border: '1px solid var(--color-muted)',
    borderRadius: 'var(--border-radius-sm)',
    fontSize: '0.85rem',
    width: '100%',
    boxSizing: 'border-box',
    backgroundColor: 'var(--color-input-bg, #ffffff)',
    color: 'var(--color-text)',
  },
  select: {
    padding: '0.5rem',
    border: '1px solid var(--color-muted)',
    borderRadius: 'var(--border-radius-sm)',
    fontSize: '0.85rem',
    width: '100%',
    boxSizing: 'border-box',
    backgroundColor: 'var(--color-input-bg, #ffffff)',
    color: 'var(--color-text)',
  },
  modalFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '1rem',
    padding: '0.875rem 1.5rem',
    borderTop: '1px solid var(--color-muted)',
    backgroundColor: 'var(--color-bg)',
    flexShrink: 0,
    position: 'sticky',
    bottom: 0,
    zIndex: 10,
  },
  cancelBtn: {
    background: 'none',
    border: '1px solid var(--color-muted)',
    padding: '0.5rem 1rem',
    borderRadius: 'var(--border-radius-sm)',
    color: 'var(--color-text)',
    cursor: 'pointer',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
  },
  saveBtn: {
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-on-primary)',
    border: 'none',
    padding: '0.5rem 1.5rem',
    borderRadius: 'var(--border-radius-sm)',
    cursor: 'pointer',
    fontFamily: 'var(--font-mono)',
    fontSize: '0.75rem',
    fontWeight: 600,
  }
};

export type LicenseTier = 'standard' | 'pro' | 'unlimited' | 'developer' | 'vip';

export interface Sheet2SuiteLicense {
  licenseKey: string;
  orderId: string;
  purchasePlatform?: 'etsy' | 'lemonsqueezy' | 'direct_stripe' | 'admin_generated' | string;
  purchaserEmail: string;
  purchaserName?: string;
  sku: string;
  licenseTier?: LicenseTier | string;
  maxWorkspaces?: number;
  maxSecondaryUsers?: number;
  productAccess: {
    sheet2vow: boolean;
    sheet2home: boolean;
    sheet2finance: boolean;
  };
  entitledProducts?: string[];
  singleUse?: boolean;
  usedAt?: string;
  usedBy?: string;
  notes?: string;
  recipientName?: string;
  inviteMessage?: string;
  invitedBy?: string;
  status: 'active' | 'refunded' | 'revoked' | 'expired' | 'used';
  createdAt: string;
  updatedAt?: string;
  lastActiveAt?: string;
  coPlanner?: {
    partnerEmail?: string;
    partnerName?: string;
    inviteSentAt?: string;
    inviteStatus: 'not_invited' | 'pending_acceptance' | 'activated';
    activatedAt?: string;
  };
}

export interface WorkspaceRecord {
  id?: string;
  workspaceId: string;
  spreadsheetId: string;
  licenseKey: string;
  userEmail: string;
  userRole: 'owner' | 'co_planner' | 'read_only';
  weddingName: string;
  driveFolder: string;
  coPlanners?: string[];
  partnerEmail?: string;
  createdAt: string;
  updatedAt: string;
  metadata?: Record<string, any>;
}

export interface VerifyOrderRequest {
  email: string;
  orderId: string;
}

export interface ProvisionWorkspaceRequest {
  token: string;
  email: string;
  licenseKey: string;
  weddingName: string;
  weddingDate: string;
  budgetThreshold: number;
  driveFolder: string;
  productName: string;
  enabledModules: Record<string, boolean>;
  selectedTasks: string[];
}

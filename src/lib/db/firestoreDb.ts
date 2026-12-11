/**
 * Firestore-Compatible Document Database Engine for Sheet2Suite
 * Supports:
 * 1. Cloud Firestore via `firebase-admin` (active in production / when Firebase credentials exist).
 * 2. Local File System fallback under `data/firestore/{collection}/{docId}.json` (active in offline local development).
 */

import fs from 'fs';
import path from 'path';
import { getApps, initializeApp, cert, type AppOptions } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import { encryptAuthTokenDocFields, decryptAuthTokenDocFields } from '@/lib/auth/tokenCrypto';

export interface LicenseDocument {
  id: string; // Document ID (licenseKey / orderId)
  licenseKey: string;
  orderId: string;
  purchaserEmail: string;
  sku: string;
  status: 'active' | 'revoked' | 'expired' | 'used';
  licenseTier: 'standard' | 'pro' | 'unlimited';
  entitledProducts: string[];
  maxWorkspaces: number;
  singleUse?: boolean;
  usedAt?: string;
  usedBy?: string;
  notes?: string;
  recipientName?: string;
  inviteMessage?: string;
  invitedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceDocument {
  id: string; // Document ID (workspaceId)
  workspaceId: string;
  userEmail: string;
  partnerEmail?: string;
  coPlanners?: string[];
  spreadsheetId: string;
  spreadsheetName: string;
  driveFolderPath: string;
  webViewLink: string;
  productName: string;
  orderId?: string;
  orderVerified: boolean;
  shareVersion?: number;
  revokedShareTokens?: string[];
  createdAt: string;
  lastActiveAt: string;
}

export interface AuthTokenDocument {
  id: string; // Document ID (userEmail or spreadsheetId)
  userEmail?: string;
  spreadsheetId?: string;
  refreshToken?: string;
  accessToken?: string;
  expiryDate?: number;
  updatedAt: string;
}

export interface UserDocument {
  id: string; // Document ID (userEmail)
  email: string;
  displayName?: string;
  activeWorkspaces: string[];
  createdAt: string;
}

export interface GuestUploadRecord {
  id: string; // Document ID (upload_{timestamp}_{rand})
  spreadsheetId?: string;
  userEmail?: string;
  uploaderName: string;
  caption: string;
  fileCount: number;
  files: { id?: string; name: string; webViewLink?: string }[];
  folderId?: string;
  folderName?: string;
  folderPath?: string;
  uploadedAt: string;
}

const FIRESTORE_BASE_DIR = path.join(process.cwd(), 'data', 'firestore');

function ensureCollectionDir(collectionName: string): string {
  const dirPath = path.join(FIRESTORE_BASE_DIR, collectionName);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
  return dirPath;
}

// Initialize Firebase Admin SDK if in cloud environment or service account exists
let firestoreInstance: Firestore | null = null;

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const cleaned: Record<string, any> = {};
    for (const [k, v] of Object.entries(value as Record<string, any>)) {
      if (v !== undefined) {
        cleaned[k] = stripUndefined(v);
      }
    }
    return cleaned as T;
  }
  return value;
}

export function getCloudFirestore(): Firestore | null {
  if (firestoreInstance) return firestoreInstance;

  try {
    const activeApps = getApps();
    if (activeApps.length > 0) {
      firestoreInstance = getFirestore(activeApps[0]);
      try {
        firestoreInstance.settings({ ignoreUndefinedProperties: true });
      } catch {
        // settings() may only be called once before any Firestore operations
      }
      return firestoreInstance;
    }

    // Resolve Firebase / Google Cloud Project ID accurately
    let detectedProjectId =
      process.env.FIREBASE_PROJECT_ID ||
      process.env.GOOGLE_CLOUD_PROJECT ||
      process.env.GCLOUD_PROJECT;

    if (!detectedProjectId && process.env.FIREBASE_CONFIG) {
      try {
        const parsed = JSON.parse(process.env.FIREBASE_CONFIG);
        if (parsed.projectId) detectedProjectId = parsed.projectId;
      } catch (_) {}
    }

    if (!detectedProjectId) {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.GOOGLE_REDIRECT_URI || '';
      const match = appUrl.match(/--([a-z0-9-]+)\./);
      if (match && match[1]) {
        detectedProjectId = match[1];
      } else {
        detectedProjectId = 'sheet2suite-7036e';
      }
    }

    // Check for standard Firebase/GCP credentials
    if (
      process.env.FIREBASE_CONFIG ||
      process.env.GOOGLE_APPLICATION_CREDENTIALS ||
      process.env.FIREBASE_PROJECT_ID ||
      process.env.K_SERVICE || // Google Cloud Run / Firebase App Hosting environment
      process.env.FIREBASE_SERVICE_ACCOUNT ||
      process.env.GOOGLE_CLIENT_EMAIL
    ) {
      let appOptions: AppOptions = {
        projectId: detectedProjectId,
      };

      if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        try {
          const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
          appOptions.credential = cert(serviceAccount);
          if (serviceAccount.project_id) {
            appOptions.projectId = serviceAccount.project_id;
          }
        } catch (parseErr) {
          console.warn('[Firestore] Failed to parse FIREBASE_SERVICE_ACCOUNT JSON:', parseErr);
        }
      } else if (
        process.env.GOOGLE_CLIENT_EMAIL &&
        (process.env.GOOGLE_PRIVATE_KEY || process.env.GOOGLE_PRIVATE_KEY_BASE64)
      ) {
        let privateKey = process.env.GOOGLE_PRIVATE_KEY || '';
        if (process.env.GOOGLE_PRIVATE_KEY_BASE64) {
          privateKey = Buffer.from(process.env.GOOGLE_PRIVATE_KEY_BASE64, 'base64').toString('ascii');
        }
        privateKey = privateKey.replace(/\\n/g, '\n');

        appOptions.credential = cert({
          projectId: detectedProjectId,
          clientEmail: process.env.GOOGLE_CLIENT_EMAIL,
          privateKey,
        });
      }

      const app = initializeApp(appOptions);
      firestoreInstance = getFirestore(app);
      try {
        firestoreInstance.settings({ ignoreUndefinedProperties: true });
      } catch {
        // settings() may only be called once
      }
      return firestoreInstance;
    }
  } catch (err: any) {
    console.warn('[Firestore] Cloud Firestore initialization bypassed, falling back to local storage:', err?.message);
  }

  return null;
}

// Seed default entitlement licenses into local Firestore licenses collection only in non-production
function seedDefaultLicenses() {
  if (process.env.NODE_ENV === 'production') return;
  const collectionDir = ensureCollectionDir('licenses');
  const seededKeys = ['ETSY-98765432', 'ETSY-12345678', 'ETSY-DEMO-9876', 'S2S-MASTER-PASS-2026'];

  seededKeys.forEach((key) => {
    const docPath = path.join(collectionDir, `${key.toLowerCase()}.json`);
    if (!fs.existsSync(docPath)) {
      const isBundle = key.includes('MASTER') || key.includes('DEMO');
      const seedDoc: LicenseDocument = {
        id: key,
        licenseKey: key,
        orderId: key,
        purchaserEmail: 'jordanleeproductions@gmail.com',
        sku: isBundle ? 'ETSY-MASTER-SUITE-BUNDLE' : 'ETSY-SHEET2VOW-PRO',
        status: 'active',
        licenseTier: isBundle ? 'pro' : 'standard',
        entitledProducts: isBundle
          ? ['SHEET2VOW', 'SHEET2FINANCE', 'SHEET2HOME', 'SHEET2CLOSET', 'SHEET2INVENTORY']
          : ['SHEET2VOW'],
        maxWorkspaces: isBundle ? 10 : 2,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      fs.writeFileSync(docPath, JSON.stringify(seedDoc, null, 2), 'utf-8');
    }
  });
}

// Automatically seed on module load
seedDefaultLicenses();

export const LocalFirestore = {
  /**
   * Reads a document by Collection Name & Document ID (Firestore doc().get())
   */
  getDoc<T = any>(collectionName: string, docId: string): T | null {
    const cloudDb = getCloudFirestore();
    if (cloudDb) {
      try {
        const dirPath = ensureCollectionDir(collectionName);
        const filePath = path.join(dirPath, `${docId.toLowerCase().trim()}.json`);
        if (fs.existsSync(filePath)) {
          const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
          return (collectionName === 'auth_tokens' ? decryptAuthTokenDocFields(parsed) : parsed) as T;
        }
      } catch (e) {}
    }

    try {
      const dirPath = ensureCollectionDir(collectionName);
      const filePath = path.join(dirPath, `${docId.toLowerCase().trim()}.json`);
      if (!fs.existsSync(filePath)) return null;

      const raw = fs.readFileSync(filePath, 'utf-8');
      const parsed = JSON.parse(raw);
      return (collectionName === 'auth_tokens' ? decryptAuthTokenDocFields(parsed) : parsed) as T;
    } catch (e) {
      console.error(`LocalFirestore Error reading ${collectionName}/${docId}:`, e);
      return null;
    }
  },

  /**
   * Async document reader for Cloud Firestore
   */
  async getDocAsync<T = any>(collectionName: string, docId: string): Promise<T | null> {
    const cloudDb = getCloudFirestore();
    if (cloudDb) {
      try {
        const rawId = docId.trim();
        const lowerId = rawId.toLowerCase();
        let docRef = await cloudDb.collection(collectionName).doc(lowerId).get();
        if (!docRef.exists && rawId !== lowerId) {
          docRef = await cloudDb.collection(collectionName).doc(rawId).get();
        }
        if (docRef.exists) {
          const rawData = docRef.data() as any;
          return (collectionName === 'auth_tokens' ? decryptAuthTokenDocFields(rawData) : rawData) as T;
        }
      } catch (err: any) {
        console.warn(`[Cloud Firestore] Error reading ${collectionName}/${docId}:`, err?.message);
      }
    }
    return this.getDoc<T>(collectionName, docId);
  },

  /**
   * Writes a document by Collection Name & Document ID (Firestore setDoc())
   */
  setDoc<T = any>(collectionName: string, docId: string, data: T): T {
    const preparedData = collectionName === 'auth_tokens' ? encryptAuthTokenDocFields(data as any) : data;
    const docWithId = stripUndefined({ id: docId, updatedAt: new Date().toISOString(), ...preparedData });

    // 1. Sync to local file storage with merge support to preserve existing refreshToken
    try {
      const dirPath = ensureCollectionDir(collectionName);
      const filePath = path.join(dirPath, `${docId.toLowerCase().trim()}.json`);
      let existingData: any = {};
      if (fs.existsSync(filePath)) {
        try {
          existingData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        } catch (_) {}
      }
      const merged = { ...existingData, ...docWithId };
      // If new data doesn't have refreshToken but existing had it, preserve existing
      if (!(data as any)?.refreshToken && existingData?.refreshToken) {
        merged.refreshToken = existingData.refreshToken;
      }
      fs.writeFileSync(filePath, JSON.stringify(merged, null, 2), 'utf-8');
    } catch (fsErr) {
      console.warn(`[Firestore] Local file write warning:`, fsErr);
    }

    // 2. Sync to Cloud Firestore if active
    const cloudDb = getCloudFirestore();
    if (cloudDb) {
      cloudDb
        .collection(collectionName)
        .doc(docId.toLowerCase().trim())
        .set(docWithId, { merge: true })
        .catch((err: any) => {
          console.warn(`[Cloud Firestore] Error writing ${collectionName}/${docId}:`, err?.message);
        });
    }

    return docWithId as unknown as T;
  },

  /**
   * Async document writer for Cloud Firestore
   */
  async setDocAsync<T = any>(collectionName: string, docId: string, data: T): Promise<T> {
    const preparedData = collectionName === 'auth_tokens' ? encryptAuthTokenDocFields(data as any) : data;
    const docWithId = stripUndefined({ id: docId, updatedAt: new Date().toISOString(), ...preparedData });

    const cloudDb = getCloudFirestore();
    if (cloudDb) {
      const rawId = docId.trim();
      const lowerId = rawId.toLowerCase();
      let targetDocId = lowerId;

      // Preserve existing mixed-case / uppercase Firestore document ID if one already exists
      if (rawId !== lowerId) {
        const rawSnap = await cloudDb.collection(collectionName).doc(rawId).get();
        if (rawSnap.exists) {
          targetDocId = rawId;
        }
      }

      await cloudDb
        .collection(collectionName)
        .doc(targetDocId)
        .set(docWithId, { merge: true });
    }

    // Mirror to local file cache without firing a duplicate unawaited Cloud Firestore write
    try {
      const dirPath = ensureCollectionDir(collectionName);
      const filePath = path.join(dirPath, `${docId.toLowerCase().trim()}.json`);
      let existingData: any = {};
      if (fs.existsSync(filePath)) {
        try {
          existingData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        } catch (_) {}
      }
      const merged = { ...existingData, ...docWithId };
      if (!(data as any)?.refreshToken && existingData?.refreshToken) {
        merged.refreshToken = existingData.refreshToken;
      }
      fs.writeFileSync(filePath, JSON.stringify(merged, null, 2), 'utf-8');
    } catch (fsErr) {
      console.warn(`[Firestore] Local file write warning:`, fsErr);
    }

    return docWithId as unknown as T;
  },

  /**
   * Finds an auth token document by either docId, spreadsheetId, or userEmail.
   * Cross-checks Cloud Firestore queries, linked user/sheet records, and local file storage.
   */
  async findAuthTokenDocAsync(lookupKey: string): Promise<AuthTokenDocument | null> {
    if (!lookupKey) return null;
    const cleanKey = lookupKey.trim();
    if (cleanKey === 'global_fallback') return null;
    const cloudDb = getCloudFirestore();

    // 1. Direct document lookup by docId
    let direct = await this.getDocAsync<AuthTokenDocument>('auth_tokens', cleanKey);
    if (direct?.refreshToken) return direct;

    // 1b. If direct exists but lacks refreshToken, check its associated userEmail or spreadsheetId
    if (direct) {
      if (direct.userEmail && direct.userEmail.toLowerCase() !== cleanKey.toLowerCase()) {
        const userDoc = await this.getDocAsync<AuthTokenDocument>('auth_tokens', direct.userEmail);
        if (userDoc?.refreshToken) {
          return { ...direct, refreshToken: userDoc.refreshToken };
        }
      }
      if (direct.spreadsheetId && direct.spreadsheetId !== cleanKey) {
        const sheetDoc = await this.getDocAsync<AuthTokenDocument>('auth_tokens', direct.spreadsheetId);
        if (sheetDoc?.refreshToken) {
          return { ...direct, refreshToken: sheetDoc.refreshToken };
        }
      }
    }

    // 2. Query Cloud Firestore strictly for matching spreadsheetId or userEmail
    if (cloudDb) {
      try {
        // Query by spreadsheetId
        const bySheet = await cloudDb
          .collection('auth_tokens')
          .where('spreadsheetId', '==', cleanKey)
          .limit(1)
          .get();
        if (!bySheet.empty) {
          const doc = decryptAuthTokenDocFields(bySheet.docs[0].data() as AuthTokenDocument);
          if (doc?.refreshToken) return doc;
          if (doc?.userEmail) {
            const userDoc = await this.getDocAsync<AuthTokenDocument>('auth_tokens', doc.userEmail);
            if (userDoc?.refreshToken) return { ...doc, refreshToken: userDoc.refreshToken };
          }
          if (doc?.accessToken) direct = direct || doc;
        }

        // Query by userEmail
        const byEmail = await cloudDb
          .collection('auth_tokens')
          .where('userEmail', '==', cleanKey.toLowerCase())
          .limit(1)
          .get();
        if (!byEmail.empty) {
          const doc = decryptAuthTokenDocFields(byEmail.docs[0].data() as AuthTokenDocument);
          if (doc?.refreshToken) return doc;
          if (doc?.spreadsheetId) {
            const sheetDoc = await this.getDocAsync<AuthTokenDocument>('auth_tokens', doc.spreadsheetId);
            if (sheetDoc?.refreshToken) return { ...doc, refreshToken: sheetDoc.refreshToken };
          }
          if (doc?.accessToken) direct = direct || doc;
        }
      } catch (err: any) {
        console.warn('[Firestore] Error querying auth_tokens by field:', err?.message);
      }
    }

    // 3. Local file search strictly for matching spreadsheetId, userEmail, or id
    try {
      const dirPath = ensureCollectionDir('auth_tokens');
      const files = fs.readdirSync(dirPath);
      for (const file of files) {
        if (!file.endsWith('.json')) continue;
        try {
          const raw = fs.readFileSync(path.join(dirPath, file), 'utf-8');
          const doc = decryptAuthTokenDocFields(JSON.parse(raw) as AuthTokenDocument);
          if (
            doc.spreadsheetId === cleanKey ||
            doc.userEmail?.toLowerCase() === cleanKey.toLowerCase() ||
            doc.id?.toLowerCase() === cleanKey.toLowerCase()
          ) {
            if (doc.refreshToken) return doc;
            if (doc.accessToken) direct = direct || doc;
          }
        } catch (e) {}
      }
    } catch (e) {}

    return direct;
  },

  /**
   * Reads documents in a collection, optionally filtered by field.
   * Supports Cloud Firestore queries with local file storage scan fallback.
   */
  async getDocsAsync<T = any>(collectionName: string, fieldQuery?: { field: string; value: any }): Promise<T[]> {
    const results: T[] = [];
    const cloudDb = getCloudFirestore();
    if (cloudDb) {
      try {
        let q: any = cloudDb.collection(collectionName);
        if (fieldQuery) {
          q = q.where(fieldQuery.field, '==', fieldQuery.value);
        }
        const snap = await q.get();
        snap.forEach((doc: any) => {
          results.push(doc.data() as T);
        });
        return results;
      } catch (err: any) {
        console.warn(`[Cloud Firestore] Query error for ${collectionName}:`, err?.message);
      }
    }

    // Local file storage scan fallback
    try {
      const dirPath = ensureCollectionDir(collectionName);
      const files = fs.readdirSync(dirPath);
      for (const file of files) {
        if (!file.endsWith('.json')) continue;
        try {
          const raw = fs.readFileSync(path.join(dirPath, file), 'utf-8');
          const doc = JSON.parse(raw);
          if (!fieldQuery || doc[fieldQuery.field] === fieldQuery.value) {
            results.push(doc as T);
          }
        } catch (e) {}
      }
    } catch (e) {}

    return results;
  },

  /**
   * Deletes a document by Collection Name & Document ID / matching property (Firestore deleteDoc())
   */
  deleteDoc(collectionName: string, docId: string): boolean {
    const dirPath = ensureCollectionDir(collectionName);
    const targetNorm = docId.toLowerCase().trim();
    const filePath = path.join(dirPath, `${targetNorm}.json`);

    let hasDeleted = false;

    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      hasDeleted = true;
    }

    // Also scan all JSON files in the collection directory to match any document field
    try {
      const files = fs.readdirSync(dirPath);
      for (const file of files) {
        if (file.endsWith('.json')) {
          const fullPath = path.join(dirPath, file);
          if (fs.existsSync(fullPath)) {
            const raw = fs.readFileSync(fullPath, 'utf-8');
            const doc = JSON.parse(raw);
            if (
              String(doc.id || '').toLowerCase() === targetNorm ||
              String(doc.workspaceId || '').toLowerCase() === targetNorm ||
              String(doc.spreadsheetId || '').toLowerCase() === targetNorm ||
              String(doc.licenseKey || '').toLowerCase() === targetNorm ||
              String(doc.orderId || '').toLowerCase() === targetNorm ||
              String(doc.userEmail || '').toLowerCase() === targetNorm ||
              String(doc.purchaserEmail || '').toLowerCase() === targetNorm
            ) {
              fs.unlinkSync(fullPath);
              hasDeleted = true;
            }
          }
        }
      }
    } catch (err: any) {
      console.error(`LocalFirestore error during scan delete in ${collectionName}:`, err?.message);
    }

    // Sync deletion to Cloud Firestore if active
    const cloudDb = getCloudFirestore();
    if (cloudDb) {
      cloudDb
        .collection(collectionName)
        .doc(targetNorm)
        .delete()
        .catch((err: any) => {
          console.warn(`[Cloud Firestore] Error deleting ${collectionName}/${docId}:`, err?.message);
        });
    }

    return hasDeleted;
  },

  /**
   * Async document deletion for Cloud Firestore with local storage deletion
   */
  async deleteDocAsync(collectionName: string, docId: string): Promise<boolean> {
    const rawId = docId.trim();
    const targetNorm = rawId.toLowerCase();
    let hasDeleted = false;

    const cloudDb = getCloudFirestore();
    if (cloudDb) {
      const batch = cloudDb.batch();
      const refsToDelete = new Map<string, FirebaseFirestore.DocumentReference>();

      // 1. Delete both normalized lowercase doc ID and original-case doc ID
      refsToDelete.set(targetNorm, cloudDb.collection(collectionName).doc(targetNorm));
      if (rawId !== targetNorm) {
        refsToDelete.set(rawId, cloudDb.collection(collectionName).doc(rawId));
      }

      // 2. Also query matching field identifiers in case the Firestore doc ID differs (e.g., auto-ID or legacy format)
      if (collectionName === 'workspaces') {
        const [qSheet, qWs] = await Promise.all([
          cloudDb.collection('workspaces').where('spreadsheetId', '==', rawId).get(),
          cloudDb.collection('workspaces').where('workspaceId', '==', rawId).get(),
        ]);
        qSheet.forEach((d) => refsToDelete.set(d.id, d.ref));
        qWs.forEach((d) => refsToDelete.set(d.id, d.ref));
      } else if (collectionName === 'licenses') {
        const [qKeyRaw, qKeyUpper, qOrder] = await Promise.all([
          cloudDb.collection('licenses').where('licenseKey', '==', rawId).get(),
          cloudDb.collection('licenses').where('licenseKey', '==', rawId.toUpperCase()).get(),
          cloudDb.collection('licenses').where('orderId', '==', rawId).get(),
        ]);
        qKeyRaw.forEach((d) => refsToDelete.set(d.id, d.ref));
        qKeyUpper.forEach((d) => refsToDelete.set(d.id, d.ref));
        qOrder.forEach((d) => refsToDelete.set(d.id, d.ref));
      }

      refsToDelete.forEach((ref) => batch.delete(ref));
      await batch.commit();
      hasDeleted = true;
    }

    const localDeleted = this.deleteDoc(collectionName, docId);
    return hasDeleted || localDeleted;
  },

  /**
   * Retrieves all documents in a collection (Firestore getDocs())
   */
  getDocs<T = any>(collectionName: string): T[] {
    try {
      const dirPath = ensureCollectionDir(collectionName);
      const files = fs.readdirSync(dirPath);
      const docs: T[] = [];

      for (const file of files) {
        if (file.endsWith('.json')) {
          const raw = fs.readFileSync(path.join(dirPath, file), 'utf-8');
          docs.push(JSON.parse(raw) as T);
        }
      }
      return docs;
    } catch (e) {
      console.error(`LocalFirestore Error listing collection ${collectionName}:`, e);
      return [];
    }
  },

  /**
   * Simple query helper to filter collection documents by field equality
   */
  query<T = any>(collectionName: string, field: keyof T, value: any): T[] {
    const all = this.getDocs<T>(collectionName);
    const targetStr = String(value).trim().toLowerCase();
    return all.filter((doc) => {
      const val = doc[field];
      if (typeof val === 'string') return val.trim().toLowerCase() === targetStr;
      return val === value;
    });
  },

  /**
   * Purges all documents across all collections in the local database
   */
  purgeAll(): void {
    if (fs.existsSync(FIRESTORE_BASE_DIR)) {
      fs.rmSync(FIRESTORE_BASE_DIR, { recursive: true, force: true });
    }
    seedDefaultLicenses();
  },
};

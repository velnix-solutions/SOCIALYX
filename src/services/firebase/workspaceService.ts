import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  SEED_BRANDS,
  SEED_CALENDAR_POSTS,
  SEED_DRAFTS,
  SEED_IDEAS,
  SEED_MEDIA,
  SEED_SOCIAL_ACCOUNTS,
} from '../../data/seeds';
import type {
  BrandItem,
  CalendarPost,
  ContentDraft,
  ContentIdea,
  MediaAsset,
  SocialAccount,
  WorkspaceItem,
} from '../../types';
import { db } from './client';
import { handleFirestoreError, isOfflineFirestoreError, OperationType } from './errors';
import {
  mapBrandDoc,
  mapCalendarPostDoc,
  mapDraftDoc,
  mapIdeaDoc,
  mapMediaDoc,
  mapSocialAccountDoc,
  mapWorkspaceDoc,
} from './mappers';

export interface WorkspaceSubcollectionsData {
  brands: BrandItem[];
  ideas: ContentIdea[];
  drafts: ContentDraft[];
  mediaAssets: MediaAsset[];
  calendarPosts: CalendarPost[];
  socialAccounts: SocialAccount[];
}

export async function fetchWorkspaceSubcollections(
  wsId: string
): Promise<WorkspaceSubcollectionsData> {
  try {
    const [brandsSnap, ideasSnap, draftsSnap, mediaSnap, calSnap, accSnap] = await Promise.all([
      getDocs(query(collection(db, 'workspaces', wsId, 'brands'), limit(50))),
      getDocs(query(collection(db, 'workspaces', wsId, 'ideas'), limit(50))),
      getDocs(query(collection(db, 'workspaces', wsId, 'drafts'), limit(50))),
      getDocs(query(collection(db, 'workspaces', wsId, 'media'), limit(50))),
      getDocs(query(collection(db, 'workspaces', wsId, 'calendarPosts'), limit(50))),
      getDocs(query(collection(db, 'workspaces', wsId, 'socialAccounts'), limit(50))),
    ]);

    return {
      brands: brandsSnap.docs.map((d) => mapBrandDoc(d.data())),
      ideas: ideasSnap.docs.map((d) => mapIdeaDoc(d.data())),
      drafts: draftsSnap.docs.map((d) => mapDraftDoc(d.data())),
      mediaAssets: mediaSnap.docs.map((d) => mapMediaDoc(d.data())),
      calendarPosts: calSnap.docs.map((d) => mapCalendarPostDoc(d.data())),
      socialAccounts: accSnap.docs.map((d) => mapSocialAccountDoc(d.data())),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `workspaces/${wsId}`);
  }
}

export async function fetchWorkspacesForIds(
  wsIds: string[],
  uid: string,
  isSuperAdmin: boolean
): Promise<WorkspaceItem[]> {
  try {
    if (isSuperAdmin) {
      const snap = await getDocs(query(collection(db, 'workspaces'), limit(25)));
      return snap.docs.map((d) => mapWorkspaceDoc(d.data()));
    }

    const ownedSnap = await getDocs(
      query(collection(db, 'workspaces'), where('ownerId', '==', uid), limit(15))
    );
    const byId = new Map<string, WorkspaceItem>();
    ownedSnap.docs.forEach((d) => {
      const ws = mapWorkspaceDoc(d.data());
      byId.set(ws.id, ws);
    });

    const missingIds = wsIds.filter((id) => !byId.has(id));
    if (missingIds.length > 0) {
      const docs = await Promise.all(
        missingIds.map(async (id) => {
          try {
            const s = await getDoc(doc(db, 'workspaces', id));
            return s.exists() ? mapWorkspaceDoc(s.data()) : null;
          } catch {
            return null;
          }
        })
      );
      docs.forEach((ws) => {
        if (ws) byId.set(ws.id, ws);
      });
    }

    return Array.from(byId.values());
  } catch (err) {
    if (!isOfflineFirestoreError(err)) {
      handleFirestoreError(err, OperationType.LIST, 'workspaces');
    }
    return [];
  }
}

export async function seedDefaultWorkspace(
  defaultWsId: string,
  uid: string,
  orgId: string
): Promise<WorkspaceItem> {
  const wsRef = doc(db, 'workspaces', defaultWsId);
  try {
    await setDoc(wsRef, {
      id: defaultWsId,
      orgId,
      ownerId: uid,
      name: 'Acme Marketing',
      description: 'Primary B2B & brand content operations workspace.',
      industry: 'Marketing & Advertising',
      timezone: 'America/New_York',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    if (!isOfflineFirestoreError(err)) {
      handleFirestoreError(err, OperationType.CREATE, `workspaces/${defaultWsId}`);
    }
    throw err;
  }

  const batch = writeBatch(db);
  SEED_BRANDS.slice(0, 3).forEach((b) => {
    batch.set(doc(db, 'workspaces', defaultWsId, 'brands', b.id), {
      id: b.id,
      workspaceId: defaultWsId,
      ownerId: uid,
      name: b.name,
      initials: b.initials,
      industry: b.industry,
      description: b.description,
      audience: b.audience,
      voices: b.voices.slice(0, 10),
      language: b.language,
      restrictedTerms: b.restrictedTerms,
      status: b.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
  SEED_IDEAS.slice(0, 3).forEach((idea) => {
    batch.set(doc(db, 'workspaces', defaultWsId, 'ideas', idea.id), {
      id: idea.id,
      workspaceId: defaultWsId,
      ownerId: uid,
      title: idea.title,
      description: idea.description,
      angle: idea.angle,
      brand: idea.brand,
      category: idea.category,
      priority: idea.priority,
      status: idea.status,
      platform: idea.platform,
      format: idea.format,
      source: idea.source,
      relatedTrend: idea.relatedTrend,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
  SEED_DRAFTS.forEach((dr) => {
    batch.set(doc(db, 'workspaces', defaultWsId, 'drafts', dr.id), {
      id: dr.id,
      workspaceId: defaultWsId,
      ownerId: uid,
      title: dr.title,
      brand: dr.brand,
      platform: dr.platform,
      format: dr.format,
      status: dr.status,
      hook: dr.hook,
      body: dr.body,
      cta: dr.cta,
      hashtags: dr.hashtags,
      mediaName: dr.mediaName,
      mediaMeta: dr.mediaMeta,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
  SEED_MEDIA.slice(0, 4).forEach((m) => {
    batch.set(doc(db, 'workspaces', defaultWsId, 'media', m.id), {
      id: m.id,
      workspaceId: defaultWsId,
      ownerId: uid,
      filename: m.filename,
      type: m.type,
      format: m.format,
      dimensions: m.dimensions,
      sizeMB: m.sizeMB,
      brand: m.brand,
      tags: m.tags.slice(0, 15),
      alt: m.alt,
      artwork: m.artwork,
      accent: m.accent,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
  SEED_CALENDAR_POSTS.slice(0, 4).forEach((p) => {
    batch.set(doc(db, 'workspaces', defaultWsId, 'calendarPosts', p.id), {
      id: p.id,
      workspaceId: defaultWsId,
      ownerId: uid,
      date: p.date,
      time: p.time,
      timeLabel: p.timeLabel,
      title: p.title,
      platform: p.platform,
      brand: p.brand,
      type: p.type,
      status: p.status,
      version: p.version,
      thumb: p.thumb,
      copy: p.copy,
      timezone: p.timezone || 'America/New_York',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });
  SEED_SOCIAL_ACCOUNTS.forEach((acc) => {
    batch.set(doc(db, 'workspaces', defaultWsId, 'socialAccounts', acc.id), {
      id: acc.id,
      workspaceId: defaultWsId,
      ownerId: uid,
      platform: acc.platform,
      name: acc.name,
      handle: acc.handle,
      initials: acc.initials,
      accountType: acc.accountType,
      platformId: acc.platformId,
      status: acc.status,
      eligibility: acc.eligibility,
      connectedBy: acc.connectedBy,
      connectedDate: acc.connectedDate,
      lastSync: acc.lastSync,
      permissionsSummary: acc.permissionsSummary,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  try {
    await batch.commit();
  } catch (err) {
    if (!isOfflineFirestoreError(err)) {
      handleFirestoreError(err, OperationType.WRITE, `workspaces/${defaultWsId}`);
    }
    throw err;
  }

  return {
    id: defaultWsId,
    orgId,
    ownerId: uid,
    name: 'Acme Marketing',
    description: 'Primary B2B & brand content operations workspace.',
    industry: 'Marketing & Advertising',
    timezone: 'America/New_York',
  };
}

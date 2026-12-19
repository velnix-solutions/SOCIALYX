import type { DocumentData } from 'firebase/firestore';
import type {
  AuditLogEntry,
  BrandItem,
  CalendarPost,
  ContentDraft,
  ContentIdea,
  MediaAsset,
  SocialAccount,
  SystemRole,
  WorkspaceInvitation,
  WorkspaceItem,
  WorkspaceMembership,
} from '../../types';

export function mapWorkspaceDoc(data: DocumentData): WorkspaceItem {
  return {
    id: String(data.id),
    orgId: data.orgId ? String(data.orgId) : undefined,
    ownerId: String(data.ownerId),
    name: String(data.name),
    description: String(data.description || ''),
    industry: String(data.industry || 'Marketing & Advertising'),
    timezone: String(data.timezone || 'America/New_York'),
  };
}

export function mapMembershipDoc(data: DocumentData): WorkspaceMembership {
  const role = String(data.role || 'viewer') as SystemRole;
  return {
    id: String(data.id),
    workspaceId: String(data.workspaceId),
    orgId: String(data.orgId || `org-${String(data.workspaceId)}`),
    userId: String(data.userId),
    email: String(data.email || ''),
    fullName: String(data.fullName || 'Workspace Member'),
    initials: String(data.initials || 'WM'),
    role,
    status: data.status === 'suspended' ? 'suspended' : 'active',
    invitedBy: data.invitedBy ? String(data.invitedBy) : undefined,
    joinedAt: formatTimestampLabel(data.createdAt),
    lastActive: formatTimestampLabel(data.updatedAt),
  };
}

export function mapInvitationDoc(data: DocumentData): WorkspaceInvitation {
  return {
    id: String(data.id),
    orgId: String(data.orgId),
    workspaceId: String(data.workspaceId),
    workspaceName: String(data.workspaceName || 'Workspace'),
    email: String(data.email || ''),
    role: (data.role as WorkspaceInvitation['role']) || 'viewer',
    status: (data.status as WorkspaceInvitation['status']) || 'pending',
    invitedByUid: String(data.invitedByUid || ''),
    invitedByName: String(data.invitedByName || 'Workspace Admin'),
    expiresAt: String(data.expiresAt || ''),
    createdAt: formatTimestampLabel(data.createdAt),
  };
}

export function mapAuditLogDoc(data: DocumentData): AuditLogEntry {
  return {
    id: String(data.id),
    orgId: String(data.orgId || ''),
    workspaceId: String(data.workspaceId || ''),
    actorUid: String(data.actorUid || ''),
    actorEmail: String(data.actorEmail || ''),
    actorRole: (data.actorRole as AuditLogEntry['actorRole']) || 'user',
    action: String(data.action || ''),
    targetType: String(data.targetType || ''),
    targetId: String(data.targetId || ''),
    outcome: data.outcome === 'denied' ? 'denied' : 'allowed',
    details: String(data.details || ''),
    createdAt: formatTimestampLabel(data.createdAt),
  };
}

function formatTimestampLabel(val: unknown): string {
  if (
    val &&
    typeof val === 'object' &&
    'toDate' in val &&
    typeof (val as { toDate: () => Date }).toDate === 'function'
  ) {
    return (val as { toDate: () => Date }).toDate().toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }
  return 'Just now';
}

export function mapBrandDoc(data: DocumentData): BrandItem {
  return {
    id: String(data.id),
    workspaceId: String(data.workspaceId),
    ownerId: String(data.ownerId),
    initials: String(data.initials || 'BR'),
    name: String(data.name || 'Brand'),
    industry: String(data.industry || 'SaaS / Technology'),
    description: String(data.description || ''),
    audience: String(data.audience || ''),
    voices: Array.isArray(data.voices) ? data.voices.map(String) : ['Professional'],
    language: String(data.language || 'EN-US'),
    restrictedTerms: String(data.restrictedTerms || ''),
    status: data.status === 'Archived' ? 'Archived' : 'Active',
    updated: 'Synced',
  };
}

export function mapIdeaDoc(data: DocumentData): ContentIdea {
  return {
    id: String(data.id),
    workspaceId: String(data.workspaceId),
    ownerId: String(data.ownerId),
    title: String(data.title),
    description: String(data.description || ''),
    angle: String(data.angle || ''),
    brand: String(data.brand || ''),
    category: String(data.category || 'Educational'),
    priority: (data.priority as ContentIdea['priority']) || 'Medium',
    status: (data.status as ContentIdea['status']) || 'Inbox',
    platform: String(data.platform || 'LinkedIn'),
    format: String(data.format || 'Carousel'),
    source: String(data.source || 'Manual'),
    relatedTrend: String(data.relatedTrend || ''),
    createdAt: 'Synced',
    updatedAt: 'Synced',
    activity: [{ text: 'Synced from workspace', time: 'Cloud' }],
  };
}

export function mapDraftDoc(data: DocumentData): ContentDraft {
  return {
    id: String(data.id),
    workspaceId: String(data.workspaceId),
    ownerId: String(data.ownerId),
    title: String(data.title),
    brand: String(data.brand || ''),
    platform: String(data.platform || 'LinkedIn'),
    format: String(data.format || 'Carousel'),
    status: (data.status as ContentDraft['status']) || 'Draft',
    updated: 'Synced',
    hook: String(data.hook || ''),
    body: String(data.body || ''),
    cta: String(data.cta || ''),
    hashtags: String(data.hashtags || ''),
    mediaName: String(data.mediaName || ''),
    mediaMeta: String(data.mediaMeta || ''),
  };
}

export function mapMediaDoc(data: DocumentData): MediaAsset {
  return {
    id: String(data.id),
    workspaceId: String(data.workspaceId),
    ownerId: String(data.ownerId),
    filename: String(data.filename),
    type: data.type === 'video' ? 'video' : 'image',
    format: String(data.format || 'PNG'),
    dimensions: String(data.dimensions || '1200 × 630'),
    sizeMB: Number(data.sizeMB || 1.5),
    daysAgo: 1,
    uploadedLabel: 'Synced',
    author: 'Workspace Owner',
    brand: String(data.brand || ''),
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    alt: String(data.alt || ''),
    artwork: (data.artwork as MediaAsset['artwork']) || 'dashboard-ui',
    accent: (data.accent as MediaAsset['accent']) || 'light',
    usedIn: [],
  };
}

export function mapCalendarPostDoc(data: DocumentData): CalendarPost {
  return {
    id: String(data.id),
    workspaceId: String(data.workspaceId),
    ownerId: String(data.ownerId),
    date: String(data.date),
    time: String(data.time),
    timeLabel: String(data.timeLabel || data.time),
    title: String(data.title),
    platform: String(data.platform),
    brand: String(data.brand || ''),
    type: String(data.type || 'Carousel'),
    status: (data.status as CalendarPost['status']) || 'Scheduled',
    version: String(data.version || 'v1'),
    thumb: (data.thumb as CalendarPost['thumb']) || 'carousel',
    copy: String(data.copy || ''),
    timezone: String(data.timezone || 'America/New_York'),
    history: ['Synced from workspace'],
  };
}

export function mapSocialAccountDoc(data: DocumentData): SocialAccount {
  return {
    id: String(data.id),
    workspaceId: String(data.workspaceId),
    ownerId: String(data.ownerId),
    platform: String(data.platform),
    name: String(data.name),
    handle: String(data.handle || ''),
    initials: String(data.initials || 'AC'),
    accountType: String(data.accountType || 'Business Account'),
    platformId: String(data.platformId || ''),
    status: (data.status as SocialAccount['status']) || 'Active',
    eligibility: (data.eligibility as SocialAccount['eligibility']) || 'Eligible',
    connectedBy: String(data.connectedBy || 'Owner'),
    connectedDate: String(data.connectedDate || 'Synced'),
    lastSync: String(data.lastSync || 'Just now'),
    permissionsSummary: String(data.permissionsSummary || 'Standard publishing scopes'),
    permissions: ['Read profile info', 'Publish supported content', 'Read analytics'],
    capabilities: [
      { label: 'Publish text', state: 'Supported' },
      { label: 'Publish images', state: 'Supported' },
      { label: 'Publish videos', state: 'Supported' },
      { label: 'Publish carousels', state: 'Supported' },
      { label: 'Retrieve publishing status', state: 'Supported' },
      { label: 'Retrieve analytics', state: 'Supported' },
    ],
  };
}

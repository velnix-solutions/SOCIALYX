import type { AppRoute } from './routes';

export interface WorkspaceItem {
  id: string;
  orgId?: string;
  ownerId: string;
  name: string;
  description: string;
  industry: string;
  timezone: string;
  logoPreview?: string;
}

export interface BrandItem {
  id: string;
  workspaceId: string;
  ownerId: string;
  initials: string;
  name: string;
  industry: string;
  description: string;
  audience: string;
  voices: string[];
  language: string;
  restrictedTerms: string;
  status: 'Active' | 'Archived';
  updated: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  desc: string;
  time: string;
  read: boolean;
  category: 'Publishing' | 'Account' | 'Workflow';
  route: AppRoute;
}

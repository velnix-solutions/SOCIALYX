export interface AccountCapability {
  label: string;
  state: 'Supported' | 'Not Supported' | 'Requires Additional Permission';
}

export interface SocialAccount {
  id: string;
  workspaceId: string;
  ownerId: string;
  platform: string;
  name: string;
  handle: string;
  initials: string;
  accountType: string;
  platformId: string;
  status: 'Active' | 'Reauthorization Required' | 'Expiring Soon' | 'Connection Error';
  eligibility: 'Eligible' | 'Paused';
  connectedBy: string;
  connectedDate: string;
  lastSync: string;
  permissionsSummary: string;
  permissions: string[];
  capabilities: AccountCapability[];
}

export interface ActivityLogItem {
  id: string;
  icon: string;
  tone: string;
  account: string;
  desc: string;
  time: string;
  status: string;
}

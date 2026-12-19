import type { NotificationItem, WorkspaceItem } from '../../types';

export const SEED_WORKSPACES: WorkspaceItem[] = [
  {
    id: 'ws-acme',
    ownerId: 'demo-user-1',
    name: 'Acme Marketing',
    description: 'Primary B2B & brand content operations workspace.',
    industry: 'Marketing & Advertising',
    timezone: 'America/New_York',
  },
  {
    id: 'ws-velnix',
    ownerId: 'demo-user-1',
    name: 'Velnix Brand Studio',
    description: 'Design systems, creative direction, and agency client hub.',
    industry: 'Creative Studio',
    timezone: 'America/Los_Angeles',
  },
];

export const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'n1',
    title: 'Post ready for review',
    desc: '5-Step Human-in-the-Loop AI Review Checklist needs final editorial review.',
    time: '10m ago',
    read: false,
    category: 'Workflow',
    route: '/content-editor',
  },
  {
    id: 'n2',
    title: 'Facebook Page requires reauthorization',
    desc: 'Nordic Roast Page publishing token expired. Reconnect in Social Accounts.',
    time: '2h ago',
    read: false,
    category: 'Account',
    route: '/social-accounts',
  },
  {
    id: 'n3',
    title: 'Instagram post published',
    desc: 'Design System Token Reel was successfully delivered to @velnix.studio.',
    time: 'Yesterday',
    read: true,
    category: 'Publishing',
    route: '/calendar',
  },
];

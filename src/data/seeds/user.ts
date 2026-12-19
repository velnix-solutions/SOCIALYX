import type { TeamMember, UserProfile } from '../../types';

export const DEFAULT_USER: UserProfile = {
  uid: 'demo-user-1',
  email: 'alex.morgan@acme.io',
  fullName: 'Alex Morgan',
  initials: 'AL',
  role: 'Owner',
  goals: ['Create consistent social content', 'Plan campaigns visually'],
  platforms: ['Instagram', 'Facebook', 'LinkedIn'],
  onboardingCompleted: true,
  activeWorkspaceId: 'ws-acme',
  themePreference: 'light',
};

export const SEED_TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'tm-1',
    name: 'Alex Morgan',
    email: 'alex.morgan@acme.io',
    initials: 'AL',
    role: 'Owner',
    status: 'Active',
    joined: 'Oct 12, 2026',
  },
  {
    id: 'tm-2',
    name: 'Maya Lin',
    email: 'maya.lin@acme.io',
    initials: 'ML',
    role: 'Admin',
    status: 'Active',
    joined: 'Nov 02, 2026',
  },
  {
    id: 'tm-3',
    name: 'Jordan Lee',
    email: 'jordan.lee@acme.io',
    initials: 'JL',
    role: 'Editor',
    status: 'Active',
    joined: 'Nov 19, 2026',
  },
];

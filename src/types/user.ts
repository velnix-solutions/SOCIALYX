import type { ThemePreference } from './appearance';

export interface UserProfile {
  uid: string;
  email: string;
  fullName: string;
  initials: string;
  role: string;
  goals: string[];
  platforms: string[];
  onboardingCompleted: boolean;
  activeWorkspaceId: string;
  themePreference?: ThemePreference;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  initials: string;
  role: 'Owner' | 'Admin' | 'Editor' | 'Reviewer';
  status: 'Active' | 'Invited';
  joined: string;
}

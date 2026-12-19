export interface TrendItem {
  id: string;
  title: string;
  category: string;
  platform: string;
  momentum: 'Rising' | 'Peak' | 'Emerging' | 'Consistent';
  timeframe: string;
  summary: string;
  whyTrending: string;
  angles: string[];
  saved: boolean;
}

export interface IdeaActivity {
  text: string;
  time: string;
}

export interface ContentIdea {
  id: string;
  workspaceId: string;
  ownerId: string;
  title: string;
  description: string;
  angle: string;
  brand: string;
  category: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Inbox' | 'In Progress' | 'Ready to Create' | 'Archived';
  platform: string;
  format: string;
  source: string;
  relatedTrend: string;
  createdAt: string;
  updatedAt: string;
  activity: IdeaActivity[];
}

export interface PlatformVariation {
  format: string;
  limit: number;
  hook: string;
  body: string;
  cta: string;
  hashtags: string;
}

export interface ContentDraft {
  id: string;
  workspaceId: string;
  ownerId: string;
  title: string;
  brand: string;
  platform: string;
  format: string;
  status: 'Draft' | 'In Review' | 'Approved' | 'Scheduled';
  updated: string;
  hook: string;
  body: string;
  cta: string;
  hashtags: string;
  mediaName: string;
  mediaMeta: string;
  variations?: Record<string, PlatformVariation>;
}

export interface MediaUsageRef {
  id: string;
  title: string;
  channel: string;
}

export interface MediaAsset {
  id: string;
  workspaceId: string;
  ownerId: string;
  filename: string;
  type: 'image' | 'video';
  format: string;
  dimensions: string;
  sizeMB: number;
  duration?: string;
  daysAgo: number;
  uploadedLabel: string;
  author: string;
  brand: string;
  tags: string[];
  alt: string;
  artwork: 'dashboard-ui' | 'video-reel' | 'brand-kit' | 'carousel-slide' | 'promo';
  accent: 'light' | 'navy' | 'slate';
  previewDataUrl?: string;
  usedIn: MediaUsageRef[];
}

export interface CalendarPost {
  id: string;
  workspaceId: string;
  ownerId: string;
  date: string;
  time: string;
  timeLabel: string;
  title: string;
  platform: string;
  brand: string;
  type: string;
  status: 'Scheduled' | 'Draft' | 'Published' | 'Publishing' | 'Failed';
  version: string;
  thumb: 'carousel' | 'video' | 'card';
  copy: string;
  timezone?: string;
  note?: string;
  history: string[];
}

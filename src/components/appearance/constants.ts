export type PreviewChannel = 'All Channels' | 'LinkedIn' | 'Instagram';

export const PREVIEW_DATA: Record<
  PreviewChannel,
  {
    reach: string;
    reachDelta: string;
    engagement: string;
    engagementDelta: string;
    scheduled: string;
    scheduledNote: string;
    bars: number[];
    rows: { campaign: string; channel: string; state: string; time: string }[];
  }
> = {
  'All Channels': {
    reach: '148.2K',
    reachDelta: '+18.4%',
    engagement: '5.8%',
    engagementDelta: '+0.9%',
    scheduled: '24',
    scheduledNote: 'Next 7 days',
    bars: [42, 64, 54, 78, 68, 92, 84],
    rows: [
      { campaign: 'Q4 Product Narrative', channel: 'LinkedIn', state: 'Scheduled', time: '09:30 AM' },
      { campaign: 'Studio Behind-the-Scenes', channel: 'Instagram', state: 'Approved', time: '02:00 PM' },
      { campaign: 'Creator Benchmarks Report', channel: 'X / Threads', state: 'In Review', time: '05:15 PM' },
    ],
  },
  LinkedIn: {
    reach: '86.4K',
    reachDelta: '+22.1%',
    engagement: '6.4%',
    engagementDelta: '+1.2%',
    scheduled: '11',
    scheduledNote: 'B2B cadence',
    bars: [48, 58, 72, 66, 86, 94, 88],
    rows: [
      { campaign: 'Q4 Product Narrative', channel: 'LinkedIn', state: 'Scheduled', time: '09:30 AM' },
      { campaign: 'Executive AI Playbook', channel: 'LinkedIn', state: 'Approved', time: '11:45 AM' },
      { campaign: 'Agency Workflow Tear-Down', channel: 'LinkedIn', state: 'Draft', time: '04:00 PM' },
    ],
  },
  Instagram: {
    reach: '61.8K',
    reachDelta: '+14.7%',
    engagement: '5.1%',
    engagementDelta: '+0.6%',
    scheduled: '13',
    scheduledNote: 'Reels & Carousels',
    bars: [36, 70, 48, 82, 60, 76, 90],
    rows: [
      { campaign: 'Studio Behind-the-Scenes', channel: 'Instagram', state: 'Approved', time: '02:00 PM' },
      { campaign: 'Visual Identity Carousel', channel: 'Instagram', state: 'Scheduled', time: '06:30 PM' },
      { campaign: 'Weekly Trend Recap Reel', channel: 'Instagram', state: 'In Review', time: '08:00 PM' },
    ],
  },
};

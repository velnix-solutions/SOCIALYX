import React, { useEffect, useMemo, useState } from 'react';
import { AppShell } from '../../components/layout/AppShell';
import { CalendarThumb, PlatformIcon } from '../../components/layout/BrandMark';
import { useAppState } from '../../context/AppStateContext';

type RangeKey = '30d' | '7d' | '90d' | 'this-month' | 'last-month' | 'custom';
type ChartMetric = 'reach' | 'impressions' | 'engagement' | 'rate';
type ChartGrouping = 'daily' | 'weekly' | 'monthly';
type ContentSort = 'reach' | 'engagement' | 'rate' | 'impressions' | 'recent';

interface PlatformCardData {
  id: 'Instagram' | 'LinkedIn' | 'Facebook';
  account: string;
  brand: string;
  freshness: 'Up to Date' | 'Partial Data';
  freshnessTone: string;
  reachNum: number;
  impressionsNum: number;
  engagementNum: number;
  posts: number;
  period: string;
  note: string;
  spark: (number | null)[];
}

interface TopContentItem {
  id: string;
  title: string;
  brand: string;
  platform: 'Instagram' | 'LinkedIn' | 'Facebook';
  account: string;
  format: 'Video / Reel' | 'Carousel' | 'Single Image' | 'Text Post';
  published: string;
  publishedTs: number;
  reach: number;
  impressions: number;
  engagement: number;
  rate: number;
  thumb: 'video' | 'carousel' | 'card';
  notes: string;
}

interface AiInsightItem {
  id: string;
  type: string;
  confidence: string;
  fact: string;
  interpretation: string;
  actionLabel: string;
  linkedContentId: string;
}

const PLATFORM_CARDS: PlatformCardData[] = [
  {
    id: 'Instagram',
    account: '@velnix.studio',
    brand: 'Velnix Studio',
    freshness: 'Up to Date',
    freshnessTone: 'bg-success-soft text-success',
    reachNum: 22400,
    impressionsNum: 41200,
    engagementNum: 1980,
    posts: 7,
    period: 'Nov 19 – Dec 18',
    note: 'Includes Reels & Carousels. Directly reported via Meta Graph API.',
    spark: [28, 34, 31, 42, 46, 52, 58],
  },
  {
    id: 'LinkedIn',
    account: '@acme-cloud',
    brand: 'Acme Cloud',
    freshness: 'Up to Date',
    freshnessTone: 'bg-success-soft text-success',
    reachNum: 16900,
    impressionsNum: 29800,
    engagementNum: 1090,
    posts: 6,
    period: 'Nov 19 – Dec 18',
    note: 'Saves metric unavailable from LinkedIn Organization API.',
    spark: [22, 25, 29, 30, 35, 39, 44],
  },
  {
    id: 'Facebook',
    account: 'Nova Retail Page',
    brand: 'Nova Retail',
    freshness: 'Partial Data',
    freshnessTone: 'bg-warning-soft text-warning',
    reachNum: 8900,
    impressionsNum: 13600,
    engagementNum: 350,
    posts: 5,
    period: 'Nov 19 – Dec 15',
    note: 'Sync paused Dec 16 (OAuth expired). Figures exclude Dec 16–18.',
    spark: [19, 18, 21, 16, 15, null, null],
  },
];

const ENGAGEMENT_BREAKDOWN = [
  { label: 'Likes / Reactions', value: 1840, pct: 53.8, scope: 'All 3 platforms (Normalized)' },
  { label: 'Shares / Reposts', value: 580, pct: 17.0, scope: 'All 3 platforms (Normalized)' },
  { label: 'Comments', value: 490, pct: 14.3, scope: 'All 3 platforms (Normalized)' },
  { label: 'Link Clicks', value: 310, pct: 9.1, scope: 'LinkedIn & Facebook only' },
  { label: 'Saves', value: 200, pct: 5.8, scope: 'Instagram only (Unavailable on LI/FB)' },
];

const FORMAT_PERFORMANCE = [
  { format: 'Video / Reel', posts: 5, rate: '5.12%', avgEng: 268, width: 88 },
  { format: 'Carousel', posts: 6, rate: '4.24%', avgEng: 214, width: 74 },
  { format: 'Single Image', posts: 5, rate: '2.95%', avgEng: 112, width: 50 },
  { format: 'Text Post', posts: 2, rate: '2.30%', avgEng: 78, width: 38 },
];

const TOP_CONTENT: TopContentItem[] = [
  {
    id: 'cnt_101',
    title: 'Design System Token Reel',
    brand: 'Velnix Studio',
    platform: 'Instagram',
    account: '@velnix.studio',
    format: 'Video / Reel',
    published: 'Dec 15, 2026',
    publishedTs: Date.parse('2026-12-15'),
    reach: 9400,
    impressions: 16200,
    engagement: 890,
    rate: 5.49,
    thumb: 'video',
    notes: 'High watch-through completion on first 3 seconds.',
  },
  {
    id: 'cnt_102',
    title: 'Q4 Analytics Benchmarks',
    brand: 'Acme Cloud',
    platform: 'LinkedIn',
    account: '@acme-cloud',
    format: 'Carousel',
    published: 'Dec 14, 2026',
    publishedTs: Date.parse('2026-12-14'),
    reach: 7100,
    impressions: 12800,
    engagement: 540,
    rate: 4.22,
    thumb: 'carousel',
    notes: 'Strong repost velocity among B2B marketing leads.',
  },
  {
    id: 'cnt_103',
    title: 'AI Workflow Automation Guide',
    brand: 'Velnix Studio',
    platform: 'Instagram',
    account: '@velnix.studio',
    format: 'Carousel',
    published: 'Dec 10, 2026',
    publishedTs: Date.parse('2026-12-10'),
    reach: 6200,
    impressions: 10900,
    engagement: 470,
    rate: 4.31,
    thumb: 'carousel',
    notes: '112 Saves recorded via Instagram Graph API.',
  },
  {
    id: 'cnt_104',
    title: 'Enterprise Brand Governance',
    brand: 'Acme Cloud',
    platform: 'LinkedIn',
    account: '@acme-cloud',
    format: 'Single Image',
    published: 'Dec 06, 2026',
    publishedTs: Date.parse('2026-12-06'),
    reach: 4800,
    impressions: 8400,
    engagement: 295,
    rate: 3.51,
    thumb: 'card',
    notes: 'Consistent link clicks from workspace admins.',
  },
  {
    id: 'cnt_105',
    title: 'Winter Retail Lookbook Preview',
    brand: 'Nova Retail',
    platform: 'Facebook',
    account: 'Nova Retail Page',
    format: 'Single Image',
    published: 'Dec 03, 2026',
    publishedTs: Date.parse('2026-12-03'),
    reach: 3900,
    impressions: 6100,
    engagement: 170,
    rate: 2.79,
    thumb: 'card',
    notes: 'Snapshot captured prior to Dec 16 Facebook OAuth expiration.',
  },
];

const INITIAL_INSIGHTS: AiInsightItem[] = [
  {
    id: 'ins_1',
    type: 'Content Opportunity',
    confidence: 'Moderate Confidence',
    fact: 'Video / Reel posts averaged 5.12% engagement rate (n=5) vs. 2.95% for Single Image posts (n=5) during Nov 19 – Dec 18.',
    interpretation:
      'Short-form product walkthroughs appear to attract higher interaction per impression on Instagram.',
    actionLabel: 'Create Content from Insight',
    linkedContentId: 'cnt_101',
  },
  {
    id: 'ins_2',
    type: 'Platform Observation',
    confidence: 'High Confidence',
    fact: 'LinkedIn (@acme-cloud) recorded 1,090 normalized engagements across 6 posts (+16.2% vs. prior 30-day window).',
    interpretation: 'Carousel benchmarks drove 49% of total LinkedIn engagements in this period.',
    actionLabel: 'Create Content from Insight',
    linkedContentId: 'cnt_102',
  },
  {
    id: 'ins_3',
    type: 'Data Limitation Notice',
    confidence: 'Action Required',
    fact: 'Facebook (Nova Retail Page) has no new snapshots after Dec 15 due to expired OAuth authorization.',
    interpretation:
      'Reauthorize the Facebook account in Social Accounts before comparing December totals.',
    actionLabel: 'Create Content from Insight',
    linkedContentId: 'cnt_105',
  },
];

const CHART_SERIES_BY_GROUP: Record<
  ChartGrouping,
  Record<
    ChartMetric,
    {
      labels: string[];
      ig: number[];
      li: number[];
      fb: (number | null)[];
    }
  >
> = {
  daily: {
    reach: {
      labels: ['Nov 20', 'Nov 25', 'Nov 30', 'Dec 05', 'Dec 10', 'Dec 15', 'Dec 18'],
      ig: [2400, 2900, 2700, 3400, 3600, 4100, 4300],
      li: [1800, 2000, 2300, 2400, 2700, 2900, 3100],
      fb: [1500, 1400, 1600, 1300, 1450, 1250, null],
    },
    impressions: {
      labels: ['Nov 20', 'Nov 25', 'Nov 30', 'Dec 05', 'Dec 10', 'Dec 15', 'Dec 18'],
      ig: [4200, 5100, 4800, 6200, 6500, 7200, 7600],
      li: [3100, 3500, 4000, 4200, 4700, 5100, 5400],
      fb: [2200, 2100, 2400, 2000, 2200, 1900, null],
    },
    engagement: {
      labels: ['Nov 20', 'Nov 25', 'Nov 30', 'Dec 05', 'Dec 10', 'Dec 15', 'Dec 18'],
      ig: [190, 240, 220, 290, 310, 360, 380],
      li: [110, 130, 150, 160, 175, 190, 205],
      fb: [62, 58, 65, 52, 59, 48, null],
    },
    rate: {
      labels: ['Nov 20', 'Nov 25', 'Nov 30', 'Dec 05', 'Dec 10', 'Dec 15', 'Dec 18'],
      ig: [4.5, 4.7, 4.6, 4.7, 4.8, 5.0, 5.0],
      li: [3.5, 3.7, 3.7, 3.8, 3.7, 3.7, 3.8],
      fb: [2.8, 2.7, 2.7, 2.6, 2.7, 2.5, null],
    },
  },
  weekly: {
    reach: {
      labels: ['Wk Nov 18', 'Wk Nov 25', 'Wk Dec 02', 'Wk Dec 09', 'Wk Dec 16'],
      ig: [4800, 5300, 5900, 6700, 7400],
      li: [3400, 3900, 4200, 4700, 5100],
      fb: [2900, 2850, 2600, 2450, null],
    },
    impressions: {
      labels: ['Wk Nov 18', 'Wk Nov 25', 'Wk Dec 02', 'Wk Dec 09', 'Wk Dec 16'],
      ig: [8600, 9500, 10800, 12100, 13400],
      li: [6100, 6900, 7400, 8200, 8900],
      fb: [4300, 4200, 3900, 3700, null],
    },
    engagement: {
      labels: ['Wk Nov 18', 'Wk Nov 25', 'Wk Dec 02', 'Wk Dec 09', 'Wk Dec 16'],
      ig: [390, 445, 510, 590, 660],
      li: [215, 250, 280, 315, 345],
      fb: [120, 114, 102, 92, null],
    },
    rate: {
      labels: ['Wk Nov 18', 'Wk Nov 25', 'Wk Dec 02', 'Wk Dec 09', 'Wk Dec 16'],
      ig: [4.5, 4.7, 4.7, 4.9, 4.9],
      li: [3.5, 3.6, 3.8, 3.8, 3.9],
      fb: [2.8, 2.7, 2.6, 2.5, null],
    },
  },
  monthly: {
    reach: {
      labels: ['Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026 (MTD)'],
      ig: [14200, 17800, 20600, 22400],
      li: [11200, 13600, 15200, 16900],
      fb: [9800, 10400, 9600, 8900],
    },
    impressions: {
      labels: ['Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026 (MTD)'],
      ig: [26400, 32100, 37500, 41200],
      li: [19800, 23900, 26800, 29800],
      fb: [15200, 16100, 14800, 13600],
    },
    engagement: {
      labels: ['Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026 (MTD)'],
      ig: [1180, 1490, 1760, 1980],
      li: [680, 840, 960, 1090],
      fb: [390, 410, 380, 350],
    },
    rate: {
      labels: ['Sep 2026', 'Oct 2026', 'Nov 2026', 'Dec 2026 (MTD)'],
      ig: [4.47, 4.64, 4.69, 4.81],
      li: [3.43, 3.51, 3.58, 3.66],
      fb: [2.57, 2.55, 2.57, 2.57],
    },
  },
};

const RANGE_METADATA: Record<RangeKey, { label: string; compare: string; multiplier: number }> = {
  '30d': { label: 'Nov 19 – Dec 18, 2026', compare: 'Oct 20 – Nov 18', multiplier: 1 },
  '7d': { label: 'Dec 12 – Dec 18, 2026', compare: 'Dec 5 – Dec 11', multiplier: 0.28 },
  '90d': { label: 'Sep 20 – Dec 18, 2026', compare: 'Jun 22 – Sep 19', multiplier: 2.75 },
  'this-month': { label: 'Dec 1 – Dec 18, 2026', compare: 'Nov 1 – Nov 18', multiplier: 0.64 },
  'last-month': { label: 'Nov 1 – Nov 30, 2026', compare: 'Oct 1 – Oct 31', multiplier: 0.92 },
  custom: { label: 'Custom Window', compare: 'Preceding interval', multiplier: 1 },
};

function formatCompact(value: number): string {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}K`;
  }
  return value.toLocaleString();
}

export function AnalyticsPage() {
  const { navigate, showToast } = useAppState();

  const [range, setRange] = useState<RangeKey>('30d');
  const [customStart, setCustomStart] = useState('2026-11-19');
  const [customEnd, setCustomEnd] = useState('2026-12-18');
  const [appliedCustomLabel, setAppliedCustomLabel] = useState('Nov 19 – Dec 18, 2026');

  const [platformFilter, setPlatformFilter] = useState('all');
  const [brandFilter, setBrandFilter] = useState('all');
  const [formatFilter, setFormatFilter] = useState('all');
  const [contentSearch, setContentSearch] = useState('');
  const [sortBy, setSortBy] = useState<ContentSort>('reach');

  const [chartMetric, setChartMetric] = useState<ChartMetric>('reach');
  const [chartGrouping, setChartGrouping] = useState<ChartGrouping>('daily');
  const [chartHoverReadout, setChartHoverReadout] = useState(
    'Select or hover a point to inspect interval metrics'
  );

  const [aiInsights, setAiInsights] = useState<AiInsightItem[]>(INITIAL_INSIGHTS);
  const [activeContentId, setActiveContentId] = useState<string | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportFormat, setExportFormat] = useState<'CSV' | 'PDF'>('CSV');
  const [includePlatformKpis, setIncludePlatformKpis] = useState(true);
  const [includeTopContent, setIncludeTopContent] = useState(true);
  const [includeAiInsights, setIncludeAiInsights] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState('Dec 18, 9:58 AM PST');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (exportOpen) setExportOpen(false);
      else if (activeContentId) setActiveContentId(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeContentId, exportOpen]);

  const filteredPlatformCards = useMemo(
    () =>
      PLATFORM_CARDS.filter((p) => {
        if (platformFilter !== 'all' && p.id !== platformFilter) return false;
        if (brandFilter !== 'all' && p.brand !== brandFilter) return false;
        return true;
      }),
    [brandFilter, platformFilter]
  );

  const rangeMeta = RANGE_METADATA[range];

  const kpiSummary = useMemo(() => {
    const mult = rangeMeta.multiplier;
    const baseCards = filteredPlatformCards.length > 0 ? filteredPlatformCards : PLATFORM_CARDS;
    const totalReach = Math.round(baseCards.reduce((s, p) => s + p.reachNum, 0) * mult);
    const totalImpressions = Math.round(
      baseCards.reduce((s, p) => s + p.impressionsNum, 0) * mult
    );
    const totalEngagement = Math.round(
      baseCards.reduce((s, p) => s + p.engagementNum, 0) * mult
    );
    const totalPosts = Math.max(1, Math.round(baseCards.reduce((s, p) => s + p.posts, 0) * mult));
    const rate =
      totalImpressions > 0 ? `${((totalEngagement / totalImpressions) * 100).toFixed(2)}%` : '0.00%';

    return {
      reach: formatCompact(totalReach),
      impressions: formatCompact(totalImpressions),
      engagement: totalEngagement.toLocaleString(),
      rate,
      posts: totalPosts,
      accountCount: baseCards.length,
    };
  }, [filteredPlatformCards, rangeMeta.multiplier]);

  const filteredContent = useMemo(() => {
    const q = contentSearch.trim().toLowerCase();
    const list = TOP_CONTENT.filter((c) => {
      if (platformFilter !== 'all' && c.platform !== platformFilter) return false;
      if (brandFilter !== 'all' && c.brand !== brandFilter) return false;
      if (formatFilter !== 'all' && c.format !== formatFilter) return false;
      if (q && !`${c.title} ${c.brand} ${c.platform} ${c.format}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'engagement') return b.engagement - a.engagement;
      if (sortBy === 'rate') return b.rate - a.rate;
      if (sortBy === 'impressions') return b.impressions - a.impressions;
      if (sortBy === 'recent') return b.publishedTs - a.publishedTs;
      return b.reach - a.reach;
    });
    return sorted;
  }, [brandFilter, contentSearch, formatFilter, platformFilter, sortBy]);

  const activeContent = useMemo(
    () => TOP_CONTENT.find((c) => c.id === activeContentId) ?? null,
    [activeContentId]
  );

  const chartData = useMemo(() => {
    const series = CHART_SERIES_BY_GROUP[chartGrouping][chartMetric];
    const w = 780;
    const h = 240;
    const padL = 52;
    const padR = 24;
    const padT = 20;
    const padB = 34;
    const innerW = w - padL - padR;
    const innerH = h - padT - padB;

    const visibleSeries: number[] = [];
    if (platformFilter === 'all' || platformFilter === 'Instagram') visibleSeries.push(...series.ig);
    if (platformFilter === 'all' || platformFilter === 'LinkedIn') visibleSeries.push(...series.li);
    if (platformFilter === 'all' || platformFilter === 'Facebook') {
      series.fb.forEach((v) => {
        if (v !== null) visibleSeries.push(v);
      });
    }
    const maxVal = Math.max(1, ...(visibleSeries.length > 0 ? visibleSeries : series.ig)) * 1.12;
    const xFor = (i: number) =>
      padL + (series.labels.length > 1 ? (i / (series.labels.length - 1)) * innerW : innerW / 2);
    const yFor = (v: number) => padT + innerH - (v / maxVal) * innerH;

    const buildPath = (arr: (number | null)[]) => {
      let d = '';
      arr.forEach((v, i) => {
        if (v === null) return;
        const cmd = i === 0 || arr[i - 1] === null ? 'M' : 'L';
        d += `${cmd}${xFor(i).toFixed(1)},${yFor(v).toFixed(1)} `;
      });
      return d.trim();
    };

    const gridLines = [0, 1, 2, 3, 4].map((g) => {
      const val = maxVal * (g / 4);
      const y = yFor(val);
      const label =
        chartMetric === 'rate'
          ? `${val.toFixed(1)}%`
          : val >= 1000
            ? `${(val / 1000).toFixed(1)}K`
            : String(Math.round(val));
      return { y, label };
    });

    const fbLastValidIdx = series.fb.reduce<number>(
      (acc, val, idx) => (val !== null ? idx : acc),
      -1
    );
    const fbLastVal = fbLastValidIdx >= 0 ? series.fb[fbLastValidIdx] : null;
    const fbGap =
      fbLastValidIdx >= 0 && fbLastValidIdx < series.fb.length - 1 && fbLastVal !== null
        ? {
            x1: xFor(fbLastValidIdx),
            y1: yFor(fbLastVal),
            x2: xFor(series.labels.length - 1),
            y2: yFor(fbLastVal),
          }
        : null;

    return {
      w,
      h,
      padL,
      padR,
      series,
      gridLines,
      xFor,
      yFor,
      igPath: buildPath(series.ig),
      liPath: buildPath(series.li),
      fbPath: buildPath(series.fb),
      fbGap,
    };
  }, [chartGrouping, chartMetric, platformFilter]);

  const handleClearFilters = () => {
    setRange('30d');
    setPlatformFilter('all');
    setBrandFilter('all');
    setFormatFilter('all');
    setContentSearch('');
  };

  const handleRefreshData = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      setLastUpdatedLabel('Dec 18, 10:02 AM PST');
      showToast('Analytics snapshots synchronized');
    }, 400);
  };

  const handleGenerateExport = () => {
    if (exportFormat === 'CSV') {
      const rows = [
        ['Title', 'Brand', 'Platform', 'Format', 'Published', 'Reach', 'Impressions', 'Engagement', 'Engagement Rate'],
        ...filteredContent.map((c) => [
          `"${c.title.replace(/"/g, '""')}"`,
          `"${c.brand}"`,
          c.platform,
          `"${c.format}"`,
          `"${c.published}"`,
          String(c.reach),
          String(c.impressions),
          String(c.engagement),
          `${c.rate.toFixed(2)}%`,
        ]),
      ];
      const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], {
        type: 'text/csv;charset=utf-8;',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `socialyx-analytics-${range}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
    setExportOpen(false);
    showToast(`${exportFormat} analytics report generated`);
  };

  const scopeLabel =
    range === 'custom' ? appliedCustomLabel : rangeMeta.label;

  return (
    <AppShell title="Analytics" section="Insights">
      <div className="flex flex-col gap-gutter-lg pb-12">
        {/* 1. PAGE HEADER & GLOBAL FILTERS */}
        <section className="flex flex-col gap-gutter-md">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h1 className="font-headline text-headline-lg text-deep-navy truncate max-w-full">
                  Analytics
                </h1>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-light-blue px-gutter-sm py-1 text-primary-hover whitespace-nowrap shrink-0">
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    verified
                  </span>
                  <span className="font-label text-label-sm">
                    Last updated {lastUpdatedLabel} · Partial Data
                  </span>
                </span>
              </div>
              <p className="font-body text-body-md text-on-surface-secondary">
                Understand your social media performance, compare platforms, and discover what is
                working across your content.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                onClick={handleRefreshData}
                className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface inline-flex items-center gap-gutter-xs whitespace-nowrap shrink-0 transition-colors"
              >
                <span
                  className={`material-symbols-outlined text-title-md text-primary ${
                    refreshing ? 'animate-spin' : ''
                  }`}
                  aria-hidden="true"
                >
                  sync
                </span>
                <span className="font-label text-label-md">Refresh Data</span>
              </button>
              <button
                type="button"
                onClick={() => setExportOpen(true)}
                className="min-h-[40px] px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary inline-flex items-center gap-gutter-xs whitespace-nowrap shrink-0 transition-colors"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  download
                </span>
                <span className="font-label text-label-md">Export Report</span>
              </button>
            </div>
          </div>

          {/* Global Filter Bar */}
          <div className="bg-surface-card border border-outline rounded-xl p-gutter-md flex flex-col gap-gutter-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-sm">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="filter-range"
                  className="font-label text-label-sm text-on-surface-secondary"
                >
                  Date Range
                </label>
                <select
                  id="filter-range"
                  value={range}
                  onChange={(e) => setRange(e.target.value as RangeKey)}
                  className="h-10 rounded border border-outline bg-surface px-3 text-body-sm text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option value="30d">Last 30 Days (Nov 19 – Dec 18)</option>
                  <option value="7d">Last 7 Days (Dec 12 – Dec 18)</option>
                  <option value="90d">Last 90 Days (Sep 20 – Dec 18)</option>
                  <option value="this-month">This Month (Dec 1 – Dec 18)</option>
                  <option value="last-month">Last Month (Nov 1 – Nov 30)</option>
                  <option value="custom">Custom Range</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="filter-platform"
                  className="font-label text-label-sm text-on-surface-secondary"
                >
                  Platform
                </label>
                <select
                  id="filter-platform"
                  value={platformFilter}
                  onChange={(e) => setPlatformFilter(e.target.value)}
                  className="h-10 rounded border border-outline bg-surface px-3 text-body-sm text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option value="all">All Connected Platforms (3)</option>
                  <option value="Instagram">Instagram (@velnix.studio)</option>
                  <option value="LinkedIn">LinkedIn (@acme-cloud)</option>
                  <option value="Facebook">Facebook (Nova Retail Page)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="filter-brand"
                  className="font-label text-label-sm text-on-surface-secondary"
                >
                  Brand
                </label>
                <select
                  id="filter-brand"
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value)}
                  className="h-10 rounded border border-outline bg-surface px-3 text-body-sm text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option value="all">All Brands</option>
                  <option value="Velnix Studio">Velnix Studio</option>
                  <option value="Acme Cloud">Acme Cloud</option>
                  <option value="Nova Retail">Nova Retail</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="filter-format"
                  className="font-label text-label-sm text-on-surface-secondary"
                >
                  Content Format
                </label>
                <select
                  id="filter-format"
                  value={formatFilter}
                  onChange={(e) => setFormatFilter(e.target.value)}
                  className="h-10 rounded border border-outline bg-surface px-3 text-body-sm text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <option value="all">All Formats</option>
                  <option value="Video / Reel">Video / Reel</option>
                  <option value="Carousel">Carousel</option>
                  <option value="Single Image">Single Image</option>
                  <option value="Text Post">Text Post</option>
                </select>
              </div>

              <div className="flex flex-col justify-end">
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="min-h-[40px] px-3 rounded border border-outline bg-surface text-deep-navy hover:bg-surface-secondary font-label text-label-sm whitespace-nowrap transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            </div>

            {range === 'custom' && (
              <div className="pt-2 border-t border-outline flex flex-wrap items-center gap-gutter-sm">
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Custom Window:
                </span>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  aria-label="Start date"
                  className="h-10 rounded border border-outline bg-surface px-3 text-body-sm text-on-surface"
                />
                <span className="text-body-sm text-on-surface-secondary">to</span>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  aria-label="End date"
                  className="h-10 rounded border border-outline bg-surface px-3 text-body-sm text-on-surface"
                />
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCustomLabel(`${customStart} – ${customEnd}`);
                    showToast('Custom reporting window applied');
                  }}
                  className="min-h-[40px] px-3 rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm"
                >
                  Apply Range
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-outline">
              <span className="font-body text-body-sm text-on-surface-secondary">
                Scope: {scopeLabel} · {kpiSummary.accountCount} connected account
                {kpiSummary.accountCount === 1 ? '' : 's'} · Compared against {rangeMeta.compare}
              </span>
              <button
                type="button"
                onClick={() => navigate('/social-accounts')}
                className="inline-flex items-center gap-1.5 text-warning font-label text-label-sm hover:underline self-start sm:self-auto"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  info
                </span>
                <span>Facebook sync paused Dec 16 (OAuth expired)</span>
              </button>
            </div>
          </div>
        </section>

        {/* 2. FIVE ANALYTICS OVERVIEW KPI CARDS */}
        <section aria-label="Analytics overview" className="flex flex-col gap-gutter-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-gutter-md">
            <div className="bg-surface-card border border-outline rounded-xl p-gutter-md flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-start justify-between gap-2">
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Combined Platform Reach
                </span>
                <span className="w-9 h-9 rounded-lg bg-light-blue text-primary inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    podcasts
                  </span>
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-headline text-headline-md text-deep-navy tabular-nums">
                  {kpiSummary.reach}
                </span>
                <div className="flex items-center gap-1 text-success">
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    arrow_upward
                  </span>
                  <span className="font-label text-label-sm tabular-nums">
                    +12.4% vs prev. period
                  </span>
                </div>
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Non-deduplicated platform sum
                </span>
              </div>
            </div>

            <div className="bg-surface-card border border-outline rounded-xl p-gutter-md flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-start justify-between gap-2">
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Impressions
                </span>
                <span className="w-9 h-9 rounded-lg bg-light-blue text-primary inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    visibility
                  </span>
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-headline text-headline-md text-deep-navy tabular-nums">
                  {kpiSummary.impressions}
                </span>
                <div className="flex items-center gap-1 text-success">
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    arrow_upward
                  </span>
                  <span className="font-label text-label-sm tabular-nums">
                    +9.8% vs prev. period
                  </span>
                </div>
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Platform-reported views
                </span>
              </div>
            </div>

            <div className="bg-surface-card border border-outline rounded-xl p-gutter-md flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-start justify-between gap-2">
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Engagement
                </span>
                <span className="w-9 h-9 rounded-lg bg-light-blue text-primary inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    bolt
                  </span>
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-headline text-headline-md text-deep-navy tabular-nums">
                  {kpiSummary.engagement}
                </span>
                <div className="flex items-center gap-1 text-success">
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    arrow_upward
                  </span>
                  <span className="font-label text-label-sm tabular-nums">
                    +14.1% vs prev. period
                  </span>
                </div>
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Normalized interactions
                </span>
              </div>
            </div>

            <div className="bg-surface-card border border-outline rounded-xl p-gutter-md flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-start justify-between gap-2">
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Engagement Rate
                </span>
                <span className="w-9 h-9 rounded-lg bg-light-blue text-primary inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    percent
                  </span>
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-headline text-headline-md text-deep-navy tabular-nums">
                  {kpiSummary.rate}
                </span>
                <div className="flex items-center gap-1 text-success">
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    arrow_upward
                  </span>
                  <span className="font-label text-label-sm tabular-nums">
                    +0.16 pp vs prev. period
                  </span>
                </div>
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Calculated: Engagement ÷ Impressions
                </span>
              </div>
            </div>

            <div className="bg-surface-card border border-outline rounded-xl p-gutter-md flex flex-col justify-between gap-gutter-sm">
              <div className="flex items-start justify-between gap-2">
                <span className="font-label text-label-sm text-on-surface-secondary truncate">
                  Published Posts
                </span>
                <span className="w-9 h-9 rounded-lg bg-light-blue text-primary inline-flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    send
                  </span>
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-headline text-headline-md text-deep-navy tabular-nums">
                  {kpiSummary.posts}
                </span>
                <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                  Selected period · {kpiSummary.accountCount} platform
                  {kpiSummary.accountCount === 1 ? '' : 's'}
                </span>
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Confirmed via Publishing Center
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 3. PERFORMANCE OVERVIEW LINE CHART */}
        <section
          aria-label="Performance overview chart"
          className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-title text-title-lg text-deep-navy">Performance Overview</h2>
              <p className="font-body text-body-sm text-on-surface-secondary">
                Track how your social media performance changes over time. Missing sync intervals
                are shown as dashed gaps.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <div
                role="tablist"
                aria-label="Chart metric"
                className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-surface border border-outline"
              >
                {(
                  [
                    ['reach', 'Reach'],
                    ['impressions', 'Impressions'],
                    ['engagement', 'Engagement'],
                    ['rate', 'Eng. Rate'],
                  ] as const
                ).map(([key, label]) => {
                  const active = chartMetric === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setChartMetric(key)}
                      className={`min-h-[36px] px-3 rounded-md font-label text-label-sm whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-surface-card text-primary border border-outline'
                          : 'text-on-surface-secondary hover:text-deep-navy'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <div
                role="group"
                aria-label="Date grouping"
                className="inline-flex items-center gap-1 p-1 rounded-lg bg-surface border border-outline"
              >
                {(
                  [
                    ['daily', 'Daily'],
                    ['weekly', 'Weekly'],
                    ['monthly', 'Monthly'],
                  ] as const
                ).map(([key, label]) => {
                  const active = chartGrouping === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setChartGrouping(key);
                        showToast(`Grouping updated to ${key}`);
                      }}
                      className={`min-h-[36px] px-2.5 rounded-md font-label text-label-sm whitespace-nowrap shrink-0 transition-colors ${
                        active
                          ? 'bg-surface-card text-deep-navy border border-outline'
                          : 'text-on-surface-secondary hover:text-deep-navy'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-gutter-sm px-gutter-sm py-2 rounded-lg bg-surface border border-outline">
            <div className="flex flex-wrap items-center gap-gutter-md">
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-deep-navy">
                <span className="w-3 h-1 rounded-full bg-primary inline-block" /> Instagram
                (@velnix.studio)
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-deep-navy">
                <span className="w-3 h-1 rounded-full bg-secondary-blue inline-block" /> LinkedIn
                (@acme-cloud)
              </span>
              <span className="inline-flex items-center gap-1.5 font-label text-label-sm text-deep-navy">
                <span className="w-3 h-1 rounded-full bg-deep-navy inline-block" /> Facebook (Nova
                Retail · Dashed = Sync Gap)
              </span>
            </div>
            <span className="font-label text-label-sm text-primary-hover tabular-nums">
              {chartHoverReadout}
            </span>
          </div>

          <figure className="w-full overflow-x-auto">
            <div className="min-w-[560px]">
              <svg
                viewBox={`0 0 ${chartData.w} ${chartData.h}`}
                className="w-full h-auto"
                role="img"
                aria-label="Performance overview line chart"
              >
                {chartData.gridLines.map((g, idx) => (
                  <g key={idx}>
                    <line
                      x1={chartData.padL}
                      y1={g.y}
                      x2={chartData.w - chartData.padR}
                      y2={g.y}
                      stroke="var(--color-outline)"
                      strokeWidth="1"
                    />
                    <text
                      x={chartData.padL - 8}
                      y={g.y + 4}
                      textAnchor="end"
                      fill="var(--color-on-surface-secondary)"
                      fontSize="11"
                    >
                      {g.label}
                    </text>
                  </g>
                ))}

                {chartData.series.labels.map((lbl, i) => (
                  <text
                    key={lbl}
                    x={chartData.xFor(i)}
                    y={chartData.h - 8}
                    textAnchor="middle"
                    fill="var(--color-on-surface-secondary)"
                    fontSize="11"
                  >
                    {lbl}
                  </text>
                ))}

                {(platformFilter === 'all' || platformFilter === 'Facebook') && chartData.fbGap && (
                  <line
                    x1={chartData.fbGap.x1}
                    y1={chartData.fbGap.y1}
                    x2={chartData.fbGap.x2}
                    y2={chartData.fbGap.y2}
                    stroke="var(--color-deep-navy)"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    opacity="0.5"
                  />
                )}

                {(platformFilter === 'all' || platformFilter === 'Facebook') &&
                  chartData.fbPath && (
                    <path
                      d={chartData.fbPath}
                      fill="none"
                      stroke="var(--color-deep-navy)"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  )}

                {(platformFilter === 'all' || platformFilter === 'LinkedIn') && (
                  <path
                    d={chartData.liPath}
                    fill="none"
                    stroke="#3978F6"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                )}

                {(platformFilter === 'all' || platformFilter === 'Instagram') && (
                  <path
                    d={chartData.igPath}
                    fill="none"
                    stroke="#155EEF"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                )}

                {chartData.series.labels.map((lbl, i) => {
                  const igV = chartData.series.ig[i];
                  const liV = chartData.series.li[i];
                  const fbV = chartData.series.fb[i];
                  const fmt = (v: number | null) =>
                    v === null
                      ? 'Unavailable'
                      : chartMetric === 'rate'
                        ? `${v}%`
                        : v.toLocaleString();
                  const readout = `${lbl} — IG: ${fmt(igV)} · LI: ${fmt(liV)} · FB: ${fmt(fbV)}`;

                  return (
                    <g key={`dots-${lbl}`}>
                      {(platformFilter === 'all' || platformFilter === 'Instagram') && (
                        <circle
                          cx={chartData.xFor(i)}
                          cy={chartData.yFor(igV)}
                          r="4.5"
                          fill="#155EEF"
                          stroke="var(--color-surface-card)"
                          strokeWidth="1.5"
                          className="cursor-pointer"
                          onMouseEnter={() => setChartHoverReadout(readout)}
                          onClick={() => setChartHoverReadout(readout)}
                        />
                      )}
                      {(platformFilter === 'all' || platformFilter === 'LinkedIn') && (
                        <circle
                          cx={chartData.xFor(i)}
                          cy={chartData.yFor(liV)}
                          r="4.5"
                          fill="#3978F6"
                          stroke="var(--color-surface-card)"
                          strokeWidth="1.5"
                          className="cursor-pointer"
                          onMouseEnter={() => setChartHoverReadout(readout)}
                          onClick={() => setChartHoverReadout(readout)}
                        />
                      )}
                      {(platformFilter === 'all' || platformFilter === 'Facebook') &&
                        fbV !== null && (
                          <circle
                            cx={chartData.xFor(i)}
                            cy={chartData.yFor(fbV)}
                            r="4.5"
                            fill="var(--color-deep-navy)"
                            stroke="var(--color-surface-card)"
                            strokeWidth="1.5"
                            className="cursor-pointer"
                            onMouseEnter={() => setChartHoverReadout(readout)}
                            onClick={() => setChartHoverReadout(readout)}
                          />
                        )}
                    </g>
                  );
                })}
              </svg>
            </div>
            <figcaption className="sr-only">
              Line chart comparing Reach, Impressions, Engagement, and Engagement Rate across
              Instagram, LinkedIn, and Facebook over the selected reporting period.
            </figcaption>
          </figure>
        </section>

        {/* 4. PLATFORM PERFORMANCE COMPARISON */}
        <section aria-label="Platform performance" className="flex flex-col gap-gutter-md">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-title-lg text-deep-navy">Platform Performance</h2>
              <p className="font-body text-body-sm text-on-surface-secondary">
                Per-account breakdown for the same reporting period. Unavailable platform metrics
                are marked explicitly rather than zeroed.
              </p>
            </div>
            <span className="self-start sm:self-auto rounded-full bg-surface-card border border-outline px-gutter-sm py-1 font-label text-label-sm text-on-surface-secondary whitespace-nowrap shrink-0 tabular-nums">
              {filteredPlatformCards.length} Connected Account
              {filteredPlatformCards.length === 1 ? '' : 's'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {filteredPlatformCards.map((p) => {
              const reach = formatCompact(Math.round(p.reachNum * rangeMeta.multiplier));
              const impressions = formatCompact(
                Math.round(p.impressionsNum * rangeMeta.multiplier)
              );
              const engagement = Math.round(
                p.engagementNum * rangeMeta.multiplier
              ).toLocaleString();
              const rate = `${((p.engagementNum / p.impressionsNum) * 100).toFixed(2)}%`;
              const pts = p.spark
                .map((v, i) => (v === null ? null : `${i * 22 + 4},${34 - (v / 62) * 28}`))
                .filter(Boolean)
                .join(' ');

              return (
                <article
                  key={p.id}
                  className="bg-surface-card border border-outline rounded-xl p-gutter-md flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      <span className="w-9 h-9 rounded-lg bg-light-blue inline-flex items-center justify-center shrink-0">
                        <PlatformIcon platform={p.id} size={20} />
                      </span>
                      <div className="flex flex-col min-w-0">
                        <h3 className="font-title text-title-md text-deep-navy truncate">{p.id}</h3>
                        <span className="font-body text-body-sm text-on-surface-secondary truncate">
                          {p.account} · {p.brand}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`rounded px-2 py-0.5 font-label text-label-sm whitespace-nowrap shrink-0 ${p.freshnessTone}`}
                    >
                      {p.freshness}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <div className="p-2 rounded bg-surface border border-outline">
                      <span className="block font-label text-label-sm text-on-surface-secondary">
                        Reach
                      </span>
                      <span className="font-title text-title-md text-deep-navy tabular-nums">
                        {reach}
                      </span>
                    </div>
                    <div className="p-2 rounded bg-surface border border-outline">
                      <span className="block font-label text-label-sm text-on-surface-secondary">
                        Impressions
                      </span>
                      <span className="font-title text-title-md text-deep-navy tabular-nums">
                        {impressions}
                      </span>
                    </div>
                    <div className="p-2 rounded bg-surface border border-outline">
                      <span className="block font-label text-label-sm text-on-surface-secondary">
                        Engagement
                      </span>
                      <span className="font-title text-title-md text-deep-navy tabular-nums">
                        {engagement}
                      </span>
                    </div>
                    <div className="p-2 rounded bg-surface border border-outline">
                      <span className="block font-label text-label-sm text-on-surface-secondary">
                        Eng. Rate
                      </span>
                      <span className="font-title text-title-md text-deep-navy tabular-nums">
                        {rate}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                      {Math.max(1, Math.round(p.posts * rangeMeta.multiplier))} posts · {p.period}
                    </span>
                    <svg viewBox="0 0 140 38" className="w-24 h-7 shrink-0" aria-hidden="true">
                      <polyline
                        fill="none"
                        stroke="#155EEF"
                        strokeWidth="2"
                        strokeLinecap="round"
                        points={pts}
                      />
                    </svg>
                  </div>
                  <p className="font-body text-body-sm text-on-surface-secondary border-t border-outline pt-2">
                    {p.note}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* 5. ENGAGEMENT BREAKDOWN & CONTENT FORMAT PERFORMANCE */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
          <section
            aria-label="Engagement breakdown"
            className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-title text-title-lg text-deep-navy">Engagement Breakdown</h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  Normalized interaction categories. Platform-specific metrics note their account
                  scope.
                </p>
              </div>
              <span className="self-start sm:self-auto rounded px-2 py-0.5 bg-light-blue text-primary-hover font-label text-label-sm whitespace-nowrap shrink-0 tabular-nums">
                3,420 Total
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {ENGAGEMENT_BREAKDOWN.map((item) => (
                <div key={item.label} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-deep-navy">{item.label}</span>
                    <span className="font-label text-label-sm text-deep-navy tabular-nums">
                      {item.value.toLocaleString()} ({item.pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-surface-secondary overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${item.pct}%` }}
                    />
                  </div>
                  <span className="font-label text-label-sm text-on-surface-secondary">
                    {item.scope}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section
            aria-label="Content format performance"
            className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-title text-title-lg text-deep-navy truncate">
                  Content Format Performance
                </h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  Average engagement rate and publishing volume across active content formats.
                </p>
              </div>
              <span className="self-start sm:self-auto rounded px-2 py-0.5 bg-surface border border-outline text-on-surface-secondary font-label text-label-sm whitespace-nowrap shrink-0 tabular-nums">
                18 Published Posts
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {FORMAT_PERFORMANCE.map((f) => (
                <div
                  key={f.format}
                  className="p-gutter-sm rounded-lg bg-surface border border-outline flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-md text-deep-navy">{f.format}</span>
                    <span className="font-label text-label-sm text-primary-hover tabular-nums">
                      {f.rate} avg. rate · {f.posts} posts
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-surface-secondary overflow-hidden">
                    <div
                      className="h-full bg-secondary-blue rounded-full"
                      style={{ width: `${f.width}%` }}
                    />
                  </div>
                  <span className="font-label text-label-sm text-on-surface-secondary tabular-nums">
                    Avg. {f.avgEng} normalized engagements per post
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* 6. TOP-PERFORMING CONTENT */}
        <section
          aria-label="Top-performing content"
          className="bg-surface-card border border-outline rounded-xl overflow-hidden flex flex-col"
        >
          <div className="p-gutter-lg border-b border-outline flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
            <div>
              <h2 className="font-title text-title-lg text-deep-navy">Top-Performing Content</h2>
              <p className="font-body text-body-sm text-on-surface-secondary">
                Ranked strictly by the selected metric within the active reporting window.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <div className="relative">
                <span
                  className="material-symbols-outlined text-on-surface-secondary text-body-md absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={contentSearch}
                  onChange={(e) => setContentSearch(e.target.value)}
                  placeholder="Search content..."
                  aria-label="Search top-performing content"
                  className="h-10 rounded border border-outline bg-surface pl-8 pr-3 text-body-sm text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none"
                />
              </div>
              <label htmlFor="sort-content" className="sr-only">
                Sort content by
              </label>
              <select
                id="sort-content"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as ContentSort)}
                className="h-10 rounded border border-outline bg-surface px-3 text-body-sm text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <option value="reach">Sort: Highest Reach</option>
                <option value="engagement">Sort: Highest Engagement</option>
                <option value="rate">Sort: Highest Engagement Rate</option>
                <option value="impressions">Sort: Most Impressions</option>
                <option value="recent">Sort: Most Recent</option>
              </select>
            </div>
          </div>

          {filteredContent.length === 0 ? (
            <div className="p-gutter-xl text-center flex flex-col items-center justify-center gap-gutter-sm">
              <span className="w-12 h-12 rounded-full bg-light-blue text-primary inline-flex items-center justify-center">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  analytics
                </span>
              </span>
              <h3 className="font-title text-title-md text-deep-navy">
                No content metrics match these filters.
              </h3>
              <p className="font-body text-body-sm text-on-surface-secondary max-w-md">
                Adjust your platform, brand, or format filters to inspect available performance
                snapshots.
              </p>
              <button
                type="button"
                onClick={handleClearFilters}
                className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-outline bg-surface">
                      <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">
                        Content
                      </th>
                      <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">
                        Platform &amp; Brand
                      </th>
                      <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary">
                        Published
                      </th>
                      <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary text-right">
                        Reach
                      </th>
                      <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary text-right">
                        Impressions
                      </th>
                      <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary text-right">
                        Engagement
                      </th>
                      <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary text-right">
                        Eng. Rate
                      </th>
                      <th className="py-3 px-3 font-label text-label-sm text-on-surface-secondary text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline">
                    {filteredContent.map((c) => (
                      <tr key={c.id} className="hover:bg-surface/70 transition-colors">
                        <td className="py-3 px-3 max-w-[240px]">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <button
                              type="button"
                              onClick={() => setActiveContentId(c.id)}
                              aria-label={`Inspect ${c.title}`}
                              className="w-12 h-7 rounded border border-outline overflow-hidden shrink-0 cursor-pointer"
                            >
                              <CalendarThumb kind={c.thumb} />
                            </button>
                            <div className="flex flex-col min-w-0">
                              <button
                                type="button"
                                onClick={() => setActiveContentId(c.id)}
                                className="text-left font-label text-label-md text-deep-navy hover:text-primary truncate"
                              >
                                {c.title}
                              </button>
                              <span className="font-body text-body-sm text-on-surface-secondary truncate">
                                {c.format}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <PlatformIcon platform={c.platform} size={18} />
                            <div className="flex flex-col">
                              <span className="font-label text-label-sm text-deep-navy">
                                {c.platform}
                              </span>
                              <span className="font-body text-body-sm text-on-surface-secondary">
                                {c.brand}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap font-body text-body-sm text-on-surface-secondary tabular-nums">
                          {c.published}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap text-right font-label text-label-sm text-deep-navy tabular-nums">
                          {c.reach.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap text-right font-body text-body-sm text-on-surface-secondary tabular-nums">
                          {c.impressions.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap text-right font-label text-label-sm text-deep-navy tabular-nums">
                          {c.engagement.toLocaleString()}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap text-right">
                          <span className="rounded px-2 py-0.5 bg-light-blue text-primary-hover font-label text-label-sm tabular-nums">
                            {c.rate.toFixed(2)}%
                          </span>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap text-right">
                          <button
                            type="button"
                            onClick={() => setActiveContentId(c.id)}
                            className="min-h-[36px] px-2.5 rounded border border-outline bg-surface text-deep-navy hover:bg-surface-card font-label text-label-sm whitespace-nowrap shrink-0 transition-colors"
                          >
                            Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="md:hidden p-gutter-md flex flex-col gap-gutter-sm">
                {filteredContent.map((c) => (
                  <article
                    key={c.id}
                    className="p-gutter-md rounded-xl border border-outline bg-surface flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveContentId(c.id)}
                        className="text-left font-title text-title-md text-deep-navy hover:text-primary truncate min-w-0"
                      >
                        {c.title}
                      </button>
                      <span className="rounded px-2 py-0.5 bg-light-blue text-primary-hover font-label text-label-sm shrink-0 tabular-nums">
                        {c.rate.toFixed(2)}%
                      </span>
                    </div>
                    <span className="font-body text-body-sm text-on-surface-secondary">
                      {c.platform} · {c.brand} · {c.format}
                    </span>
                    <span className="font-label text-label-sm text-deep-navy tabular-nums">
                      Reach: {c.reach.toLocaleString()} · Eng: {c.engagement.toLocaleString()}
                    </span>
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveContentId(c.id)}
                        className="min-h-[40px] px-3 rounded border border-outline bg-surface-card text-deep-navy font-label text-label-sm"
                      >
                        Performance Details
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </section>

        {/* 7. AI PERFORMANCE INSIGHTS & AUDIENCE INSIGHTS */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
          <section
            aria-label="AI performance insights"
            className="lg:col-span-2 bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="font-title text-title-lg text-deep-navy">
                  AI Performance Insights
                </h2>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  Turn performance data into practical recommendations. Measured facts are separated
                  from AI interpretation.
                </p>
              </div>
              <span className="self-start sm:self-auto rounded-full bg-light-blue px-gutter-sm py-1 font-label text-label-sm text-primary-hover whitespace-nowrap shrink-0">
                Evidence-Based
              </span>
            </div>

            {aiInsights.length === 0 ? (
              <div className="p-gutter-lg rounded-xl border border-outline bg-surface text-center flex flex-col items-center gap-2">
                <p className="font-body text-body-sm text-on-surface-secondary">
                  All current insights have been reviewed.
                </p>
                <button
                  type="button"
                  onClick={() => setAiInsights(INITIAL_INSIGHTS)}
                  className="min-h-[36px] px-3 rounded border border-outline bg-surface-card font-label text-label-sm text-deep-navy hover:bg-surface"
                >
                  Restore Insights
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-gutter-sm">
                {aiInsights.map((ins) => (
                  <article
                    key={ins.id}
                    className="p-gutter-md rounded-xl border border-outline bg-surface flex flex-col gap-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-title text-title-md text-deep-navy">{ins.type}</span>
                      <span className="rounded px-2 py-0.5 bg-surface-card border border-outline text-on-surface-secondary font-label text-label-sm whitespace-nowrap shrink-0">
                        {ins.confidence}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-deep-navy">
                      <strong className="font-label">Measured fact:</strong> {ins.fact}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-secondary">
                      <strong className="font-label text-deep-navy">Interpretation:</strong>{' '}
                      {ins.interpretation}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setActiveContentId(ins.linkedContentId)}
                        className="min-h-[40px] px-3 rounded border border-outline bg-surface-card text-deep-navy hover:bg-surface font-label text-label-sm whitespace-nowrap shrink-0"
                      >
                        View Supporting Data
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('/content-studio')}
                        className="min-h-[40px] px-3 rounded bg-primary hover:bg-primary-hover text-on-primary inline-flex items-center font-label text-label-sm whitespace-nowrap shrink-0 transition-colors"
                      >
                        {ins.actionLabel}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAiInsights((prev) => prev.filter((item) => item.id !== ins.id));
                          showToast('Insight dismissed');
                        }}
                        className="min-h-[40px] px-3 rounded text-on-surface-secondary hover:text-deep-navy font-label text-label-sm whitespace-nowrap shrink-0"
                      >
                        Dismiss
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section
            aria-label="Audience insights"
            className="bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md"
          >
            <div>
              <h2 className="font-title text-title-lg text-deep-navy">Audience Insights</h2>
              <p className="font-body text-body-sm text-on-surface-secondary">
                Aggregated platform-reported growth and top regions where supported.
              </p>
            </div>

            <div className="p-gutter-md rounded-lg bg-surface border border-outline flex items-center justify-between gap-2">
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Net Follower Change (IG + LI)
                </span>
                <span className="font-headline text-headline-md text-deep-navy tabular-nums">
                  +412
                </span>
              </div>
              <span className="rounded px-2 py-0.5 bg-success-soft text-success font-label text-label-sm tabular-nums">
                +3.1%
              </span>
            </div>

            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-deep-navy truncate">
                Top Regions (Instagram &amp; LinkedIn)
              </span>
              <div className="flex flex-col gap-2.5">
                {[
                  { country: 'United States', pct: 44, bar: 'bg-primary' },
                  { country: 'United Kingdom', pct: 18, bar: 'bg-secondary-blue' },
                  { country: 'Canada', pct: 12, bar: 'bg-secondary-blue' },
                  { country: 'Germany', pct: 9, bar: 'bg-deep-navy' },
                ].map((r) => (
                  <div key={r.country} className="flex flex-col gap-1">
                    <div className="flex justify-between text-body-sm">
                      <span className="text-deep-navy">{r.country}</span>
                      <span className="font-label text-deep-navy tabular-nums">{r.pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-surface-secondary overflow-hidden">
                      <div className={`h-full ${r.bar} rounded-full`} style={{ width: `${r.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-gutter-sm rounded-lg bg-surface border border-outline flex items-start gap-2 mt-auto">
              <span
                className="material-symbols-outlined text-body-md text-on-surface-secondary shrink-0"
                aria-hidden="true"
              >
                shield
              </span>
              <p className="font-label text-label-sm text-on-surface-secondary">
                Facebook audience demographics unavailable (sync paused). Only aggregated
                platform-reported totals are displayed.
              </p>
            </div>
          </section>
        </div>
      </div>

      {/* ===================================================================
          DETAIL DRAWER (Content Performance & Source Attribution)
          =================================================================== */}
      {activeContent && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex justify-end"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveContentId(null);
          }}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
            className="w-full max-w-lg bg-surface-card h-full border-l border-outline flex flex-col justify-between overflow-y-auto shadow-2xl"
          >
            <div className="p-gutter-lg flex flex-col gap-gutter-md">
              <div className="flex items-start justify-between gap-2 pb-gutter-sm border-b border-outline">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="font-label text-label-sm text-primary-hover">
                    {activeContent.platform} ({activeContent.account}) · {activeContent.brand}
                  </span>
                  <h2 id="drawer-title" className="font-title text-title-lg text-deep-navy truncate">
                    {activeContent.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveContentId(null)}
                  aria-label="Close details"
                  className="w-10 h-10 rounded border border-outline inline-flex items-center justify-center text-on-surface-secondary hover:text-deep-navy shrink-0"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              <div className="w-full h-36 rounded-lg border border-outline overflow-hidden">
                <CalendarThumb kind={activeContent.thumb} />
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="p-3 rounded-lg bg-surface border border-outline">
                  <span className="block font-label text-label-sm text-on-surface-secondary">
                    Reach
                  </span>
                  <span className="font-title text-title-lg text-deep-navy tabular-nums">
                    {activeContent.reach.toLocaleString()}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-surface border border-outline">
                  <span className="block font-label text-label-sm text-on-surface-secondary">
                    Impressions
                  </span>
                  <span className="font-title text-title-lg text-deep-navy tabular-nums">
                    {activeContent.impressions.toLocaleString()}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-surface border border-outline">
                  <span className="block font-label text-label-sm text-on-surface-secondary">
                    Engagement
                  </span>
                  <span className="font-title text-title-lg text-deep-navy tabular-nums">
                    {activeContent.engagement.toLocaleString()}
                  </span>
                </div>
                <div className="p-3 rounded-lg bg-surface border border-outline">
                  <span className="block font-label text-label-sm text-on-surface-secondary">
                    Engagement Rate
                  </span>
                  <span className="font-title text-title-lg text-primary-hover tabular-nums">
                    {activeContent.rate.toFixed(2)}%
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-surface border border-outline flex flex-col gap-1">
                <span className="font-label text-label-sm text-deep-navy">
                  Source &amp; Definition
                </span>
                <p className="font-body text-body-sm text-on-surface-secondary">
                  {activeContent.notes}
                </p>
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Formula: Normalized Engagements ÷ Platform Impressions
                </span>
              </div>
            </div>

            <div className="p-gutter-md border-t border-outline bg-surface flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={() => {
                  setActiveContentId(null);
                  navigate('/content-studio');
                }}
                className="min-h-[40px] px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary inline-flex items-center font-label text-label-sm"
              >
                Open in Content Studio
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ===================================================================
          EXPORT REPORT MODAL
          =================================================================== */}
      {exportOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 dark:bg-black/75 flex items-center justify-center p-gutter-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setExportOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="export-modal-title"
            className="w-full max-w-md bg-surface-card border border-outline rounded-xl p-gutter-lg flex flex-col gap-gutter-md shadow-xl"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 id="export-modal-title" className="font-title text-title-lg text-deep-navy">
                Export Analytics Report
              </h2>
              <button
                type="button"
                onClick={() => setExportOpen(false)}
                aria-label="Close export dialog"
                className="w-9 h-9 rounded border border-outline inline-flex items-center justify-center text-on-surface-secondary hover:text-deep-navy"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-on-surface-secondary">Format</span>
                <select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as 'CSV' | 'PDF')}
                  className="h-10 rounded border border-outline bg-surface px-3 text-body-sm text-on-surface"
                >
                  <option value="CSV">CSV (Normalized Metrics Table)</option>
                  <option value="PDF">PDF (Executive Summary &amp; Charts)</option>
                </select>
              </label>

              <div className="flex flex-col gap-1.5 pt-1">
                <span className="font-label text-label-sm text-on-surface-secondary">
                  Include Sections
                </span>
                <label className="inline-flex items-center gap-2 text-body-sm text-deep-navy">
                  <input
                    type="checkbox"
                    checked={includePlatformKpis}
                    onChange={(e) => setIncludePlatformKpis(e.target.checked)}
                    className="rounded border-outline text-primary focus:ring-primary"
                  />
                  Platform Performance &amp; KPIs
                </label>
                <label className="inline-flex items-center gap-2 text-body-sm text-deep-navy">
                  <input
                    type="checkbox"
                    checked={includeTopContent}
                    onChange={(e) => setIncludeTopContent(e.target.checked)}
                    className="rounded border-outline text-primary focus:ring-primary"
                  />
                  Top-Performing Content
                </label>
                <label className="inline-flex items-center gap-2 text-body-sm text-deep-navy">
                  <input
                    type="checkbox"
                    checked={includeAiInsights}
                    onChange={(e) => setIncludeAiInsights(e.target.checked)}
                    className="rounded border-outline text-primary focus:ring-primary"
                  />
                  Evidence-Based AI Insights
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-gutter-sm pt-2 border-t border-outline">
              <button
                type="button"
                onClick={() => setExportOpen(false)}
                className="min-h-[40px] px-gutter-md rounded border border-outline bg-surface text-deep-navy font-label text-label-sm"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleGenerateExport}
                className="min-h-[40px] px-gutter-md rounded bg-primary hover:bg-primary-hover text-on-primary font-label text-label-sm"
              >
                Generate Report
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}

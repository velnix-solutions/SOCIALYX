import type { ContentDraft } from '../../types';

export const SEED_DRAFTS: ContentDraft[] = [
  {
    id: 'checklist-01',
    workspaceId: 'ws-acme',
    ownerId: 'demo-user-1',
    title: '5-Step Human-in-the-Loop AI Review Checklist',
    brand: 'Velnix Cloud',
    platform: 'LinkedIn',
    format: 'Carousel Outline',
    status: 'Draft',
    updated: 'Today, 9:38 AM',
    hook: 'AI can draft a social post in 10 seconds—but without human review, your brand voice drifts.',
    body: `Here is the 5-step editorial QA checklist our marketing team runs before anything goes live:

1. Brand Voice Check — Does it sound like our team, not a generic template?
2. Claim Verification — Is every product detail or metric grounded in real data?
3. Audience Utility — Can a B2B operator apply this today?
4. Restricted Terms Scan — Zero hype words or unsupported promises.
5. Platform Fit — Formatted cleanly for scannable mobile reading.`,
    cta: 'Save this checklist for your next team review—and share your #1 QA step below.',
    hashtags: '#B2BMarketing #ContentOps #AIWorkflows #SocialMediaStrategy',
    mediaName: 'qa-checklist-carousel-cover.png',
    mediaMeta: 'PNG · 1080 × 1350 px',
    variations: {
      LinkedIn: {
        format: 'Carousel',
        limit: 3000,
        hook: 'AI can draft a social post in 10 seconds—but without human review, your brand voice drifts.',
        body: `Here is the 5-step editorial QA checklist our marketing team runs before anything goes live:

1. Brand Voice Check — Does it sound like our team, not a generic template?
2. Claim Verification — Is every product detail or metric grounded in real data?
3. Audience Utility — Can a B2B operator apply this today?
4. Restricted Terms Scan — Zero hype words or unsupported promises.
5. Platform Fit — Formatted cleanly for scannable mobile reading.`,
        cta: 'Save this checklist for your next team review—and share your #1 QA step below.',
        hashtags: '#B2BMarketing #ContentOps #AIWorkflows',
      },
      Instagram: {
        format: 'Carousel',
        limit: 2200,
        hook: '5 quick checks before any AI-assisted post goes live',
        body: `Slide 1: The AI speed vs. brand trust gap
Slide 2: Verify every claim against real product docs
Slide 3: Strip generic filler from the opening hook
Slide 4: Scan for restricted buzzwords
Slide 5: Preview on mobile before scheduling`,
        cta: 'Save this post for your next content sprint!',
        hashtags: '#ContentMarketing #SocialMediaTips #MarketingTeam',
      },
      X: {
        format: 'Text Post',
        limit: 280,
        hook: 'AI drafts fast. Human review keeps your brand credible.',
        body: 'Our 5-step QA gate: Voice check, verified claims, audience utility, zero hype words, mobile formatting.',
        cta: 'What is your #1 review rule?',
        hashtags: '#ContentOps #B2B',
      },
    },
  },
  {
    id: 'draft-102',
    workspaceId: 'ws-acme',
    ownerId: 'demo-user-1',
    title: 'Single-Origin Winter Pour-Over Brewing Guide',
    brand: 'Nordic Roast',
    platform: 'Instagram',
    format: 'Carousel',
    status: 'In Review',
    updated: 'Dec 17, 2026',
    hook: 'Dial in your winter Ethiopian pour-over in under 3 minutes.',
    body: `Ratio: 18g medium-fine coffee to 300g water at 94°C.
0:00 — 45g bloom for 35 seconds.
0:35 — Steady spiral pour to 180g.
1:20 — Final pulse pour to 300g for sweet stone-fruit clarity.`,
    cta: 'Bookmark this recipe for tomorrow morning and tag a coffee friend.',
    hashtags: '#SpecialtyCoffee #PourOver #NordicRoast',
    mediaName: 'nova-holiday-carousel-slide1.png',
    mediaMeta: 'PNG · 1080 × 1350 px',
  },
];

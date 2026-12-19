import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { hasPermission } from './src/lib/rbac';
import {
  type AuthenticatedRequest,
  MAX_SESSION_AGE_SECONDS,
  requireAuth,
  requireWorkspacePermission,
  resolveWorkspaceRoleForUser,
} from './src/server/authz';
import type { Permission } from './src/types';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const MODEL_NAME = 'gemini-4-hydrogen';

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function clampString(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function clampList(val: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .filter((item): item is string => typeof item === 'string')
    .map((s) => s.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Public health probe (no sensitive info exposed)
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, aiConfigured: Boolean(getAiClient()) });
  });

  // Protected: Session validation
  app.get('/api/auth/session', requireAuth, (req: AuthenticatedRequest, res: Response) => {
    const authUser = req.authUser!;
    res.json({
      authenticated: true,
      uid: authUser.uid,
      email: authUser.email,
      isSuperAdmin: authUser.isSuperAdmin,
      authTime: authUser.authTime,
      maxSessionSeconds: MAX_SESSION_AGE_SECONDS,
    });
  });

  // Protected: Server-side workspace & permission check
  app.post('/api/authz/verify', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
    const authUser = req.authUser!;
    const workspaceId = clampString(req.body?.workspaceId, 128);
    const permission = clampString(req.body?.permission, 60) as Permission | '';

    if (!workspaceId) {
      res.status(400).json({ allowed: false, error: 'workspaceId is required.' });
      return;
    }

    const role = await resolveWorkspaceRoleForUser(authUser, workspaceId);
    if (!role) {
      res.status(403).json({
        allowed: false,
        code: 'WORKSPACE_FORBIDDEN',
        error: 'Access denied for this workspace.',
      });
      return;
    }

    if (permission && !hasPermission(role, permission)) {
      res.status(403).json({
        allowed: false,
        role,
        code: 'PERMISSION_DENIED',
        error: 'Insufficient permissions for this resource.',
      });
      return;
    }

    res.json({ allowed: true, role, workspaceId });
  });

  // 1. AI Content Studio: Generate 3 variations (Requires authenticated member/manager/admin)
  app.post(
    '/api/ai/generate-content',
    requireAuth,
    requireWorkspacePermission('content:write'),
    async (req: AuthenticatedRequest, res: Response) => {
      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
        return;
      }

      const brandName = clampString(req.body?.brandName, 120) || 'Brand Workspace';
      const brandVoice = clampString(req.body?.brandVoice, 400) || 'Clear, practical, and authoritative';
      const topic = clampString(req.body?.topic, 1000);
      const platforms = clampList(req.body?.platforms, 5, 40);
      const format = clampString(req.body?.format, 80) || 'Post';
      const tones = clampList(req.body?.tones, 6, 40);
      const goal = clampString(req.body?.goal, 120) || 'Educate & Build Authority';
      const restrictedTerms = clampString(req.body?.restrictedTerms, 300);

      if (!topic) {
        res.status(400).json({ error: 'Please enter a topic or brief before generating content.' });
        return;
      }

      try {
        const prompt = [
          `Generate 3 distinct social media content variations for brand "${brandName}".`,
          `Target platforms: ${platforms.length ? platforms.join(', ') : 'LinkedIn'}.`,
          `Format: ${format}. Campaign Goal: ${goal}.`,
          `Tones: ${tones.length ? tones.join(', ') : 'Professional, Clear'}.`,
          `Brand Voice: ${brandVoice}.`,
          restrictedTerms ? `Avoid restricted terms: ${restrictedTerms}.` : '',
          `Topic / Brief: ${topic}`,
        ]
          .filter(Boolean)
          .join('\n');

        const interaction = await ai.interactions.create({
          model: MODEL_NAME,
          input: prompt,
          system_instruction:
            'You are SOCIALYX AI Content Studio, a senior B2B & brand editorial strategist. Produce crisp, authentic, non-hype social copy with structured hook, body, cta, and hashtags.',
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                variations: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      label: { type: 'string' },
                      hook: { type: 'string' },
                      body: { type: 'string' },
                      cta: { type: 'string' },
                      hashtags: { type: 'string' },
                    },
                    required: ['label', 'hook', 'body', 'cta', 'hashtags'],
                  },
                },
              },
              required: ['variations'],
            },
          },
        });

        const raw = interaction.output_text?.trim() || '{"variations":[]}';
        const parsed = JSON.parse(raw) as { variations?: unknown[] };
        res.json({ variations: Array.isArray(parsed.variations) ? parsed.variations.slice(0, 3) : [] });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to generate content with Gemini.';
        res.status(502).json({ error: message });
      }
    }
  );

  // 2. AI Writing Assistant (Studio & Editor)
  app.post(
    '/api/ai/assist',
    requireAuth,
    requireWorkspacePermission('content:write'),
    async (req: AuthenticatedRequest, res: Response) => {
      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
        return;
      }

      const action = clampString(req.body?.action, 60) || 'improve';
      const instruction = clampString(req.body?.instruction, 400);
      const hook = clampString(req.body?.hook, 600);
      const body = clampString(req.body?.body, 4000);
      const cta = clampString(req.body?.cta, 600);
      const platform = clampString(req.body?.platform, 40) || 'LinkedIn';
      const brandName = clampString(req.body?.brandName, 120) || 'Brand';

      if (!body && !hook) {
        res.status(400).json({ error: 'Add draft copy before requesting AI writing assistance.' });
        return;
      }

      try {
        const prompt = [
          `Action: ${action}`,
          instruction ? `Custom instruction: ${instruction}` : '',
          `Brand: ${brandName} | Platform: ${platform}`,
          `Current Hook: ${hook}`,
          `Current Body:\n${body}`,
          `Current CTA: ${cta}`,
          'Return only the revised text suited for the requested action.',
        ]
          .filter(Boolean)
          .join('\n\n');

        const interaction = await ai.interactions.create({
          model: MODEL_NAME,
          input: prompt,
          system_instruction:
            'You are a precise social media copy editor. Preserve brand credibility, remove generic fluff, and return clean ready-to-paste copy without markdown wrappers or commentary.',
          store: false,
        });

        res.json({ suggestion: interaction.output_text?.trim() || '' });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to run AI writing assist.';
        res.status(502).json({ error: message });
      }
    }
  );

  // 3. AI Content Ideas Generator
  app.post(
    '/api/ai/generate-ideas',
    requireAuth,
    requireWorkspacePermission('content:write'),
    async (req: AuthenticatedRequest, res: Response) => {
      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
        return;
      }

      const brand = clampString(req.body?.brand, 120) || 'Velnix Cloud';
      const audience = clampString(req.body?.audience, 300) || 'Marketing teams and founders';
      const topic = clampString(req.body?.topic, 400) || 'Workflow clarity and social strategy';
      const platforms = clampList(req.body?.platforms, 5, 40);
      const categories = clampList(req.body?.categories, 5, 60);
      const context = clampString(req.body?.context, 400);
      const count = Math.min(Math.max(Number(req.body?.count) || 3, 1), 10);

      try {
        const prompt = [
          `Generate ${count} specific social media content ideas for "${brand}".`,
          `Target audience: ${audience}.`,
          `Topic or theme: ${topic}.`,
          `Preferred platforms: ${platforms.length ? platforms.join(', ') : 'LinkedIn, Instagram'}.`,
          `Categories: ${categories.length ? categories.join(', ') : 'Educational, Industry Insights'}.`,
          context ? `Campaign context: ${context}` : '',
        ]
          .filter(Boolean)
          .join('\n');

        const interaction = await ai.interactions.create({
          model: MODEL_NAME,
          input: prompt,
          system_instruction:
            'You are an editorial strategist generating practical, high-signal social media post ideas tailored to the brand and audience.',
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                ideas: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      title: { type: 'string' },
                      description: { type: 'string' },
                      angle: { type: 'string' },
                      category: { type: 'string' },
                      platform: { type: 'string' },
                      format: { type: 'string' },
                    },
                    required: ['title', 'description', 'angle', 'category', 'platform', 'format'],
                  },
                },
              },
              required: ['ideas'],
            },
          },
        });

        const raw = interaction.output_text?.trim() || '{"ideas":[]}';
        const parsed = JSON.parse(raw) as { ideas?: unknown[] };
        res.json({ ideas: Array.isArray(parsed.ideas) ? parsed.ideas.slice(0, count) : [] });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to generate content ideas.';
        res.status(502).json({ error: message });
      }
    }
  );

  // 4. AI Trend Intelligence Synthesis
  app.post(
    '/api/ai/analyze-trends',
    requireAuth,
    requireWorkspacePermission('content:write'),
    async (req: AuthenticatedRequest, res: Response) => {
      const ai = getAiClient();
      if (!ai) {
        res.status(503).json({ error: 'Gemini API key is not configured on the server.' });
        return;
      }

      const brand = clampString(req.body?.brand, 120) || 'Acme Cloud';
      const trends = clampList(req.body?.trends, 6, 180);

      if (trends.length === 0) {
        res.status(400).json({ error: 'Select at least one trend to analyze.' });
        return;
      }

      try {
        const prompt = [
          `Synthesize these selected social/industry trends for brand "${brand}":`,
          trends.map((t, i) => `${i + 1}. ${t}`).join('\n'),
          'Provide a concise strategic synthesis, recommended content angle, and best next action.',
        ].join('\n\n');

        const interaction = await ai.interactions.create({
          model: MODEL_NAME,
          input: prompt,
          system_instruction:
            'You are a social intelligence analyst. Give concrete, brand-relevant editorial guidance in clear, concise prose.',
          store: false,
          response_format: {
            type: 'text',
            mime_type: 'application/json',
            schema: {
              type: 'object',
              properties: {
                headline: { type: 'string' },
                synthesis: { type: 'string' },
                recommendedAngle: { type: 'string' },
                bestFormat: { type: 'string' },
              },
              required: ['headline', 'synthesis', 'recommendedAngle', 'bestFormat'],
            },
          },
        });

        const raw = interaction.output_text?.trim() || '{}';
        res.json(JSON.parse(raw));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to analyze selected trends.';
        res.status(502).json({ error: message });
      }
    }
  );

  // Guard unknown API routes from falling through to SPA HTML
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ code: 'NOT_FOUND', error: 'API endpoint not found.' });
  });

  // Dev Vite Middleware or Production Static Serving
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SOCIALYX server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

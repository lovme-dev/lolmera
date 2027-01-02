import { defineConfig } from 'nitro';

// Nitro emits these proxy rules directly into Vercel's Build Output API routes.
// They are absent on Lovable, where these paths are served locally.
const cloud = 'https://project--871728ee-6845-4fcd-a59c-01c5229e1134.lovable.app';
export default defineConfig({
  ...(process.env['VERCEL'] ? { routeRules: {
    '/__l5e/assets-v1/**': { proxy: `${cloud}/__l5e/assets-v1/**` },
    '/api/public/functions/**': { proxy: `${cloud}/api/public/functions/**` },
    '/api/public/media/**': { proxy: `${cloud}/api/public/media/**` },
  } } : {}),
});
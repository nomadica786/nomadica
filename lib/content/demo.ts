// lib/content/demo.ts
//
// "Try the demo" for the content admin, on a developer's own computer only (`next dev`).
// It signs you in as a pretend owner and keeps every change in this server's memory, so you
// can click through the whole dashboard without a Supabase login. Nothing reaches the
// database, the image storage or the public website, and it all resets when the server
// restarts. In a production build (Vercel) demo mode is switched off completely.
import { cookies } from 'next/headers';
import { DEFAULT_HOME_SECTIONS, type SectionType } from './sections';
import type { Admin } from './auth';
import { DEMO_LOGIN } from './demo-login';

export const DEMO_COOKIE = 'nomadica_admin_demo';
export { DEMO_LOGIN } from './demo-login';

/** Demo mode only exists in development. */
export function demoAllowed(): boolean {
  return process.env.NODE_ENV !== 'production';
}

export async function isDemo(): Promise<boolean> {
  if (!demoAllowed()) return false;
  return (await cookies()).get(DEMO_COOKIE)?.value === '1';
}

export const DEMO_ADMIN: Admin = {
  userId: '00000000-0000-4000-8000-000000000001',
  email: DEMO_LOGIN.email,
  role: 'owner',
};

export type DemoSection = { id: string; type: SectionType; position: number; is_active: boolean; data: unknown; updated_at: string };
export type DemoVideo = { id: string; title: string; youtube_url: string; channel_name: string; is_active: boolean };
export type DemoPerson = { user_id: string; email: string; role: string; created_at: string };
type DemoStore = {
  sections: DemoSection[];
  videos: DemoVideo[];
  people: DemoPerson[];
  media: Map<string, { type: string; bytes: Uint8Array }>;
};

const now = () => new Date().toISOString();

/**
 * Fixed ids for the starting content, so an Edit link stays valid after a new sign-in or a
 * dev server restart (random ids made earlier-opened lists point at sections that were gone).
 */
const fixedId = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

function seed(): DemoStore {
  return {
    sections: DEFAULT_HOME_SECTIONS.map((s, i) => ({
      id: fixedId(100 + i),
      type: s.type,
      position: s.position,
      is_active: true,
      data: structuredClone(s.data),
      updated_at: now(),
    })),
    videos: [
      { id: fixedId(201), title: 'Sample video 1', youtube_url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ', channel_name: 'Nomadica', is_active: true },
      { id: fixedId(202), title: 'Sample video 2', youtube_url: 'https://www.youtube.com/watch?v=YE7VzlLtp-4', channel_name: 'Nomadica', is_active: true },
    ],
    people: [{ user_id: DEMO_ADMIN.userId, email: DEMO_ADMIN.email, role: 'owner', created_at: now() }],
    media: new Map(),
  };
}

// Kept on globalThis so it survives hot reloads while you edit code.
const g = globalThis as unknown as { __nomadicaDemoV2?: DemoStore };

export function demoStore(): DemoStore {
  if (!g.__nomadicaDemoV2) g.__nomadicaDemoV2 = seed();
  return g.__nomadicaDemoV2;
}

/** Back to the starting content. */
export function resetDemoStore(): void {
  g.__nomadicaDemoV2 = seed();
}

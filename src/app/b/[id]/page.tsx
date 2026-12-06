import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import { rest, dbConfigured } from '@/lib/breakdown/db';
import type { Breakdown } from '@/lib/breakdown/types';
import { BreakdownPage } from './view';

export const dynamic = 'force-dynamic';

async function load(id: string): Promise<Breakdown | null> {
  if (!dbConfigured() || !/^[A-Za-z0-9]{4,16}$/.test(id)) return null;
  const rows = await rest<Breakdown[]>(`breakdowns?id=eq.${id}&select=*&limit=1`).catch(() => []);
  return rows[0] ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const b = await load((await params).id);
  if (!b || b.hidden) return { title: 'Where’s that from? | DVYZE' };
  const pieces = b.items.map((i) => i.name).slice(0, 3).join(', ');
  const title = `Where’s that from? ${b.author ? `${b.author}’s fit` : 'This fit'}, broken down | DVYZE`;
  return { title, description: `${pieces}. Every piece, where it’s sold and cheaper versions.`, openGraph: { title, description: pieces, images: [{ url: '/og.png', width: 1200, height: 630 }] }, twitter: { card: 'summary_large_image', images: ['/og.png'] } };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const b = await load((await params).id);
  if (!b) notFound();
  const jar = await cookies();
  const admin = Boolean(process.env.PREVIEW_KEY) && jar.get('dvyze_preview')?.value === process.env.PREVIEW_KEY;
  if (b.hidden && !admin) notFound();
  return <BreakdownPage initial={b} admin={admin} />;
}

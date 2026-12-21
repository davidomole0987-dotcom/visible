import 'server-only';
import { getAdminSupabase, getServerSupabase } from '@/lib/supabase/server';
import { FOUNDING_LIMIT, TRIAL_DAYS } from '@/lib/config';

export interface Viewer { userId: string | null; email: string | null; member: boolean; plan: string | null }

const isActive = (s: { status: string; current_period_end: string | null } | null | undefined) =>
  !!s && (s.status === 'active' || s.status === 'past_due' || (s.status === 'trialing' && (!s.current_period_end || Date.parse(s.current_period_end) > Date.now())));

/** Who is asking, and do they have Plus (paid or inside their 7-day trial)? */
export async function getViewer(): Promise<Viewer> {
  const sb = await getServerSupabase();
  const { data } = (await sb?.auth.getUser()) ?? { data: { user: null } };
  const user = data.user;
  if (!user) return { userId: null, email: null, member: false, plan: null };
  const admin = getAdminSupabase();
  const { data: sub } = (await admin?.from('subscriptions').select('status,current_period_end,plan').eq('user_id', user.id).maybeSingle()) ?? { data: null };
  return { userId: user.id, email: user.email ?? null, member: isActive(sub), plan: sub?.plan ?? null };
}

/** Starts the free 7-day trial the first time an account is seen. Never touches an existing row. */
export async function ensureTrial(userId: string) {
  const admin = getAdminSupabase();
  if (!admin) return null;
  const { data: existing } = await admin.from('subscriptions').select('*').eq('user_id', userId).maybeSingle();
  if (existing) return existing;
  const row = { user_id: userId, plan: 'trial', status: 'trialing', current_period_end: new Date(Date.now() + TRIAL_DAYS * 864e5).toISOString(), cancel_at_period_end: false };
  const { data } = await admin.from('subscriptions').upsert(row, { onConflict: 'user_id', ignoreDuplicates: true }).select('*').maybeSingle();
  return data ?? row;
}

/** How many founding spots are taken. */
export async function foundingTaken(): Promise<number> {
  const admin = getAdminSupabase();
  if (!admin) return 0;
  const { count } = await admin.from('subscriptions').select('user_id', { count: 'exact', head: true }).eq('plan', 'founding').in('status', ['active', 'past_due']);
  return count ?? 0;
}
export const foundingLeft = async () => Math.max(0, FOUNDING_LIMIT - (await foundingTaken()));

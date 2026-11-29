import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

async function run<T>(p: PromiseLike<{ data: T | null; error: { message: string } | null }>) {
  const r = await p; if (r.error) throw new Error(r.error.message); return (r.data ?? []) as T;
}

export const purchasesQuery = queryOptions({ queryKey: ['team', 'purchases'], queryFn: async () => {
  const [items, interests, approvals, history] = await Promise.all([
    run(supabase.from('purchases').select('*').is('archived_at', null).order('created_at', { ascending: false })),
    run(supabase.from('purchase_interests').select('*').order('created_at')),
    run(supabase.from('purchase_approvals').select('*').order('created_at')),
    run(supabase.from('purchase_history').select('*').order('created_at', { ascending: false })),
  ]);
  return { items, interests, approvals, history };
}});
export const wallQuery = queryOptions({ queryKey: ['team', 'wall'], queryFn: async () => {
  const [posts, history] = await Promise.all([
    run(supabase.from('wall_posts').select('*').is('archived_at', null).order('pinned', { ascending: false }).order('created_at', { ascending: false })),
    run(supabase.from('wall_history').select('*').order('created_at', { ascending: false })),
  ]);
  return { posts, history };
}});
export const suggestionsQuery = queryOptions({ queryKey: ['team', 'suggestions'], queryFn: async () => {
  const [suggestions, files, history] = await Promise.all([
    run(supabase.from('suggestions').select('*').is('archived_at', null).order('created_at', { ascending: false })),
    run(supabase.from('suggestion_files').select('*').order('created_at')),
    run(supabase.from('suggestion_history').select('*').order('created_at', { ascending: false })),
  ]);
  return { suggestions, files, history };
}});
export const marketingQuery = queryOptions({ queryKey: ['team', 'marketing'], queryFn: async () => {
  const [publications, media, brand, coverages, history] = await Promise.all([
    run(supabase.from('marketing_publications').select('*').is('archived_at', null).order('scheduled_at', { ascending: true })),
    run(supabase.from('media_library').select('*').is('archived_at', null).order('created_at', { ascending: false })),
    run(supabase.from('brand_assets').select('*').is('archived_at', null).order('created_at', { ascending: false })),
    run(supabase.from('event_coverages').select('*').order('created_at', { ascending: false })),
    run(supabase.from('marketing_history').select('*').order('created_at', { ascending: false })),
  ]);
  return { publications, media, brand, coverages, history };
}});
export const sponsorsQuery = queryOptions({ queryKey: ['team', 'sponsors'], queryFn: async () => {
  const [sponsors, interactions, commitments] = await Promise.all([
    run(supabase.from('sponsors').select('*').is('archived_at', null).order('organization')),
    run(supabase.from('sponsor_interactions').select('*').order('happened_at', { ascending: false })),
    run(supabase.from('sponsor_commitments').select('*').order('due_date')),
  ]);
  return { sponsors, interactions, commitments };
}});
export const feesQuery = queryOptions({ queryKey: ['team', 'fees'], queryFn: async () => {
  const [fees, history, settings] = await Promise.all([
    run(supabase.from('membership_fees').select('*').order('competence', { ascending: false })),
    run(supabase.from('fee_history').select('*').order('created_at', { ascending: false })),
    run(supabase.from('fee_settings').select('*').eq('id', true).maybeSingle()),
  ]);
  return { fees, history, settings };
}});
export const teamFilesQuery = (kind: string, id: string) => queryOptions({ queryKey: ['team', 'files', kind, id], queryFn: () =>
  run(supabase.from('team_files').select('*').eq('kind', kind).eq('record_id', id).order('created_at')) });

export function useTeamAction() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (fn: () => Promise<unknown>) => fn(),
    onSuccess: () => { toast.success('Salvo.'); qc.invalidateQueries({ queryKey: ['team'] }); },
    onError: (e: Error) => toast.error(e.message),
  });
}

export const blank = (v: FormDataEntryValue | null) => { const s = String(v ?? '').trim(); return s || null; };
export const numberOrNull = (v: FormDataEntryValue | null) => { const s = String(v ?? '').trim().replace(',', '.'); if (!s) return null; const n = Number(s); if (!Number.isFinite(n)) throw new Error('Número inválido.'); return n; };

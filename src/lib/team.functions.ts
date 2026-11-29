import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

const payload = z.record(z.string(), z.unknown());
const commandInput = z.object({ action: z.string().min(1).max(40), id: z.string().uuid().nullable().optional(), kind: z.string().max(30).optional(), payload });
type CommandData = z.infer<typeof commandInput>;

async function rpc(context: { supabase: any }, fn: string, data: CommandData) {
  const args: Record<string, unknown> = { _action: data.action, _data: data.payload };
  if (fn === 'purchase_command') args['_purchase'] = data.id ?? null;
  else if (fn === 'wall_command') args['_post'] = data.id ?? null;
  else if (fn === 'suggestion_command') args['_suggestion'] = data.id ?? null;
  else if (fn === 'marketing_command') { args['_kind'] = data.kind; args['_id'] = data.id ?? null; }
  else args['_id'] = data.id ?? null;
  const { data: result, error } = await context.supabase.rpc(fn, args);
  if (error) throw new Error(error.message);
  return { id: result as string | null };
}

function makeCommand(fn: string) {
  return createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(d => commandInput.parse(d)).handler(({ data, context }) => rpc(context, fn, data));
}

export const purchaseCommand = makeCommand('purchase_command');
export const wallCommand = makeCommand('wall_command');
export const suggestionCommand = makeCommand('suggestion_command');
export const marketingCommand = makeCommand('marketing_command');
export const sponsorCommand = makeCommand('sponsor_command');
export const feeCommand = makeCommand('fee_command');

const allowedSuggestionFiles = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf', 'video/mp4', 'video/webm']);
const safeName = (name: string) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]/g, '-').slice(-120);

/** Cria sugestões sem persistir autor no envio anônimo; o dispositivo envia somente o hash da prova. */
export const submitSuggestion = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(d => { if (!(d instanceof FormData)) throw new Error('Dados inválidos.'); return d; })
  .handler(async ({ data: form, context }) => {
    const { data: active, error: activeError } = await context.supabase.rpc('is_active_member', { _uid: context.userId });
    if (activeError || !active) throw new Error('Conta inativa ou sem acesso.');
    const title = String(form.get('title') ?? '').trim();
    const description = String(form.get('description') ?? '').trim();
    const anonymous = form.get('anonymous') === 'true';
    const hash = String(form.get('proof_hash') ?? '');
    if (!title || !description) throw new Error('Informe título e descrição.');
    if (anonymous && !/^[0-9a-f]{64}$/.test(hash)) throw new Error('A prova de autoria é obrigatória.');
    const sector = String(form.get('sector_id') ?? '');
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: created, error } = await supabaseAdmin.from('suggestions').insert({
      title: title.slice(0, 180), description, anonymous,
      identified_by: anonymous ? null : context.userId,
      sector_id: sector ? Number(sector) : null,
    }).select('id').single();
    if (error || !created) throw new Error('Não foi possível enviar a sugestão.');
    if (anonymous) {
      const { error: secretError } = await supabaseAdmin.from('suggestion_secret_hashes').insert({ suggestion_id: created.id, proof_hash: hash });
      if (secretError) { await supabaseAdmin.from('suggestions').delete().eq('id', created.id); throw new Error('Não foi possível proteger a prova de autoria.'); }
    } else {
      await supabaseAdmin.from('suggestion_history').insert({ suggestion_id: created.id, action: 'submitted_identified', actor_id: context.userId });
      await supabaseAdmin.from('audit_log').insert({ actor_id: context.userId, area: 'operacional', action: 'suggestion_identified_create', entity: 'suggestions', entity_id: created.id });
    }
    const file = form.get('file');
    if (file instanceof File && file.size > 0) {
      if (file.size > 10 * 1024 * 1024 || !allowedSuggestionFiles.has(file.type)) {
        await supabaseAdmin.from('suggestions').delete().eq('id', created.id);
        throw new Error('Anexo deve ser imagem, PDF ou vídeo de até 10 MB.');
      }
      const path = `suggestions/${created.id}/${crypto.randomUUID()}-${safeName(file.name)}`;
      const uploaded = await supabaseAdmin.storage.from('team-files').upload(path, file, { contentType: file.type, upsert: false });
      if (uploaded.error) { await supabaseAdmin.from('suggestions').delete().eq('id', created.id); throw new Error('Não foi possível anexar o arquivo.'); }
      const { error: fileError } = await supabaseAdmin.from('suggestion_files').insert({ suggestion_id: created.id, path, name: file.name });
      if (fileError) { await supabaseAdmin.storage.from('team-files').remove([path]); await supabaseAdmin.from('suggestions').delete().eq('id', created.id); throw new Error('Não foi possível registrar o anexo.'); }
    }
    return { id: created.id };
  });

export const revealSuggestion = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator(d => z.object({ id: z.string().uuid(), proof_hash: z.string().regex(/^[0-9a-f]{64}$/) }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
    const { data: suggestion, error } = await supabaseAdmin.from('suggestions').select('id, anonymous, revealed_by').eq('id', data.id).single();
    if (error || !suggestion?.anonymous) throw new Error('Sugestão anônima não encontrada.');
    if (suggestion.revealed_by) throw new Error('A autoria já foi revelada.');
    const { data: secret } = await supabaseAdmin.from('suggestion_secret_hashes').select('proof_hash').eq('suggestion_id', data.id).maybeSingle();
    if (!secret || secret.proof_hash !== data.proof_hash) throw new Error('Código de autoria incorreto.');
    const { error: updateError } = await supabaseAdmin.from('suggestions').update({ revealed_by: context.userId, revealed_at: new Date().toISOString(), updated_at: new Date().toISOString() }).eq('id', data.id);
    if (updateError) throw new Error('Não foi possível registrar a revelação.');
    await supabaseAdmin.from('suggestion_history').insert({ suggestion_id: data.id, action: 'author_revealed_voluntarily', actor_id: context.userId });
    return { ok: true };
  });

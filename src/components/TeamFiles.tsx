import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Paperclip, Download } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { teamFilesQuery } from '@/lib/team';

const safeName = (name: string) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9._-]/g, '-').slice(-120);

export function TeamFiles({ kind, recordId, canUpload = true }: { kind: 'wall' | 'publication' | 'media' | 'brand' | 'sponsor'; recordId: string; canUpload?: boolean }) {
  const { data: files = [] } = useQuery(teamFilesQuery(kind, recordId));
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();

  async function upload(file: File | undefined) {
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) { toast.error('O arquivo deve ter até 50 MB.'); return; }
    setBusy(true);
    try {
      const path = `${kind}/${recordId}/${crypto.randomUUID()}-${safeName(file.name)}`;
      const { error } = await supabase.storage.from('team-files').upload(path, file, { contentType: file.type, upsert: false });
      if (error) throw error;
      const { data: user } = await supabase.auth.getUser();
      const { error: recordError } = await supabase.from('team_files').insert({ kind, record_id: recordId, path, name: file.name, created_by: user.user!.id });
      if (recordError) throw recordError;
      toast.success('Anexo adicionado.');
      await qc.invalidateQueries({ queryKey: ['team', 'files', kind, recordId] });
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Não foi possível anexar.'); }
    finally { setBusy(false); }
  }

  async function download(path: string) {
    const { data, error } = await supabase.storage.from('team-files').createSignedUrl(path, 600);
    if (error || !data?.signedUrl) { toast.error('Não foi possível abrir o anexo.'); return; }
    const a = document.createElement('a'); a.href = data.signedUrl; a.target = '_blank'; a.rel = 'noreferrer'; a.click();
  }

  return <div className="space-y-2 border-t pt-2">
    {files.length > 0 && <ul className="space-y-1">{files.map(f => <li key={f.id}><button type="button" onClick={() => download(f.path)} className="flex items-center gap-1 text-xs underline"><Download className="h-3 w-3" />{f.name}</button></li>)}</ul>}
    {canUpload && <label className="flex w-fit cursor-pointer items-center gap-2 text-xs text-muted-foreground underline"><Paperclip className="h-3 w-3" />{busy ? 'Enviando…' : 'Adicionar anexo'}<input type="file" className="hidden" disabled={busy} accept="image/*,video/*,.pdf,.docx,.pptx" onChange={e => { void upload(e.target.files?.[0]); e.currentTarget.value = ''; }} /></label>}
  </div>;
}

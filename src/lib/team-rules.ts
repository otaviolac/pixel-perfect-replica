import type { Role } from './permissions';

export const PURCHASE_STATUS: Record<string, string> = {
  suggested: 'Sugerido', pending_manager: 'Pendente do gerente', approved_manager: 'Aprovado pelo gerente',
  pending_captain: 'Pendente do capitão', approved: 'Aprovado para compra', denied: 'Negado',
  purchased: 'Comprado', received: 'Recebido', cancelled: 'Cancelado',
};
export const WALL_STATUS: Record<string, string> = { pending: 'Pendente', published: 'Publicado', rejected: 'Recusado', adjustments: 'Ajustes solicitados' };
export const SUGGESTION_STATUS: Record<string, string> = { received: 'Recebida', in_review: 'Em análise', approved: 'Aprovada', not_accepted: 'Não acolhida' };
export const MARKETING_STATUS: Record<string, string> = { idea: 'Ideia', in_production: 'Em produção', awaiting_approval: 'Aguardando aprovação', approved: 'Aprovado', published: 'Publicado' };
export const MEDIA_CATEGORY: Record<string, string> = { fabricacao: 'Fabricação', ensaios: 'Ensaios', competicao: 'Competição', eventos: 'Eventos', patrocinadores: 'Patrocinadores', fotos_oficiais: 'Fotos oficiais' };
export const BRAND_KIND: Record<string, string> = { logo: 'Logotipo', palette: 'Paleta', official: 'Arquivo oficial', guideline: 'Orientações', art_template: 'Modelo de arte', presentation_template: 'Modelo de apresentação' };
export const SPONSOR_STATUS: Record<string, string> = { prospect: 'Prospectado', negotiating: 'Em negociação', proposal_sent: 'Proposta enviada', confirmed: 'Confirmado', declined: 'Recusado', closed: 'Encerrado' };
export const COMMITMENT_STATUS: Record<string, string> = { pending: 'Pendente', in_progress: 'Em andamento', done: 'Cumprida', cancelled: 'Cancelada' };
export const FEE_STATUS: Record<string, string> = { pending: 'Pendente', paid: 'Pago', late: 'Atrasado', partial: 'Parcial', exempt: 'Isento' };

type Person = { role: Role; sector_id: number };
export const canProposePurchase = (role: Role | null | undefined) => role === 'membro' || role === 'gerente' || role === 'capitao';
export const canSeeAllPurchases = (role: Role | null | undefined) => role === 'gerente' || role === 'capitao';
export const canManagePurchase = (me: Person | null | undefined, sector: number) => !!me && (me.role === 'capitao' || (me.role === 'gerente' && me.sector_id === sector));
export const canManagerApprove = (me: Person | null | undefined, sector: number) => !!me && me.role === 'gerente' && me.sector_id === sector;
export const canCaptainApprove = (role: Role | null | undefined) => role === 'capitao';
export const canRequestWall = (role: Role | null | undefined) => role === 'membro';
export const canPublishWall = (role: Role | null | undefined) => role === 'gerente' || role === 'capitao';
export const isMarketing = (me: Person | null | undefined) => !!me && (me.role === 'capitao' || me.sector_id === 6);
export const isMarketingManager = (me: Person | null | undefined) => !!me && (me.role === 'capitao' || (me.role === 'gerente' && me.sector_id === 6));
export const isFinanceManager = (me: Person | null | undefined) => !!me && (me.role === 'capitao' || (me.role === 'gerente' && me.sector_id === 7));
export const isSponsorManager = (me: Person | null | undefined) => !!me && (me.role === 'capitao' || (me.role === 'gerente' && [6, 7].includes(me.sector_id)));

/** Nunca devolve identificação de uma sugestão anônima não revelada. */
export function suggestionAuthor(s: { anonymous: boolean; identified_by: string | null; revealed_by: string | null }) {
  if (s.anonymous) return s.revealed_by ?? null;
  return s.identified_by;
}

/** Atraso é derivado do vencimento, sem apagar o histórico de situação. */
export function feeView(f: { amount_due: number | string; amount_paid: number | string; status: string; due_date: string }, today = new Date().toISOString().slice(0, 10)) {
  const due = Number(f.amount_due); const paid = Number(f.amount_paid);
  const pending = f.status === 'exempt' ? 0 : Math.max(due - paid, 0);
  const status = f.status === 'pending' && f.due_date < today ? 'late' : f.status;
  return { status, pending };
}

export function feeSummary(rows: { amount_due: number | string; amount_paid: number | string; status: string; due_date: string }[], today?: string) {
  return rows.reduce((acc, row) => {
    const view = feeView(row, today);
    acc.collected += Number(row.amount_paid);
    acc.pending += view.pending;
    if (view.status === 'paid') acc.paidCount += 1;
    return acc;
  }, { collected: 0, pending: 0, paidCount: 0 });
}

export async function proofHash(code: string) {
  const bytes = new TextEncoder().encode(code);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}

export function newProofCode() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
}

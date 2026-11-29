import { describe, expect, it } from 'vitest';
import { canProposePurchase, canSeeAllPurchases, canManagerApprove, canCaptainApprove, canRequestWall, suggestionAuthor, isFinanceManager, isSponsorManager, feeView, feeSummary } from '@/lib/team-rules';

describe('Compras e mural', () => {
  it('trainee não propõe compra', () => expect(canProposePurchase('trainee')).toBe(false));
  it('membro efetivo propõe compra, mas não vê a consolidada', () => { expect(canProposePurchase('membro')).toBe(true); expect(canSeeAllPurchases('membro')).toBe(false); });
  it('gerente de outro setor não faz triagem', () => expect(canManagerApprove({ role: 'gerente', sector_id: 1 }, 2)).toBe(false));
  it('somente capitão dá a aprovação final', () => { expect(canCaptainApprove('gerente')).toBe(false); expect(canCaptainApprove('capitao')).toBe(true); });
  it('trainee não solicita publicação no mural', () => expect(canRequestWall('trainee')).toBe(false));
});

describe('Anonimato e áreas restritas', () => {
  it('sugestão anônima não expõe identificação mesmo se houver dado indevido', () => expect(suggestionAuthor({ anonymous: true, identified_by: 'vazamento', revealed_by: null })).toBeNull());
  it('sugestão anônima só identifica após revelação voluntária', () => expect(suggestionAuthor({ anonymous: true, identified_by: null, revealed_by: 'autor' })).toBe('autor'));
  it('gerente de Marketing não administra mensalidades', () => expect(isFinanceManager({ role: 'gerente', sector_id: 6 })).toBe(false));
  it('gerente do Financeiro administra mensalidades e patrocínios', () => { const p = { role: 'gerente' as const, sector_id: 7 }; expect(isFinanceManager(p)).toBe(true); expect(isSponsorManager(p)).toBe(true); });
});

describe('Mensalidades', () => {
  it('pagamento parcial calcula valor pendente sem virar zero', () => expect(feeView({ amount_due: 100, amount_paid: 30, status: 'partial', due_date: '2026-11-20' }, '2026-11-28')).toEqual({ status: 'partial', pending: 70 }));
  it('pendência vencida aparece como atrasada', () => expect(feeView({ amount_due: 80, amount_paid: 0, status: 'pending', due_date: '2026-11-20' }, '2026-11-28').status).toBe('late'));
  it('isenção zera somente o valor pendente', () => expect(feeView({ amount_due: 80, amount_paid: 0, status: 'exempt', due_date: '2026-11-20' }, '2026-11-28').pending).toBe(0));
  it('resumo separa arrecadado e pendente', () => expect(feeSummary([{ amount_due: 100, amount_paid: 100, status: 'paid', due_date: '2026-11-20' }, { amount_due: 100, amount_paid: 25, status: 'partial', due_date: '2026-11-20' }], '2026-11-28')).toEqual({ collected: 125, pending: 75, paidCount: 1 }));
});

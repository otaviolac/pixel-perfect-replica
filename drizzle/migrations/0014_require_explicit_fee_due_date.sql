CREATE OR REPLACE FUNCTION public.fee_command(_action text,_id uuid,_data jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); result uuid; f membership_fees; due numeric; paid numeric; exempt boolean; reason text; comp date; configured_day int; resolved_due date;
BEGIN
 IF uid IS NULL OR NOT team_finance(uid) OR NOT team_module('mensalidades') THEN RAISE EXCEPTION 'Somente o gerente do Financeiro ou o capitão atualiza mensalidades.'; END IF;
 IF _action='settings' THEN
  UPDATE fee_settings SET reference_value=nullif(_data->>'reference_value','')::numeric,due_day=nullif(_data->>'due_day','')::int,updated_by=uid,updated_at=now() WHERE id=true;
  INSERT INTO fee_history(action,details,actor_id) VALUES('settings',_data,uid);
  INSERT INTO audit_log(actor_id,area,action,entity,details) VALUES(uid,'operacional','fee_settings','fee_settings',_data);
  RETURN NULL;
 END IF;
 IF _action='create' THEN
  comp:=coalesce(nullif(_data->>'competence','')::date,date_trunc('month',current_date)::date); comp:=date_trunc('month',comp)::date;
  IF comp<date_trunc('month',current_date)::date THEN RAISE EXCEPTION 'Não é permitido cadastrar mensalidades retroativas.'; END IF;
  due:=coalesce(nullif(_data->>'amount_due','')::numeric,(SELECT reference_value FROM fee_settings WHERE id=true));
  IF due IS NULL THEN RAISE EXCEPTION 'Configure o valor de referência ou informe um valor individual.'; END IF;
  SELECT due_day INTO configured_day FROM fee_settings WHERE id=true;
  resolved_due:=coalesce(nullif(_data->>'due_date','')::date,CASE WHEN configured_day IS NOT NULL THEN comp+(configured_day-1) ELSE NULL END);
  IF resolved_due IS NULL THEN RAISE EXCEPTION 'Configure o dia de vencimento ou informe a data desta mensalidade.'; END IF;
  exempt:=coalesce((_data->>'exempt')::boolean,false); reason:=nullif(trim(_data->>'adjustment_reason'),'');
  IF (exempt OR due IS DISTINCT FROM(SELECT reference_value FROM fee_settings WHERE id=true)) AND reason IS NULL THEN RAISE EXCEPTION 'Registre o motivo da isenção ou do ajuste individual.'; END IF;
  INSERT INTO membership_fees(user_id,competence,amount_due,due_date,amount_paid,status,adjustment_reason,created_by)
  VALUES(nullif(_data->>'user_id','')::uuid,comp,due,resolved_due,0,CASE WHEN exempt THEN 'exempt' ELSE 'pending' END,reason,uid) RETURNING id INTO result;
 ELSIF _action='update' THEN
  SELECT * INTO f FROM membership_fees WHERE id=_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Mensalidade não encontrada.'; END IF;
  due:=coalesce(nullif(_data->>'amount_due','')::numeric,f.amount_due); paid:=coalesce(nullif(_data->>'amount_paid','')::numeric,f.amount_paid); exempt:=coalesce((_data->>'exempt')::boolean,f.status='exempt'); reason:=coalesce(nullif(trim(_data->>'adjustment_reason'),''),f.adjustment_reason);
  IF paid<0 OR paid>due THEN RAISE EXCEPTION 'Valor pago deve ficar entre zero e o valor devido.'; END IF;
  IF (due<>f.amount_due OR exempt<>(f.status='exempt')) AND nullif(trim(_data->>'adjustment_reason'),'') IS NULL THEN RAISE EXCEPTION 'Registre o motivo da alteração de valor ou isenção.'; END IF;
  UPDATE membership_fees SET amount_due=due,due_date=coalesce(nullif(_data->>'due_date','')::date,f.due_date),amount_paid=CASE WHEN exempt THEN 0 ELSE paid END,
   status=CASE WHEN exempt THEN 'exempt' WHEN paid>=due THEN 'paid' WHEN paid>0 THEN 'partial' WHEN coalesce(nullif(_data->>'due_date','')::date,f.due_date)<current_date THEN 'late' ELSE 'pending' END,
   adjustment_reason=reason,updated_at=now() WHERE id=f.id RETURNING id INTO result;
 ELSE RAISE EXCEPTION 'Ação inválida.'; END IF;
 INSERT INTO fee_history(fee_id,action,details,actor_id) VALUES(result,_action,_data,uid);
 INSERT INTO audit_log(actor_id,area,action,entity,entity_id,details) VALUES(uid,'operacional','fee_'||_action,'membership_fees',result::text,_data);
 RETURN result;
END $$;
GRANT EXECUTE ON FUNCTION public.fee_command(text,uuid,jsonb) TO authenticated;
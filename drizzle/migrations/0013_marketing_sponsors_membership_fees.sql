CREATE OR REPLACE FUNCTION public.team_marketing(_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM memberships m JOIN profiles p ON p.id=m.user_id WHERE m.user_id=_uid AND p.active AND (m.role='capitao' OR m.sector_id=6))
$$;
CREATE OR REPLACE FUNCTION public.team_marketing_manager(_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM memberships m JOIN profiles p ON p.id=m.user_id WHERE m.user_id=_uid AND p.active AND (m.role='capitao' OR(m.role='gerente' AND m.sector_id=6)))
$$;
CREATE OR REPLACE FUNCTION public.team_finance(_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM memberships m JOIN profiles p ON p.id=m.user_id WHERE m.user_id=_uid AND p.active AND (m.role='capitao' OR(m.role='gerente' AND m.sector_id=7)))
$$;
CREATE OR REPLACE FUNCTION public.team_sponsor(_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT EXISTS(SELECT 1 FROM memberships m JOIN profiles p ON p.id=m.user_id WHERE m.user_id=_uid AND p.active AND (m.role='capitao' OR(m.role='gerente' AND m.sector_id IN(6,7))))
$$;

CREATE TABLE public.marketing_publications (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_id uuid REFERENCES public.agenda_events(id), title text NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 180), platform text NOT NULL,
 caption text, responsible_id uuid REFERENCES public.profiles(id), status text NOT NULL DEFAULT 'idea' CHECK(status IN('idea','in_production','awaiting_approval','approved','published')),
 approval_required boolean NOT NULL DEFAULT false, scheduled_at timestamptz, published_at timestamptz, created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), archived_at timestamptz
);
GRANT SELECT ON public.marketing_publications TO authenticated;
GRANT ALL ON public.marketing_publications TO service_role;
ALTER TABLE public.marketing_publications ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.media_library (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 180), category text NOT NULL CHECK(category IN('fabricacao','ensaios','competicao','eventos','patrocinadores','fotos_oficiais')),
 kind text NOT NULL CHECK(kind IN('photo','video','link')), external_url text, path text, approved boolean NOT NULL DEFAULT false, uploaded_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), archived_at timestamptz
);
GRANT SELECT ON public.media_library TO authenticated;
GRANT ALL ON public.media_library TO service_role;
ALTER TABLE public.media_library ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.brand_assets (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 180), kind text NOT NULL CHECK(kind IN('logo','palette','official','guideline','art_template','presentation_template')),
 version text NOT NULL DEFAULT '1', external_url text, path text, approved boolean NOT NULL DEFAULT false, created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), archived_at timestamptz
);
GRANT SELECT ON public.brand_assets TO authenticated;
GRANT ALL ON public.brand_assets TO service_role;
ALTER TABLE public.brand_assets ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.event_coverages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), event_id uuid NOT NULL UNIQUE REFERENCES public.agenda_events(id), photographers text, filmmakers text, interviewers text, publishers text,
 materials text, deliveries text, created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.event_coverages TO authenticated;
GRANT ALL ON public.event_coverages TO service_role;
ALTER TABLE public.event_coverages ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.marketing_history (
 id bigserial PRIMARY KEY, kind text NOT NULL, record_id uuid NOT NULL, action text NOT NULL, details jsonb NOT NULL DEFAULT '{}', actor_id uuid, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.marketing_history TO authenticated;
GRANT ALL ON public.marketing_history TO service_role;
ALTER TABLE public.marketing_history ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SEQUENCE public.marketing_history_id_seq TO service_role;

CREATE POLICY "marketing publications read" ON public.marketing_publications FOR SELECT TO authenticated USING(is_active_member(auth.uid()) AND archived_at IS NULL AND(status IN('approved','published') OR team_marketing(auth.uid()) OR created_by=auth.uid()));
CREATE POLICY "media read approved or own" ON public.media_library FOR SELECT TO authenticated USING(is_active_member(auth.uid()) AND archived_at IS NULL AND(approved OR team_marketing(auth.uid()) OR uploaded_by=auth.uid()));
CREATE POLICY "brand read approved or marketing" ON public.brand_assets FOR SELECT TO authenticated USING(is_active_member(auth.uid()) AND archived_at IS NULL AND(approved OR team_marketing(auth.uid()) OR created_by=auth.uid()));
CREATE POLICY "coverage read" ON public.event_coverages FOR SELECT TO authenticated USING(is_active_member(auth.uid()));
CREATE POLICY "marketing history read" ON public.marketing_history FOR SELECT TO authenticated USING(is_active_member(auth.uid()) AND(team_marketing(auth.uid()) OR actor_id=auth.uid()));

CREATE OR REPLACE FUNCTION public.marketing_command(_action text,_kind text,_id uuid,_data jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); result uuid; old record; manager boolean:=team_marketing_manager(auth.uid()); status text;
BEGIN
 IF uid IS NULL OR NOT is_active_member(uid) OR NOT team_module('marketing') THEN RAISE EXCEPTION 'Módulo de Marketing desativado ou acesso negado.'; END IF;
 IF _kind='publication' THEN
  IF _action='create' THEN
   IF NOT team_marketing(uid) THEN RAISE EXCEPTION 'Somente a equipe de Marketing prepara publicações.'; END IF;
   INSERT INTO marketing_publications(event_id,title,platform,caption,responsible_id,status,approval_required,scheduled_at,created_by)
   VALUES(nullif(_data->>'event_id','')::uuid,trim(_data->>'title'),trim(_data->>'platform'),nullif(trim(_data->>'caption'),''),nullif(_data->>'responsible_id','')::uuid,
    CASE WHEN manager AND _data->>'status' IN('idea','in_production','awaiting_approval','approved','published') THEN _data->>'status' WHEN _data->>'status'='awaiting_approval' THEN 'awaiting_approval' ELSE 'in_production' END,
    CASE WHEN manager THEN coalesce((_data->>'approval_required')::boolean,false) ELSE false END,nullif(_data->>'scheduled_at','')::timestamptz,uid) RETURNING id INTO result;
  ELSE
   SELECT id INTO result FROM marketing_publications WHERE id=_id FOR UPDATE;
   IF NOT FOUND THEN RAISE EXCEPTION 'Publicação não encontrada.'; END IF;
   IF _action='update' THEN
    IF NOT team_marketing(uid) THEN RAISE EXCEPTION 'Sem permissão.'; END IF;
    UPDATE marketing_publications SET title=trim(_data->>'title'),platform=trim(_data->>'platform'),caption=nullif(trim(_data->>'caption'),''),responsible_id=nullif(_data->>'responsible_id','')::uuid,
     scheduled_at=nullif(_data->>'scheduled_at','')::timestamptz,event_id=nullif(_data->>'event_id','')::uuid,
     approval_required=CASE WHEN manager THEN coalesce((_data->>'approval_required')::boolean,approval_required) ELSE approval_required END,
     status=CASE WHEN manager THEN coalesce(nullif(_data->>'status',''),status) WHEN approval_required AND status IN('approved','published') THEN 'awaiting_approval' WHEN _data->>'status'='awaiting_approval' THEN 'awaiting_approval' ELSE status END,updated_at=now() WHERE id=_id;
   ELSIF _action='decide' THEN
    IF NOT manager THEN RAISE EXCEPTION 'Somente a gerência do Marketing ou o capitão revisa.'; END IF;
    IF _data->>'decision' NOT IN('approved','adjustments') THEN RAISE EXCEPTION 'Decisão inválida.'; END IF;
    UPDATE marketing_publications SET status=CASE WHEN _data->>'decision'='approved' THEN 'approved' ELSE 'in_production' END,updated_at=now() WHERE id=_id;
   ELSIF _action='publish' THEN
    IF NOT team_marketing(uid) THEN RAISE EXCEPTION 'Sem permissão.'; END IF;
    IF EXISTS(SELECT 1 FROM marketing_publications WHERE id=_id AND approval_required AND status<>'approved') THEN RAISE EXCEPTION 'Esta publicação exige aprovação antes de ser marcada como publicada.'; END IF;
    UPDATE marketing_publications SET status='published',published_at=now(),updated_at=now() WHERE id=_id;
   ELSIF _action='archive' THEN
    IF NOT manager THEN RAISE EXCEPTION 'Somente a gerência arquiva.'; END IF;
    UPDATE marketing_publications SET archived_at=now(),updated_at=now() WHERE id=_id;
   ELSE RAISE EXCEPTION 'Ação inválida.'; END IF;
  END IF;
 ELSIF _kind='media' THEN
  IF _action='create' THEN
   INSERT INTO media_library(title,category,kind,external_url,path,approved,uploaded_by) VALUES(trim(_data->>'title'),_data->>'category',_data->>'kind',nullif(trim(_data->>'external_url'),''),nullif(_data->>'path',''),false,uid) RETURNING id INTO result;
  ELSE
   SELECT id INTO result FROM media_library WHERE id=_id FOR UPDATE;
   IF NOT FOUND THEN RAISE EXCEPTION 'Mídia não encontrada.'; END IF;
   IF _action='review' THEN
    IF NOT manager THEN RAISE EXCEPTION 'Somente a gerência do Marketing aprova mídias.'; END IF;
    UPDATE media_library SET approved=coalesce((_data->>'approved')::boolean,false) WHERE id=_id;
   ELSIF _action='archive' THEN
    IF NOT team_marketing(uid) AND NOT EXISTS(SELECT 1 FROM media_library WHERE id=_id AND uploaded_by=uid AND NOT approved) THEN RAISE EXCEPTION 'Sem permissão.'; END IF;
    UPDATE media_library SET archived_at=now() WHERE id=_id;
   ELSE RAISE EXCEPTION 'Ação inválida.'; END IF;
  END IF;
 ELSIF _kind='brand' THEN
  IF NOT team_marketing(uid) THEN RAISE EXCEPTION 'Somente Marketing gerencia a identidade visual.'; END IF;
  IF _action='create' THEN
   INSERT INTO brand_assets(title,kind,version,external_url,path,approved,created_by) VALUES(trim(_data->>'title'),_data->>'kind',coalesce(nullif(trim(_data->>'version'),''),'1'),nullif(trim(_data->>'external_url'),''),nullif(_data->>'path',''),manager,uid) RETURNING id INTO result;
  ELSE
   SELECT id INTO result FROM brand_assets WHERE id=_id FOR UPDATE;
   IF NOT FOUND THEN RAISE EXCEPTION 'Recurso não encontrado.'; END IF;
   IF _action='review' THEN
    IF NOT manager THEN RAISE EXCEPTION 'Somente a gerência aprova recursos.'; END IF;
    UPDATE brand_assets SET approved=coalesce((_data->>'approved')::boolean,false) WHERE id=_id;
   ELSIF _action='archive' THEN
    IF NOT manager THEN RAISE EXCEPTION 'Somente a gerência arquiva.'; END IF;
    UPDATE brand_assets SET archived_at=now() WHERE id=_id;
   ELSE RAISE EXCEPTION 'Ação inválida.'; END IF;
  END IF;
 ELSIF _kind='coverage' THEN
  IF NOT team_marketing(uid) THEN RAISE EXCEPTION 'Somente Marketing organiza coberturas.'; END IF;
  IF _action='save' THEN
   INSERT INTO event_coverages(event_id,photographers,filmmakers,interviewers,publishers,materials,deliveries,created_by)
   VALUES(nullif(_data->>'event_id','')::uuid,nullif(trim(_data->>'photographers'),''),nullif(trim(_data->>'filmmakers'),''),nullif(trim(_data->>'interviewers'),''),nullif(trim(_data->>'publishers'),''),nullif(trim(_data->>'materials'),''),nullif(trim(_data->>'deliveries'),''),uid)
   ON CONFLICT(event_id) DO UPDATE SET photographers=excluded.photographers,filmmakers=excluded.filmmakers,interviewers=excluded.interviewers,publishers=excluded.publishers,materials=excluded.materials,deliveries=excluded.deliveries,updated_at=now() RETURNING id INTO result;
  ELSE RAISE EXCEPTION 'Ação inválida.'; END IF;
 ELSE RAISE EXCEPTION 'Tipo inválido.'; END IF;
 INSERT INTO marketing_history(kind,record_id,action,details,actor_id) VALUES(_kind,result,_action,_data,uid);
 INSERT INTO audit_log(actor_id,area,action,entity,entity_id,details) VALUES(uid,'operacional','marketing_'||_action,_kind,result::text,jsonb_build_object('kind',_kind));
 RETURN result;
END $$;
GRANT EXECUTE ON FUNCTION public.marketing_command(text,text,uuid,jsonb) TO authenticated;

CREATE TABLE public.sponsors (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), organization text NOT NULL CHECK(length(trim(organization)) BETWEEN 1 AND 180), contact_name text, contact_methods text,
 status text NOT NULL DEFAULT 'prospect' CHECK(status IN('prospect','negotiating','proposal_sent','confirmed','declined','closed')), proposed_value numeric CHECK(proposed_value IS NULL OR proposed_value>=0), confirmed_value numeric CHECK(confirmed_value IS NULL OR confirmed_value>=0),
 nonfinancial_support text, start_date date, end_date date, confidential_notes text, created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), archived_at timestamptz
);
GRANT SELECT ON public.sponsors TO authenticated;
GRANT ALL ON public.sponsors TO service_role;
ALTER TABLE public.sponsors ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sponsor restricted read" ON public.sponsors FOR SELECT TO authenticated USING(team_sponsor(auth.uid()) AND archived_at IS NULL);

CREATE TABLE public.sponsor_interactions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sponsor_id uuid NOT NULL REFERENCES public.sponsors(id), kind text NOT NULL CHECK(kind IN('negotiation','proposal','document','note')), summary text NOT NULL,
 happened_at timestamptz NOT NULL DEFAULT now(), created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.sponsor_interactions TO authenticated;
GRANT ALL ON public.sponsor_interactions TO service_role;
ALTER TABLE public.sponsor_interactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sponsor interactions restricted read" ON public.sponsor_interactions FOR SELECT TO authenticated USING(team_sponsor(auth.uid()));

CREATE TABLE public.sponsor_commitments (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sponsor_id uuid NOT NULL REFERENCES public.sponsors(id), title text NOT NULL, description text, due_date date, task_id uuid REFERENCES public.tasks(id),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN('pending','in_progress','done','cancelled')), completed_at timestamptz, created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.sponsor_commitments TO authenticated;
GRANT ALL ON public.sponsor_commitments TO service_role;
ALTER TABLE public.sponsor_commitments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "sponsor commitments restricted read" ON public.sponsor_commitments FOR SELECT TO authenticated USING(team_sponsor(auth.uid()));

CREATE OR REPLACE FUNCTION public.sponsor_command(_action text,_id uuid,_data jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); result uuid; sid uuid;
BEGIN
 IF uid IS NULL OR NOT team_sponsor(uid) OR NOT team_module('patrocinios') THEN RAISE EXCEPTION 'Acesso restrito às gerências de Marketing e Financeiro e ao capitão.'; END IF;
 IF _action='create' THEN
  INSERT INTO sponsors(organization,contact_name,contact_methods,status,proposed_value,confirmed_value,nonfinancial_support,start_date,end_date,confidential_notes,created_by)
  VALUES(trim(_data->>'organization'),nullif(trim(_data->>'contact_name'),''),nullif(trim(_data->>'contact_methods'),''),coalesce(nullif(_data->>'status',''),'prospect'),nullif(_data->>'proposed_value','')::numeric,nullif(_data->>'confirmed_value','')::numeric,nullif(trim(_data->>'nonfinancial_support'),''),nullif(_data->>'start_date','')::date,nullif(_data->>'end_date','')::date,nullif(trim(_data->>'confidential_notes'),''),uid) RETURNING id INTO result;
 ELSE
  sid:=coalesce(nullif(_data->>'sponsor_id','')::uuid,_id);
  IF _action='update' THEN
   UPDATE sponsors SET organization=trim(_data->>'organization'),contact_name=nullif(trim(_data->>'contact_name'),''),contact_methods=nullif(trim(_data->>'contact_methods'),''),status=_data->>'status',proposed_value=nullif(_data->>'proposed_value','')::numeric,confirmed_value=nullif(_data->>'confirmed_value','')::numeric,nonfinancial_support=nullif(trim(_data->>'nonfinancial_support'),''),start_date=nullif(_data->>'start_date','')::date,end_date=nullif(_data->>'end_date','')::date,confidential_notes=nullif(trim(_data->>'confidential_notes'),''),updated_at=now() WHERE id=_id RETURNING id INTO result;
   IF NOT FOUND THEN RAISE EXCEPTION 'Patrocinador não encontrado.'; END IF;
  ELSIF _action='interaction' THEN
   INSERT INTO sponsor_interactions(sponsor_id,kind,summary,happened_at,created_by) VALUES(sid,_data->>'kind',trim(_data->>'summary'),coalesce(nullif(_data->>'happened_at','')::timestamptz,now()),uid) RETURNING id INTO result;
  ELSIF _action='commitment' THEN
   INSERT INTO sponsor_commitments(sponsor_id,title,description,due_date,task_id,created_by) VALUES(sid,trim(_data->>'title'),nullif(trim(_data->>'description'),''),nullif(_data->>'due_date','')::date,nullif(_data->>'task_id','')::uuid,uid) RETURNING id INTO result;
  ELSIF _action='commitment_status' THEN
   UPDATE sponsor_commitments SET status=_data->>'status',completed_at=CASE WHEN _data->>'status'='done' THEN now() ELSE NULL END,updated_at=now() WHERE id=_id RETURNING id INTO result;
   IF NOT FOUND THEN RAISE EXCEPTION 'Contrapartida não encontrada.'; END IF;
  ELSIF _action='archive' THEN
   UPDATE sponsors SET archived_at=now(),updated_at=now() WHERE id=_id RETURNING id INTO result;
  ELSE RAISE EXCEPTION 'Ação inválida.'; END IF;
 END IF;
 INSERT INTO audit_log(actor_id,area,action,entity,entity_id,details) VALUES(uid,'operacional','sponsor_'||_action,'sponsors',coalesce(sid,result)::text,_data);
 RETURN result;
END $$;
GRANT EXECUTE ON FUNCTION public.sponsor_command(text,uuid,jsonb) TO authenticated;

CREATE TABLE public.fee_settings (
 id boolean PRIMARY KEY DEFAULT true CHECK(id), reference_value numeric CHECK(reference_value IS NULL OR reference_value>=0), due_day int CHECK(due_day BETWEEN 1 AND 28), updated_by uuid, updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.fee_settings TO authenticated;
GRANT ALL ON public.fee_settings TO service_role;
ALTER TABLE public.fee_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "fee settings read" ON public.fee_settings FOR SELECT TO authenticated USING(is_active_member(auth.uid()));
INSERT INTO public.fee_settings DEFAULT VALUES;

CREATE TABLE public.membership_fees (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL REFERENCES public.profiles(id), competence date NOT NULL, amount_due numeric NOT NULL CHECK(amount_due>=0), due_date date NOT NULL,
 amount_paid numeric NOT NULL DEFAULT 0 CHECK(amount_paid>=0), status text NOT NULL CHECK(status IN('pending','paid','late','partial','exempt')), adjustment_reason text,
 created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), UNIQUE(user_id,competence), CHECK(competence=date_trunc('month',competence)::date), CHECK(amount_paid<=amount_due OR status='exempt')
);
GRANT SELECT ON public.membership_fees TO authenticated;
GRANT ALL ON public.membership_fees TO service_role;
ALTER TABLE public.membership_fees ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own or finance fees" ON public.membership_fees FOR SELECT TO authenticated USING(is_active_member(auth.uid()) AND(user_id=auth.uid() OR team_finance(auth.uid())));

CREATE TABLE public.fee_history (
 id bigserial PRIMARY KEY, fee_id uuid REFERENCES public.membership_fees(id), action text NOT NULL, details jsonb NOT NULL DEFAULT '{}', actor_id uuid, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.fee_history TO authenticated;
GRANT ALL ON public.fee_history TO service_role;
ALTER TABLE public.fee_history ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SEQUENCE public.fee_history_id_seq TO service_role;
CREATE POLICY "own or finance fee history" ON public.fee_history FOR SELECT TO authenticated USING(team_finance(auth.uid()) OR EXISTS(SELECT 1 FROM membership_fees f WHERE f.id=fee_id AND f.user_id=auth.uid()));

CREATE OR REPLACE FUNCTION public.fee_command(_action text,_id uuid,_data jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE uid uuid:=auth.uid(); result uuid; f membership_fees; due numeric; paid numeric; exempt boolean; reason text; comp date;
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
  exempt:=coalesce((_data->>'exempt')::boolean,false); reason:=nullif(trim(_data->>'adjustment_reason'),'');
  IF (exempt OR due IS DISTINCT FROM(SELECT reference_value FROM fee_settings WHERE id=true)) AND reason IS NULL THEN RAISE EXCEPTION 'Registre o motivo da isenção ou do ajuste individual.'; END IF;
  INSERT INTO membership_fees(user_id,competence,amount_due,due_date,amount_paid,status,adjustment_reason,created_by)
  VALUES(nullif(_data->>'user_id','')::uuid,comp,due,coalesce(nullif(_data->>'due_date','')::date,(comp+((coalesce((SELECT due_day FROM fee_settings WHERE id=true),10))-1))),0,CASE WHEN exempt THEN 'exempt' ELSE 'pending' END,reason,uid) RETURNING id INTO result;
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

CREATE TABLE public.team_files (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), kind text NOT NULL CHECK(kind IN('wall','publication','media','brand','sponsor')), record_id uuid NOT NULL, path text NOT NULL UNIQUE, name text NOT NULL,
 created_by uuid NOT NULL DEFAULT auth.uid(), created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,INSERT ON public.team_files TO authenticated;
GRANT ALL ON public.team_files TO service_role;
ALTER TABLE public.team_files ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.team_file_write(_kind text,_record uuid,_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT CASE _kind
 WHEN 'wall' THEN EXISTS(SELECT 1 FROM wall_posts w WHERE w.id=_record AND(w.requested_by=_uid OR(w.sector_id IS NULL AND team_marketing_manager(_uid)) OR team_manages(_uid,w.sector_id)))
 WHEN 'publication' THEN team_marketing(_uid) AND EXISTS(SELECT 1 FROM marketing_publications WHERE id=_record)
 WHEN 'media' THEN is_active_member(_uid) AND EXISTS(SELECT 1 FROM media_library WHERE id=_record)
 WHEN 'brand' THEN team_marketing(_uid) AND EXISTS(SELECT 1 FROM brand_assets WHERE id=_record)
 WHEN 'sponsor' THEN team_sponsor(_uid) AND EXISTS(SELECT 1 FROM sponsors WHERE id=_record)
 ELSE false END
$$;
CREATE OR REPLACE FUNCTION public.team_file_read(_kind text,_record uuid,_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
 SELECT CASE _kind
 WHEN 'wall' THEN wall_visible(_record,_uid)
 WHEN 'publication' THEN is_active_member(_uid) AND EXISTS(SELECT 1 FROM marketing_publications p WHERE p.id=_record AND(p.status IN('approved','published') OR team_marketing(_uid) OR p.created_by=_uid))
 WHEN 'media' THEN is_active_member(_uid) AND EXISTS(SELECT 1 FROM media_library m WHERE m.id=_record AND(m.approved OR team_marketing(_uid) OR m.uploaded_by=_uid))
 WHEN 'brand' THEN is_active_member(_uid) AND EXISTS(SELECT 1 FROM brand_assets b WHERE b.id=_record AND(b.approved OR team_marketing(_uid) OR b.created_by=_uid))
 WHEN 'sponsor' THEN team_sponsor(_uid)
 ELSE false END
$$;
CREATE POLICY "team files insert allowed" ON public.team_files FOR INSERT TO authenticated WITH CHECK(created_by=auth.uid() AND team_file_write(kind,record_id,auth.uid()));
CREATE POLICY "team files read allowed" ON public.team_files FOR SELECT TO authenticated USING(team_file_read(kind,record_id,auth.uid()));
CREATE POLICY "team storage insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK(bucket_id='team-files' AND (storage.foldername(name))[1] IN('wall','publication','media','brand','sponsor') AND team_file_write((storage.foldername(name))[1],((storage.foldername(name))[2])::uuid,auth.uid()));
CREATE POLICY "team storage read" ON storage.objects FOR SELECT TO authenticated USING(bucket_id='team-files' AND (storage.foldername(name))[1] IN('wall','publication','media','brand','sponsor') AND team_file_read((storage.foldername(name))[1],((storage.foldername(name))[2])::uuid,auth.uid()));

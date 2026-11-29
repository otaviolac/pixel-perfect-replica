CREATE OR REPLACE FUNCTION public.team_role(_uid uuid) RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT m.role::text FROM memberships m JOIN profiles p ON p.id=m.user_id WHERE m.user_id=_uid AND p.active
$$;
CREATE OR REPLACE FUNCTION public.team_manages(_uid uuid,_sector int) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT EXISTS(SELECT 1 FROM memberships m JOIN profiles p ON p.id=m.user_id WHERE m.user_id=_uid AND p.active AND (m.role='capitao' OR (m.role='gerente' AND m.sector_id=_sector)))
$$;
CREATE OR REPLACE FUNCTION public.team_module(_key text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT EXISTS(SELECT 1 FROM feature_flags WHERE key=_key AND enabled)
$$;

CREATE TABLE public.purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sector_id smallint NOT NULL REFERENCES public.sectors(id),
  name text NOT NULL CHECK(length(trim(name)) BETWEEN 1 AND 160), quantity numeric NOT NULL CHECK(quantity>0), unit text NOT NULL DEFAULT 'un',
  reason text, justification text, estimated_price numeric CHECK(estimated_price IS NULL OR estimated_price>=0), reference_url text, description text,
  status text NOT NULL CHECK(status IN('suggested','pending_manager','approved_manager','pending_captain','approved','denied','purchased','received','cancelled')),
  actual_value numeric CHECK(actual_value IS NULL OR actual_value>=0), purchased_by uuid REFERENCES public.profiles(id), received_by uuid REFERENCES public.profiles(id),
  purchased_at timestamptz, received_at timestamptz, created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), archived_at timestamptz
);
GRANT SELECT ON public.purchases TO authenticated;
GRANT ALL ON public.purchases TO service_role;
ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.purchase_interests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), purchase_id uuid NOT NULL REFERENCES public.purchases(id), sector_id smallint NOT NULL REFERENCES public.sectors(id),
  quantity numeric NOT NULL CHECK(quantity>0), created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), removed_by uuid, removed_at timestamptz
);
GRANT SELECT ON public.purchase_interests TO authenticated;
GRANT ALL ON public.purchase_interests TO service_role;
ALTER TABLE public.purchase_interests ENABLE ROW LEVEL SECURITY;
CREATE UNIQUE INDEX purchase_interest_active_unique ON public.purchase_interests(purchase_id,sector_id) WHERE removed_at IS NULL;

CREATE TABLE public.purchase_approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), purchase_id uuid NOT NULL REFERENCES public.purchases(id), stage text NOT NULL CHECK(stage IN('manager','captain')),
  decision text NOT NULL CHECK(decision IN('approved','rejected','adjustments')), actor_id uuid NOT NULL, note text, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.purchase_approvals TO authenticated;
GRANT ALL ON public.purchase_approvals TO service_role;
ALTER TABLE public.purchase_approvals ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.purchase_history (
  id bigserial PRIMARY KEY, purchase_id uuid NOT NULL REFERENCES public.purchases(id), action text NOT NULL, details jsonb NOT NULL DEFAULT '{}', actor_id uuid, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.purchase_history TO authenticated;
GRANT ALL ON public.purchase_history TO service_role;
ALTER TABLE public.purchase_history ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SEQUENCE public.purchase_history_id_seq TO service_role;

CREATE OR REPLACE FUNCTION public.purchase_visible(_purchase_id uuid,_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT EXISTS(SELECT 1 FROM purchases p WHERE p.id=_purchase_id AND is_active_member(_uid) AND (
    team_role(_uid) IN('gerente','capitao') OR p.sector_id=(SELECT sector_id FROM memberships WHERE user_id=_uid) OR
    EXISTS(SELECT 1 FROM purchase_interests i WHERE i.purchase_id=p.id AND i.removed_at IS NULL AND i.sector_id=(SELECT sector_id FROM memberships WHERE user_id=_uid))))
$$;
CREATE POLICY "purchase visibility" ON public.purchases FOR SELECT TO authenticated USING(public.purchase_visible(id,auth.uid()));
CREATE POLICY "interest visibility" ON public.purchase_interests FOR SELECT TO authenticated USING(public.purchase_visible(purchase_id,auth.uid()));
CREATE POLICY "purchase approvals visibility" ON public.purchase_approvals FOR SELECT TO authenticated USING(public.purchase_visible(purchase_id,auth.uid()));
CREATE POLICY "purchase history visibility" ON public.purchase_history FOR SELECT TO authenticated USING(public.purchase_visible(purchase_id,auth.uid()));

CREATE OR REPLACE FUNCTION public.purchase_command(_action text,_purchase uuid,_data jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p purchases; uid uuid:=auth.uid(); role text:=team_role(auth.uid()); sector int; sid int; q numeric; result uuid; note text;
BEGIN
  IF uid IS NULL OR NOT is_active_member(uid) THEN RAISE EXCEPTION 'Acesso não autorizado.'; END IF;
  IF NOT team_module('compras') THEN RAISE EXCEPTION 'Módulo de compras desativado.'; END IF;
  IF _action='create' THEN
    IF role='trainee' THEN RAISE EXCEPTION 'Trainee não pode propor compras.'; END IF;
    sector:=coalesce(nullif(_data->>'sector_id','')::int,(SELECT sector_id FROM memberships WHERE user_id=uid));
    IF role='membro' AND sector<>(SELECT sector_id FROM memberships WHERE user_id=uid) THEN RAISE EXCEPTION 'Membro só propõe para o próprio setor.'; END IF;
    IF role='gerente' AND sector<>(SELECT sector_id FROM memberships WHERE user_id=uid) THEN RAISE EXCEPTION 'Gerente só inclui itens no próprio setor.'; END IF;
    IF length(trim(coalesce(_data->>'name','')))=0 OR coalesce((_data->>'quantity')::numeric,0)<=0 THEN RAISE EXCEPTION 'Informe nome e quantidade.'; END IF;
    INSERT INTO purchases(sector_id,name,quantity,unit,reason,justification,estimated_price,reference_url,description,status,created_by)
    VALUES(sector,trim(_data->>'name'),(_data->>'quantity')::numeric,coalesce(nullif(trim(_data->>'unit'),''),'un'),nullif(trim(_data->>'reason'),''),nullif(trim(_data->>'justification'),''),nullif(_data->>'estimated_price','')::numeric,nullif(trim(_data->>'reference_url'),''),nullif(trim(_data->>'description'),''),CASE WHEN role='membro' THEN 'pending_manager' ELSE 'pending_captain' END,uid) RETURNING id INTO result;
    INSERT INTO purchase_history(purchase_id,action,details,actor_id) VALUES(result,'suggested',jsonb_build_object('sector_id',sector),uid);
    IF role='membro' THEN INSERT INTO purchase_history(purchase_id,action,actor_id) VALUES(result,'pending_manager',uid);
    ELSE INSERT INTO purchase_history(purchase_id,action,actor_id) VALUES(result,'approved_manager',uid); INSERT INTO purchase_history(purchase_id,action,actor_id) VALUES(result,'pending_captain',uid); END IF;
    INSERT INTO audit_log(actor_id,area,action,entity,entity_id,details) VALUES(uid,'operacional','purchase_create','purchases',result::text,jsonb_build_object('sector_id',sector));
    RETURN result;
  END IF;
  SELECT * INTO p FROM purchases WHERE id=_purchase FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Item não encontrado.'; END IF;
  result:=p.id; note:=nullif(trim(_data->>'note'),'');
  IF _action IN('manager_decide','captain_decide') THEN
    IF _action='manager_decide' THEN
      IF NOT(team_manages(uid,p.sector_id) AND role='gerente') THEN RAISE EXCEPTION 'Somente o gerente do setor faz esta triagem.'; END IF;
      IF p.status NOT IN('pending_manager','suggested') THEN RAISE EXCEPTION 'Esta triagem já foi realizada.'; END IF;
      IF _data->>'decision'='approved' THEN UPDATE purchases SET status='pending_captain',updated_at=now() WHERE id=p.id;
      ELSIF _data->>'decision'='rejected' THEN UPDATE purchases SET status='denied',updated_at=now() WHERE id=p.id;
      ELSIF _data->>'decision'='adjustments' THEN UPDATE purchases SET status='suggested',updated_at=now() WHERE id=p.id;
      ELSE RAISE EXCEPTION 'Decisão inválida.'; END IF;
      INSERT INTO purchase_approvals(purchase_id,stage,decision,actor_id,note) VALUES(p.id,'manager',_data->>'decision',uid,note);
    ELSE
      IF role<>'capitao' THEN RAISE EXCEPTION 'Somente o capitão aprova ou nega a compra.'; END IF;
      IF p.status<>'pending_captain' THEN RAISE EXCEPTION 'A compra ainda não está pendente do capitão ou já foi decidida.'; END IF;
      IF _data->>'decision'='approved' THEN UPDATE purchases SET status='approved',updated_at=now() WHERE id=p.id;
      ELSIF _data->>'decision'='rejected' THEN UPDATE purchases SET status='denied',updated_at=now() WHERE id=p.id;
      ELSE RAISE EXCEPTION 'Decisão inválida.'; END IF;
      INSERT INTO purchase_approvals(purchase_id,stage,decision,actor_id,note) VALUES(p.id,'captain',_data->>'decision',uid,note);
    END IF;
    INSERT INTO purchase_history(purchase_id,action,details,actor_id) VALUES(p.id,_action||'_'||_data->>'decision',jsonb_build_object('note',note),uid);
  ELSIF _action='interest' THEN
    sid:=coalesce(nullif(_data->>'sector_id','')::int,(SELECT sector_id FROM memberships WHERE user_id=uid)); q:=coalesce((_data->>'quantity')::numeric,0);
    IF role='gerente' AND sid<>(SELECT sector_id FROM memberships WHERE user_id=uid) THEN RAISE EXCEPTION 'Gerente só manifesta interesse pelo próprio setor.'; END IF;
    IF role NOT IN('gerente','capitao') THEN RAISE EXCEPTION 'Somente gerentes manifestam interesse compartilhado.'; END IF;
    IF sid=p.sector_id THEN RAISE EXCEPTION 'O setor solicitante já faz parte da demanda original.'; END IF;
    IF q<=0 THEN RAISE EXCEPTION 'Informe a quantidade do setor.'; END IF;
    IF p.status IN('received','cancelled','denied') THEN RAISE EXCEPTION 'Este item não aceita novos interesses.'; END IF;
    INSERT INTO purchase_interests(purchase_id,sector_id,quantity,created_by) VALUES(p.id,sid,q,uid) ON CONFLICT(purchase_id,sector_id) WHERE removed_at IS NULL DO UPDATE SET quantity=excluded.quantity,created_by=excluded.created_by,created_at=now() RETURNING id INTO result;
    INSERT INTO purchase_history(purchase_id,action,details,actor_id) VALUES(p.id,'interest_added',jsonb_build_object('sector_id',sid,'quantity',q),uid);
  ELSIF _action='uninterest' THEN
    sid:=coalesce(nullif(_data->>'sector_id','')::int,(SELECT sector_id FROM memberships WHERE user_id=uid));
    IF role='gerente' AND sid<>(SELECT sector_id FROM memberships WHERE user_id=uid) THEN RAISE EXCEPTION 'Gerente só desfaz interesse do próprio setor.'; END IF;
    IF role NOT IN('gerente','capitao') THEN RAISE EXCEPTION 'Sem permissão.'; END IF;
    UPDATE purchase_interests SET removed_at=now(),removed_by=uid WHERE purchase_id=p.id AND sector_id=sid AND removed_at IS NULL;
    IF NOT FOUND THEN RAISE EXCEPTION 'Nenhum interesse ativo deste setor.'; END IF;
    INSERT INTO purchase_history(purchase_id,action,details,actor_id) VALUES(p.id,'interest_removed',jsonb_build_object('sector_id',sid),uid);
  ELSIF _action IN('purchased','received','cancelled','archive') THEN
    IF NOT team_manages(uid,p.sector_id) THEN RAISE EXCEPTION 'Somente a gerência do setor ou o capitão atualiza esta compra.'; END IF;
    IF _action='purchased' THEN
      IF p.status<>'approved' THEN RAISE EXCEPTION 'Somente compra aprovada pode ser registrada como comprada.'; END IF;
      UPDATE purchases SET status='purchased',actual_value=nullif(_data->>'actual_value','')::numeric,purchased_by=uid,purchased_at=now(),updated_at=now() WHERE id=p.id;
    ELSIF _action='received' THEN
      IF p.status<>'purchased' THEN RAISE EXCEPTION 'Registre a compra antes do recebimento.'; END IF;
      UPDATE purchases SET status='received',received_by=uid,received_at=now(),updated_at=now() WHERE id=p.id;
    ELSIF _action='cancelled' THEN
      IF p.status IN('received','cancelled') THEN RAISE EXCEPTION 'Este item já está encerrado.'; END IF;
      UPDATE purchases SET status='cancelled',updated_at=now() WHERE id=p.id;
    ELSE
      IF p.status NOT IN('received','cancelled','denied') THEN RAISE EXCEPTION 'Somente itens encerrados podem ser arquivados.'; END IF;
      UPDATE purchases SET archived_at=now(),updated_at=now() WHERE id=p.id;
    END IF;
    INSERT INTO purchase_history(purchase_id,action,details,actor_id) VALUES(p.id,_action,_data,uid);
  ELSE RAISE EXCEPTION 'Ação inválida.'; END IF;
  INSERT INTO audit_log(actor_id,area,action,entity,entity_id,details) VALUES(uid,'operacional','purchase_'||_action,'purchases',p.id::text,_data);
  RETURN p.id;
END $$;
GRANT EXECUTE ON FUNCTION public.purchase_command(text,uuid,jsonb) TO authenticated;

CREATE TABLE public.wall_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sector_id smallint REFERENCES public.sectors(id), title text NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 180), body text NOT NULL CHECK(length(trim(body))>0),
  status text NOT NULL CHECK(status IN('pending','published','rejected','adjustments')), requested_by uuid NOT NULL, published_at timestamptz, expires_at timestamptz,
  pinned boolean NOT NULL DEFAULT false, created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), archived_at timestamptz
);
GRANT SELECT ON public.wall_posts TO authenticated;
GRANT ALL ON public.wall_posts TO service_role;
ALTER TABLE public.wall_posts ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.wall_history (
  id bigserial PRIMARY KEY, post_id uuid NOT NULL REFERENCES public.wall_posts(id), action text NOT NULL, details jsonb NOT NULL DEFAULT '{}', actor_id uuid, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.wall_history TO authenticated;
GRANT ALL ON public.wall_history TO service_role;
ALTER TABLE public.wall_history ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SEQUENCE public.wall_history_id_seq TO service_role;

CREATE OR REPLACE FUNCTION public.wall_visible(_post_id uuid,_uid uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  SELECT EXISTS(SELECT 1 FROM wall_posts w WHERE w.id=_post_id AND is_active_member(_uid) AND (
    w.requested_by=_uid OR team_role(_uid)='capitao' OR
    (w.status='published' AND w.archived_at IS NULL AND (w.sector_id IS NULL OR w.sector_id=(SELECT sector_id FROM memberships WHERE user_id=_uid))) OR
    (w.status IN('pending','adjustments') AND w.sector_id IS NOT NULL AND team_manages(_uid,w.sector_id))))
$$;
CREATE POLICY "wall read allowed" ON public.wall_posts FOR SELECT TO authenticated USING(public.wall_visible(id,auth.uid()));
CREATE POLICY "wall history read allowed" ON public.wall_history FOR SELECT TO authenticated USING(public.wall_visible(post_id,auth.uid()));

CREATE OR REPLACE FUNCTION public.wall_command(_action text,_post uuid,_data jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE w wall_posts; uid uuid:=auth.uid(); role text:=team_role(auth.uid()); sid int; result uuid; decision text;
BEGIN
  IF uid IS NULL OR NOT is_active_member(uid) THEN RAISE EXCEPTION 'Acesso não autorizado.'; END IF;
  IF NOT team_module('mural') THEN RAISE EXCEPTION 'Mural desativado.'; END IF;
  IF _action='create' THEN
    IF role='trainee' THEN RAISE EXCEPTION 'Trainee não solicita publicações.'; END IF;
    sid:=nullif(_data->>'sector_id','')::int;
    IF role='membro' AND sid IS DISTINCT FROM (SELECT sector_id FROM memberships WHERE user_id=uid) AND sid IS NOT NULL THEN RAISE EXCEPTION 'Membro só solicita no próprio setor ou no geral.'; END IF;
    IF role='gerente' AND sid IS NOT NULL AND sid<>(SELECT sector_id FROM memberships WHERE user_id=uid) THEN RAISE EXCEPTION 'Gerente só publica no próprio setor ou no geral.'; END IF;
    IF length(trim(coalesce(_data->>'title','')))=0 OR length(trim(coalesce(_data->>'body','')))=0 THEN RAISE EXCEPTION 'Informe título e texto.'; END IF;
    INSERT INTO wall_posts(sector_id,title,body,status,requested_by,published_at,expires_at,created_by)
    VALUES(sid,trim(_data->>'title'),trim(_data->>'body'),CASE WHEN role='membro' THEN 'pending' ELSE 'published' END,uid,CASE WHEN role='membro' THEN NULL ELSE now() END,nullif(_data->>'expires_at','')::timestamptz,uid) RETURNING id INTO result;
    INSERT INTO wall_history(post_id,action,actor_id) VALUES(result,CASE WHEN role='membro' THEN 'requested' ELSE 'published' END,uid);
    INSERT INTO audit_log(actor_id,area,action,entity,entity_id) VALUES(uid,'operacional','wall_create','wall_posts',result::text);
    RETURN result;
  END IF;
  SELECT * INTO w FROM wall_posts WHERE id=_post FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Publicação não encontrada.'; END IF;
  IF _action='decide' THEN
    decision:=_data->>'decision';
    IF w.status NOT IN('pending','adjustments') THEN RAISE EXCEPTION 'Esta solicitação já foi decidida.'; END IF;
    IF w.sector_id IS NULL THEN IF role<>'capitao' THEN RAISE EXCEPTION 'Mural geral exige aprovação do capitão.'; END IF;
    ELSIF NOT(team_manages(uid,w.sector_id) AND role IN('gerente','capitao')) THEN RAISE EXCEPTION 'Sem alçada para aprovar este mural.'; END IF;
    IF decision NOT IN('approved','rejected','adjustments') THEN RAISE EXCEPTION 'Decisão inválida.'; END IF;
    UPDATE wall_posts SET status=CASE decision WHEN 'approved' THEN 'published' WHEN 'rejected' THEN 'rejected' ELSE 'adjustments' END,published_at=CASE WHEN decision='approved' THEN now() ELSE published_at END,updated_at=now() WHERE id=w.id;
    INSERT INTO wall_history(post_id,action,details,actor_id) VALUES(w.id,'decision_'||decision,jsonb_build_object('note',nullif(_data->>'note','')),uid);
  ELSIF _action='resubmit' THEN
    IF w.requested_by<>uid OR w.status NOT IN('adjustments','rejected') THEN RAISE EXCEPTION 'Esta solicitação não pode ser reenviada.'; END IF;
    UPDATE wall_posts SET title=trim(_data->>'title'),body=trim(_data->>'body'),status='pending',updated_at=now() WHERE id=w.id;
    INSERT INTO wall_history(post_id,action,actor_id) VALUES(w.id,'resubmitted',uid);
  ELSIF _action IN('pin','expire','archive') THEN
    IF w.sector_id IS NULL THEN IF role<>'capitao' AND NOT(team_manages(uid,(SELECT sector_id FROM memberships WHERE user_id=uid)) AND role='gerente') THEN RAISE EXCEPTION 'Sem permissão para o mural geral.'; END IF;
    ELSIF NOT team_manages(uid,w.sector_id) THEN RAISE EXCEPTION 'Sem permissão para este setor.'; END IF;
    IF w.status<>'published' THEN RAISE EXCEPTION 'Somente publicações aprovadas.'; END IF;
    IF _action='pin' THEN UPDATE wall_posts SET pinned=coalesce((_data->>'pinned')::boolean,false),updated_at=now() WHERE id=w.id;
    ELSIF _action='expire' THEN UPDATE wall_posts SET expires_at=nullif(_data->>'expires_at','')::timestamptz,updated_at=now() WHERE id=w.id;
    ELSE UPDATE wall_posts SET archived_at=now(),updated_at=now() WHERE id=w.id; END IF;
    INSERT INTO wall_history(post_id,action,details,actor_id) VALUES(w.id,_action,_data,uid);
  ELSE RAISE EXCEPTION 'Ação inválida.'; END IF;
  INSERT INTO audit_log(actor_id,area,action,entity,entity_id,details) VALUES(uid,'operacional','wall_'||_action,'wall_posts',w.id::text,_data);
  RETURN w.id;
END $$;
GRANT EXECUTE ON FUNCTION public.wall_command(text,uuid,jsonb) TO authenticated;

CREATE TABLE public.suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL CHECK(length(trim(title)) BETWEEN 1 AND 180), description text NOT NULL CHECK(length(trim(description))>0),
  sector_id smallint REFERENCES public.sectors(id), anonymous boolean NOT NULL, identified_by uuid REFERENCES public.profiles(id), revealed_by uuid REFERENCES public.profiles(id), revealed_at timestamptz,
  status text NOT NULL DEFAULT 'received' CHECK(status IN('received','in_review','approved','not_accepted')), created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(), archived_at timestamptz,
  CHECK((anonymous AND identified_by IS NULL) OR(NOT anonymous AND identified_by IS NOT NULL)), CHECK(revealed_by IS NULL OR anonymous)
);
GRANT SELECT ON public.suggestions TO authenticated;
GRANT ALL ON public.suggestions TO service_role;
ALTER TABLE public.suggestions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "members read suggestions without exposing anonymous authors" ON public.suggestions FOR SELECT TO authenticated USING(is_active_member(auth.uid()) AND archived_at IS NULL);

CREATE TABLE public.suggestion_secret_hashes (
  suggestion_id uuid PRIMARY KEY REFERENCES public.suggestions(id), proof_hash text NOT NULL CHECK(proof_hash ~ '^[0-9a-f]{64}$')
);
GRANT ALL ON public.suggestion_secret_hashes TO service_role;
ALTER TABLE public.suggestion_secret_hashes ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.suggestion_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), suggestion_id uuid NOT NULL REFERENCES public.suggestions(id), path text NOT NULL UNIQUE, name text NOT NULL, created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.suggestion_files TO authenticated;
GRANT ALL ON public.suggestion_files TO service_role;
ALTER TABLE public.suggestion_files ENABLE ROW LEVEL SECURITY;
CREATE POLICY "members read suggestion files" ON public.suggestion_files FOR SELECT TO authenticated USING(is_active_member(auth.uid()) AND EXISTS(SELECT 1 FROM suggestions s WHERE s.id=suggestion_id AND s.archived_at IS NULL));

CREATE TABLE public.suggestion_history (
  id bigserial PRIMARY KEY, suggestion_id uuid NOT NULL REFERENCES public.suggestions(id), action text NOT NULL, actor_id uuid, details jsonb NOT NULL DEFAULT '{}', created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.suggestion_history TO authenticated;
GRANT ALL ON public.suggestion_history TO service_role;
ALTER TABLE public.suggestion_history ENABLE ROW LEVEL SECURITY;
GRANT USAGE ON SEQUENCE public.suggestion_history_id_seq TO service_role;
CREATE POLICY "members read suggestion history" ON public.suggestion_history FOR SELECT TO authenticated USING(is_active_member(auth.uid()) AND EXISTS(SELECT 1 FROM suggestions s WHERE s.id=suggestion_id));

CREATE OR REPLACE FUNCTION public.suggestion_command(_action text,_suggestion uuid,_data jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE s suggestions; uid uuid:=auth.uid(); role text:=team_role(auth.uid());
BEGIN
  IF uid IS NULL OR role NOT IN('gerente','capitao') OR NOT team_module('sugestoes') THEN RAISE EXCEPTION 'Sem permissão para classificar sugestões.'; END IF;
  SELECT * INTO s FROM suggestions WHERE id=_suggestion FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Sugestão não encontrada.'; END IF;
  IF _action='status' THEN
    IF _data->>'status' NOT IN('received','in_review','approved','not_accepted') THEN RAISE EXCEPTION 'Situação inválida.'; END IF;
    UPDATE suggestions SET status=_data->>'status',updated_at=now() WHERE id=s.id;
    INSERT INTO suggestion_history(suggestion_id,action,actor_id,details) VALUES(s.id,'status',uid,jsonb_build_object('status',_data->>'status','note',nullif(_data->>'note','')));
    INSERT INTO audit_log(actor_id,area,action,entity,entity_id,details) VALUES(uid,'operacional','suggestion_status','suggestions',s.id::text,jsonb_build_object('status',_data->>'status'));
  ELSIF _action='archive' THEN
    UPDATE suggestions SET archived_at=now(),updated_at=now() WHERE id=s.id;
    INSERT INTO suggestion_history(suggestion_id,action,actor_id) VALUES(s.id,'archived',uid);
  ELSE RAISE EXCEPTION 'Ação inválida.'; END IF;
  RETURN s.id;
END $$;
GRANT EXECUTE ON FUNCTION public.suggestion_command(text,uuid,jsonb) TO authenticated;

CREATE POLICY "suggestion files read" ON storage.objects FOR SELECT TO authenticated USING(bucket_id='team-files' AND (storage.foldername(name))[1]='suggestions' AND is_active_member(auth.uid()));

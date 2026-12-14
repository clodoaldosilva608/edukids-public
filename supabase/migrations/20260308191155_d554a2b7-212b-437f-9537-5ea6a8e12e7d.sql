
-- Fix instituicoes policies
DROP POLICY IF EXISTS "Master pode ver todas instituições" ON public.instituicoes;
DROP POLICY IF EXISTS "Usuários podem ver sua instituição" ON public.instituicoes;
DROP POLICY IF EXISTS "Diretoria pode editar instituição" ON public.instituicoes;

CREATE POLICY "Master pode ver todas instituições"
ON public.instituicoes FOR SELECT TO authenticated
USING (is_master());

CREATE POLICY "Usuários podem ver sua instituição"
ON public.instituicoes FOR SELECT TO authenticated
USING (user_belongs_to_instituicao(id));

CREATE POLICY "Diretoria pode editar instituição"
ON public.instituicoes FOR UPDATE TO authenticated
USING (is_instituicao_admin(id));

-- Fix user_roles policies
DROP POLICY IF EXISTS "Usuários podem ver próprios roles" ON public.user_roles;
DROP POLICY IF EXISTS "Master pode ver todos os roles" ON public.user_roles;
DROP POLICY IF EXISTS "Master pode gerenciar todos os roles" ON public.user_roles;
DROP POLICY IF EXISTS "Diretoria pode gerenciar roles" ON public.user_roles;

CREATE POLICY "Usuários podem ver próprios roles"
ON public.user_roles FOR SELECT TO authenticated
USING ((user_id = auth.uid()) OR is_instituicao_admin(instituicao_id));

CREATE POLICY "Master pode ver todos os roles"
ON public.user_roles FOR SELECT TO authenticated
USING (is_master());

CREATE POLICY "Master pode gerenciar todos os roles"
ON public.user_roles FOR ALL TO authenticated
USING (is_master());

CREATE POLICY "Diretoria pode gerenciar roles"
ON public.user_roles FOR ALL TO authenticated
USING (is_instituicao_admin(instituicao_id));

-- Fix turmas policies
DROP POLICY IF EXISTS "Master pode ver todas as turmas" ON public.turmas;
DROP POLICY IF EXISTS "Usuários podem ver turmas da instituição" ON public.turmas;
DROP POLICY IF EXISTS "Diretoria pode gerenciar turmas" ON public.turmas;
DROP POLICY IF EXISTS "Professores podem editar suas turmas" ON public.turmas;

CREATE POLICY "Master pode ver todas as turmas"
ON public.turmas FOR SELECT TO authenticated
USING (is_master());

CREATE POLICY "Usuários podem ver turmas da instituição"
ON public.turmas FOR SELECT TO authenticated
USING (user_belongs_to_instituicao(instituicao_id));

CREATE POLICY "Diretoria pode gerenciar turmas"
ON public.turmas FOR ALL TO authenticated
USING (is_instituicao_admin(instituicao_id));

CREATE POLICY "Professores podem editar suas turmas"
ON public.turmas FOR UPDATE TO authenticated
USING (is_professor_of_turma(id));

-- Fix alunos policies
DROP POLICY IF EXISTS "Master pode ver todos os alunos" ON public.alunos;
DROP POLICY IF EXISTS "Usuários podem ver alunos permitidos" ON public.alunos;
DROP POLICY IF EXISTS "Diretoria e professores podem gerenciar alunos" ON public.alunos;

CREATE POLICY "Master pode ver todos os alunos"
ON public.alunos FOR SELECT TO authenticated
USING (is_master());

CREATE POLICY "Usuários podem ver alunos permitidos"
ON public.alunos FOR SELECT TO authenticated
USING (user_belongs_to_instituicao(instituicao_id) OR is_responsavel_of_aluno(id) OR (user_id = auth.uid()));

CREATE POLICY "Diretoria e professores podem gerenciar alunos"
ON public.alunos FOR ALL TO authenticated
USING (is_instituicao_admin(instituicao_id) OR ((turma_id IS NOT NULL) AND is_professor_of_turma(turma_id)));

-- Fix audit_logs policies
DROP POLICY IF EXISTS "Master pode ver audit logs" ON public.audit_logs;
DROP POLICY IF EXISTS "Master pode inserir audit logs" ON public.audit_logs;

CREATE POLICY "Master pode ver audit logs"
ON public.audit_logs FOR SELECT TO authenticated
USING (is_master());

CREATE POLICY "Master pode inserir audit logs"
ON public.audit_logs FOR INSERT TO authenticated
WITH CHECK (is_master());

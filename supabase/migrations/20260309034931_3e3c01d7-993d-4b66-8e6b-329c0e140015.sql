
-- Fix ALL RLS policies from RESTRICTIVE to PERMISSIVE for critical tables

-- ===== TURMAS =====
DROP POLICY IF EXISTS "Diretoria pode gerenciar turmas" ON public.turmas;
CREATE POLICY "Diretoria pode gerenciar turmas" ON public.turmas FOR ALL TO authenticated USING (is_instituicao_admin(instituicao_id)) WITH CHECK (is_instituicao_admin(instituicao_id));

DROP POLICY IF EXISTS "Master pode ver todas as turmas" ON public.turmas;
CREATE POLICY "Master pode ver todas as turmas" ON public.turmas FOR SELECT TO authenticated USING (is_master());

DROP POLICY IF EXISTS "Professores podem editar suas turmas" ON public.turmas;
CREATE POLICY "Professores podem editar suas turmas" ON public.turmas FOR UPDATE TO authenticated USING (is_professor_of_turma(id));

DROP POLICY IF EXISTS "Usuários podem ver turmas da instituição" ON public.turmas;
CREATE POLICY "Usuários podem ver turmas da instituição" ON public.turmas FOR SELECT TO authenticated USING (user_belongs_to_instituicao(instituicao_id));

-- ===== ALUNOS =====
DROP POLICY IF EXISTS "Diretoria e professores podem gerenciar alunos" ON public.alunos;
CREATE POLICY "Diretoria e professores podem gerenciar alunos" ON public.alunos FOR ALL TO authenticated USING (is_instituicao_admin(instituicao_id) OR (turma_id IS NOT NULL AND is_professor_of_turma(turma_id))) WITH CHECK (is_instituicao_admin(instituicao_id) OR (turma_id IS NOT NULL AND is_professor_of_turma(turma_id)));

DROP POLICY IF EXISTS "Master pode ver todos os alunos" ON public.alunos;
CREATE POLICY "Master pode ver todos os alunos" ON public.alunos FOR SELECT TO authenticated USING (is_master());

DROP POLICY IF EXISTS "Usuários podem ver alunos permitidos" ON public.alunos;
CREATE POLICY "Usuários podem ver alunos permitidos" ON public.alunos FOR SELECT TO authenticated USING (user_belongs_to_instituicao(instituicao_id) OR is_responsavel_of_aluno(id) OR user_id = auth.uid());

-- ===== PROFILES =====
DROP POLICY IF EXISTS "Master pode ver todos os perfis" ON public.profiles;
CREATE POLICY "Master pode ver todos os perfis" ON public.profiles FOR SELECT TO authenticated USING (is_master());

DROP POLICY IF EXISTS "Master pode editar todos os perfis" ON public.profiles;
CREATE POLICY "Master pode editar todos os perfis" ON public.profiles FOR UPDATE TO authenticated USING (is_master());

DROP POLICY IF EXISTS "Master pode deletar perfis" ON public.profiles;
CREATE POLICY "Master pode deletar perfis" ON public.profiles FOR DELETE TO authenticated USING (is_master());

DROP POLICY IF EXISTS "Usuários podem criar próprio perfil" ON public.profiles;
CREATE POLICY "Usuários podem criar próprio perfil" ON public.profiles FOR INSERT WITH CHECK (id = auth.uid());

DROP POLICY IF EXISTS "Usuários podem editar próprio perfil" ON public.profiles;
CREATE POLICY "Usuários podem editar próprio perfil" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid());

DROP POLICY IF EXISTS "Usuários podem ver perfis da mesma instituição" ON public.profiles;
CREATE POLICY "Usuários podem ver perfis da mesma instituição" ON public.profiles FOR SELECT TO authenticated USING (instituicao_id IS NULL OR user_belongs_to_instituicao(instituicao_id) OR id = auth.uid());

-- ===== INSTITUICOES =====
DROP POLICY IF EXISTS "Diretoria pode criar instituição" ON public.instituicoes;
CREATE POLICY "Diretoria pode criar instituição" ON public.instituicoes FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Diretoria pode editar instituição" ON public.instituicoes;
CREATE POLICY "Diretoria pode editar instituição" ON public.instituicoes FOR UPDATE TO authenticated USING (is_instituicao_admin(id));

DROP POLICY IF EXISTS "Master pode ver todas instituições" ON public.instituicoes;
CREATE POLICY "Master pode ver todas instituições" ON public.instituicoes FOR SELECT TO authenticated USING (is_master());

DROP POLICY IF EXISTS "Usuários podem ver sua instituição" ON public.instituicoes;
CREATE POLICY "Usuários podem ver sua instituição" ON public.instituicoes FOR SELECT TO authenticated USING (user_belongs_to_instituicao(id));

-- ===== USER_ROLES =====
DROP POLICY IF EXISTS "Diretoria pode gerenciar roles" ON public.user_roles;
CREATE POLICY "Diretoria pode gerenciar roles" ON public.user_roles FOR ALL TO authenticated USING (is_instituicao_admin(instituicao_id)) WITH CHECK (is_instituicao_admin(instituicao_id));

DROP POLICY IF EXISTS "Master pode gerenciar todos os roles" ON public.user_roles;
CREATE POLICY "Master pode gerenciar todos os roles" ON public.user_roles FOR ALL TO authenticated USING (is_master()) WITH CHECK (is_master());

DROP POLICY IF EXISTS "Usuários podem ver próprios roles" ON public.user_roles;
CREATE POLICY "Usuários podem ver próprios roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR is_instituicao_admin(instituicao_id));

-- ===== AVISOS =====
DROP POLICY IF EXISTS "Usuários podem ver avisos" ON public.avisos;
CREATE POLICY "Usuários podem ver avisos" ON public.avisos FOR SELECT TO authenticated USING (user_belongs_to_instituicao(instituicao_id));

DROP POLICY IF EXISTS "Diretoria e professores podem criar avisos" ON public.avisos;
CREATE POLICY "Diretoria e professores podem criar avisos" ON public.avisos FOR INSERT TO authenticated WITH CHECK (autor_id = auth.uid() AND (is_instituicao_admin(instituicao_id) OR (turma_id IS NOT NULL AND is_professor_of_turma(turma_id))));

DROP POLICY IF EXISTS "Autores podem editar avisos" ON public.avisos;
CREATE POLICY "Autores podem editar avisos" ON public.avisos FOR UPDATE TO authenticated USING (autor_id = auth.uid());

DROP POLICY IF EXISTS "Diretoria pode deletar avisos" ON public.avisos;
CREATE POLICY "Diretoria pode deletar avisos" ON public.avisos FOR DELETE TO authenticated USING (is_instituicao_admin(instituicao_id));

-- ===== SOLICITACOES_VINCULACAO =====
DROP POLICY IF EXISTS "Usuários podem criar solicitações" ON public.solicitacoes_vinculacao;
CREATE POLICY "Usuários podem criar solicitações" ON public.solicitacoes_vinculacao FOR INSERT TO authenticated WITH CHECK (solicitante_id = auth.uid());

DROP POLICY IF EXISTS "Solicitantes podem ver suas solicitações" ON public.solicitacoes_vinculacao;
CREATE POLICY "Solicitantes podem ver suas solicitações" ON public.solicitacoes_vinculacao FOR SELECT TO authenticated USING (solicitante_id = auth.uid());

DROP POLICY IF EXISTS "Admins podem ver solicitações da instituição" ON public.solicitacoes_vinculacao;
CREATE POLICY "Admins podem ver solicitações da instituição" ON public.solicitacoes_vinculacao FOR SELECT TO authenticated USING (instituicao_id IS NOT NULL AND is_instituicao_admin(instituicao_id));

DROP POLICY IF EXISTS "Admins podem responder solicitações" ON public.solicitacoes_vinculacao;
CREATE POLICY "Admins podem responder solicitações" ON public.solicitacoes_vinculacao FOR UPDATE TO authenticated USING (instituicao_id IS NOT NULL AND is_instituicao_admin(instituicao_id));

DROP POLICY IF EXISTS "Professores podem ver solicitações de alunos" ON public.solicitacoes_vinculacao;
CREATE POLICY "Professores podem ver solicitações de alunos" ON public.solicitacoes_vinculacao FOR SELECT TO authenticated USING (aluno_id IS NOT NULL AND is_professor_of_turma((SELECT alunos.turma_id FROM alunos WHERE alunos.id = solicitacoes_vinculacao.aluno_id)));

DROP POLICY IF EXISTS "Professores podem responder solicitações de alunos" ON public.solicitacoes_vinculacao;
CREATE POLICY "Professores podem responder solicitações de alunos" ON public.solicitacoes_vinculacao FOR UPDATE TO authenticated USING (aluno_id IS NOT NULL AND is_professor_of_turma((SELECT alunos.turma_id FROM alunos WHERE alunos.id = solicitacoes_vinculacao.aluno_id)));

-- ===== PROFESSOR_TURMA =====
DROP POLICY IF EXISTS "Diretoria pode gerenciar professor-turma" ON public.professor_turma;
CREATE POLICY "Diretoria pode gerenciar professor-turma" ON public.professor_turma FOR ALL TO authenticated USING (is_instituicao_admin((SELECT turmas.instituicao_id FROM turmas WHERE turmas.id = professor_turma.turma_id))) WITH CHECK (is_instituicao_admin((SELECT turmas.instituicao_id FROM turmas WHERE turmas.id = professor_turma.turma_id)));

DROP POLICY IF EXISTS "Usuários podem ver professores de turmas" ON public.professor_turma;
CREATE POLICY "Usuários podem ver professores de turmas" ON public.professor_turma FOR SELECT TO authenticated USING (professor_id = auth.uid() OR is_instituicao_admin((SELECT turmas.instituicao_id FROM turmas WHERE turmas.id = professor_turma.turma_id)));

-- ===== MASTER_EMAILS =====
DROP POLICY IF EXISTS "Anyone can check master status" ON public.master_emails;
CREATE POLICY "Anyone can check master status" ON public.master_emails FOR SELECT USING (true);

-- ===== GAME_SCORES =====
DROP POLICY IF EXISTS "Authenticated users can see all scores" ON public.game_scores;
CREATE POLICY "Authenticated users can see all scores" ON public.game_scores FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Users can insert their own game scores" ON public.game_scores;
CREATE POLICY "Users can insert their own game scores" ON public.game_scores FOR INSERT TO authenticated WITH CHECK (auth.uid() IS NOT NULL AND (user_id = auth.uid() OR user_id IS NULL));

-- ===== RESPONSAVEL_ALUNO =====
DROP POLICY IF EXISTS "Diretoria pode gerenciar vínculos" ON public.responsavel_aluno;
CREATE POLICY "Diretoria pode gerenciar vínculos" ON public.responsavel_aluno FOR ALL TO authenticated USING (is_instituicao_admin((SELECT alunos.instituicao_id FROM alunos WHERE alunos.id = responsavel_aluno.aluno_id))) WITH CHECK (is_instituicao_admin((SELECT alunos.instituicao_id FROM alunos WHERE alunos.id = responsavel_aluno.aluno_id)));

DROP POLICY IF EXISTS "Usuários podem ver vínculos permitidos" ON public.responsavel_aluno;
CREATE POLICY "Usuários podem ver vínculos permitidos" ON public.responsavel_aluno FOR SELECT TO authenticated USING (responsavel_id = auth.uid() OR is_instituicao_admin((SELECT alunos.instituicao_id FROM alunos WHERE alunos.id = responsavel_aluno.aluno_id)));

-- ===== EVENTOS_ESCOLARES =====
DROP POLICY IF EXISTS "Diretoria pode gerenciar eventos" ON public.eventos_escolares;
CREATE POLICY "Diretoria pode gerenciar eventos" ON public.eventos_escolares FOR ALL TO authenticated USING (is_instituicao_admin(instituicao_id)) WITH CHECK (is_instituicao_admin(instituicao_id));

DROP POLICY IF EXISTS "Usuários podem ver eventos da instituição" ON public.eventos_escolares;
CREATE POLICY "Usuários podem ver eventos da instituição" ON public.eventos_escolares FOR SELECT TO authenticated USING (user_belongs_to_instituicao(instituicao_id));

DROP POLICY IF EXISTS "Professores podem criar eventos" ON public.eventos_escolares;
CREATE POLICY "Professores podem criar eventos" ON public.eventos_escolares FOR INSERT TO authenticated WITH CHECK (created_by = auth.uid() AND user_belongs_to_instituicao(instituicao_id));

DROP POLICY IF EXISTS "Professores podem editar próprios eventos" ON public.eventos_escolares;
CREATE POLICY "Professores podem editar próprios eventos" ON public.eventos_escolares FOR UPDATE TO authenticated USING (created_by = auth.uid() AND user_belongs_to_instituicao(instituicao_id));

DROP POLICY IF EXISTS "Professores podem deletar próprios eventos" ON public.eventos_escolares;
CREATE POLICY "Professores podem deletar próprios eventos" ON public.eventos_escolares FOR DELETE TO authenticated USING (created_by = auth.uid() AND user_belongs_to_instituicao(instituicao_id));

-- ===== REMAINING TABLES =====
DROP POLICY IF EXISTS "Professores podem gerenciar conteúdos de suas turmas" ON public.conteudos;
CREATE POLICY "Professores podem gerenciar conteúdos de suas turmas" ON public.conteudos FOR ALL TO authenticated USING (is_instituicao_admin(instituicao_id) OR is_professor_of_turma(turma_id)) WITH CHECK (is_instituicao_admin(instituicao_id) OR is_professor_of_turma(turma_id));

DROP POLICY IF EXISTS "Usuários podem ver conteúdos permitidos" ON public.conteudos;
CREATE POLICY "Usuários podem ver conteúdos permitidos" ON public.conteudos FOR SELECT TO authenticated USING (user_belongs_to_instituicao(instituicao_id));

DROP POLICY IF EXISTS "Professores podem gerenciar atividades de suas turmas" ON public.atividades;
CREATE POLICY "Professores podem gerenciar atividades de suas turmas" ON public.atividades FOR ALL TO authenticated USING (is_instituicao_admin(instituicao_id) OR is_professor_of_turma(turma_id)) WITH CHECK (is_instituicao_admin(instituicao_id) OR is_professor_of_turma(turma_id));

DROP POLICY IF EXISTS "Usuários podem ver atividades permitidas" ON public.atividades;
CREATE POLICY "Usuários podem ver atividades permitidas" ON public.atividades FOR SELECT TO authenticated USING (user_belongs_to_instituicao(instituicao_id));

DROP POLICY IF EXISTS "Diretoria pode gerenciar disciplinas" ON public.disciplinas;
CREATE POLICY "Diretoria pode gerenciar disciplinas" ON public.disciplinas FOR ALL TO authenticated USING (is_instituicao_admin(instituicao_id)) WITH CHECK (is_instituicao_admin(instituicao_id));

DROP POLICY IF EXISTS "Usuários podem ver disciplinas da instituição" ON public.disciplinas;
CREATE POLICY "Usuários podem ver disciplinas da instituição" ON public.disciplinas FOR SELECT TO authenticated USING (user_belongs_to_instituicao(instituicao_id));

DROP POLICY IF EXISTS "Professores podem gerenciar frequência" ON public.frequencias;
CREATE POLICY "Professores podem gerenciar frequência" ON public.frequencias FOR ALL TO authenticated USING (is_instituicao_admin((SELECT turmas.instituicao_id FROM turmas WHERE turmas.id = frequencias.turma_id)) OR is_professor_of_turma(turma_id)) WITH CHECK (is_instituicao_admin((SELECT turmas.instituicao_id FROM turmas WHERE turmas.id = frequencias.turma_id)) OR is_professor_of_turma(turma_id));

DROP POLICY IF EXISTS "Alunos podem ver própria frequência" ON public.frequencias;
CREATE POLICY "Alunos podem ver própria frequência" ON public.frequencias FOR SELECT TO authenticated USING ((SELECT alunos.user_id FROM alunos WHERE alunos.id = frequencias.aluno_id) = auth.uid());

DROP POLICY IF EXISTS "Responsáveis podem ver frequência dos filhos" ON public.frequencias;
CREATE POLICY "Responsáveis podem ver frequência dos filhos" ON public.frequencias FOR SELECT TO authenticated USING (is_responsavel_of_aluno(aluno_id));

DROP POLICY IF EXISTS "Professores podem gerenciar notas de seus alunos" ON public.notas;
CREATE POLICY "Professores podem gerenciar notas de seus alunos" ON public.notas FOR ALL TO authenticated USING (is_instituicao_admin((SELECT alunos.instituicao_id FROM alunos WHERE alunos.id = notas.aluno_id)) OR is_professor_of_turma((SELECT alunos.turma_id FROM alunos WHERE alunos.id = notas.aluno_id))) WITH CHECK (is_instituicao_admin((SELECT alunos.instituicao_id FROM alunos WHERE alunos.id = notas.aluno_id)) OR is_professor_of_turma((SELECT alunos.turma_id FROM alunos WHERE alunos.id = notas.aluno_id)));

DROP POLICY IF EXISTS "Usuários podem ver notas permitidas" ON public.notas;
CREATE POLICY "Usuários podem ver notas permitidas" ON public.notas FOR SELECT TO authenticated USING (is_responsavel_of_aluno(aluno_id) OR (SELECT alunos.user_id FROM alunos WHERE alunos.id = notas.aluno_id) = auth.uid() OR is_professor_of_turma((SELECT alunos.turma_id FROM alunos WHERE alunos.id = notas.aluno_id)) OR is_instituicao_admin((SELECT alunos.instituicao_id FROM alunos WHERE alunos.id = notas.aluno_id)));

DROP POLICY IF EXISTS "Professores podem gerenciar metas" ON public.metas_aprendizagem;
CREATE POLICY "Professores podem gerenciar metas" ON public.metas_aprendizagem FOR ALL TO authenticated USING (is_instituicao_admin((SELECT turmas.instituicao_id FROM turmas WHERE turmas.id = metas_aprendizagem.turma_id)) OR is_professor_of_turma(turma_id)) WITH CHECK (is_instituicao_admin((SELECT turmas.instituicao_id FROM turmas WHERE turmas.id = metas_aprendizagem.turma_id)) OR is_professor_of_turma(turma_id));

DROP POLICY IF EXISTS "Alunos podem ver próprias metas" ON public.metas_aprendizagem;
CREATE POLICY "Alunos podem ver próprias metas" ON public.metas_aprendizagem FOR SELECT TO authenticated USING ((SELECT alunos.user_id FROM alunos WHERE alunos.id = metas_aprendizagem.aluno_id) = auth.uid());

DROP POLICY IF EXISTS "Responsáveis podem ver metas dos filhos" ON public.metas_aprendizagem;
CREATE POLICY "Responsáveis podem ver metas dos filhos" ON public.metas_aprendizagem FOR SELECT TO authenticated USING (is_responsavel_of_aluno(aluno_id));

DROP POLICY IF EXISTS "Usuários podem ver suas mensagens" ON public.mensagens;
CREATE POLICY "Usuários podem ver suas mensagens" ON public.mensagens FOR SELECT TO authenticated USING (remetente_id = auth.uid() OR destinatario_id = auth.uid() OR (turma_id IS NOT NULL AND is_professor_of_turma(turma_id)) OR is_instituicao_admin(instituicao_id));

DROP POLICY IF EXISTS "Usuários podem enviar mensagens" ON public.mensagens;
CREATE POLICY "Usuários podem enviar mensagens" ON public.mensagens FOR INSERT TO authenticated WITH CHECK (remetente_id = auth.uid() AND user_belongs_to_instituicao(instituicao_id));

DROP POLICY IF EXISTS "Usuários podem editar próprias mensagens" ON public.mensagens;
CREATE POLICY "Usuários podem editar próprias mensagens" ON public.mensagens FOR UPDATE TO authenticated USING (remetente_id = auth.uid());

DROP POLICY IF EXISTS "Master pode inserir audit logs" ON public.audit_logs;
CREATE POLICY "Master pode inserir audit logs" ON public.audit_logs FOR INSERT TO authenticated WITH CHECK (is_master());

DROP POLICY IF EXISTS "Master pode ver audit logs" ON public.audit_logs;
CREATE POLICY "Master pode ver audit logs" ON public.audit_logs FOR SELECT TO authenticated USING (is_master());

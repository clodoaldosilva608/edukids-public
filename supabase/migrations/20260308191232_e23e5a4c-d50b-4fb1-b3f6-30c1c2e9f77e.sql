
-- Fix remaining tables: avisos, mensagens, frequencias, notas, atividades, conteudos, disciplinas, metas_aprendizagem, eventos_escolares, professor_turma, responsavel_aluno, solicitacoes_vinculacao, game_scores

-- avisos
DROP POLICY IF EXISTS "Usuários podem ver avisos" ON public.avisos;
DROP POLICY IF EXISTS "Diretoria e professores podem criar avisos" ON public.avisos;
DROP POLICY IF EXISTS "Autores podem editar avisos" ON public.avisos;
DROP POLICY IF EXISTS "Diretoria pode deletar avisos" ON public.avisos;

CREATE POLICY "Usuários podem ver avisos" ON public.avisos FOR SELECT TO authenticated USING (user_belongs_to_instituicao(instituicao_id));
CREATE POLICY "Diretoria e professores podem criar avisos" ON public.avisos FOR INSERT TO authenticated WITH CHECK ((autor_id = auth.uid()) AND (is_instituicao_admin(instituicao_id) OR ((turma_id IS NOT NULL) AND is_professor_of_turma(turma_id))));
CREATE POLICY "Autores podem editar avisos" ON public.avisos FOR UPDATE TO authenticated USING (autor_id = auth.uid());
CREATE POLICY "Diretoria pode deletar avisos" ON public.avisos FOR DELETE TO authenticated USING (is_instituicao_admin(instituicao_id));

-- mensagens
DROP POLICY IF EXISTS "Usuários podem ver suas mensagens" ON public.mensagens;
DROP POLICY IF EXISTS "Usuários podem enviar mensagens" ON public.mensagens;
DROP POLICY IF EXISTS "Usuários podem editar próprias mensagens" ON public.mensagens;

CREATE POLICY "Usuários podem ver suas mensagens" ON public.mensagens FOR SELECT TO authenticated USING ((remetente_id = auth.uid()) OR (destinatario_id = auth.uid()) OR ((turma_id IS NOT NULL) AND is_professor_of_turma(turma_id)) OR is_instituicao_admin(instituicao_id));
CREATE POLICY "Usuários podem enviar mensagens" ON public.mensagens FOR INSERT TO authenticated WITH CHECK ((remetente_id = auth.uid()) AND user_belongs_to_instituicao(instituicao_id));
CREATE POLICY "Usuários podem editar próprias mensagens" ON public.mensagens FOR UPDATE TO authenticated USING (remetente_id = auth.uid());

-- frequencias
DROP POLICY IF EXISTS "Professores podem gerenciar frequência" ON public.frequencias;
DROP POLICY IF EXISTS "Alunos podem ver própria frequência" ON public.frequencias;
DROP POLICY IF EXISTS "Responsáveis podem ver frequência dos filhos" ON public.frequencias;

CREATE POLICY "Professores podem gerenciar frequência" ON public.frequencias FOR ALL TO authenticated USING (is_instituicao_admin((SELECT turmas.instituicao_id FROM turmas WHERE turmas.id = frequencias.turma_id)) OR is_professor_of_turma(turma_id));
CREATE POLICY "Alunos podem ver própria frequência" ON public.frequencias FOR SELECT TO authenticated USING ((SELECT alunos.user_id FROM alunos WHERE alunos.id = frequencias.aluno_id) = auth.uid());
CREATE POLICY "Responsáveis podem ver frequência dos filhos" ON public.frequencias FOR SELECT TO authenticated USING (is_responsavel_of_aluno(aluno_id));

-- notas
DROP POLICY IF EXISTS "Professores podem gerenciar notas de seus alunos" ON public.notas;
DROP POLICY IF EXISTS "Usuários podem ver notas permitidas" ON public.notas;

CREATE POLICY "Professores podem gerenciar notas de seus alunos" ON public.notas FOR ALL TO authenticated USING (is_instituicao_admin((SELECT alunos.instituicao_id FROM alunos WHERE alunos.id = notas.aluno_id)) OR is_professor_of_turma((SELECT alunos.turma_id FROM alunos WHERE alunos.id = notas.aluno_id)));
CREATE POLICY "Usuários podem ver notas permitidas" ON public.notas FOR SELECT TO authenticated USING (is_responsavel_of_aluno(aluno_id) OR ((SELECT alunos.user_id FROM alunos WHERE alunos.id = notas.aluno_id) = auth.uid()) OR is_professor_of_turma((SELECT alunos.turma_id FROM alunos WHERE alunos.id = notas.aluno_id)) OR is_instituicao_admin((SELECT alunos.instituicao_id FROM alunos WHERE alunos.id = notas.aluno_id)));

-- atividades
DROP POLICY IF EXISTS "Professores podem gerenciar atividades de suas turmas" ON public.atividades;
DROP POLICY IF EXISTS "Usuários podem ver atividades permitidas" ON public.atividades;

CREATE POLICY "Professores podem gerenciar atividades de suas turmas" ON public.atividades FOR ALL TO authenticated USING (is_instituicao_admin(instituicao_id) OR is_professor_of_turma(turma_id));
CREATE POLICY "Usuários podem ver atividades permitidas" ON public.atividades FOR SELECT TO authenticated USING (user_belongs_to_instituicao(instituicao_id));

-- conteudos
DROP POLICY IF EXISTS "Professores podem gerenciar conteúdos de suas turmas" ON public.conteudos;
DROP POLICY IF EXISTS "Usuários podem ver conteúdos permitidos" ON public.conteudos;

CREATE POLICY "Professores podem gerenciar conteúdos de suas turmas" ON public.conteudos FOR ALL TO authenticated USING (is_instituicao_admin(instituicao_id) OR is_professor_of_turma(turma_id));
CREATE POLICY "Usuários podem ver conteúdos permitidos" ON public.conteudos FOR SELECT TO authenticated USING (user_belongs_to_instituicao(instituicao_id));

-- disciplinas
DROP POLICY IF EXISTS "Diretoria pode gerenciar disciplinas" ON public.disciplinas;
DROP POLICY IF EXISTS "Usuários podem ver disciplinas da instituição" ON public.disciplinas;

CREATE POLICY "Diretoria pode gerenciar disciplinas" ON public.disciplinas FOR ALL TO authenticated USING (is_instituicao_admin(instituicao_id));
CREATE POLICY "Usuários podem ver disciplinas da instituição" ON public.disciplinas FOR SELECT TO authenticated USING (user_belongs_to_instituicao(instituicao_id));

-- metas_aprendizagem
DROP POLICY IF EXISTS "Professores podem gerenciar metas" ON public.metas_aprendizagem;
DROP POLICY IF EXISTS "Alunos podem ver próprias metas" ON public.metas_aprendizagem;
DROP POLICY IF EXISTS "Responsáveis podem ver metas dos filhos" ON public.metas_aprendizagem;

CREATE POLICY "Professores podem gerenciar metas" ON public.metas_aprendizagem FOR ALL TO authenticated USING (is_instituicao_admin((SELECT turmas.instituicao_id FROM turmas WHERE turmas.id = metas_aprendizagem.turma_id)) OR is_professor_of_turma(turma_id));
CREATE POLICY "Alunos podem ver próprias metas" ON public.metas_aprendizagem FOR SELECT TO authenticated USING ((SELECT alunos.user_id FROM alunos WHERE alunos.id = metas_aprendizagem.aluno_id) = auth.uid());
CREATE POLICY "Responsáveis podem ver metas dos filhos" ON public.metas_aprendizagem FOR SELECT TO authenticated USING (is_responsavel_of_aluno(aluno_id));

-- eventos_escolares
DROP POLICY IF EXISTS "Diretoria pode gerenciar eventos" ON public.eventos_escolares;
DROP POLICY IF EXISTS "Usuários podem ver eventos da instituição" ON public.eventos_escolares;
DROP POLICY IF EXISTS "Professores podem criar eventos" ON public.eventos_escolares;
DROP POLICY IF EXISTS "Professores podem editar próprios eventos" ON public.eventos_escolares;
DROP POLICY IF EXISTS "Professores podem deletar próprios eventos" ON public.eventos_escolares;

CREATE POLICY "Diretoria pode gerenciar eventos" ON public.eventos_escolares FOR ALL TO authenticated USING (is_instituicao_admin(instituicao_id));
CREATE POLICY "Usuários podem ver eventos da instituição" ON public.eventos_escolares FOR SELECT TO authenticated USING (user_belongs_to_instituicao(instituicao_id));
CREATE POLICY "Professores podem criar eventos" ON public.eventos_escolares FOR INSERT TO authenticated WITH CHECK ((created_by = auth.uid()) AND user_belongs_to_instituicao(instituicao_id));
CREATE POLICY "Professores podem editar próprios eventos" ON public.eventos_escolares FOR UPDATE TO authenticated USING ((created_by = auth.uid()) AND user_belongs_to_instituicao(instituicao_id));
CREATE POLICY "Professores podem deletar próprios eventos" ON public.eventos_escolares FOR DELETE TO authenticated USING ((created_by = auth.uid()) AND user_belongs_to_instituicao(instituicao_id));

-- professor_turma
DROP POLICY IF EXISTS "Diretoria pode gerenciar professor-turma" ON public.professor_turma;
DROP POLICY IF EXISTS "Usuários podem ver professores de turmas" ON public.professor_turma;

CREATE POLICY "Diretoria pode gerenciar professor-turma" ON public.professor_turma FOR ALL TO authenticated USING (is_instituicao_admin((SELECT turmas.instituicao_id FROM turmas WHERE turmas.id = professor_turma.turma_id)));
CREATE POLICY "Usuários podem ver professores de turmas" ON public.professor_turma FOR SELECT TO authenticated USING ((professor_id = auth.uid()) OR is_instituicao_admin((SELECT turmas.instituicao_id FROM turmas WHERE turmas.id = professor_turma.turma_id)));

-- responsavel_aluno
DROP POLICY IF EXISTS "Diretoria pode gerenciar vínculos" ON public.responsavel_aluno;
DROP POLICY IF EXISTS "Usuários podem ver vínculos permitidos" ON public.responsavel_aluno;

CREATE POLICY "Diretoria pode gerenciar vínculos" ON public.responsavel_aluno FOR ALL TO authenticated USING (is_instituicao_admin((SELECT alunos.instituicao_id FROM alunos WHERE alunos.id = responsavel_aluno.aluno_id)));
CREATE POLICY "Usuários podem ver vínculos permitidos" ON public.responsavel_aluno FOR SELECT TO authenticated USING ((responsavel_id = auth.uid()) OR is_instituicao_admin((SELECT alunos.instituicao_id FROM alunos WHERE alunos.id = responsavel_aluno.aluno_id)));

-- solicitacoes_vinculacao
DROP POLICY IF EXISTS "Solicitantes podem ver suas solicitações" ON public.solicitacoes_vinculacao;
DROP POLICY IF EXISTS "Admins podem ver solicitações da instituição" ON public.solicitacoes_vinculacao;
DROP POLICY IF EXISTS "Admins podem responder solicitações" ON public.solicitacoes_vinculacao;
DROP POLICY IF EXISTS "Professores podem ver solicitações de alunos" ON public.solicitacoes_vinculacao;
DROP POLICY IF EXISTS "Professores podem responder solicitações de alunos" ON public.solicitacoes_vinculacao;
DROP POLICY IF EXISTS "Usuários podem criar solicitações" ON public.solicitacoes_vinculacao;

CREATE POLICY "Solicitantes podem ver suas solicitações" ON public.solicitacoes_vinculacao FOR SELECT TO authenticated USING (solicitante_id = auth.uid());
CREATE POLICY "Admins podem ver solicitações da instituição" ON public.solicitacoes_vinculacao FOR SELECT TO authenticated USING ((instituicao_id IS NOT NULL) AND is_instituicao_admin(instituicao_id));
CREATE POLICY "Admins podem responder solicitações" ON public.solicitacoes_vinculacao FOR UPDATE TO authenticated USING ((instituicao_id IS NOT NULL) AND is_instituicao_admin(instituicao_id));
CREATE POLICY "Professores podem ver solicitações de alunos" ON public.solicitacoes_vinculacao FOR SELECT TO authenticated USING ((aluno_id IS NOT NULL) AND is_professor_of_turma((SELECT alunos.turma_id FROM alunos WHERE alunos.id = solicitacoes_vinculacao.aluno_id)));
CREATE POLICY "Professores podem responder solicitações de alunos" ON public.solicitacoes_vinculacao FOR UPDATE TO authenticated USING ((aluno_id IS NOT NULL) AND is_professor_of_turma((SELECT alunos.turma_id FROM alunos WHERE alunos.id = solicitacoes_vinculacao.aluno_id)));
CREATE POLICY "Usuários podem criar solicitações" ON public.solicitacoes_vinculacao FOR INSERT TO authenticated WITH CHECK (solicitante_id = auth.uid());

-- game_scores
DROP POLICY IF EXISTS "Authenticated users can see all scores" ON public.game_scores;
DROP POLICY IF EXISTS "Users can see their own scores" ON public.game_scores;
DROP POLICY IF EXISTS "Users can insert their own game scores" ON public.game_scores;

CREATE POLICY "Authenticated users can see all scores" ON public.game_scores FOR SELECT TO authenticated USING (auth.role() = 'authenticated'::text);
CREATE POLICY "Users can see their own scores" ON public.game_scores FOR SELECT USING ((user_id = auth.uid()) OR (user_id IS NULL));
CREATE POLICY "Users can insert their own game scores" ON public.game_scores FOR INSERT WITH CHECK ((auth.uid() IS NOT NULL) AND ((user_id = auth.uid()) OR (user_id IS NULL)));

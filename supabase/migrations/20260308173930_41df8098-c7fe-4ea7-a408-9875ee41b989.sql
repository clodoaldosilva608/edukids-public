
-- Create metas_aprendizagem table
CREATE TABLE public.metas_aprendizagem (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  aluno_id UUID NOT NULL REFERENCES public.alunos(id) ON DELETE CASCADE,
  turma_id UUID NOT NULL REFERENCES public.turmas(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  descricao TEXT,
  progresso INTEGER NOT NULL DEFAULT 0,
  concluida BOOLEAN NOT NULL DEFAULT false,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.metas_aprendizagem ENABLE ROW LEVEL SECURITY;

-- Professors and admins can manage goals
CREATE POLICY "Professores podem gerenciar metas"
  ON public.metas_aprendizagem
  FOR ALL
  USING (
    is_instituicao_admin((SELECT instituicao_id FROM turmas WHERE turmas.id = metas_aprendizagem.turma_id))
    OR is_professor_of_turma(turma_id)
  );

-- Parents can view their children's goals
CREATE POLICY "Responsáveis podem ver metas dos filhos"
  ON public.metas_aprendizagem
  FOR SELECT
  USING (is_responsavel_of_aluno(aluno_id));

-- Students can view own goals
CREATE POLICY "Alunos podem ver próprias metas"
  ON public.metas_aprendizagem
  FOR SELECT
  USING ((SELECT user_id FROM alunos WHERE alunos.id = metas_aprendizagem.aluno_id) = auth.uid());

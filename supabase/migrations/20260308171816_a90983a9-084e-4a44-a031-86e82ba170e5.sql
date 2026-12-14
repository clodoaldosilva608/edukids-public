
-- Attendance/frequency table
CREATE TABLE public.frequencias (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id uuid NOT NULL REFERENCES public.alunos(id) ON DELETE CASCADE,
  turma_id uuid NOT NULL REFERENCES public.turmas(id) ON DELETE CASCADE,
  data date NOT NULL DEFAULT CURRENT_DATE,
  presente boolean NOT NULL DEFAULT true,
  observacao text,
  registrado_por uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(aluno_id, data)
);

ALTER TABLE public.frequencias ENABLE ROW LEVEL SECURITY;

-- Professors can manage attendance for their classes
CREATE POLICY "Professores podem gerenciar frequência"
ON public.frequencias FOR ALL TO authenticated
USING (
  is_instituicao_admin((SELECT instituicao_id FROM public.turmas WHERE id = frequencias.turma_id))
  OR is_professor_of_turma(turma_id)
);

-- Parents can view their children's attendance
CREATE POLICY "Responsáveis podem ver frequência dos filhos"
ON public.frequencias FOR SELECT TO authenticated
USING (is_responsavel_of_aluno(aluno_id));

-- Students can see own attendance
CREATE POLICY "Alunos podem ver própria frequência"
ON public.frequencias FOR SELECT TO authenticated
USING ((SELECT user_id FROM public.alunos WHERE id = frequencias.aluno_id) = auth.uid());

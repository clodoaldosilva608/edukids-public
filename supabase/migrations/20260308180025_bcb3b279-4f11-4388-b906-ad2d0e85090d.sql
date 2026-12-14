
CREATE TABLE public.eventos_escolares (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  instituicao_id UUID NOT NULL REFERENCES public.instituicoes(id),
  titulo TEXT NOT NULL,
  descricao TEXT,
  tipo TEXT NOT NULL DEFAULT 'evento',
  data_inicio DATE NOT NULL,
  data_fim DATE,
  cor TEXT DEFAULT '#6366f1',
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.eventos_escolares ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver eventos da instituição"
  ON public.eventos_escolares FOR SELECT
  USING (user_belongs_to_instituicao(instituicao_id));

CREATE POLICY "Diretoria pode gerenciar eventos"
  ON public.eventos_escolares FOR ALL
  USING (is_instituicao_admin(instituicao_id));

CREATE POLICY "Professores podem criar eventos"
  ON public.eventos_escolares FOR INSERT
  WITH CHECK (
    created_by = auth.uid() AND
    user_belongs_to_instituicao(instituicao_id)
  );

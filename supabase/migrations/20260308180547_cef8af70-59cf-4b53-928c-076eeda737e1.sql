
CREATE POLICY "Professores podem editar próprios eventos"
  ON public.eventos_escolares FOR UPDATE
  USING (created_by = auth.uid() AND user_belongs_to_instituicao(instituicao_id));

CREATE POLICY "Professores podem deletar próprios eventos"
  ON public.eventos_escolares FOR DELETE
  USING (created_by = auth.uid() AND user_belongs_to_instituicao(instituicao_id));

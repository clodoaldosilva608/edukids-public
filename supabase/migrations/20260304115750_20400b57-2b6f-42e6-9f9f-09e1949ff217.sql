
-- Edge function to handle vinculacao approval needs a function to link users
-- Create function to approve vinculacao and link professor/responsavel
CREATE OR REPLACE FUNCTION public.approve_vinculacao(
  p_solicitacao_id uuid,
  p_aprovador_id uuid
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_sol RECORD;
  v_instituicao_id uuid;
BEGIN
  -- Get the request
  SELECT * INTO v_sol FROM public.solicitacoes_vinculacao WHERE id = p_solicitacao_id AND status = 'pendente';
  
  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Solicitação não encontrada ou já processada');
  END IF;
  
  IF v_sol.tipo = 'professor_escola' THEN
    -- Get institution id
    v_instituicao_id := v_sol.instituicao_id;
    
    -- Check approver is admin of this institution
    IF NOT is_instituicao_admin(v_instituicao_id) THEN
      RETURN json_build_object('error', 'Sem permissão para aprovar');
    END IF;
    
    -- Link professor to institution
    UPDATE public.profiles SET instituicao_id = v_instituicao_id WHERE id = v_sol.solicitante_id;
    
    -- Create user_role entry
    INSERT INTO public.user_roles (user_id, role, instituicao_id)
    VALUES (v_sol.solicitante_id, 'PROFESSOR', v_instituicao_id)
    ON CONFLICT DO NOTHING;
    
  ELSIF v_sol.tipo = 'responsavel_aluno' THEN
    -- Get institution from aluno
    SELECT instituicao_id INTO v_instituicao_id FROM public.alunos WHERE id = v_sol.aluno_id;
    
    -- Link responsavel to institution
    UPDATE public.profiles SET instituicao_id = v_instituicao_id WHERE id = v_sol.solicitante_id;
    
    -- Create responsavel_aluno link
    INSERT INTO public.responsavel_aluno (responsavel_id, aluno_id)
    VALUES (v_sol.solicitante_id, v_sol.aluno_id)
    ON CONFLICT DO NOTHING;
    
    -- Create user_role entry
    INSERT INTO public.user_roles (user_id, role, instituicao_id)
    VALUES (v_sol.solicitante_id, 'RESPONSAVEL', v_instituicao_id)
    ON CONFLICT DO NOTHING;
  END IF;
  
  -- Update request status
  UPDATE public.solicitacoes_vinculacao 
  SET status = 'aprovada', respondido_por = p_aprovador_id, updated_at = now()
  WHERE id = p_solicitacao_id;
  
  RETURN json_build_object('success', true);
END;
$$;

-- Function to reject vinculacao
CREATE OR REPLACE FUNCTION public.reject_vinculacao(
  p_solicitacao_id uuid,
  p_aprovador_id uuid
)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_sol RECORD;
BEGIN
  SELECT * INTO v_sol FROM public.solicitacoes_vinculacao WHERE id = p_solicitacao_id AND status = 'pendente';
  
  IF NOT FOUND THEN
    RETURN json_build_object('error', 'Solicitação não encontrada ou já processada');
  END IF;
  
  UPDATE public.solicitacoes_vinculacao 
  SET status = 'rejeitada', respondido_por = p_aprovador_id, updated_at = now()
  WHERE id = p_solicitacao_id;
  
  RETURN json_build_object('success', true);
END;
$$;

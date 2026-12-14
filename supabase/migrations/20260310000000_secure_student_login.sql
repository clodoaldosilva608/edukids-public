-- ========================================================
-- Secure Student Login RPC
-- Allows login via code and pin without public select access
-- ========================================================

-- 1. Create the function
CREATE OR REPLACE FUNCTION public.validate_student_login(
  p_codigo TEXT,
  p_pin TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER -- Runs with elevated permissions
SET search_path = public
AS $$
DECLARE
  v_aluno RECORD;
BEGIN
  -- Search for the aluno
  SELECT id, nome, instituicao_id, turma_id
  INTO v_aluno
  FROM public.alunos
  WHERE codigo = p_codigo AND senha_pin = p_pin AND ativo = true;

  IF FOUND THEN
    RETURN jsonb_build_object(
      'success', true,
      'aluno', jsonb_build_object(
        'id', v_aluno.id,
        'nome', v_aluno.nome,
        'instituicao_id', v_aluno.instituicao_id,
        'turma_id', v_aluno.turma_id
      )
    );
  ELSE
    RETURN jsonb_build_object(
      'success', false,
      'message', 'Código ou PIN inválidos'
    );
  END IF;
END;
$$;

-- 2. Grant access to anon and authenticated
GRANT EXECUTE ON FUNCTION public.validate_student_login(TEXT, TEXT) TO anon;
GRANT EXECUTE ON FUNCTION public.validate_student_login(TEXT, TEXT) TO authenticated;

-- 3. (Optional but recommended) Revoke direct public select on alunos if this RPC replaces it
-- REVOKE SELECT ON public.alunos FROM anon;

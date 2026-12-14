
-- 1. Add codigo column to instituicoes for school linking codes
ALTER TABLE public.instituicoes ADD COLUMN IF NOT EXISTS codigo TEXT UNIQUE;

-- 2. Add codigo column to alunos for student linking codes
ALTER TABLE public.alunos ADD COLUMN IF NOT EXISTS codigo TEXT UNIQUE;

-- 3. Function to generate unique short codes (excludes ambiguous chars like O,0,I,1)
CREATE OR REPLACE FUNCTION public.generate_short_code(prefix TEXT DEFAULT '', len INT DEFAULT 6)
RETURNS TEXT
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result TEXT := '';
  i INT;
BEGIN
  FOR i IN 1..len LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::int, 1);
  END LOOP;
  IF prefix != '' THEN
    RETURN prefix || '-' || result;
  END IF;
  RETURN result;
END;
$$;

-- 4. Trigger to auto-generate codigo for instituicoes on insert
CREATE OR REPLACE FUNCTION public.generate_instituicao_codigo()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.codigo IS NULL THEN
    NEW.codigo := public.generate_short_code('ESC', 6);
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_instituicao_codigo
BEFORE INSERT ON public.instituicoes
FOR EACH ROW
EXECUTE FUNCTION public.generate_instituicao_codigo();

-- 5. Trigger to auto-generate codigo for alunos on insert
CREATE OR REPLACE FUNCTION public.generate_aluno_codigo()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.codigo IS NULL THEN
    NEW.codigo := public.generate_short_code('ALU', 6);
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER set_aluno_codigo
BEFORE INSERT ON public.alunos
FOR EACH ROW
EXECUTE FUNCTION public.generate_aluno_codigo();

-- 6. Generate codes for any existing records
UPDATE public.instituicoes SET codigo = public.generate_short_code('ESC', 6) WHERE codigo IS NULL;
UPDATE public.alunos SET codigo = public.generate_short_code('ALU', 6) WHERE codigo IS NULL;

-- 7. Create solicitacoes_vinculacao table for pending linkage requests
CREATE TABLE public.solicitacoes_vinculacao (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  solicitante_id UUID NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('professor_escola', 'responsavel_aluno')),
  codigo_destino TEXT NOT NULL,
  instituicao_id UUID REFERENCES public.instituicoes(id),
  aluno_id UUID REFERENCES public.alunos(id),
  status TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'aprovada', 'rejeitada')),
  respondido_por UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.solicitacoes_vinculacao ENABLE ROW LEVEL SECURITY;

-- RLS: Solicitantes podem ver suas próprias solicitações
CREATE POLICY "Solicitantes podem ver suas solicitações"
ON public.solicitacoes_vinculacao
FOR SELECT
USING (solicitante_id = auth.uid());

-- RLS: Usuários autenticados podem criar solicitações
CREATE POLICY "Usuários podem criar solicitações"
ON public.solicitacoes_vinculacao
FOR INSERT
WITH CHECK (solicitante_id = auth.uid());

-- RLS: Admins da instituição podem ver solicitações destinadas a ela
CREATE POLICY "Admins podem ver solicitações da instituição"
ON public.solicitacoes_vinculacao
FOR SELECT
USING (instituicao_id IS NOT NULL AND public.is_instituicao_admin(instituicao_id));

-- RLS: Admins podem aprovar/rejeitar solicitações
CREATE POLICY "Admins podem responder solicitações"
ON public.solicitacoes_vinculacao
FOR UPDATE
USING (instituicao_id IS NOT NULL AND public.is_instituicao_admin(instituicao_id));

-- RLS: Professores podem ver solicitações de vinculação a seus alunos
CREATE POLICY "Professores podem ver solicitações de alunos"
ON public.solicitacoes_vinculacao
FOR SELECT
USING (
  aluno_id IS NOT NULL 
  AND public.is_professor_of_turma((SELECT turma_id FROM public.alunos WHERE id = solicitacoes_vinculacao.aluno_id))
);

-- RLS: Professores podem aprovar/rejeitar vinculações de responsáveis
CREATE POLICY "Professores podem responder solicitações de alunos"
ON public.solicitacoes_vinculacao
FOR UPDATE
USING (
  aluno_id IS NOT NULL 
  AND public.is_professor_of_turma((SELECT turma_id FROM public.alunos WHERE id = solicitacoes_vinculacao.aluno_id))
);

-- Trigger for updated_at on solicitacoes
CREATE TRIGGER update_solicitacoes_updated_at
BEFORE UPDATE ON public.solicitacoes_vinculacao
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- 8. Update handle_new_user to auto-create institution for DIRETORIA users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  user_role_val public.user_role;
  new_instituicao_id UUID;
BEGIN
  user_role_val := COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'RESPONSAVEL');
  
  -- Create profile
  INSERT INTO public.profiles (id, nome, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'Usuário'),
    NEW.email,
    user_role_val
  );
  
  -- If DIRETORIA, auto-create institution and link everything
  IF user_role_val = 'DIRETORIA' THEN
    INSERT INTO public.instituicoes (nome, cnpj, endereco, telefone)
    VALUES (
      COALESCE(NEW.raw_user_meta_data->>'institution_name', 'Minha Escola'),
      NULLIF(NEW.raw_user_meta_data->>'cnpj', ''),
      NULLIF(NEW.raw_user_meta_data->>'endereco', ''),
      NULLIF(NEW.raw_user_meta_data->>'telefone', '')
    )
    RETURNING id INTO new_instituicao_id;
    
    -- Link profile to institution
    UPDATE public.profiles SET instituicao_id = new_instituicao_id WHERE id = NEW.id;
    
    -- Create user_role entry
    INSERT INTO public.user_roles (user_id, role, instituicao_id)
    VALUES (NEW.id, 'DIRETORIA', new_instituicao_id);
  END IF;
  
  RETURN NEW;
END;
$$;

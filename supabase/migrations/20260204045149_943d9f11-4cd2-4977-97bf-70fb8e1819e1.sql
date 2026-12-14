-- ========================================
-- EduKids: Sistema Educacional Infantil
-- Migração inicial do banco de dados
-- ========================================

-- 1. TIPOS ENUM
CREATE TYPE public.user_role AS ENUM ('DIRETORIA', 'PROFESSOR', 'ALUNO', 'RESPONSAVEL');
CREATE TYPE public.content_type AS ENUM ('PDF', 'VIDEO', 'LINK', 'IMAGE');
CREATE TYPE public.turno_type AS ENUM ('MANHA', 'TARDE', 'INTEGRAL');

-- 2. TABELA DE INSTITUIÇÕES
CREATE TABLE public.instituicoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  cnpj TEXT,
  endereco TEXT,
  telefone TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. TABELA DE PERFIS (vinculada ao auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  instituicao_id UUID REFERENCES public.instituicoes(id) ON DELETE SET NULL,
  nome TEXT NOT NULL,
  email TEXT NOT NULL,
  role public.user_role NOT NULL DEFAULT 'RESPONSAVEL',
  avatar_url TEXT,
  telefone TEXT,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. TABELA DE ROLES (para controle granular - separada de profiles)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.user_role NOT NULL,
  instituicao_id UUID REFERENCES public.instituicoes(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role, instituicao_id)
);

-- 5. TABELA DE TURMAS
CREATE TABLE public.turmas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instituicao_id UUID NOT NULL REFERENCES public.instituicoes(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  faixa_etaria TEXT,
  turno public.turno_type NOT NULL DEFAULT 'MANHA',
  ano_letivo INTEGER NOT NULL DEFAULT EXTRACT(YEAR FROM now()),
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. TABELA DE ALUNOS
CREATE TABLE public.alunos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  instituicao_id UUID NOT NULL REFERENCES public.instituicoes(id) ON DELETE CASCADE,
  turma_id UUID REFERENCES public.turmas(id) ON DELETE SET NULL,
  nome TEXT NOT NULL,
  data_nascimento DATE,
  foto_url TEXT,
  observacoes TEXT,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. TABELA DE RESPONSÁVEIS-ALUNOS (relacionamento)
CREATE TABLE public.responsavel_aluno (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  responsavel_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  aluno_id UUID NOT NULL REFERENCES public.alunos(id) ON DELETE CASCADE,
  parentesco TEXT NOT NULL DEFAULT 'Responsável',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(responsavel_id, aluno_id)
);

-- 8. TABELA DE PROFESSORES-TURMAS (relacionamento)
CREATE TABLE public.professor_turma (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  professor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  turma_id UUID NOT NULL REFERENCES public.turmas(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(professor_id, turma_id)
);

-- 9. TABELA DE DISCIPLINAS
CREATE TABLE public.disciplinas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instituicao_id UUID NOT NULL REFERENCES public.instituicoes(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  descricao TEXT,
  icone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. TABELA DE CONTEÚDOS
CREATE TABLE public.conteudos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  turma_id UUID NOT NULL REFERENCES public.turmas(id) ON DELETE CASCADE,
  disciplina_id UUID REFERENCES public.disciplinas(id) ON DELETE SET NULL,
  instituicao_id UUID NOT NULL REFERENCES public.instituicoes(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  descricao TEXT,
  tipo public.content_type NOT NULL DEFAULT 'LINK',
  url TEXT,
  data_publicacao TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 11. TABELA DE ATIVIDADES
CREATE TABLE public.atividades (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  turma_id UUID NOT NULL REFERENCES public.turmas(id) ON DELETE CASCADE,
  disciplina_id UUID REFERENCES public.disciplinas(id) ON DELETE SET NULL,
  instituicao_id UUID NOT NULL REFERENCES public.instituicoes(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  descricao TEXT,
  data_entrega TIMESTAMPTZ,
  pontuacao_maxima DECIMAL(5,2),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 12. TABELA DE NOTAS
CREATE TABLE public.notas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  aluno_id UUID NOT NULL REFERENCES public.alunos(id) ON DELETE CASCADE,
  atividade_id UUID NOT NULL REFERENCES public.atividades(id) ON DELETE CASCADE,
  valor DECIMAL(5,2),
  observacao TEXT,
  avaliador_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(aluno_id, atividade_id)
);

-- 13. TABELA DE MENSAGENS
CREATE TABLE public.mensagens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instituicao_id UUID NOT NULL REFERENCES public.instituicoes(id) ON DELETE CASCADE,
  remetente_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  destinatario_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  turma_id UUID REFERENCES public.turmas(id) ON DELETE SET NULL,
  conteudo TEXT NOT NULL,
  lida BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 14. TABELA DE AVISOS (comunicados gerais)
CREATE TABLE public.avisos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  instituicao_id UUID NOT NULL REFERENCES public.instituicoes(id) ON DELETE CASCADE,
  turma_id UUID REFERENCES public.turmas(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  conteudo TEXT NOT NULL,
  importante BOOLEAN NOT NULL DEFAULT false,
  autor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ========================================
-- FUNÇÕES DE SEGURANÇA (SECURITY DEFINER)
-- ========================================

-- Função para verificar se usuário pertence a uma instituição
CREATE OR REPLACE FUNCTION public.user_belongs_to_instituicao(target_instituicao_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid()
    AND instituicao_id = target_instituicao_id
  )
$$;

-- Função para verificar se usuário tem role específico
CREATE OR REPLACE FUNCTION public.has_role(target_user_id UUID, target_role public.user_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = target_user_id
    AND role = target_role
  )
$$;

-- Função para verificar se usuário é diretoria da instituição
CREATE OR REPLACE FUNCTION public.is_instituicao_admin(target_instituicao_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid()
    AND role = 'DIRETORIA'
    AND instituicao_id = target_instituicao_id
  )
$$;

-- Função para verificar se professor pertence à turma
CREATE OR REPLACE FUNCTION public.is_professor_of_turma(target_turma_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.professor_turma
    WHERE professor_id = auth.uid()
    AND turma_id = target_turma_id
  )
$$;

-- Função para verificar se responsável do aluno
CREATE OR REPLACE FUNCTION public.is_responsavel_of_aluno(target_aluno_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.responsavel_aluno
    WHERE responsavel_id = auth.uid()
    AND aluno_id = target_aluno_id
  )
$$;

-- Função para obter instituição do usuário atual
CREATE OR REPLACE FUNCTION public.get_user_instituicao_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT instituicao_id FROM public.profiles
  WHERE id = auth.uid()
  LIMIT 1
$$;

-- ========================================
-- HABILITAR RLS EM TODAS AS TABELAS
-- ========================================

ALTER TABLE public.instituicoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.turmas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alunos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.responsavel_aluno ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professor_turma ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disciplinas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conteudos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.atividades ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mensagens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.avisos ENABLE ROW LEVEL SECURITY;

-- ========================================
-- POLÍTICAS RLS
-- ========================================

-- INSTITUIÇÕES
CREATE POLICY "Usuários podem ver sua instituição"
  ON public.instituicoes FOR SELECT
  USING (public.user_belongs_to_instituicao(id));

CREATE POLICY "Diretoria pode editar instituição"
  ON public.instituicoes FOR UPDATE
  USING (public.is_instituicao_admin(id));

-- PROFILES
CREATE POLICY "Usuários podem ver perfis da mesma instituição"
  ON public.profiles FOR SELECT
  USING (
    instituicao_id IS NULL 
    OR public.user_belongs_to_instituicao(instituicao_id)
    OR id = auth.uid()
  );

CREATE POLICY "Usuários podem editar próprio perfil"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid());

CREATE POLICY "Usuários podem criar próprio perfil"
  ON public.profiles FOR INSERT
  WITH CHECK (id = auth.uid());

-- USER_ROLES
CREATE POLICY "Usuários podem ver próprios roles"
  ON public.user_roles FOR SELECT
  USING (user_id = auth.uid() OR public.is_instituicao_admin(instituicao_id));

CREATE POLICY "Diretoria pode gerenciar roles"
  ON public.user_roles FOR ALL
  USING (public.is_instituicao_admin(instituicao_id));

-- TURMAS
CREATE POLICY "Usuários podem ver turmas da instituição"
  ON public.turmas FOR SELECT
  USING (public.user_belongs_to_instituicao(instituicao_id));

CREATE POLICY "Diretoria pode gerenciar turmas"
  ON public.turmas FOR ALL
  USING (public.is_instituicao_admin(instituicao_id));

CREATE POLICY "Professores podem editar suas turmas"
  ON public.turmas FOR UPDATE
  USING (public.is_professor_of_turma(id));

-- ALUNOS
CREATE POLICY "Usuários podem ver alunos permitidos"
  ON public.alunos FOR SELECT
  USING (
    public.user_belongs_to_instituicao(instituicao_id)
    OR public.is_responsavel_of_aluno(id)
    OR user_id = auth.uid()
  );

CREATE POLICY "Diretoria e professores podem gerenciar alunos"
  ON public.alunos FOR ALL
  USING (
    public.is_instituicao_admin(instituicao_id)
    OR (turma_id IS NOT NULL AND public.is_professor_of_turma(turma_id))
  );

-- RESPONSAVEL_ALUNO
CREATE POLICY "Usuários podem ver vínculos permitidos"
  ON public.responsavel_aluno FOR SELECT
  USING (
    responsavel_id = auth.uid()
    OR public.is_instituicao_admin((SELECT instituicao_id FROM public.alunos WHERE id = aluno_id))
  );

CREATE POLICY "Diretoria pode gerenciar vínculos"
  ON public.responsavel_aluno FOR ALL
  USING (
    public.is_instituicao_admin((SELECT instituicao_id FROM public.alunos WHERE id = aluno_id))
  );

-- PROFESSOR_TURMA
CREATE POLICY "Usuários podem ver professores de turmas"
  ON public.professor_turma FOR SELECT
  USING (
    professor_id = auth.uid()
    OR public.is_instituicao_admin((SELECT instituicao_id FROM public.turmas WHERE id = turma_id))
  );

CREATE POLICY "Diretoria pode gerenciar professor-turma"
  ON public.professor_turma FOR ALL
  USING (
    public.is_instituicao_admin((SELECT instituicao_id FROM public.turmas WHERE id = turma_id))
  );

-- DISCIPLINAS
CREATE POLICY "Usuários podem ver disciplinas da instituição"
  ON public.disciplinas FOR SELECT
  USING (public.user_belongs_to_instituicao(instituicao_id));

CREATE POLICY "Diretoria pode gerenciar disciplinas"
  ON public.disciplinas FOR ALL
  USING (public.is_instituicao_admin(instituicao_id));

-- CONTEÚDOS
CREATE POLICY "Usuários podem ver conteúdos permitidos"
  ON public.conteudos FOR SELECT
  USING (public.user_belongs_to_instituicao(instituicao_id));

CREATE POLICY "Professores podem gerenciar conteúdos de suas turmas"
  ON public.conteudos FOR ALL
  USING (
    public.is_instituicao_admin(instituicao_id)
    OR public.is_professor_of_turma(turma_id)
  );

-- ATIVIDADES
CREATE POLICY "Usuários podem ver atividades permitidas"
  ON public.atividades FOR SELECT
  USING (public.user_belongs_to_instituicao(instituicao_id));

CREATE POLICY "Professores podem gerenciar atividades de suas turmas"
  ON public.atividades FOR ALL
  USING (
    public.is_instituicao_admin(instituicao_id)
    OR public.is_professor_of_turma(turma_id)
  );

-- NOTAS
CREATE POLICY "Usuários podem ver notas permitidas"
  ON public.notas FOR SELECT
  USING (
    public.is_responsavel_of_aluno(aluno_id)
    OR (SELECT user_id FROM public.alunos WHERE id = aluno_id) = auth.uid()
    OR public.is_professor_of_turma((SELECT turma_id FROM public.alunos WHERE id = aluno_id))
    OR public.is_instituicao_admin((SELECT instituicao_id FROM public.alunos WHERE id = aluno_id))
  );

CREATE POLICY "Professores podem gerenciar notas de seus alunos"
  ON public.notas FOR ALL
  USING (
    public.is_instituicao_admin((SELECT instituicao_id FROM public.alunos WHERE id = aluno_id))
    OR public.is_professor_of_turma((SELECT turma_id FROM public.alunos WHERE id = aluno_id))
  );

-- MENSAGENS
CREATE POLICY "Usuários podem ver suas mensagens"
  ON public.mensagens FOR SELECT
  USING (
    remetente_id = auth.uid()
    OR destinatario_id = auth.uid()
    OR (turma_id IS NOT NULL AND public.is_professor_of_turma(turma_id))
    OR public.is_instituicao_admin(instituicao_id)
  );

CREATE POLICY "Usuários podem enviar mensagens"
  ON public.mensagens FOR INSERT
  WITH CHECK (
    remetente_id = auth.uid()
    AND public.user_belongs_to_instituicao(instituicao_id)
  );

CREATE POLICY "Usuários podem editar próprias mensagens"
  ON public.mensagens FOR UPDATE
  USING (remetente_id = auth.uid());

-- AVISOS
CREATE POLICY "Usuários podem ver avisos"
  ON public.avisos FOR SELECT
  USING (public.user_belongs_to_instituicao(instituicao_id));

CREATE POLICY "Diretoria e professores podem criar avisos"
  ON public.avisos FOR INSERT
  WITH CHECK (
    autor_id = auth.uid()
    AND (
      public.is_instituicao_admin(instituicao_id)
      OR (turma_id IS NOT NULL AND public.is_professor_of_turma(turma_id))
    )
  );

CREATE POLICY "Autores podem editar avisos"
  ON public.avisos FOR UPDATE
  USING (autor_id = auth.uid());

CREATE POLICY "Diretoria pode deletar avisos"
  ON public.avisos FOR DELETE
  USING (public.is_instituicao_admin(instituicao_id));

-- ========================================
-- TRIGGER PARA UPDATED_AT
-- ========================================

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_instituicoes_updated_at
  BEFORE UPDATE ON public.instituicoes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_turmas_updated_at
  BEFORE UPDATE ON public.turmas
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_alunos_updated_at
  BEFORE UPDATE ON public.alunos
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_atividades_updated_at
  BEFORE UPDATE ON public.atividades
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_notas_updated_at
  BEFORE UPDATE ON public.notas
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ========================================
-- TRIGGER PARA CRIAR PERFIL AUTOMATICAMENTE
-- ========================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, nome, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'Usuário'),
    NEW.email,
    COALESCE((NEW.raw_user_meta_data->>'role')::public.user_role, 'RESPONSAVEL')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
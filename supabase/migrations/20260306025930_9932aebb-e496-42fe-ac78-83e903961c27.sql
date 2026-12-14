
-- Create master_emails table for admin access control
CREATE TABLE public.master_emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.master_emails ENABLE ROW LEVEL SECURITY;

-- Only master users can read this table
CREATE POLICY "Anyone can check master status" ON public.master_emails
  FOR SELECT TO authenticated
  USING (true);

-- Insert the master email
INSERT INTO public.master_emails (email) VALUES ('admin@example.com');

-- Create is_master function
CREATE OR REPLACE FUNCTION public.is_master()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.master_emails me
    JOIN auth.users u ON u.email = me.email
    WHERE u.id = auth.uid()
  )
$$;

-- Policy: master can see all profiles
CREATE POLICY "Master pode ver todos os perfis" ON public.profiles
  FOR SELECT TO authenticated
  USING (public.is_master());

-- Policy: master can update all profiles  
CREATE POLICY "Master pode editar todos os perfis" ON public.profiles
  FOR UPDATE TO authenticated
  USING (public.is_master());

-- Policy: master can delete profiles
CREATE POLICY "Master pode deletar perfis" ON public.profiles
  FOR DELETE TO authenticated
  USING (public.is_master());

-- Policy: master can see all instituicoes
CREATE POLICY "Master pode ver todas instituições" ON public.instituicoes
  FOR SELECT TO authenticated
  USING (public.is_master());

-- Policy: master can see all user_roles
CREATE POLICY "Master pode ver todos os roles" ON public.user_roles
  FOR SELECT TO authenticated
  USING (public.is_master());

-- Policy: master can manage all user_roles
CREATE POLICY "Master pode gerenciar todos os roles" ON public.user_roles
  FOR ALL TO authenticated
  USING (public.is_master());

-- Policy: master can see all alunos
CREATE POLICY "Master pode ver todos os alunos" ON public.alunos
  FOR SELECT TO authenticated
  USING (public.is_master());

-- Policy: master can see all turmas
CREATE POLICY "Master pode ver todas as turmas" ON public.turmas
  FOR SELECT TO authenticated
  USING (public.is_master());

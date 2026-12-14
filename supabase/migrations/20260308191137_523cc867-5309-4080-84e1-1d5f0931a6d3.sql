
-- Fix profiles SELECT policies: recreate as PERMISSIVE
DROP POLICY IF EXISTS "Master pode ver todos os perfis" ON public.profiles;
DROP POLICY IF EXISTS "Usuários podem ver perfis da mesma instituição" ON public.profiles;

CREATE POLICY "Master pode ver todos os perfis"
ON public.profiles FOR SELECT
TO authenticated
USING (is_master());

CREATE POLICY "Usuários podem ver perfis da mesma instituição"
ON public.profiles FOR SELECT
TO authenticated
USING ((instituicao_id IS NULL) OR user_belongs_to_instituicao(instituicao_id) OR (id = auth.uid()));

-- Fix profiles UPDATE policies
DROP POLICY IF EXISTS "Master pode editar todos os perfis" ON public.profiles;
DROP POLICY IF EXISTS "Usuários podem editar próprio perfil" ON public.profiles;

CREATE POLICY "Master pode editar todos os perfis"
ON public.profiles FOR UPDATE
TO authenticated
USING (is_master());

CREATE POLICY "Usuários podem editar próprio perfil"
ON public.profiles FOR UPDATE
TO authenticated
USING (id = auth.uid());

-- Fix profiles DELETE policy
DROP POLICY IF EXISTS "Master pode deletar perfis" ON public.profiles;

CREATE POLICY "Master pode deletar perfis"
ON public.profiles FOR DELETE
TO authenticated
USING (is_master());

-- Fix profiles INSERT policy
DROP POLICY IF EXISTS "Usuários podem criar próprio perfil" ON public.profiles;

CREATE POLICY "Usuários podem criar próprio perfil"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (id = auth.uid());

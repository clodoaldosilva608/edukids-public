
-- Drop the restrictive policy and recreate as permissive
DROP POLICY IF EXISTS "Anyone can check master status" ON public.master_emails;

CREATE POLICY "Anyone can check master status"
ON public.master_emails
FOR SELECT
TO authenticated, anon
USING (true);

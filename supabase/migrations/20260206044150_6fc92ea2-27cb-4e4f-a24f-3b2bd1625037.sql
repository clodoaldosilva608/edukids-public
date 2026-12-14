-- Drop the overly permissive INSERT policy
DROP POLICY IF EXISTS "Anyone can insert game scores" ON public.game_scores;

-- Create a more restrictive INSERT policy - only authenticated users can insert their own scores
CREATE POLICY "Users can insert their own game scores"
ON public.game_scores
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL AND (user_id = auth.uid() OR user_id IS NULL));
-- Create table for game scores/progress
CREATE TABLE public.game_scores (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  game_name TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  level TEXT,
  time_seconds INTEGER,
  moves INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.game_scores ENABLE ROW LEVEL SECURITY;

-- Policy: Anyone can insert scores (for anonymous play)
CREATE POLICY "Anyone can insert game scores"
ON public.game_scores
FOR INSERT
WITH CHECK (true);

-- Policy: Users can see their own scores
CREATE POLICY "Users can see their own scores"
ON public.game_scores
FOR SELECT
USING (user_id = auth.uid() OR user_id IS NULL);

-- Policy: Authenticated users can see all scores for leaderboards
CREATE POLICY "Authenticated users can see all scores"
ON public.game_scores
FOR SELECT
USING (auth.role() = 'authenticated');

-- Create index for faster queries
CREATE INDEX idx_game_scores_user_id ON public.game_scores(user_id);
CREATE INDEX idx_game_scores_game_name ON public.game_scores(game_name);
CREATE INDEX idx_game_scores_score ON public.game_scores(score DESC);
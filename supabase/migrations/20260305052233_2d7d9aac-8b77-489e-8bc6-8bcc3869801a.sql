
-- Add PIN for student login
ALTER TABLE public.alunos ADD COLUMN IF NOT EXISTS senha_pin text DEFAULT NULL;

-- Enable realtime for mensagens
ALTER PUBLICATION supabase_realtime ADD TABLE public.mensagens;

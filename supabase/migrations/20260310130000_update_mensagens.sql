-- Add columns to mensagens table
ALTER TABLE public.mensagens 
ADD COLUMN IF NOT EXISTS status text DEFAULT 'pendente',
ADD COLUMN IF NOT EXISTS anexo_url text,
ADD COLUMN IF NOT EXISTS respondido_at timestamptz,
ADD COLUMN IF NOT EXISTS tipo text;

-- Create storage bucket for message attachments if not exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('mensagens-anexos', 'mensagens-anexos', true)
ON CONFLICT (id) DO NOTHING;

-- Policies for message attachments
CREATE POLICY "Allow public select for message attachments"
ON storage.objects FOR SELECT
USING (bucket_id = 'mensagens-anexos');

CREATE POLICY "Allow authenticated insert for message attachments"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'mensagens-anexos');

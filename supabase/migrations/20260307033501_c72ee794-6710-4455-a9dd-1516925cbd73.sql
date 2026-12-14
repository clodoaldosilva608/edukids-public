
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id uuid NOT NULL,
  admin_email text NOT NULL,
  action text NOT NULL,
  target_table text NOT NULL,
  target_id text,
  details jsonb DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Master pode ver audit logs"
  ON public.audit_logs FOR SELECT
  TO authenticated
  USING (is_master());

CREATE POLICY "Master pode inserir audit logs"
  ON public.audit_logs FOR INSERT
  TO authenticated
  WITH CHECK (is_master());

CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_action ON public.audit_logs(action);

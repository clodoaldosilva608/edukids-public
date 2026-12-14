import { supabase } from "@/integrations/supabase/client";

export const checkIsMaster = async (email: string | undefined): Promise<boolean> => {
  if (!email) return false;
  const { data } = await (supabase as any)
    .from("master_emails")
    .select("email")
    .eq("email", email)
    .maybeSingle();
  return !!data;
};

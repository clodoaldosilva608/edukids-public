import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceKey);

    const { action, codigo, pin, password } = await req.json();

    // Validate inputs
    if (!codigo || typeof codigo !== "string" || codigo.trim().length < 3) {
      return new Response(
        JSON.stringify({ error: "Código inválido." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const cleanCode = codigo.trim().toUpperCase();

    if (action === "check") {
      // Step 1: Validate code + pin and check if user_id exists
      if (!pin || typeof pin !== "string" || pin.length !== 4) {
        return new Response(
          JSON.stringify({ error: "PIN deve ter 4 dígitos." }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const { data: aluno, error } = await adminClient
        .from("alunos")
        .select("id, nome, codigo, user_id")
        .eq("codigo", cleanCode)
        .eq("senha_pin", pin)
        .eq("ativo", true)
        .single();

      if (error || !aluno) {
        return new Response(
          JSON.stringify({ error: "Código ou PIN incorretos." }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({
          aluno_id: aluno.id,
          nome: aluno.nome,
          codigo: aluno.codigo,
          has_account: !!aluno.user_id,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "create_account") {
      // Step 2: Create Supabase Auth account for the student
      if (!pin || typeof pin !== "string" || pin.length !== 4) {
        return new Response(
          JSON.stringify({ error: "PIN deve ter 4 dígitos." }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (!password || typeof password !== "string" || password.length < 4) {
        return new Response(
          JSON.stringify({ error: "A senha deve ter pelo menos 4 caracteres." }),
          { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Re-validate code + pin
      const { data: aluno, error: lookupError } = await adminClient
        .from("alunos")
        .select("id, nome, codigo, user_id, instituicao_id")
        .eq("codigo", cleanCode)
        .eq("senha_pin", pin)
        .eq("ativo", true)
        .single();

      if (lookupError || !aluno) {
        return new Response(
          JSON.stringify({ error: "Código ou PIN incorretos." }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (aluno.user_id) {
        return new Response(
          JSON.stringify({ error: "Este aluno já possui uma conta." }),
          { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Create auth user with generated email
      const email = `${cleanCode.toLowerCase().replace(/[^a-z0-9]/g, "")}@aluno.edukids.app`;

      const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          name: aluno.nome,
          role: "ALUNO",
        },
      });

      if (authError) {
        console.error("Auth creation error:", authError);
        return new Response(
          JSON.stringify({ error: "Erro ao criar conta. Tente novamente." }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      const userId = authData.user.id;

      // Update aluno with user_id
      await adminClient
        .from("alunos")
        .update({ user_id: userId })
        .eq("id", aluno.id);

      // Update profile with instituicao_id and role
      await adminClient
        .from("profiles")
        .update({
          instituicao_id: aluno.instituicao_id,
          role: "ALUNO",
        })
        .eq("id", userId);

      // Create user_role entry
      await adminClient
        .from("user_roles")
        .insert({
          user_id: userId,
          role: "ALUNO",
          instituicao_id: aluno.instituicao_id,
        });

      return new Response(
        JSON.stringify({
          success: true,
          email,
          aluno_id: aluno.id,
          nome: aluno.nome,
          codigo: aluno.codigo,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (action === "login") {
      // Step 3: Sign in returning student - just return the email for client-side auth
      const { data: aluno, error } = await adminClient
        .from("alunos")
        .select("id, nome, codigo, user_id")
        .eq("codigo", cleanCode)
        .eq("ativo", true)
        .single();

      if (error || !aluno || !aluno.user_id) {
        return new Response(
          JSON.stringify({ error: "Aluno não encontrado." }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Get the email from auth user
      const { data: authUser } = await adminClient.auth.admin.getUserById(aluno.user_id);

      if (!authUser?.user?.email) {
        return new Response(
          JSON.stringify({ error: "Conta não encontrada." }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({
          email: authUser.user.email,
          nome: aluno.nome,
          codigo: aluno.codigo,
          aluno_id: aluno.id,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Ação inválida." }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Unexpected error:", error);
    return new Response(
      JSON.stringify({ error: "Erro interno do servidor." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

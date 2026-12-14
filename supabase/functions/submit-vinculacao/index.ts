import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      console.log("No auth header provided");
      return new Response(
        JSON.stringify({ error: "Não autorizado" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      console.log("Auth error:", authError?.message);
      return new Response(
        JSON.stringify({ error: "Não autorizado" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`User ${user.id} submitting vinculacao request`);

    const { codigo, tipo } = await req.json();

    // Input validation
    if (!codigo || typeof codigo !== "string" || codigo.trim().length < 3) {
      return new Response(
        JSON.stringify({ error: "Código inválido" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!["professor_escola", "responsavel_aluno"].includes(tipo)) {
      return new Response(
        JSON.stringify({ error: "Tipo inválido" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const cleanCode = codigo.trim().toUpperCase();
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    if (tipo === "professor_escola") {
      // Look up institution by code
      const { data: instituicao, error: lookupError } = await adminClient
        .from("instituicoes")
        .select("id, nome")
        .eq("codigo", cleanCode)
        .single();

      if (lookupError || !instituicao) {
        console.log("Institution not found for code:", cleanCode);
        return new Response(
          JSON.stringify({ error: "Código de escola não encontrado. Verifique com a diretoria." }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Check for duplicate pending request
      const { data: existing } = await adminClient
        .from("solicitacoes_vinculacao")
        .select("id")
        .eq("solicitante_id", user.id)
        .eq("instituicao_id", instituicao.id)
        .eq("status", "pendente")
        .maybeSingle();

      if (existing) {
        return new Response(
          JSON.stringify({ error: "Você já tem uma solicitação pendente para esta escola." }),
          { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Create linkage request
      const { data: solicitacao, error: insertError } = await adminClient
        .from("solicitacoes_vinculacao")
        .insert({
          solicitante_id: user.id,
          tipo,
          codigo_destino: cleanCode,
          instituicao_id: instituicao.id,
        })
        .select()
        .single();

      if (insertError) {
        console.error("Insert error:", insertError);
        return new Response(
          JSON.stringify({ error: "Erro ao criar solicitação." }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      console.log(`Vinculacao request created: ${solicitacao.id} for institution ${instituicao.nome}`);

      return new Response(
        JSON.stringify({
          success: true,
          message: `Solicitação enviada para "${instituicao.nome}". Aguarde a aprovação da diretoria.`,
          solicitacao,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    } else if (tipo === "responsavel_aluno") {
      // Look up student by code
      const { data: aluno, error: lookupError } = await adminClient
        .from("alunos")
        .select("id, nome, instituicao_id")
        .eq("codigo", cleanCode)
        .single();

      if (lookupError || !aluno) {
        console.log("Student not found for code:", cleanCode);
        return new Response(
          JSON.stringify({ error: "Código de aluno não encontrado. Verifique com a escola." }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Check for duplicate pending request
      const { data: existing } = await adminClient
        .from("solicitacoes_vinculacao")
        .select("id")
        .eq("solicitante_id", user.id)
        .eq("aluno_id", aluno.id)
        .eq("status", "pendente")
        .maybeSingle();

      if (existing) {
        return new Response(
          JSON.stringify({ error: "Você já tem uma solicitação pendente para este aluno." }),
          { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Create linkage request
      const { data: solicitacao, error: insertError } = await adminClient
        .from("solicitacoes_vinculacao")
        .insert({
          solicitante_id: user.id,
          tipo,
          codigo_destino: cleanCode,
          aluno_id: aluno.id,
        })
        .select()
        .single();

      if (insertError) {
        console.error("Insert error:", insertError);
        return new Response(
          JSON.stringify({ error: "Erro ao criar solicitação." }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      console.log(`Vinculacao request created: ${solicitacao.id} for student ${aluno.nome}`);

      return new Response(
        JSON.stringify({
          success: true,
          message: `Solicitação enviada para vincular ao aluno "${aluno.nome}". Aguarde a aprovação.`,
          solicitacao,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Tipo não suportado" }),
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

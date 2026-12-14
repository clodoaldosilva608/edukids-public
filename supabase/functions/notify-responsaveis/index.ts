import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface NotificationPayload {
  type: "meta_concluida" | "nova_atividade";
  aluno_id: string;
  titulo: string;
  descricao?: string;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, serviceKey);

    const payload: NotificationPayload = await req.json();
    const { type, aluno_id, titulo, descricao } = payload;

    // Find responsaveis linked to this aluno
    const { data: vinculos } = await supabase
      .from("responsavel_aluno")
      .select("responsavel_id")
      .eq("aluno_id", aluno_id);

    if (!vinculos || vinculos.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No responsaveis to notify" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const responsavelIds = vinculos.map((v) => v.responsavel_id);

    // Get responsavel emails
    const { data: profiles } = await supabase
      .from("profiles")
      .select("email, nome")
      .in("id", responsavelIds);

    if (!profiles || profiles.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No profiles found" }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Get aluno name
    const { data: aluno } = await supabase
      .from("alunos")
      .select("nome")
      .eq("id", aluno_id)
      .single();

    const alunoNome = aluno?.nome || "seu filho(a)";

    const subject =
      type === "meta_concluida"
        ? `🎯 Meta concluída: ${titulo}`
        : `📝 Nova atividade: ${titulo}`;

    const body =
      type === "meta_concluida"
        ? `Olá! ${alunoNome} concluiu a meta "${titulo}"${descricao ? `: ${descricao}` : ""}. Parabéns! 🎉\n\nAcesse o EduKids para ver mais detalhes.`
        : `Olá! Uma nova atividade "${titulo}" foi criada para a turma de ${alunoNome}${descricao ? `: ${descricao}` : ""}.\n\nAcesse o EduKids para ver mais detalhes.`;

    // Send email via Supabase Auth admin API (using built-in email)
    // We'll store notifications in a simple approach - log them
    // For production, integrate with an email service
    const notifications = profiles.map((p) => ({
      email: p.email,
      nome: p.nome,
      subject,
      body,
    }));

    console.log("Notifications to send:", JSON.stringify(notifications));

    // Store notification records for in-app display
    for (const profile of profiles) {
      const responsavelId = responsavelIds[profiles.indexOf(profile)];
      // Create an aviso for each responsavel's institution
      const { data: respProfile } = await supabase
        .from("profiles")
        .select("instituicao_id")
        .eq("id", responsavelId)
        .single();

      if (respProfile?.instituicao_id) {
        await supabase.from("avisos").insert({
          instituicao_id: respProfile.instituicao_id,
          titulo: subject,
          conteudo: body,
          autor_id: responsavelId,
          importante: type === "meta_concluida",
        });
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        notified: profiles.length,
        emails: profiles.map((p) => p.email),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ success: false, error: (error as Error).message }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

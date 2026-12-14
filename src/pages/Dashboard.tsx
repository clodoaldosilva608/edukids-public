import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { checkIsMaster } from "@/hooks/useMasterCheck";

const Dashboard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const redirect = async () => {
      console.log("Dashboard: Iniciando verificação de sessão...");
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.user) {
        console.log("Dashboard: Nenhuma sessão ativa, redirecionando para /auth");
        navigate("/auth", { replace: true });
        return;
      }

      const isMaster = await checkIsMaster(session.user.email);

      console.log("Dashboard: Usuário autenticado:", session.user.email);

      // Try to get profile with more retries (to handle trigger delay)
      let profile = null;
      let retries = 0;
      const maxRetries = 5;

      while (retries < maxRetries) {
        const { data, error } = await supabase
          .from("profiles")
          .select("role, instituicao_id, nome")
          .eq("id", session.user.id)
          .maybeSingle();

        if (data) {
          profile = data;
          break;
        }

        if (error) {
          console.error(`Dashboard: Erro ao buscar perfil (tentativa ${retries + 1}):`, error.message);
        } else {
          console.log(`Dashboard: Perfil não encontrado, tentando novamente (${retries + 1}/${maxRetries})...`);
        }

        retries++;
        await new Promise((resolve) => setTimeout(resolve, 1500));
      }

      if (!profile) {
        console.error("Dashboard: Perfil não encontrado após todas as tentativas. Redirecionando para /aguardando-vinculacao como fallback.");
        navigate("/aguardando-vinculacao", { replace: true });
        return;
      }

      console.log("Dashboard: Perfil encontrado:", profile.role, "| Instituição:", profile.instituicao_id);

      // Master users go to escola dashboard by default
      if (isMaster) {
        navigate("/dashboard/escola", { replace: true });
        return;
      }

      // Redirect by role
      switch (profile.role) {
        case "DIRETORIA":
          if (profile.instituicao_id) {
            console.log("Dashboard: Redirecionando para /dashboard/escola");
            navigate("/dashboard/escola", { replace: true });
          } else {
            console.warn("Dashboard: Diretor sem instituição! Redirecionando para /aguardando-vinculacao");
            navigate("/aguardando-vinculacao", { replace: true });
          }
          break;
        case "PROFESSOR":
          if (profile.instituicao_id) {
            console.log("Dashboard: Redirecionando para /dashboard/professor");
            navigate("/dashboard/professor", { replace: true });
          } else {
            console.log("Dashboard: Professor sem vínculo, redirecionando para /aguardando-vinculacao");
            navigate("/aguardando-vinculacao", { replace: true });
          }
          break;
        case "RESPONSAVEL":
          if (profile.instituicao_id) {
            console.log("Dashboard: Redirecionando para /dashboard/pais");
            navigate("/dashboard/pais", { replace: true });
          } else {
            console.log("Dashboard: Responsável sem vínculo, redirecionando para /aguardando-vinculacao");
            navigate("/aguardando-vinculacao", { replace: true });
          }
          break;
        case "ALUNO":
          console.log("Dashboard: Aluno autenticado via Supabase, indo para home");
          navigate("/", { replace: true });
          break;
        default:
          console.warn("Dashboard: Papel desconhecido:", profile.role, ". Redirecionando para home.");
          navigate("/", { replace: true });
      }
    };

    redirect();
  }, [navigate]);

  return (
    <div className="min-h-screen gradient-hero flex items-center justify-center">
      <div className="animate-bounce-soft">
        <EduKidsLogo size="xl" />
      </div>
    </div>
  );
};

export default Dashboard;

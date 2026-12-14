import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Link2, Clock, CheckCircle2, XCircle,
  ArrowRight, LogOut, Building2, User,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard } from "@/components/ui/kid-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

interface Solicitacao {
  id: string;
  tipo: string;
  codigo_destino: string;
  status: string;
  created_at: string;
}

const AguardandoVinculacao = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [userRole, setUserRole] = useState<string>("");
  const [userName, setUserName] = useState<string>("");
  const [codigo, setCodigo] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session?.user) {
        navigate("/auth");
      }
    });

    checkUserStatus();

    return () => subscription.unsubscribe();
  }, [navigate]);

  const checkUserStatus = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) {
      navigate("/auth");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, instituicao_id, nome")
      .eq("id", session.user.id)
      .single();

    if (!profile) {
      navigate("/auth");
      return;
    }

    // If already linked, redirect to dashboard
    if (profile.instituicao_id) {
      navigate("/dashboard");
      return;
    }

    // If DIRETORIA, they should always have an institution
    if (profile.role === "DIRETORIA") {
      navigate("/dashboard");
      return;
    }

    setUserRole(profile.role);
    setUserName(profile.nome || "Usuário");
    setCheckingAuth(false);

    // Fetch existing requests
    fetchSolicitacoes(session.user.id);
  };

  const fetchSolicitacoes = async (userId: string) => {
    const { data } = await supabase
      .from("solicitacoes_vinculacao")
      .select("id, tipo, codigo_destino, status, created_at")
      .eq("solicitante_id", userId)
      .order("created_at", { ascending: false });

    if (data) {
      setSolicitacoes(data);

      // If any request was approved, redirect
      const approved = data.find((s) => s.status === "aprovada");
      if (approved) {
        toast({ title: "Vinculação aprovada! 🎉", description: "Você foi vinculado com sucesso." });
        navigate("/dashboard");
      }
    }
  };

  const handleSubmitCode = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!codigo.trim()) {
      toast({ title: "Código obrigatório", description: "Insira o código para vincular.", variant: "destructive" });
      return;
    }

    if (codigo.trim().length < 3) {
      toast({ title: "Código inválido", description: "O código deve ter pelo menos 3 caracteres.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const tipo = userRole === "PROFESSOR" ? "professor_escola" : "responsavel_aluno";

      const { data, error } = await supabase.functions.invoke("submit-vinculacao", {
        body: { codigo: codigo.trim().toUpperCase(), tipo },
      });

      if (error) {
        toast({ title: "Erro", description: "Erro ao enviar solicitação.", variant: "destructive" });
        return;
      }

      if (data?.error) {
        toast({ title: "Erro", description: data.error, variant: "destructive" });
        return;
      }

      toast({ title: "Solicitação enviada! 📩", description: data.message });
      setCodigo("");

      // Refresh requests
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        fetchSolicitacoes(session.user.id);
      }
    } catch {
      toast({ title: "Erro", description: "Erro inesperado. Tente novamente.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen gradient-hero flex items-center justify-center">
        <div className="animate-bounce-soft">
          <EduKidsLogo size="xl" />
        </div>
      </div>
    );
  }

  const isProfessor = userRole === "PROFESSOR";
  const codeLabel = isProfessor ? "Código da Escola" : "Código do Aluno";
  const codePlaceholder = isProfessor ? "Ex: ESC-ABC123" : "Ex: ALU-XYZ789";
  const codeDescription = isProfessor
    ? "Solicite o código da sua escola ao administrador da instituição."
    : "Solicite o código do aluno à escola ou ao professor responsável.";

  return (
    <div className="min-h-screen gradient-hero flex flex-col">
      <header className="container mx-auto px-4 py-6 flex items-center justify-between">
        <a href="/">
          <EduKidsLogo size="md" />
        </a>
        <KidButton variant="ghost" size="sm" onClick={handleLogout}>
          <LogOut className="w-5 h-5" />
          <span className="hidden sm:inline">Sair</span>
        </KidButton>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-lg space-y-6"
        >
          {/* Welcome Card */}
          <KidCard padding="lg" className="text-center">
            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4">
              <Link2 className="w-8 h-8 text-primary-foreground" />
            </div>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-2">
              Olá, {userName}! 👋
            </h1>
            <p className="text-muted-foreground text-lg mb-2">
              Sua conta foi criada com sucesso!
            </p>
            <p className="text-muted-foreground">
              Para acessar todas as funcionalidades, vincule-se a{" "}
              {isProfessor ? "uma escola" : "um aluno"}.
            </p>
          </KidCard>

          {/* Code Input Card */}
          <KidCard padding="lg">
            <form onSubmit={handleSubmitCode} className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl gradient-accent flex items-center justify-center">
                  {isProfessor ? (
                    <Building2 className="w-5 h-5 text-accent-foreground" />
                  ) : (
                    <User className="w-5 h-5 text-accent-foreground" />
                  )}
                </div>
                <div>
                  <h2 className="font-display font-bold text-foreground">
                    Inserir {codeLabel}
                  </h2>
                  <p className="text-sm text-muted-foreground">{codeDescription}</p>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="vinculacao-code" className="font-display font-bold">
                  {codeLabel}
                </Label>
                <Input
                  id="vinculacao-code"
                  type="text"
                  placeholder={codePlaceholder}
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  className="h-12 rounded-xl border-2 border-border focus:border-primary text-center font-mono text-lg uppercase tracking-wider"
                  maxLength={20}
                />
              </div>

              <KidButton
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={loading}
              >
                {loading ? (
                  <span className="animate-pulse">Enviando...</span>
                ) : (
                  <>
                    Enviar solicitação
                    <ArrowRight className="ml-2" />
                  </>
                )}
              </KidButton>
            </form>
          </KidCard>

          {/* Pending Requests */}
          {solicitacoes.length > 0 && (
            <KidCard padding="lg">
              <h3 className="font-display font-bold text-foreground mb-4">
                Suas solicitações
              </h3>
              <div className="space-y-3">
                {solicitacoes.map((sol) => (
                  <div
                    key={sol.id}
                    className="flex items-center gap-3 p-3 rounded-xl bg-muted/50"
                  >
                    {sol.status === "pendente" && (
                      <Clock className="w-5 h-5 text-secondary flex-shrink-0" />
                    )}
                    {sol.status === "aprovada" && (
                      <CheckCircle2 className="w-5 h-5 text-accent flex-shrink-0" />
                    )}
                    {sol.status === "rejeitada" && (
                      <XCircle className="w-5 h-5 text-destructive flex-shrink-0" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground text-sm">
                        Código: <span className="font-mono">{sol.codigo_destino}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(sol.created_at).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-bold px-2 py-1 rounded-full ${
                        sol.status === "pendente"
                          ? "bg-secondary/20 text-secondary-foreground"
                          : sol.status === "aprovada"
                          ? "bg-accent/20 text-accent-foreground"
                          : "bg-destructive/20 text-destructive"
                      }`}
                    >
                      {sol.status === "pendente" && "Pendente"}
                      {sol.status === "aprovada" && "Aprovada"}
                      {sol.status === "rejeitada" && "Rejeitada"}
                    </span>
                  </div>
                ))}
              </div>

              <KidButton
                variant="soft"
                size="sm"
                className="w-full mt-4"
                onClick={async () => {
                  const { data: { session } } = await supabase.auth.getSession();
                  if (session?.user) fetchSolicitacoes(session.user.id);
                }}
              >
                Atualizar status
              </KidButton>
            </KidCard>
          )}
        </motion.div>
      </main>
    </div>
  );
};

export default AguardandoVinculacao;

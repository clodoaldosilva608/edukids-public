import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Users, LogOut, Gamepad2, ClipboardList, Calendar, TrendingUp, FileText, Target, CheckCircle2, CalendarDays,
} from "lucide-react";
import { NotificationPanel } from "@/components/dashboard/NotificationPanel";
import { supabase } from "@/integrations/supabase/client";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard, KidCardContent, KidCardHeader, KidCardTitle } from "@/components/ui/kid-card";
import { useToast } from "@/hooks/use-toast";
import { AlunosList } from "@/components/dashboard/AlunosList";
import { GameScoresList } from "@/components/dashboard/GameScoresList";
import { Progress } from "@/components/ui/progress";
import { EvolutionCharts } from "@/components/dashboard/EvolutionCharts";
import { MessagingSystem } from "@/components/dashboard/MessagingSystem";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  History, Send, MessageCircle
} from "lucide-react";

interface Aluno {
  id: string;
  nome: string;
  codigo: string | null;
  turma_id: string | null;
}

interface GameScore {
  id: string;
  game_name: string;
  score: number;
  created_at: string;
}

interface NotaCompleta {
  aluno_id: string;
  valor: number | null;
  observacao: string | null;
  atividade_titulo: string;
  pontuacao_maxima: number | null;
  created_at: string;
}

interface FrequenciaResumo {
  aluno_id: string;
  total: number;
  presencas: number;
}

interface MetaAluno {
  id: string;
  aluno_id: string;
  titulo: string;
  descricao: string | null;
  progresso: number;
  concluida: boolean;
}

const DashboardPais = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [userName, setUserName] = useState("");
  const [selectedFilho, setSelectedFilho] = useState<string | null>(null);
  const [instituicaoId, setInstituicaoId] = useState<string | null>(null);

  // Auth & Profile Query
  const { data: profileResult, isLoading: profileLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return null;

      const { data } = await supabase
        .from("profiles")
        .select("id, nome, role, instituicao_id")
        .eq("id", session.user.id)
        .maybeSingle();

      const { checkIsMaster } = await import("@/hooks/useMasterCheck");
      const isMaster = await checkIsMaster(session.user.email);

      return { ...data, isMaster, email: session.user.email };
    },
  });

  const profile = profileResult as (any & { isMaster: boolean, email: string }) | null;

  // Redirect if not authorized
  useEffect(() => {
    if (!profileLoading) {
      if (!profile) {
        navigate("/dashboard");
      } else if (!profile.isMaster && profile.role !== "RESPONSAVEL") {
        navigate("/dashboard");
      } else if (!profile.isMaster && !profile.instituicao_id) {
        navigate("/aguardando-vinculacao");
      } else {
        setUserName(profile.nome || "Responsável");
        setInstituicaoId(profile.instituicao_id);
      }
    }
  }, [profile, profileLoading, navigate]);

  // Filhos Query
  const { data: filhos = [] } = useQuery({
    queryKey: ["pais_filhos", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

      const { data: vinculos } = await supabase
        .from("responsavel_aluno")
        .select("aluno_id")
        .eq("responsavel_id", profile.id);

      if (!vinculos || vinculos.length === 0) return [];

      const alunoIds = vinculos.map(v => v.aluno_id);
      const { data: alunosData } = await supabase
        .from("alunos")
        .select("id, nome, codigo, turma_id")
        .in("id", alunoIds);

      return alunosData || [];
    },
    enabled: !!profile?.id,
  });

  useEffect(() => {
    if (filhos.length > 0 && !selectedFilho) {
      setSelectedFilho(filhos[0].id);
    }
  }, [filhos, selectedFilho]);

  // Scores Query
  const { data: scores = [] } = useQuery({
    queryKey: ["pais_scores", filhos],
    queryFn: async () => {
      const alunoIds = filhos.map(f => f.id);
      if (alunoIds.length === 0) return [];

      const { data: alunosWithUser } = await supabase
        .from("alunos")
        .select("user_id")
        .in("id", alunoIds)
        .not("user_id", "is", null);

      if (!alunosWithUser || alunosWithUser.length === 0) return [];

      const userIds = alunosWithUser.map((a) => a.user_id).filter(Boolean);
      const { data } = await supabase
        .from("game_scores")
        .select("id, game_name, score, created_at")
        .in("user_id", userIds as string[])
        .order("created_at", { ascending: false })
        .limit(10);
      return data || [];
    },
    enabled: filhos.length > 0,
  });

  // Notas Query
  const { data: notas = [] } = useQuery({
    queryKey: ["pais_notas", filhos],
    queryFn: async () => {
      const alunoIds = filhos.map(f => f.id);
      if (alunoIds.length === 0) return [];

      const { data: notasData } = await supabase
        .from("notas")
        .select("aluno_id, valor, observacao, created_at, atividade_id")
        .in("aluno_id", alunoIds)
        .order("created_at", { ascending: false });

      if (!notasData || notasData.length === 0) return [];

      const atividadeIds = [...new Set(notasData.map(n => n.atividade_id))];
      const { data: atividades } = await supabase
        .from("atividades")
        .select("id, titulo, pontuacao_maxima")
        .in("id", atividadeIds);
      const atMap = new Map(atividades?.map(a => [a.id, a]) || []);

      return notasData.map(n => ({
        aluno_id: n.aluno_id,
        valor: n.valor,
        observacao: n.observacao,
        created_at: n.created_at,
        atividade_titulo: atMap.get(n.atividade_id)?.titulo || "Atividade",
        pontuacao_maxima: atMap.get(n.atividade_id)?.pontuacao_maxima || null,
      }));
    },
    enabled: filhos.length > 0,
  });

  // Frequencia Query
  const { data: frequencias = [] } = useQuery({
    queryKey: ["pais_frequencias", filhos],
    queryFn: async () => {
      const alunoIds = filhos.map(f => f.id);
      if (alunoIds.length === 0) return [];

      const { data: freqData } = await supabase
        .from("frequencias")
        .select("aluno_id, presente")
        .in("aluno_id", alunoIds);

      if (!freqData) return [];

      const freqMap = new Map<string, { total: number; presencas: number }>();
      freqData.forEach(f => {
        const curr = freqMap.get(f.aluno_id) || { total: 0, presencas: 0 };
        curr.total++;
        if (f.presente) curr.presencas++;
        freqMap.set(f.aluno_id, curr);
      });
      return Array.from(freqMap.entries()).map(([aluno_id, v]) => ({ aluno_id, ...v }));
    },
    enabled: filhos.length > 0,
  });

  // Metas Query
  const { data: metas = [] } = useQuery({
    queryKey: ["pais_metas", filhos],
    queryFn: async () => {
      const alunoIds = filhos.map(f => f.id);
      if (alunoIds.length === 0) return [];

      const { data } = await supabase
        .from("metas_aprendizagem")
        .select("id, aluno_id, titulo, descricao, progresso, concluida")
        .in("aluno_id", alunoIds)
        .order("created_at", { ascending: false });
      return data || [];
    },
    enabled: filhos.length > 0,
  });

  // Realtime
  useEffect(() => {
    const alunoIds = filhos.map(f => f.id);
    if (alunoIds.length === 0) return;

    const channel = supabase
      .channel('pais-notas-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notas' },
        (payload) => {
          const newNota = payload.new as any;
          if (alunoIds.includes(newNota.aluno_id)) {
            toast({ title: "📝 Nova nota lançada!", description: "Uma nova avaliação foi registrada para seu filho." });
            queryClient.invalidateQueries({ queryKey: ["pais_notas"] });
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [filhos, queryClient, toast]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const filhoNotas = notas.filter(n => n.aluno_id === selectedFilho);
  const filhoFreq = frequencias.find(f => f.aluno_id === selectedFilho);
  const filhoMetas = metas.filter(m => m.aluno_id === selectedFilho);
  const freqPercent = filhoFreq ? Math.round((filhoFreq.presencas / filhoFreq.total) * 100) : null;
  const mediaNotas = filhoNotas.length > 0
    ? (filhoNotas.reduce((sum, n) => sum + (n.valor || 0), 0) / filhoNotas.length).toFixed(1)
    : null;

  if (profileLoading) {
    return (
      <div className="min-h-screen gradient-hero flex items-center justify-center">
        <div className="animate-bounce-soft"><EduKidsLogo size="xl" /></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-card border-b border-border shadow-soft">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <EduKidsLogo size="sm" />
          <div className="flex items-center gap-3">
            {filhos.length > 0 && <NotificationPanel instituicaoId={instituicaoId || ""} />}
            <KidButton variant="soft" size="sm" onClick={() => navigate("/calendario")}>
              <CalendarDays className="w-5 h-5" />
              <span className="hidden sm:inline">Calendário</span>
            </KidButton>
            <span className="hidden md:inline text-sm text-muted-foreground">Painel do Responsável</span>
            <KidButton variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-5 h-5" />
              <span className="hidden sm:inline">Sair</span>
            </KidButton>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">
            Olá, {userName}! 👨‍👩‍👧
          </h1>
          <p className="text-muted-foreground">Acompanhe o progresso do seu filho.</p>
        </motion.div>

        {/* Filhos selector */}
        {filhos.length > 1 && (
          <div className="flex gap-2 flex-wrap">
            {filhos.map(f => (
              <KidButton
                key={f.id}
                variant={selectedFilho === f.id ? "primary" : "soft"}
                size="sm"
                onClick={() => setSelectedFilho(f.id)}
              >
                {f.nome}
              </KidButton>
            ))}
          </div>
        )}

        {/* Summary cards */}
        {selectedFilho && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            <KidCard>
              <div className="flex flex-col items-center text-center p-2">
                <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center mb-2">
                  <ClipboardList className="w-6 h-6 text-primary-foreground" />
                </div>
                <span className="text-sm font-bold text-foreground">Atividades</span>
                <span className="text-2xl font-bold text-primary">{filhoNotas.length}</span>
              </div>
            </KidCard>
            <KidCard>
              <div className="flex flex-col items-center text-center p-2">
                <div className="w-12 h-12 rounded-2xl gradient-secondary flex items-center justify-center mb-2">
                  <TrendingUp className="w-6 h-6 text-secondary-foreground" />
                </div>
                <span className="text-sm font-bold text-foreground">Média</span>
                <span className="text-2xl font-bold text-primary">{mediaNotas || "—"}</span>
              </div>
            </KidCard>
            <KidCard>
              <div className="flex flex-col items-center text-center p-2">
                <div className="w-12 h-12 rounded-2xl gradient-accent flex items-center justify-center mb-2">
                  <Calendar className="w-6 h-6 text-accent-foreground" />
                </div>
                <span className="text-sm font-bold text-foreground">Frequência</span>
                <span className="text-2xl font-bold text-primary">{freqPercent !== null ? `${freqPercent}%` : "—"}</span>
              </div>
            </KidCard>
            <KidCard>
              <div className="flex flex-col items-center text-center p-2">
                <div className="w-12 h-12 rounded-2xl gradient-coral flex items-center justify-center mb-2">
                  <Gamepad2 className="w-6 h-6 text-primary-foreground" />
                </div>
                <span className="text-sm font-bold text-foreground">Jogos</span>
                <span className="text-2xl font-bold text-primary">{scores.length}</span>
              </div>
            </KidCard>
          </motion.div>
        )}

        {/* Frequência bar */}
        {freqPercent !== null && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <KidCard>
              <KidCardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-accent flex items-center justify-center">
                    <Calendar className="w-5 h-5 text-accent-foreground" />
                  </div>
                  <KidCardTitle>Frequência</KidCardTitle>
                </div>
              </KidCardHeader>
              <KidCardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{filhoFreq!.presencas} de {filhoFreq!.total} aulas</span>
                    <span className="font-bold text-foreground">{freqPercent}%</span>
                  </div>
                  <Progress value={freqPercent} className="h-3" />
                </div>
              </KidCardContent>
            </KidCard>
          </motion.div>
        )}

        {/* Notas */}
        {filhoNotas.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <KidCard>
              <KidCardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-secondary flex items-center justify-center">
                    <ClipboardList className="w-5 h-5 text-secondary-foreground" />
                  </div>
                  <KidCardTitle>Notas e Avaliações</KidCardTitle>
                </div>
              </KidCardHeader>
              <KidCardContent>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {filhoNotas.map((n, i) => {
                    const pct = n.pontuacao_maxima ? ((n.valor || 0) / n.pontuacao_maxima) * 100 : null;
                    return (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${pct !== null && pct >= 70 ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                          : pct !== null && pct >= 50 ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400"
                            : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                          }`}>
                          {n.valor ?? "—"}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-bold text-foreground truncate">{n.atividade_titulo}</p>
                          {n.observacao && <p className="text-xs text-muted-foreground truncate">{n.observacao}</p>}
                        </div>
                        <div className="text-right shrink-0">
                          {n.pontuacao_maxima && (
                            <span className="text-xs text-muted-foreground">/ {n.pontuacao_maxima}</span>
                          )}
                          <p className="text-xs text-muted-foreground">
                            {new Date(n.created_at).toLocaleDateString("pt-BR")}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </KidCardContent>
            </KidCard>
          </motion.div>
        )}

        {/* Metas de Aprendizagem */}
        {filhoMetas.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.22 }}>
            <KidCard>
              <KidCardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                    <Target className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <KidCardTitle>Metas de Aprendizagem</KidCardTitle>
                </div>
              </KidCardHeader>
              <KidCardContent>
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {filhoMetas.map(m => (
                    <div key={m.id} className="p-3 rounded-xl bg-muted/50 space-y-2">
                      <div className="flex items-start gap-2">
                        {m.concluida ? (
                          <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                        ) : (
                          <Target className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-bold ${m.concluida ? "line-through text-muted-foreground" : "text-foreground"}`}>{m.titulo}</p>
                          {m.descricao && <p className="text-xs text-muted-foreground">{m.descricao}</p>}
                        </div>
                        <span className="text-xs font-bold text-primary">{m.progresso}%</span>
                      </div>
                      <Progress value={m.progresso} className="h-2" />
                    </div>
                  ))}
                </div>
              </KidCardContent>
            </KidCard>
          </motion.div>
        )}

        {/* Evolutionary Charts */}
        {selectedFilho && (filhoNotas.length > 0 || scores.length > 0) && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}>
            <div className="mb-4">
              <h2 className="font-display text-2xl font-bold text-foreground">Evolução do Aluno 📈</h2>
              <p className="text-muted-foreground text-sm">Acompanhe o desenvolvimento em tempo real</p>
            </div>
            <EvolutionCharts
              notas={filhoNotas}
              gameScores={scores}
              frequencia={filhoFreq}
            />
          </motion.div>
        )}

        {/* Filhos list */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <KidCard>
            <KidCardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary-foreground" />
                </div>
                <KidCardTitle>Meus Filhos</KidCardTitle>
              </div>
            </KidCardHeader>
            <KidCardContent>
              <div className="space-y-2">
                {filhos.map(f => (
                  <div key={f.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                    <div className="w-8 h-8 rounded-full gradient-lavender flex items-center justify-center text-primary-foreground font-bold text-xs">
                      {f.nome.charAt(0)}
                    </div>
                    <span className="text-sm font-bold text-foreground flex-1 truncate">{f.nome}</span>
                    <KidButton variant="soft" size="sm" onClick={() => navigate(`/relatorio/${f.id}`)}>
                      <FileText className="w-4 h-4" /> Relatório
                    </KidButton>
                  </div>
                ))}
                {filhos.length === 0 && (
                  <p className="text-muted-foreground text-center py-4">Nenhum filho vinculado.</p>
                )}
              </div>
            </KidCardContent>
          </KidCard>
        </motion.div>

        {/* Game Scores */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <KidCard>
            <KidCardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl gradient-secondary flex items-center justify-center">
                  <Gamepad2 className="w-5 h-5 text-secondary-foreground" />
                </div>
                <KidCardTitle>Atividades Recentes</KidCardTitle>
              </div>
            </KidCardHeader>
            <KidCardContent>
              <GameScoresList scores={scores} />
            </KidCardContent>
          </KidCard>
        </motion.div>

        {/* Jogos banner */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <KidCard variant="primary" padding="lg">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-primary-foreground/20 flex items-center justify-center">
                  <span className="text-3xl">🎮</span>
                </div>
                <div>
                  <h3 className="font-display text-xl font-bold mb-1">Jogos Educativos</h3>
                  <p className="opacity-90">Acesse os jogos para seu filho aprender brincando!</p>
                </div>
              </div>
              <KidButton variant="secondary" size="lg" onClick={() => navigate("/")}>
                Ver Jogos
              </KidButton>
            </div>
          </KidCard>
        </motion.div>

        {/* Comunicação dedicada */}
        <div className="grid lg:grid-cols-3 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2">
            <MessagingSystem
              role="RESPONSAVEL"
              currentUserId={profile?.id || ""}
              instituicaoId={profile?.instituicao_id || ""}
            />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <KidCard variant="accent" padding="lg">
              <KidCardHeader className="p-0 mb-4">
                <KidCardTitle className="text-lg">Dúvidas ou Recados?</KidCardTitle>
                <div className="text-accent-foreground/80 text-sm">Fale diretamente com os responsáveis pela educação do seu filho.</div>
              </KidCardHeader>
              <div className="space-y-3">
                <KidButton variant="secondary" className="w-full justify-start gap-2">
                  <MessageCircle className="w-5 h-5" />
                  Mensagem para Direção
                </KidButton>
                <KidButton variant="soft" className="w-full justify-start gap-2">
                  <User className="w-5 h-5" />
                  Mensagem para Professor
                </KidButton>
              </div>
            </KidCard>

            <KidCard>
              <KidCardHeader className="p-0 mb-4">
                <KidCardTitle className="text-lg">Filas de Atendimento</KidCardTitle>
              </KidCardHeader>
              <div className="space-y-4">
                <div className="p-3 bg-muted rounded-xl flex items-center justify-between border-2 border-border">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    <span className="text-sm font-bold">Aguardando resposta</span>
                  </div>
                  <span className="text-xs font-bold text-muted-foreground">Normal</span>
                </div>
                <p className="text-[10px] text-muted-foreground text-center">Garantimos que todas as mensagens sejam respondidas com data e hora registradas.</p>
              </div>
            </KidCard>
          </motion.div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPais;

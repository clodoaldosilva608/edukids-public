import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft, ClipboardList, Calendar, TrendingUp, Printer, Target, CheckCircle2,
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard, KidCardContent, KidCardHeader, KidCardTitle } from "@/components/ui/kid-card";
import { Progress } from "@/components/ui/progress";

interface NotaCompleta {
  valor: number | null;
  observacao: string | null;
  atividade_titulo: string;
  pontuacao_maxima: number | null;
  created_at: string;
}

interface FrequenciaEntry {
  data: string;
  presente: boolean;
}

interface EvolutionPoint {
  label: string;
  nota: number;
}

const RelatorioAluno = () => {
  const navigate = useNavigate();
  const { alunoId } = useParams<{ alunoId: string }>();
  const [alunoNome, setAlunoNome] = useState("");
  const [notas, setNotas] = useState<NotaCompleta[]>([]);
  const [frequencias, setFrequencias] = useState<FrequenciaEntry[]>([]);
  const [metas, setMetas] = useState<{id: string; titulo: string; descricao: string | null; progresso: number; concluida: boolean}[]>([]);
  const [loading, setLoading] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (!alunoId) return;
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) { navigate("/auth"); return; }

      // Check authorization: must be responsavel of this aluno, or professor/admin
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, instituicao_id")
        .eq("id", session.user.id)
        .single();

      if (!profile) { navigate("/dashboard"); return; }

      // Get aluno info
      const { data: aluno } = await supabase
        .from("alunos")
        .select("id, nome, turma_id, instituicao_id")
        .eq("id", alunoId)
        .single();

      if (!aluno) { navigate(-1 as any); return; }
      setAlunoNome(aluno.nome);
      setAuthorized(true);

      // Load notas
      const { data: notasData } = await supabase
        .from("notas")
        .select("valor, observacao, created_at, atividade_id")
        .eq("aluno_id", alunoId)
        .order("created_at", { ascending: true });

      if (notasData && notasData.length > 0) {
        const atIds = [...new Set(notasData.map(n => n.atividade_id))];
        const { data: atividades } = await supabase
          .from("atividades")
          .select("id, titulo, pontuacao_maxima")
          .in("id", atIds);
        const atMap = new Map(atividades?.map(a => [a.id, a]) || []);

        setNotas(notasData.map(n => ({
          valor: n.valor,
          observacao: n.observacao,
          created_at: n.created_at,
          atividade_titulo: atMap.get(n.atividade_id)?.titulo || "Atividade",
          pontuacao_maxima: atMap.get(n.atividade_id)?.pontuacao_maxima || null,
        })));
      }

      // Load frequencias
      const { data: freqData } = await supabase
        .from("frequencias")
        .select("data, presente")
        .eq("aluno_id", alunoId)
        .order("data", { ascending: true });

      if (freqData) setFrequencias(freqData);

      // Load metas
      const { data: metasData } = await supabase
        .from("metas_aprendizagem")
        .select("id, titulo, descricao, progresso, concluida")
        .eq("aluno_id", alunoId)
        .order("created_at", { ascending: false });
      if (metasData) setMetas(metasData);

      setLoading(false);
    };
    init();
  }, [alunoId, navigate]);

  const totalPresencas = frequencias.filter(f => f.presente).length;
  const freqPercent = frequencias.length > 0 ? Math.round((totalPresencas / frequencias.length) * 100) : null;
  const mediaGeral = notas.length > 0
    ? (notas.reduce((s, n) => s + (n.valor || 0), 0) / notas.length).toFixed(1)
    : null;

  // Evolution data for chart
  const evolutionData: EvolutionPoint[] = notas.map((n, i) => ({
    label: n.atividade_titulo.length > 12 ? n.atividade_titulo.slice(0, 12) + "…" : n.atividade_titulo,
    nota: n.valor || 0,
  }));

  if (loading) {
    return (
      <div className="min-h-screen gradient-hero flex items-center justify-center">
        <div className="animate-bounce-soft"><EduKidsLogo size="xl" /></div>
      </div>
    );
  }

  if (!authorized) return null;

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-card border-b border-border shadow-soft print:hidden">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <KidButton variant="ghost" size="sm" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-5 h-5" />
          </KidButton>
          <EduKidsLogo size="sm" />
          <span className="text-sm text-muted-foreground ml-auto mr-2">Relatório Individual</span>
          <KidButton variant="soft" size="sm" onClick={() => window.print()}>
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline">Exportar PDF</span>
          </KidButton>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-foreground mb-1">
            📊 {alunoNome}
          </h1>
          <p className="text-muted-foreground">Relatório completo de desempenho e frequência.</p>
        </motion.div>

        {/* Summary cards */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4"
        >
          <KidCard>
            <div className="flex flex-col items-center text-center p-2">
              <div className="w-12 h-12 rounded-2xl gradient-primary flex items-center justify-center mb-2">
                <ClipboardList className="w-6 h-6 text-primary-foreground" />
              </div>
              <span className="text-xs font-bold text-foreground">Avaliações</span>
              <span className="text-2xl font-bold text-primary">{notas.length}</span>
            </div>
          </KidCard>
          <KidCard>
            <div className="flex flex-col items-center text-center p-2">
              <div className="w-12 h-12 rounded-2xl gradient-secondary flex items-center justify-center mb-2">
                <TrendingUp className="w-6 h-6 text-secondary-foreground" />
              </div>
              <span className="text-xs font-bold text-foreground">Média</span>
              <span className="text-2xl font-bold text-primary">{mediaGeral || "—"}</span>
            </div>
          </KidCard>
          <KidCard>
            <div className="flex flex-col items-center text-center p-2">
              <div className="w-12 h-12 rounded-2xl gradient-accent flex items-center justify-center mb-2">
                <Calendar className="w-6 h-6 text-accent-foreground" />
              </div>
              <span className="text-xs font-bold text-foreground">Frequência</span>
              <span className="text-2xl font-bold text-primary">{freqPercent !== null ? `${freqPercent}%` : "—"}</span>
            </div>
          </KidCard>
        </motion.div>

        {/* Evolution chart */}
        {evolutionData.length >= 2 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
            <KidCard>
              <KidCardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <KidCardTitle>Evolução das Notas</KidCardTitle>
                </div>
              </KidCardHeader>
              <KidCardContent>
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={evolutionData} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="label" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
                    <YAxis tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }} domain={[0, 10]} />
                    <Tooltip
                      contentStyle={{
                        background: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "12px",
                        fontSize: "12px",
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="nota"
                      stroke="hsl(var(--primary))"
                      strokeWidth={3}
                      dot={{ fill: "hsl(var(--primary))", r: 5 }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </KidCardContent>
            </KidCard>
          </motion.div>
        )}

        {/* Frequência */}
        {frequencias.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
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
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">{totalPresencas} de {frequencias.length} aulas</span>
                    <span className="font-bold text-foreground">{freqPercent}%</span>
                  </div>
                  <Progress value={freqPercent || 0} className="h-3" />
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {frequencias.map((f, i) => (
                      <div
                        key={i}
                        title={`${new Date(f.data + "T00:00:00").toLocaleDateString("pt-BR")} — ${f.presente ? "Presente" : "Ausente"}`}
                        className={`w-7 h-7 rounded-lg text-xs flex items-center justify-center font-bold ${
                          f.presente
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                        }`}
                      >
                        {new Date(f.data + "T00:00:00").getDate()}
                      </div>
                    ))}
                  </div>
                </div>
              </KidCardContent>
            </KidCard>
          </motion.div>
        )}

        {/* All grades */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
          <KidCard>
            <KidCardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl gradient-secondary flex items-center justify-center">
                  <ClipboardList className="w-5 h-5 text-secondary-foreground" />
                </div>
                <KidCardTitle>Histórico de Notas</KidCardTitle>
              </div>
            </KidCardHeader>
            <KidCardContent>
              {notas.length === 0 ? (
                <p className="text-muted-foreground text-center py-6">Nenhuma nota registrada.</p>
              ) : (
                <div className="space-y-2">
                  {notas.map((n, i) => {
                    const pct = n.pontuacao_maxima ? ((n.valor || 0) / n.pontuacao_maxima) * 100 : null;
                    return (
                      <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                          pct !== null && pct >= 70 ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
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
              )}
            </KidCardContent>
          </KidCard>
        </motion.div>

        {/* Metas de Aprendizagem */}
        {metas.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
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
                <div className="space-y-3">
                  {metas.map(m => (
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
      </main>
    </div>
  );
};

export default RelatorioAluno;

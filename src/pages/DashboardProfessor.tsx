import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Users, GraduationCap, Plus, LogOut, Bell, MessageSquare,
  ClipboardList, Save, Search, CalendarCheck, Check, X, CalendarDays,
} from "lucide-react";
import { NotificationPanel } from "@/components/dashboard/NotificationPanel";
import { supabase } from "@/integrations/supabase/client";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard, KidCardContent, KidCardHeader, KidCardTitle } from "@/components/ui/kid-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { AlunosList } from "@/components/dashboard/AlunosList";
import { MetasAprendizagem } from "@/components/dashboard/MetasAprendizagem";
import { MessagingSystem } from "@/components/dashboard/MessagingSystem";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FileEdit, Send, History
} from "lucide-react";

interface Turma {
  id: string;
  nome: string;
  turno: string;
  faixa_etaria: string | null;
}

interface Aluno {
  id: string;
  nome: string;
  codigo: string | null;
  turma_id: string | null;
}

interface Atividade {
  id: string;
  titulo: string;
  turma_id: string;
  pontuacao_maxima: number | null;
}

interface NotaEntry {
  aluno_id: string;
  valor: string;
  observacao: string;
}

const DashboardProfessor = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [userName, setUserName] = useState("");
  const [instituicaoId, setInstituicaoId] = useState<string | null>(null);
  const [selectedTurma, setSelectedTurma] = useState<string | null>(null);

  // Add student dialog
  const [addAlunoOpen, setAddAlunoOpen] = useState(false);
  const [newAluno, setNewAluno] = useState({ nome: "", data_nascimento: "", turma_id: "" });
  const [addingAluno, setAddingAluno] = useState(false);

  // Grades
  const [selectedAtividade, setSelectedAtividade] = useState<string | null>(null);
  const [notas, setNotas] = useState<Map<string, NotaEntry>>(new Map());
  const [savingNotas, setSavingNotas] = useState(false);
  const [addAtividadeOpen, setAddAtividadeOpen] = useState(false);
  const [newAtividade, setNewAtividade] = useState({ titulo: "", turma_id: "", pontuacao_maxima: "10" });
  const [addingAtividade, setAddingAtividade] = useState(false);
  const [alunoSearch, setAlunoSearch] = useState("");

  // Attendance
  const [attendanceDate, setAttendanceDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [attendanceTurma, setAttendanceTurma] = useState<string | null>(null);
  const [attendance, setAttendance] = useState<Map<string, boolean>>(new Map());
  const [savingAttendance, setSavingAttendance] = useState(false);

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
      } else if (!profile.isMaster && profile.role !== "PROFESSOR") {
        navigate("/dashboard");
      } else if (!profile.isMaster && !profile.instituicao_id) {
        navigate("/aguardando-vinculacao");
      } else {
        setUserName(profile.nome || "Professor");
        setInstituicaoId(profile.instituicao_id);
      }
    }
  }, [profile, profileLoading, navigate]);

  // Professor Turmas Query
  const { data: turmas = [] } = useQuery({
    queryKey: ["professor_turmas", profile?.id],
    queryFn: async () => {
      if (!profile?.id || !profile.instituicao_id) return [];

      const { data: ptData } = await supabase
        .from("professor_turma")
        .select("turma_id")
        .eq("professor_id", profile.id);

      const turmaIds = ptData?.map((pt) => pt.turma_id) || [];

      if (turmaIds.length > 0) {
        const { data } = await supabase
          .from("turmas")
          .select("id, nome, turno, faixa_etaria")
          .in("id", turmaIds)
          .eq("ativo", true)
          .order("nome");
        return data || [];
      }

      // Fallback
      const { data } = await supabase
        .from("turmas")
        .select("id, nome, turno, faixa_etaria")
        .eq("instituicao_id", profile.instituicao_id)
        .eq("ativo", true)
        .order("nome");
      return data || [];
    },
    enabled: !!profile?.id,
  });

  // Alunos Query
  const { data: alunos = [] } = useQuery({
    queryKey: ["professor_alunos", turmas],
    queryFn: async () => {
      const turmaIds = turmas.map(t => t.id);
      if (turmaIds.length === 0) return [];

      const { data } = await supabase
        .from("alunos")
        .select("id, nome, codigo, turma_id")
        .in("turma_id", turmaIds)
        .eq("ativo", true)
        .order("nome");
      return data || [];
    },
    enabled: turmas.length > 0,
  });

  // Atividades Query
  const { data: atividades = [] } = useQuery({
    queryKey: ["professor_atividades", turmas],
    queryFn: async () => {
      const turmaIds = turmas.map(t => t.id);
      if (turmaIds.length === 0) return [];

      const { data } = await supabase
        .from("atividades")
        .select("id, titulo, turma_id, pontuacao_maxima")
        .in("turma_id", turmaIds)
        .order("created_at", { ascending: false });
      return data || [];
    },
    enabled: turmas.length > 0,
  });

  // Load existing grades when an atividade is selected
  useEffect(() => {
    if (!selectedAtividade) return;
    const loadNotas = async () => {
      const { data } = await supabase
        .from("notas")
        .select("aluno_id, valor, observacao")
        .eq("atividade_id", selectedAtividade);
      const map = new Map<string, NotaEntry>();
      data?.forEach((n) => {
        map.set(n.aluno_id, { aluno_id: n.aluno_id, valor: n.valor?.toString() || "", observacao: n.observacao || "" });
      });
      setNotas(map);
    };
    loadNotas();
  }, [selectedAtividade]);

  const handleAddAluno = async () => {
    if (!newAluno.nome.trim() || !instituicaoId) return;
    setAddingAluno(true);
    const { error } = await supabase.from("alunos").insert({
      nome: newAluno.nome.trim(),
      instituicao_id: instituicaoId,
      turma_id: newAluno.turma_id || null,
      data_nascimento: newAluno.data_nascimento || null,
    });
    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Aluno cadastrado! 🎉" });
      setAddAlunoOpen(false);
      setNewAluno({ nome: "", data_nascimento: "", turma_id: "" });
      queryClient.invalidateQueries({ queryKey: ["professor_alunos"] });
    }
    setAddingAluno(false);
  };

  const handleAddAtividade = async () => {
    if (!newAtividade.titulo.trim() || !newAtividade.turma_id || !instituicaoId) return;
    setAddingAtividade(true);
    const { data: { session } } = await supabase.auth.getSession();
    const { error } = await supabase.from("atividades").insert({
      titulo: newAtividade.titulo.trim(),
      turma_id: newAtividade.turma_id,
      instituicao_id: instituicaoId,
      pontuacao_maxima: parseFloat(newAtividade.pontuacao_maxima) || 10,
      created_by: session?.user.id || null,
    });
    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Atividade criada! 📝" });
      queryClient.invalidateQueries({ queryKey: ["professor_atividades"] });
      setAddAtividadeOpen(false);
      setNewAtividade({ titulo: "", turma_id: "", pontuacao_maxima: "10" });
    }
    setAddingAtividade(false);
  };

  const handleSaveNotas = async () => {
    if (!selectedAtividade) return;
    setSavingNotas(true);
    const { data: { session } } = await supabase.auth.getSession();
    const entries = Array.from(notas.values()).filter(n => n.valor.trim() !== "");

    for (const entry of entries) {
      const { error } = await supabase.from("notas").upsert({
        aluno_id: entry.aluno_id,
        atividade_id: selectedAtividade,
        valor: parseFloat(entry.valor) || 0,
        observacao: entry.observacao || null,
        avaliador_id: session?.user.id || null,
      }, { onConflict: "aluno_id,atividade_id" });
    }
    toast({ title: "Notas salvas! ✅" });
    setSavingNotas(false);
  };

  const updateNota = (alunoId: string, field: "valor" | "observacao", value: string) => {
    setNotas((prev) => {
      const map = new Map(prev);
      const existing = map.get(alunoId) || { aluno_id: alunoId, valor: "", observacao: "" };
      map.set(alunoId, { ...existing, [field]: value });
      return map;
    });
  };

  // Load attendance when turma/date changes
  useEffect(() => {
    if (!attendanceTurma || !attendanceDate) return;
    const loadAttendance = async () => {
      const turmaAlunos = alunos.filter(a => a.turma_id === attendanceTurma);
      if (turmaAlunos.length === 0) return;
      const alunoIds = turmaAlunos.map(a => a.id);
      const { data } = await supabase
        .from("frequencias")
        .select("aluno_id, presente")
        .in("aluno_id", alunoIds)
        .eq("data", attendanceDate);
      const map = new Map<string, boolean>();
      // Default all to present
      turmaAlunos.forEach(a => map.set(a.id, true));
      data?.forEach(f => map.set(f.aluno_id, f.presente));
      setAttendance(map);
    };
    loadAttendance();
  }, [attendanceTurma, attendanceDate, alunos]);

  const handleSaveAttendance = async () => {
    if (!attendanceTurma || !attendanceDate) return;
    setSavingAttendance(true);
    const { data: { session } } = await supabase.auth.getSession();
    const turmaAlunos = alunos.filter(a => a.turma_id === attendanceTurma);

    for (const aluno of turmaAlunos) {
      const presente = attendance.get(aluno.id) ?? true;
      await supabase.from("frequencias").upsert({
        aluno_id: aluno.id,
        turma_id: attendanceTurma,
        data: attendanceDate,
        presente,
        registrado_por: session?.user.id || null,
      }, { onConflict: "aluno_id,data" });
    }
    toast({ title: "Frequência salva! ✅" });
    setSavingAttendance(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const handleRequestCalendarEdit = async () => {
    if (!profile?.instituicao_id) return;
    const { data: director } = await supabase
      .from("profiles")
      .select("id")
      .eq("instituicao_id", profile.instituicao_id)
      .eq("role", "DIRETORIA")
      .maybeSingle();

    if (!director) {
      toast({ title: "Erro", description: "Gestor não encontrado.", variant: "destructive" });
      return;
    }

    const { error } = await supabase.from("mensagens").insert({
      conteudo: "Solicito permissão para edição do calendário escolar.",
      remetente_id: profile.id,
      destinatario_id: director.id,
      instituicao_id: profile.instituicao_id,
      // @ts-ignore
      tipo: 'SOLICITACAO_CALENDARIO'
    });

    if (error) {
      toast({ title: "Erro ao enviar solicitação", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Solicitação enviada!", description: "O gestor foi notificado." });
      queryClient.invalidateQueries({ queryKey: ["messages"] });
    }
  };

  const filteredAlunos = alunos.filter((a) => {
    const matchTurma = !selectedTurma || a.turma_id === selectedTurma;
    const matchSearch = !alunoSearch || a.nome.toLowerCase().includes(alunoSearch.toLowerCase());
    return matchTurma && matchSearch;
  });

  const atividadeTurmaAlunos = selectedAtividade
    ? alunos.filter(a => a.turma_id === atividades.find(at => at.id === selectedAtividade)?.turma_id)
    : [];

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
            {instituicaoId && <NotificationPanel instituicaoId={instituicaoId} />}
            <KidButton variant="soft" size="sm" onClick={() => navigate("/calendario")}>
              <CalendarDays className="w-5 h-5" />
              <span className="hidden sm:inline">Calendário</span>
            </KidButton>
            <KidButton variant="soft" size="sm" onClick={() => navigate("/avisos")}>
              <Bell className="w-5 h-5" />
              <span className="hidden sm:inline">Avisos</span>
            </KidButton>
            <KidButton variant="soft" size="sm" onClick={() => navigate("/mensagens")}>
              <MessageSquare className="w-5 h-5" />
              <span className="hidden sm:inline">Mensagens</span>
            </KidButton>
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
            Olá, {userName}! 👨‍🏫
          </h1>
          <p className="text-muted-foreground">Gerencie seus alunos e atividades.</p>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="grid grid-cols-3 gap-4"
        >
          <StatsCard icon={GraduationCap} label="Turmas" count={turmas.length} gradient="gradient-secondary" />
          <StatsCard icon={Users} label="Alunos" count={alunos.length} gradient="gradient-primary" />
          <StatsCard icon={ClipboardList} label="Atividades" count={atividades.length} gradient="gradient-accent" />
        </motion.div>

        {/* Filter by turma */}
        {turmas.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            <KidButton
              variant={selectedTurma === null ? "primary" : "soft"}
              size="sm"
              onClick={() => setSelectedTurma(null)}
            >
              Todos
            </KidButton>
            {turmas.map((t) => (
              <KidButton
                key={t.id}
                variant={selectedTurma === t.id ? "primary" : "soft"}
                size="sm"
                onClick={() => setSelectedTurma(t.id)}
              >
                {t.nome}
              </KidButton>
            ))}
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Alunos */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <KidCard>
              <KidCardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                      <Users className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <KidCardTitle>Meus Alunos ({filteredAlunos.length})</KidCardTitle>
                  </div>
                  <Dialog open={addAlunoOpen} onOpenChange={setAddAlunoOpen}>
                    <DialogTrigger asChild>
                      <KidButton variant="soft" size="sm"><Plus className="w-4 h-4" /> Novo</KidButton>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle className="font-display">Cadastrar Aluno</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 pt-4">
                        <div className="space-y-2">
                          <Label className="font-display font-bold">Nome do aluno</Label>
                          <Input
                            placeholder="Nome completo"
                            value={newAluno.nome}
                            onChange={(e) => setNewAluno({ ...newAluno, nome: e.target.value })}
                            className="h-12 rounded-xl border-2"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="font-display font-bold">Data de nascimento</Label>
                          <Input
                            type="date"
                            value={newAluno.data_nascimento}
                            onChange={(e) => setNewAluno({ ...newAluno, data_nascimento: e.target.value })}
                            className="h-12 rounded-xl border-2"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label className="font-display font-bold">Turma</Label>
                          <Select value={newAluno.turma_id} onValueChange={(v) => setNewAluno({ ...newAluno, turma_id: v })}>
                            <SelectTrigger className="h-12 rounded-xl border-2"><SelectValue placeholder="Selecione" /></SelectTrigger>
                            <SelectContent>
                              {turmas.map((t) => (
                                <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <KidButton variant="primary" className="w-full" onClick={handleAddAluno} disabled={addingAluno}>
                          {addingAluno ? "Cadastrando..." : "Cadastrar Aluno"}
                        </KidButton>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </KidCardHeader>
              <KidCardContent>
                <div className="mb-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Buscar aluno..." value={alunoSearch} onChange={(e) => setAlunoSearch(e.target.value)} className="pl-9 h-10 rounded-xl border-2" />
                  </div>
                </div>
                <AlunosList
                  alunos={filteredAlunos}
                  turmas={turmas}
                  gradientClass="gradient-lavender"
                  pageSize={10}
                  showReportLink={true}
                />
              </KidCardContent>
            </KidCard>
          </motion.div>

          {/* Lançamento de Notas */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <KidCard>
              <KidCardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl gradient-accent flex items-center justify-center">
                      <ClipboardList className="w-5 h-5 text-accent-foreground" />
                    </div>
                    <KidCardTitle>Lançar Notas</KidCardTitle>
                  </div>
                  <Dialog open={addAtividadeOpen} onOpenChange={setAddAtividadeOpen}>
                    <DialogTrigger asChild>
                      <KidButton variant="soft" size="sm"><Plus className="w-4 h-4" /> Atividade</KidButton>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader><DialogTitle className="font-display">Nova Atividade</DialogTitle></DialogHeader>
                      <div className="space-y-4 pt-4">
                        <div className="space-y-2">
                          <Label className="font-display font-bold">Título</Label>
                          <Input placeholder="Ex: Prova de Matemática" value={newAtividade.titulo} onChange={(e) => setNewAtividade({ ...newAtividade, titulo: e.target.value })} className="h-12 rounded-xl border-2" />
                        </div>
                        <div className="space-y-2">
                          <Label className="font-display font-bold">Turma</Label>
                          <Select value={newAtividade.turma_id} onValueChange={(v) => setNewAtividade({ ...newAtividade, turma_id: v })}>
                            <SelectTrigger className="h-12 rounded-xl border-2"><SelectValue placeholder="Selecione" /></SelectTrigger>
                            <SelectContent>
                              {turmas.map((t) => (<SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label className="font-display font-bold">Pontuação máxima</Label>
                          <Input type="number" value={newAtividade.pontuacao_maxima} onChange={(e) => setNewAtividade({ ...newAtividade, pontuacao_maxima: e.target.value })} className="h-12 rounded-xl border-2" />
                        </div>
                        <KidButton variant="primary" className="w-full" onClick={handleAddAtividade} disabled={addingAtividade}>Criar Atividade</KidButton>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </KidCardHeader>
              <KidCardContent>
                {atividades.length === 0 ? (
                  <p className="text-muted-foreground text-center py-6">Crie uma atividade para começar a lançar notas.</p>
                ) : (
                  <div className="space-y-4">
                    <Select value={selectedAtividade || ""} onValueChange={setSelectedAtividade}>
                      <SelectTrigger className="h-12 rounded-xl border-2">
                        <SelectValue placeholder="Selecione uma atividade" />
                      </SelectTrigger>
                      <SelectContent>
                        {atividades.map((at) => (
                          <SelectItem key={at.id} value={at.id}>
                            {at.titulo} ({turmas.find(t => t.id === at.turma_id)?.nome || "—"})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {selectedAtividade && atividadeTurmaAlunos.length > 0 && (
                      <>
                        <div className="space-y-2 max-h-80 overflow-y-auto">
                          {atividadeTurmaAlunos.map((a) => {
                            const nota = notas.get(a.id);
                            return (
                              <div key={a.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                                <div className="w-8 h-8 rounded-full gradient-lavender flex items-center justify-center text-primary-foreground font-bold text-xs">
                                  {a.nome.charAt(0)}
                                </div>
                                <span className="text-sm font-bold text-foreground flex-1 min-w-0 truncate">{a.nome}</span>
                                <Input
                                  type="number"
                                  placeholder="Nota"
                                  value={nota?.valor || ""}
                                  onChange={(e) => updateNota(a.id, "valor", e.target.value)}
                                  className="w-20 h-9 rounded-lg border-2 text-center font-mono"
                                />
                                <Input
                                  placeholder="Obs."
                                  value={nota?.observacao || ""}
                                  onChange={(e) => updateNota(a.id, "observacao", e.target.value)}
                                  className="w-28 h-9 rounded-lg border-2 text-xs"
                                />
                              </div>
                            );
                          })}
                        </div>
                        <KidButton variant="primary" className="w-full" onClick={handleSaveNotas} isLoading={savingNotas} loadingText="Salvando...">
                          <Save className="w-4 h-4" /> Salvar Notas
                        </KidButton>
                      </>
                    )}

                    {selectedAtividade && atividadeTurmaAlunos.length === 0 && (
                      <p className="text-muted-foreground text-center py-4 text-sm">Nenhum aluno nesta turma.</p>
                    )}
                  </div>
                )}
              </KidCardContent>
            </KidCard>
          </motion.div>
        </div>

        {/* Chamada / Frequência */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
          <KidCard>
            <KidCardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl gradient-coral flex items-center justify-center">
                  <CalendarCheck className="w-5 h-5 text-primary-foreground" />
                </div>
                <KidCardTitle>Chamada / Frequência</KidCardTitle>
              </div>
            </KidCardHeader>
            <KidCardContent>
              <div className="flex gap-3 mb-4 flex-wrap">
                <Select value={attendanceTurma || ""} onValueChange={setAttendanceTurma}>
                  <SelectTrigger className="w-44 h-10 rounded-xl border-2"><SelectValue placeholder="Selecione turma" /></SelectTrigger>
                  <SelectContent>
                    {turmas.map(t => <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>)}
                  </SelectContent>
                </Select>
                <Input
                  type="date"
                  value={attendanceDate}
                  onChange={e => setAttendanceDate(e.target.value)}
                  className="w-44 h-10 rounded-xl border-2"
                />
              </div>
              {attendanceTurma ? (
                <>
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {alunos.filter(a => a.turma_id === attendanceTurma).map(a => {
                      const presente = attendance.get(a.id) ?? true;
                      return (
                        <div key={a.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50">
                          <div className="w-8 h-8 rounded-full gradient-lavender flex items-center justify-center text-primary-foreground font-bold text-xs">
                            {a.nome.charAt(0)}
                          </div>
                          <span className="text-sm font-bold text-foreground flex-1 truncate">{a.nome}</span>
                          <button
                            onClick={() => setAttendance(prev => { const m = new Map(prev); m.set(a.id, !presente); return m; })}
                            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${presente
                              ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400"
                              }`}
                          >
                            {presente ? <Check className="w-5 h-5" /> : <X className="w-5 h-5" />}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  <KidButton variant="primary" className="w-full mt-4" onClick={handleSaveAttendance} isLoading={savingAttendance} loadingText="Salvando...">
                    <Save className="w-4 h-4" /> Salvar Frequência
                  </KidButton>
                </>
              ) : (
                <p className="text-muted-foreground text-center py-6 text-sm">Selecione uma turma para registrar a chamada.</p>
              )}
            </KidCardContent>
          </KidCard>
        </motion.div>

        {/* Comunicação e Solicitações */}
        <div className="grid lg:grid-cols-3 gap-6">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2">
            <MessagingSystem
              role="PROFESSOR"
              currentUserId={profile?.id || ""}
              instituicaoId={profile?.instituicao_id || ""}
            />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <KidCard>
              <KidCardHeader>
                <KidCardTitle>Ações Rápidas</KidCardTitle>
              </KidCardHeader>
              <KidCardContent className="space-y-4">
                <KidButton variant="primary" className="w-full justify-start gap-2" onClick={handleRequestCalendarEdit}>
                  <FileEdit className="w-5 h-5" />
                  Pedir Edição de Calendário
                </KidButton>
                <KidButton variant="soft" className="w-full justify-start gap-2" onClick={() => navigate("/mensagens")}>
                  <MessageSquare className="w-5 h-5" />
                  Ver Todas Mensagens
                </KidButton>
                <KidButton variant="soft" className="w-full justify-start gap-2" onClick={() => navigate("/calendario")}>
                  <CalendarDays className="w-5 h-5" />
                  Ir para Calendário
                </KidButton>
              </KidCardContent>
            </KidCard>

            <KidCard>
              <KidCardHeader>
                <KidCardTitle>Status de Resposta</KidCardTitle>
              </KidCardHeader>
              <KidCardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Mensagens Pendentes</span>
                    <span className="font-bold text-accent">0</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Solicitações Ativas</span>
                    <span className="font-bold text-primary">0</span>
                  </div>
                </div>
              </KidCardContent>
            </KidCard>
          </motion.div>
        </div>

        {/* Metas de Aprendizagem */}
        {instituicaoId && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.38 }}>
            <MetasAprendizagem alunos={alunos} turmas={turmas} instituicaoId={instituicaoId} />
          </motion.div>
        )}

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <KidCard>
            <KidCardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl gradient-secondary flex items-center justify-center">
                  <GraduationCap className="w-5 h-5 text-secondary-foreground" />
                </div>
                <KidCardTitle>Minhas Turmas</KidCardTitle>
              </div>
            </KidCardHeader>
            <KidCardContent>
              {turmas.length === 0 ? (
                <p className="text-muted-foreground text-center py-6">Você ainda não foi atribuído a nenhuma turma.</p>
              ) : (
                <div className="grid sm:grid-cols-2 gap-3">
                  {turmas.map((t) => {
                    const count = alunos.filter(a => a.turma_id === t.id).length;
                    return (
                      <div key={t.id} className="p-4 rounded-xl bg-muted/50 border border-border">
                        <h3 className="font-display font-bold text-foreground">{t.nome}</h3>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span>{t.turno === "MANHA" ? "Manhã" : t.turno === "TARDE" ? "Tarde" : "Integral"}</span>
                          {t.faixa_etaria && <><span>•</span><span>{t.faixa_etaria}</span></>}
                          <span>•</span>
                          <span>{count} aluno{count !== 1 ? "s" : ""}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </KidCardContent>
          </KidCard>
        </motion.div>
      </main>
    </div>
  );
};

export default DashboardProfessor;

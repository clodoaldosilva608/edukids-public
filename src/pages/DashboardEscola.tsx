import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  Users, GraduationCap, BookOpen, Bell, LogOut,
  UserPlus, Plus, Copy,
  ChevronDown, ChevronUp, Link2, MessageSquare,
  Search, Download, Filter, BarChart3, CalendarDays,
} from "lucide-react";
import { NotificationPanel } from "@/components/dashboard/NotificationPanel";
import { supabase } from "@/integrations/supabase/client";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard, KidCardContent, KidCardHeader, KidCardTitle } from "@/components/ui/kid-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { StatsCard } from "@/components/dashboard/StatsCard";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { SolicitacoesTable } from "@/components/dashboard/SolicitacoesTable";
import { TurmasList } from "@/components/dashboard/TurmasList";
import { AlunosList } from "@/components/dashboard/AlunosList";
import { ProfessoresList } from "@/components/dashboard/ProfessoresList";
import { DesempenhoTurmaChart } from "@/components/dashboard/DesempenhoTurmaChart";
import { useQuery, useQueryClient } from "@tanstack/react-query";

interface Profile {
  id: string;
  nome: string;
  email: string;
  role: string;
}

interface Solicitacao {
  id: string;
  tipo: string;
  codigo_destino: string;
  status: string;
  created_at: string;
  solicitante_id: string;
  solicitante_nome?: string;
  solicitante_email?: string;
}

interface Turma {
  id: string;
  nome: string;
  turno: string;
  faixa_etaria: string | null;
  ano_letivo: number;
}

interface Aluno {
  id: string;
  nome: string;
  codigo: string | null;
  turma_id: string | null;
  data_nascimento: string | null;
  senha_pin: string | null;
}

interface ProfessorTurma {
  professor_id: string;
  turma_id: string;
}

const DashboardEscola = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [userName, setUserName] = useState("");
  const [instituicaoId, setInstituicaoId] = useState<string | null>(null);
  const [instituicaoCodigo, setInstituicaoCodigo] = useState("");
  const [showSolicitacoes, setShowSolicitacoes] = useState(true);

  // Add student dialog
  const [addAlunoOpen, setAddAlunoOpen] = useState(false);
  const [newAluno, setNewAluno] = useState({ nome: "", data_nascimento: "", turma_id: "", senha_pin: "" });
  const [addingAluno, setAddingAluno] = useState(false);

  // Add turma dialog
  const [addTurmaOpen, setAddTurmaOpen] = useState(false);
  const [newTurma, setNewTurma] = useState({ nome: "", turno: "MANHA", faixa_etaria: "" });
  const [addingTurma, setAddingTurma] = useState(false);

  // Assign professor dialog
  const [assignProfOpen, setAssignProfOpen] = useState(false);
  const [assignData, setAssignData] = useState({ professor_id: "", turma_id: "" });
  const [assigning, setAssigning] = useState(false);

  // Alunos filters
  const [alunoSearch, setAlunoSearch] = useState("");
  const [alunoTurmaFilter, setAlunoTurmaFilter] = useState("all");

  // Auth & Profile Query
  const { data: profileResult, isLoading: profileLoading } = useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return null;

      const { data } = await supabase
        .from("profiles")
        .select("nome, role, instituicao_id")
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
    const handleRedirects = async () => {
      if (!profileLoading) {
        if (!profile) {
          navigate("/dashboard");
          return;
        }

        const isAuthorized = profile.isMaster || (profile.role === "DIRETORIA" && profile.instituicao_id);

        if (!isAuthorized) {
          navigate("/dashboard");
          return;
        }

        setUserName(profile.nome || "Administrador");

        // Handle instituicao_id for master users
        let instId = profile.instituicao_id;
        if (!instId && profile.isMaster) {
          const { data: firstInst } = await supabase.from("instituicoes").select("id").limit(1).single();
          instId = firstInst?.id || null;
        }

        if (instId) {
          setInstituicaoId(instId);
        } else if (!profile.isMaster) {
          navigate("/dashboard");
        }
      }
    };
    handleRedirects();
  }, [profile, profileLoading, navigate]);

  // Institution Code Query
  const { data: instData } = useQuery({
    queryKey: ["instituicao", instituicaoId],
    queryFn: async () => {
      if (!instituicaoId) return null;
      const { data } = await supabase
        .from("instituicoes")
        .select("codigo")
        .eq("id", instituicaoId)
        .single();
      return data;
    },
    enabled: !!instituicaoId,
  });

  useEffect(() => {
    if (instData?.codigo) setInstituicaoCodigo(instData.codigo);
  }, [instData]);

  // Solicitacoes Query
  const { data: solicitacoes = [] } = useQuery({
    queryKey: ["solicitacoes", instituicaoId],
    queryFn: async () => {
      if (!instituicaoId) return [];
      const { data } = await supabase
        .from("solicitacoes_vinculacao")
        .select("*")
        .eq("instituicao_id", instituicaoId)
        .order("created_at", { ascending: false });

      if (data && data.length > 0) {
        const solicitanteIds = [...new Set(data.map((s) => s.solicitante_id))];
        const { data: profiles } = await supabase
          .from("profiles")
          .select("id, nome, email")
          .in("id", solicitanteIds);
        const profileMap = new Map(profiles?.map((p) => [p.id, p]) || []);
        return data.map((s) => ({
          ...s,
          solicitante_nome: profileMap.get(s.solicitante_id)?.nome,
          solicitante_email: profileMap.get(s.solicitante_id)?.email,
        }));
      }
      return [];
    },
    enabled: !!instituicaoId,
  });

  // Turmas Query
  const { data: turmas = [] } = useQuery({
    queryKey: ["turmas", instituicaoId],
    queryFn: async () => {
      if (!instituicaoId) return [];
      const { data } = await supabase
        .from("turmas")
        .select("id, nome, turno, faixa_etaria, ano_letivo")
        .eq("instituicao_id", instituicaoId)
        .eq("ativo", true)
        .order("nome");
      return data || [];
    },
    enabled: !!instituicaoId,
  });

  // Alunos Query
  const { data: alunos = [] } = useQuery({
    queryKey: ["alunos", instituicaoId],
    queryFn: async () => {
      if (!instituicaoId) return [];
      const { data } = await supabase
        .from("alunos")
        .select("id, nome, codigo, turma_id, data_nascimento, senha_pin")
        .eq("instituicao_id", instituicaoId)
        .eq("ativo", true)
        .order("nome");
      return (data || []) as Aluno[];
    },
    enabled: !!instituicaoId,
  });

  // Professores Query
  const { data: professores = [] } = useQuery({
    queryKey: ["professores", instituicaoId],
    queryFn: async () => {
      if (!instituicaoId) return [];
      const { data } = await supabase
        .from("profiles")
        .select("id, nome, email, role")
        .eq("instituicao_id", instituicaoId)
        .eq("role", "PROFESSOR");
      return data || [];
    },
    enabled: !!instituicaoId,
  });

  // Professor-Turmas Query
  const { data: professorTurmas = [] } = useQuery({
    queryKey: ["professor_turma", instituicaoId],
    queryFn: async () => {
      if (!instituicaoId) return [];
      const { data: turmasData } = await supabase
        .from("turmas")
        .select("id")
        .eq("instituicao_id", instituicaoId);
      if (!turmasData || turmasData.length === 0) return [];

      const turmaIds = turmasData.map((t) => t.id);
      const { data } = await supabase
        .from("professor_turma")
        .select("professor_id, turma_id")
        .in("turma_id", turmaIds);
      return data || [];
    },
    enabled: !!instituicaoId,
  });

  useEffect(() => {
    if (!instituicaoId) return;

    const realtimeChannel = supabase
      .channel('escola-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'solicitacoes_vinculacao', filter: `instituicao_id=eq.${instituicaoId}` },
        () => {
          queryClient.invalidateQueries({ queryKey: ["solicitacoes", instituicaoId] });
          toast({ title: "Nova solicitação! 🔔", description: "Um novo pedido de vinculação foi recebido." });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'solicitacoes_vinculacao', filter: `instituicao_id=eq.${instituicaoId}` },
        () => { queryClient.invalidateQueries({ queryKey: ["solicitacoes", instituicaoId] }); }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'avisos', filter: `instituicao_id=eq.${instituicaoId}` },
        (payload) => {
          toast({ title: "Novo aviso publicado! 📢", description: (payload.new as any)?.titulo || "Um novo aviso foi criado." });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(realtimeChannel);
    };
  }, [instituicaoId, queryClient, toast]);

  const handleApprove = async (solId: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    const { data, error } = await supabase.rpc("approve_vinculacao", {
      p_solicitacao_id: solId, p_aprovador_id: session.user.id,
    });
    if (error || (data as any)?.error) {
      toast({ title: "Erro", description: (data as any)?.error || error?.message, variant: "destructive" });
      return;
    }
    toast({ title: "Aprovado! ✅" });
    queryClient.invalidateQueries({ queryKey: ["solicitacoes", instituicaoId] });
    queryClient.invalidateQueries({ queryKey: ["professores", instituicaoId] });
  };

  const handleReject = async (solId: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;
    await supabase.rpc("reject_vinculacao", {
      p_solicitacao_id: solId, p_aprovador_id: session.user.id,
    });
    toast({ title: "Rejeitado" });
    queryClient.invalidateQueries({ queryKey: ["solicitacoes", instituicaoId] });
  };

  const generatePin = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
  };

  const handleAddAluno = async () => {
    if (!newAluno.nome.trim() || !instituicaoId) return;
    setAddingAluno(true);
    const pin = newAluno.senha_pin || generatePin();

    const { error } = await supabase.from("alunos").insert({
      nome: newAluno.nome.trim(),
      instituicao_id: instituicaoId,
      turma_id: newAluno.turma_id || null,
      data_nascimento: newAluno.data_nascimento || null,
      senha_pin: pin,
    });

    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Aluno cadastrado! 🎉", description: `PIN: ${pin}` });
      setAddAlunoOpen(false);
      setNewAluno({ nome: "", data_nascimento: "", turma_id: "", senha_pin: "" });
      queryClient.invalidateQueries({ queryKey: ["alunos", instituicaoId] });
    }
    setAddingAluno(false);
  };

  const handleAddTurma = async () => {
    if (!newTurma.nome.trim() || !instituicaoId) return;
    setAddingTurma(true);
    const { error } = await supabase.from("turmas").insert({
      nome: newTurma.nome.trim(),
      instituicao_id: instituicaoId,
      turno: newTurma.turno as "MANHA" | "TARDE" | "INTEGRAL",
      faixa_etaria: newTurma.faixa_etaria || null,
    });
    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Turma criada! 🎉" });
      setAddTurmaOpen(false);
      setNewTurma({ nome: "", turno: "MANHA", faixa_etaria: "" });
      queryClient.invalidateQueries({ queryKey: ["turmas", instituicaoId] });
    }
    setAddingTurma(false);
  };

  const handleAssignProfessor = async () => {
    if (!assignData.professor_id || !assignData.turma_id) {
      toast({
        title: "Campos obrigatórios",
        description: "Selecione um professor e uma turma para vincular.",
        variant: "destructive"
      });
      return;
    }
    setAssigning(true);
    const { error } = await supabase.from("professor_turma").insert({
      professor_id: assignData.professor_id,
      turma_id: assignData.turma_id,
    });
    if (error) {
      if (error.code === "23505") {
        toast({ title: "Atenção", description: "Professor já está vinculado a esta turma.", variant: "destructive" });
      } else {
        toast({ title: "Erro", description: error.message, variant: "destructive" });
      }
    } else {
      toast({ title: "Professor vinculado! 🎉" });
      setAssignProfOpen(false);
      setAssignData({ professor_id: "", turma_id: "" });
      queryClient.invalidateQueries({ queryKey: ["professor_turma", instituicaoId] });
    }
    setAssigning(false);
  };

  const copyCode = () => {
    navigator.clipboard.writeText(instituicaoCodigo);
    toast({ title: "Código copiado! 📋" });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const pendentes = solicitacoes.filter((s) => s.status === "pendente");
  const getTurmaName = (turmaId: string) => turmas.find((t) => t.id === turmaId)?.nome || "—";

  // Filtered alunos
  const filteredAlunos = alunos.filter((a) => {
    const matchSearch = !alunoSearch || a.nome.toLowerCase().includes(alunoSearch.toLowerCase());
    const matchTurma = alunoTurmaFilter === "all" || (alunoTurmaFilter === "none" ? !a.turma_id : a.turma_id === alunoTurmaFilter);
    return matchSearch && matchTurma;
  });

  const exportCSV = (type: "alunos" | "turmas") => {
    let csv = "";
    if (type === "alunos") {
      csv = "Nome,Código,Turma,Data Nascimento,PIN\n" +
        alunos.map((a) => `"${a.nome}","${a.codigo || ""}","${getTurmaName(a.turma_id || "")}","${a.data_nascimento || ""}","${a.senha_pin || ""}"`).join("\n");
    } else {
      csv = "Nome,Turno,Faixa Etária,Ano Letivo\n" +
        turmas.map((t) => `"${t.nome}","${t.turno}","${t.faixa_etaria || ""}","${t.ano_letivo}"`).join("\n");
    }
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${type}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast({ title: `${type === "alunos" ? "Alunos" : "Turmas"} exportados! 📄` });
  };
  const getProfessorTurmaNames = (profId: string) => {
    const pts = professorTurmas.filter((pt) => pt.professor_id === profId);
    return pts.map((pt) => getTurmaName(pt.turma_id)).join(", ");
  };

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
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">Olá, {userName}! 🏫</h1>
          <div className="flex items-center gap-3 flex-wrap">
            <p className="text-muted-foreground">Código da escola:</p>
            <button onClick={copyCode} className="inline-flex items-center gap-2 bg-primary/10 text-primary font-mono font-bold px-4 py-1.5 rounded-full hover:bg-primary/20 transition-colors">
              {instituicaoCodigo} <Copy className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { icon: Users, label: "Alunos", count: alunos.length, gradient: "gradient-primary" },
            { icon: GraduationCap, label: "Turmas", count: turmas.length, gradient: "gradient-secondary" },
            { icon: BookOpen, label: "Professores", count: professores.length, gradient: "gradient-accent" },
            { icon: Bell, label: "Pendentes", count: pendentes.length, gradient: "gradient-coral" },
          ].map((stat) => (
            <StatsCard key={stat.label} {...stat} />
          ))}
        </motion.div>

        {/* Solicitações */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <KidCard>
            <KidCardHeader>
              <button onClick={() => setShowSolicitacoes(!showSolicitacoes)} className="flex items-center justify-between w-full">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-coral flex items-center justify-center">
                    <UserPlus className="w-5 h-5 text-primary-foreground" />
                  </div>
                  <KidCardTitle>
                    Solicitações de Vinculação
                    {pendentes.length > 0 && (
                      <span className="ml-2 bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded-full">{pendentes.length}</span>
                    )}
                  </KidCardTitle>
                </div>
                {showSolicitacoes ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
              </button>
            </KidCardHeader>
            {showSolicitacoes && (
              <KidCardContent>
                <SolicitacoesTable
                  solicitacoes={solicitacoes}
                  onApprove={handleApprove}
                  onReject={handleReject}
                />
              </KidCardContent>
            )}
          </KidCard>
        </motion.div>

        {/* Turmas + Alunos */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Turmas */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <KidCard>
              <KidCardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl gradient-secondary flex items-center justify-center">
                      <GraduationCap className="w-5 h-5 text-secondary-foreground" />
                    </div>
                    <KidCardTitle>Turmas</KidCardTitle>
                  </div>
                  <div className="flex gap-2">
                    <KidButton variant="ghost" size="sm" onClick={() => exportCSV("turmas")}><Download className="w-4 h-4" /></KidButton>
                    <Dialog open={addTurmaOpen} onOpenChange={setAddTurmaOpen}>
                      <DialogTrigger asChild>
                        <KidButton variant="soft" size="sm"><Plus className="w-4 h-4" /> Nova</KidButton>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle className="font-display">Nova Turma</DialogTitle></DialogHeader>
                        <div className="space-y-4 pt-4">
                          <div className="space-y-2">
                            <Label className="font-display font-bold">Nome da turma</Label>
                            <Input placeholder="Ex: Turma A - Manhã" value={newTurma.nome} onChange={(e) => setNewTurma({ ...newTurma, nome: e.target.value })} className="h-12 rounded-xl border-2" />
                          </div>
                          <div className="space-y-2">
                            <Label className="font-display font-bold">Turno</Label>
                            <Select value={newTurma.turno} onValueChange={(v) => setNewTurma({ ...newTurma, turno: v })}>
                              <SelectTrigger className="h-12 rounded-xl border-2"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="MANHA">Manhã</SelectItem>
                                <SelectItem value="TARDE">Tarde</SelectItem>
                                <SelectItem value="INTEGRAL">Integral</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className="font-display font-bold">Faixa etária</Label>
                            <Input placeholder="Ex: 4-5 anos" value={newTurma.faixa_etaria} onChange={(e) => setNewTurma({ ...newTurma, faixa_etaria: e.target.value })} className="h-12 rounded-xl border-2" />
                          </div>
                          <KidButton variant="primary" className="w-full" onClick={handleAddTurma} disabled={addingTurma}>
                            {addingTurma ? "Criando..." : "Criar Turma"}
                          </KidButton>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </KidCardHeader>
              <KidCardContent>
                <TurmasList turmas={turmas} alunos={alunos} onRefresh={() => queryClient.invalidateQueries({ queryKey: ["turmas", instituicaoId] })} />
              </KidCardContent>
            </KidCard>
          </motion.div>

          {/* Alunos */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <KidCard>
              <KidCardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
                      <Users className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <KidCardTitle>Alunos ({filteredAlunos.length})</KidCardTitle>
                  </div>
                  <div className="flex gap-2">
                    <KidButton variant="ghost" size="sm" onClick={() => exportCSV("alunos")}><Download className="w-4 h-4" /></KidButton>
                    <Dialog open={addAlunoOpen} onOpenChange={setAddAlunoOpen}>
                      <DialogTrigger asChild>
                        <KidButton variant="soft" size="sm"><Plus className="w-4 h-4" /> Novo</KidButton>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader><DialogTitle className="font-display">Cadastrar Aluno</DialogTitle></DialogHeader>
                        <div className="space-y-4 pt-4">
                          <div className="space-y-2">
                            <Label className="font-display font-bold">Nome do aluno</Label>
                            <Input placeholder="Nome completo" value={newAluno.nome} onChange={(e) => setNewAluno({ ...newAluno, nome: e.target.value })} className="h-12 rounded-xl border-2" />
                          </div>
                          <div className="space-y-2">
                            <Label className="font-display font-bold">Data de nascimento</Label>
                            <Input type="date" value={newAluno.data_nascimento} onChange={(e) => setNewAluno({ ...newAluno, data_nascimento: e.target.value })} className="h-12 rounded-xl border-2" />
                          </div>
                          <div className="space-y-2">
                            <Label className="font-display font-bold">Turma</Label>
                            <Select value={newAluno.turma_id} onValueChange={(v) => setNewAluno({ ...newAluno, turma_id: v })}>
                              <SelectTrigger className="h-12 rounded-xl border-2"><SelectValue placeholder="Selecione (opcional)" /></SelectTrigger>
                              <SelectContent>
                                {turmas.map((t) => (<SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label className="font-display font-bold">PIN de acesso (4 dígitos)</Label>
                            <Input placeholder="Ex: 1234 (gerado automaticamente)" value={newAluno.senha_pin} onChange={(e) => setNewAluno({ ...newAluno, senha_pin: e.target.value.replace(/\D/g, "").slice(0, 4) })} maxLength={4} className="h-12 rounded-xl border-2 font-mono text-center text-2xl tracking-widest" />
                          </div>
                          <p className="text-sm text-muted-foreground">Código ALU-XXXXXX gerado automaticamente. O PIN será usado para login simples do aluno.</p>
                          <KidButton variant="primary" className="w-full" onClick={handleAddAluno} disabled={addingAluno}>
                            {addingAluno ? "Cadastrando..." : "Cadastrar Aluno"}
                          </KidButton>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </KidCardHeader>
              <KidCardContent>
                <div className="flex gap-2 mb-3">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Buscar aluno..." value={alunoSearch} onChange={(e) => setAlunoSearch(e.target.value)} className="pl-9 h-10 rounded-xl border-2" />
                  </div>
                  <Select value={alunoTurmaFilter} onValueChange={setAlunoTurmaFilter}>
                    <SelectTrigger className="w-40 h-10 rounded-xl border-2"><Filter className="w-4 h-4 mr-1" /><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Todas turmas</SelectItem>
                      <SelectItem value="none">Sem turma</SelectItem>
                      {turmas.map((t) => (<SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>))}
                    </SelectContent>
                  </Select>
                </div>
                <AlunosList alunos={filteredAlunos} turmas={turmas} showPin onRefresh={() => queryClient.invalidateQueries({ queryKey: ["alunos", instituicaoId] })} />
              </KidCardContent>
            </KidCard>
          </motion.div>
        </div>

        {/* Relatórios de Desempenho */}
        {turmas.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
            <KidCard>
              <KidCardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-secondary flex items-center justify-center">
                    <BarChart3 className="w-5 h-5 text-secondary-foreground" />
                  </div>
                  <KidCardTitle>Relatórios de Desempenho</KidCardTitle>
                </div>
              </KidCardHeader>
              <KidCardContent>
                <div className="grid md:grid-cols-2 gap-6">
                  {turmas.map(t => (
                    <DesempenhoTurmaChart key={t.id} turmaId={t.id} turmaNome={t.nome} />
                  ))}
                </div>
              </KidCardContent>
            </KidCard>
          </motion.div>
        )}

        {/* Professores */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
          <KidCard>
            <KidCardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl gradient-accent flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-accent-foreground" />
                  </div>
                  <KidCardTitle>Professores Vinculados</KidCardTitle>
                </div>
                <Dialog open={assignProfOpen} onOpenChange={setAssignProfOpen}>
                  <DialogTrigger asChild>
                    <KidButton variant="soft" size="sm" disabled={professores.length === 0 || turmas.length === 0}>
                      <Link2 className="w-4 h-4" /> Atribuir Turma
                    </KidButton>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader><DialogTitle className="font-display">Atribuir Professor a Turma</DialogTitle></DialogHeader>
                    <div className="space-y-4 pt-4">
                      <div className="space-y-2">
                        <Label className="font-display font-bold">Professor</Label>
                        <Select value={assignData.professor_id} onValueChange={(v) => setAssignData({ ...assignData, professor_id: v })}>
                          <SelectTrigger className="h-12 rounded-xl border-2"><SelectValue placeholder="Selecione um professor" /></SelectTrigger>
                          <SelectContent>
                            {professores.length === 0 ? (
                              <div className="p-2 text-sm text-muted-foreground">Nenhum professor cadastrado</div>
                            ) : (
                              professores.map((p) => (<SelectItem key={p.id} value={p.id}>{p.nome}</SelectItem>))
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="font-display font-bold">Turma</Label>
                        <Select value={assignData.turma_id} onValueChange={(v) => setAssignData({ ...assignData, turma_id: v })}>
                          <SelectTrigger className="h-12 rounded-xl border-2"><SelectValue placeholder="Selecione uma turma" /></SelectTrigger>
                          <SelectContent>
                            {turmas.map((t) => (<SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>))}
                          </SelectContent>
                        </Select>
                      </div>
                      <KidButton variant="primary" className="w-full" onClick={handleAssignProfessor} disabled={assigning}>
                        {assigning ? "Vinculando..." : "Vincular Professor"}
                      </KidButton>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </KidCardHeader>
            <KidCardContent>
              <ProfessoresList
                professores={professores}
                getProfessorTurmaNames={getProfessorTurmaNames}
              />
            </KidCardContent>
          </KidCard>
        </motion.div>
      </main>
    </div>
  );
};

export default DashboardEscola;

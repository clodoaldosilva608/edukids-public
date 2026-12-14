import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Bell, Plus, Megaphone, ArrowLeft, Star, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard, KidCardContent, KidCardHeader, KidCardTitle } from "@/components/ui/kid-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Aviso {
  id: string;
  titulo: string;
  conteudo: string;
  importante: boolean;
  created_at: string;
  autor_id: string;
  turma_id: string | null;
  autor_nome?: string;
  turma_nome?: string;
}

interface Turma {
  id: string;
  nome: string;
}

const Avisos = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [loading, setLoading] = useState(true);
  const [userRole, setUserRole] = useState("");
  const [userId, setUserId] = useState("");
  const [instituicaoId, setInstituicaoId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [newAviso, setNewAviso] = useState({ titulo: "", conteudo: "", turma_id: "all", importante: false });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) { navigate("/auth"); return; }

      setUserId(session.user.id);

      const { data: profile } = await supabase
        .from("profiles")
        .select("role, instituicao_id")
        .eq("id", session.user.id)
        .single();

      let instId = profile?.instituicao_id;
      if (!instId) {
        const { checkIsMaster } = await import("@/hooks/useMasterCheck");
        const isMaster = await checkIsMaster(session.user.email);
        if (isMaster) {
          const { data: firstInst } = await supabase.from("instituicoes").select("id").limit(1).single();
          instId = firstInst?.id || null;
        }
      }
      if (!instId) { navigate("/dashboard"); return; }

      setUserRole(profile?.role || "DIRETORIA");
      setInstituicaoId(instId);

      const { data: turmasData } = await supabase
        .from("turmas")
        .select("id, nome")
        .eq("instituicao_id", instId)
        .eq("ativo", true)
        .order("nome");
      if (turmasData) setTurmas(turmasData);

      await fetchAvisos(instId);
      setLoading(false);
    };
    init();
  }, [navigate]);

  const fetchAvisos = async (instId: string) => {
    const { data } = await supabase
      .from("avisos")
      .select("*")
      .eq("instituicao_id", instId)
      .order("created_at", { ascending: false });

    if (data && data.length > 0) {
      const autorIds = [...new Set(data.map(a => a.autor_id))];
      const { data: profiles } = await supabase.from("profiles").select("id, nome").in("id", autorIds);
      const profileMap = new Map(profiles?.map(p => [p.id, p.nome]) || []);

      const turmaIds = [...new Set(data.filter(a => a.turma_id).map(a => a.turma_id!))];
      let turmaMap = new Map<string, string>();
      if (turmaIds.length > 0) {
        const { data: turmasData } = await supabase.from("turmas").select("id, nome").in("id", turmaIds);
        turmaMap = new Map(turmasData?.map(t => [t.id, t.nome]) || []);
      }

      setAvisos(data.map(a => ({
        ...a,
        autor_nome: profileMap.get(a.autor_id) || "Desconhecido",
        turma_nome: a.turma_id ? turmaMap.get(a.turma_id) : undefined,
      })));
    } else {
      setAvisos([]);
    }
  };

  const handleCreate = async () => {
    if (!newAviso.titulo.trim() || !newAviso.conteudo.trim() || !instituicaoId) return;
    setCreating(true);
    const { error } = await supabase.from("avisos").insert({
      titulo: newAviso.titulo.trim(),
      conteudo: newAviso.conteudo.trim(),
      instituicao_id: instituicaoId,
      autor_id: userId,
      turma_id: newAviso.turma_id === "all" ? null : newAviso.turma_id,
      importante: newAviso.importante,
    });
    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Aviso publicado! 📢" });
      setCreateOpen(false);
      setNewAviso({ titulo: "", conteudo: "", turma_id: "all", importante: false });
      fetchAvisos(instituicaoId);
    }
    setCreating(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("avisos").delete().eq("id", id);
    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Aviso removido!" });
      if (instituicaoId) fetchAvisos(instituicaoId);
    }
  };

  const canCreate = userRole === "DIRETORIA" || userRole === "PROFESSOR";

  if (loading) {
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
          <div className="flex items-center gap-3">
            <KidButton variant="ghost" size="icon" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-5 h-5" />
            </KidButton>
            <EduKidsLogo size="sm" />
          </div>
          {canCreate && (
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <KidButton variant="primary" size="sm"><Plus className="w-4 h-4" /> Novo Aviso</KidButton>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle className="font-display">Novo Aviso</DialogTitle></DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label className="font-display font-bold">Título</Label>
                    <Input placeholder="Título do aviso" value={newAviso.titulo} onChange={(e) => setNewAviso({ ...newAviso, titulo: e.target.value })} className="h-12 rounded-xl border-2" />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-display font-bold">Conteúdo</Label>
                    <Textarea placeholder="Escreva o aviso..." value={newAviso.conteudo} onChange={(e) => setNewAviso({ ...newAviso, conteudo: e.target.value })} className="rounded-xl border-2 min-h-[120px]" />
                  </div>
                  <div className="space-y-2">
                    <Label className="font-display font-bold">Destinatários</Label>
                    <Select value={newAviso.turma_id} onValueChange={(v) => setNewAviso({ ...newAviso, turma_id: v })}>
                      <SelectTrigger className="h-12 rounded-xl border-2"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">Toda a escola</SelectItem>
                        {turmas.map(t => (<SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </div>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={newAviso.importante} onChange={(e) => setNewAviso({ ...newAviso, importante: e.target.checked })} className="w-5 h-5 rounded accent-primary" />
                    <span className="font-display font-bold text-sm">Marcar como importante ⭐</span>
                  </label>
                  <KidButton variant="primary" className="w-full" onClick={handleCreate} isLoading={creating} loadingText="Publicando...">Publicar Aviso</KidButton>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-display text-2xl font-bold text-foreground mb-1">Avisos e Comunicados 📢</h1>
          <p className="text-muted-foreground text-sm">Fique por dentro de tudo que acontece na escola</p>
        </motion.div>

        {avisos.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
            <Megaphone className="w-16 h-16 mx-auto text-muted-foreground/30 mb-4" />
            <p className="text-muted-foreground">Nenhum aviso publicado ainda.</p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {avisos.map((aviso, i) => (
              <motion.div key={aviso.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <KidCard className={aviso.importante ? "border-2 border-primary/30 bg-primary/5" : ""}>
                  <KidCardContent className="p-5">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${aviso.importante ? "gradient-coral" : "gradient-secondary"}`}>
                        {aviso.importante ? <Star className="w-5 h-5 text-primary-foreground" /> : <Bell className="w-5 h-5 text-secondary-foreground" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-display font-bold text-foreground">{aviso.titulo}</h3>
                          {aviso.importante && <span className="text-xs bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full">Importante</span>}
                        </div>
                        <p className="text-sm text-foreground/80 whitespace-pre-wrap mb-2">{aviso.conteudo}</p>
                        <div className="flex items-center gap-3 text-xs text-muted-foreground">
                          <span>Por {aviso.autor_nome}</span>
                          <span>•</span>
                          <span>{format(new Date(aviso.created_at), "dd 'de' MMM, HH:mm", { locale: ptBR })}</span>
                          {aviso.turma_nome && (
                            <>
                              <span>•</span>
                              <span className="bg-muted px-2 py-0.5 rounded-full">{aviso.turma_nome}</span>
                            </>
                          )}
                        </div>
                      </div>
                      {(userRole === "DIRETORIA" || aviso.autor_id === userId) && (
                        <button onClick={() => handleDelete(aviso.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors shrink-0">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </KidCardContent>
                </KidCard>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default Avisos;

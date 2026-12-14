import React, { useEffect, useState } from "react";
import { Target, Plus, Save, CheckCircle2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard, KidCardContent, KidCardHeader, KidCardTitle } from "@/components/ui/kid-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

interface Meta {
  id: string;
  aluno_id: string;
  turma_id: string;
  titulo: string;
  descricao: string | null;
  progresso: number;
  concluida: boolean;
}

interface Aluno {
  id: string;
  nome: string;
  turma_id: string | null;
}

interface Turma {
  id: string;
  nome: string;
}

interface MetasAprendizagemProps {
  alunos: Aluno[];
  turmas: Turma[];
  instituicaoId: string;
}

export const MetasAprendizagem = ({ alunos, turmas, instituicaoId }: MetasAprendizagemProps) => {
  const { toast } = useToast();
  const [metas, setMetas] = useState<Meta[]>([]);
  const [selectedAluno, setSelectedAluno] = useState<string>("");
  const [addOpen, setAddOpen] = useState(false);
  const [newMeta, setNewMeta] = useState({ titulo: "", descricao: "", aluno_id: "", turma_id: "" });
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);

  const loadMetas = async (alunoId?: string) => {
    let query = supabase
      .from("metas_aprendizagem")
      .select("id, aluno_id, turma_id, titulo, descricao, progresso, concluida")
      .order("created_at", { ascending: false });

    if (alunoId) {
      query = query.eq("aluno_id", alunoId);
    } else {
      const turmaIds = turmas.map(t => t.id);
      if (turmaIds.length > 0) {
        query = query.in("turma_id", turmaIds);
      }
    }

    const { data } = await query;
    if (data) setMetas(data);
  };

  useEffect(() => {
    loadMetas(selectedAluno || undefined);
  }, [selectedAluno, turmas]);

  const handleAdd = async () => {
    if (!newMeta.titulo.trim() || !newMeta.aluno_id) return;
    setAdding(true);
    const aluno = alunos.find(a => a.id === newMeta.aluno_id);
    const turmaId = newMeta.turma_id || aluno?.turma_id;
    if (!turmaId) {
      toast({ title: "Erro", description: "Aluno sem turma atribuída", variant: "destructive" });
      setAdding(false);
      return;
    }

    const { data: { session } } = await supabase.auth.getSession();
    const { error } = await supabase.from("metas_aprendizagem").insert({
      aluno_id: newMeta.aluno_id,
      turma_id: turmaId,
      titulo: newMeta.titulo.trim(),
      descricao: newMeta.descricao.trim() || null,
      created_by: session?.user.id || null,
    });

    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Meta criada! 🎯" });
      setAddOpen(false);
      setNewMeta({ titulo: "", descricao: "", aluno_id: "", turma_id: "" });
      loadMetas(selectedAluno || undefined);
    }
    setAdding(false);
  };

  const updateProgresso = async (meta: Meta, progresso: number) => {
    setSaving(meta.id);
    const concluida = progresso >= 100;
    const wasConcluida = meta.concluida;
    await supabase.from("metas_aprendizagem").update({
      progresso,
      concluida,
      updated_at: new Date().toISOString(),
    }).eq("id", meta.id);
    setMetas(prev => prev.map(m => m.id === meta.id ? { ...m, progresso, concluida } : m));

    // Notify responsaveis when meta is completed
    if (concluida && !wasConcluida) {
      try {
        await supabase.functions.invoke("notify-responsaveis", {
          body: {
            type: "meta_concluida",
            aluno_id: meta.aluno_id,
            titulo: meta.titulo,
            descricao: meta.descricao,
          },
        });
        toast({ title: "Responsáveis notificados! 📬" });
      } catch (e) {
        console.error("Notification error:", e);
      }
    }
    setSaving(null);
  };

  return (
    <KidCard>
      <KidCardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-secondary flex items-center justify-center">
              <Target className="w-5 h-5 text-secondary-foreground" />
            </div>
            <KidCardTitle>Metas de Aprendizagem</KidCardTitle>
          </div>
          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <KidButton variant="soft" size="sm"><Plus className="w-4 h-4" /> Nova</KidButton>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle className="font-display">Nova Meta</DialogTitle></DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label className="font-display font-bold">Aluno</Label>
                  <Select value={newMeta.aluno_id} onValueChange={(v) => setNewMeta({ ...newMeta, aluno_id: v })}>
                    <SelectTrigger className="h-12 rounded-xl border-2"><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>
                      {alunos.map(a => <SelectItem key={a.id} value={a.id}>{a.nome}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label className="font-display font-bold">Título da meta</Label>
                  <Input placeholder="Ex: Ler 5 livros este mês" value={newMeta.titulo} onChange={(e) => setNewMeta({ ...newMeta, titulo: e.target.value })} className="h-12 rounded-xl border-2" />
                </div>
                <div className="space-y-2">
                  <Label className="font-display font-bold">Descrição (opcional)</Label>
                  <Input placeholder="Detalhes..." value={newMeta.descricao} onChange={(e) => setNewMeta({ ...newMeta, descricao: e.target.value })} className="h-12 rounded-xl border-2" />
                </div>
                <KidButton variant="primary" className="w-full" onClick={handleAdd} isLoading={adding} loadingText="Criando...">Criar Meta</KidButton>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </KidCardHeader>
      <KidCardContent>
        <div className="mb-3">
          <Select value={selectedAluno} onValueChange={setSelectedAluno}>
            <SelectTrigger className="h-10 rounded-xl border-2"><SelectValue placeholder="Filtrar por aluno..." /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os alunos</SelectItem>
              {alunos.map(a => <SelectItem key={a.id} value={a.id}>{a.nome}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {metas.length === 0 ? (
          <p className="text-muted-foreground text-center py-6 text-sm">Nenhuma meta cadastrada.</p>
        ) : (
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {metas.map(m => {
              const alunoNome = alunos.find(a => a.id === m.aluno_id)?.nome || "Aluno";
              return (
                <div key={m.id} className="p-3 rounded-xl bg-muted/50 space-y-2">
                  <div className="flex items-start gap-2">
                    {m.concluida ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                    ) : (
                      <Target className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-bold ${m.concluida ? "line-through text-muted-foreground" : "text-foreground"}`}>{m.titulo}</p>
                      <p className="text-xs text-muted-foreground">{alunoNome}</p>
                      {m.descricao && <p className="text-xs text-muted-foreground mt-0.5">{m.descricao}</p>}
                    </div>
                    <span className="text-xs font-bold text-primary shrink-0">{m.progresso}%</span>
                  </div>
                  <Progress value={m.progresso} className="h-2" />
                  <Slider
                    value={[m.progresso]}
                    max={100}
                    step={5}
                    onValueCommit={(val) => updateProgresso(m, val[0])}
                    className="pt-1"
                  />
                </div>
              );
            })}
          </div>
        )}
      </KidCardContent>
    </KidCard>
  );
};

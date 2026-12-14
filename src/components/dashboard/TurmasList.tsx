import React, { useState } from "react";
import { GraduationCap, Pencil, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KidButton } from "@/components/ui/kid-button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Turma {
  id: string;
  nome: string;
  turno: string;
  faixa_etaria: string | null;
}

interface Aluno {
  turma_id: string | null;
}

interface TurmasListProps {
  turmas: Turma[];
  alunos: Aluno[];
  onRefresh?: () => void;
}

export const TurmasList = ({ turmas, alunos, onRefresh }: TurmasListProps) => {
  const { toast } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [editTurma, setEditTurma] = useState<Turma | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  if (turmas.length === 0) {
    return <p className="text-muted-foreground text-center py-6">Nenhuma turma criada.</p>;
  }

  const handleEdit = (t: Turma) => {
    setEditTurma({ ...t });
    setEditOpen(true);
  };

  const handleSave = async () => {
    if (!editTurma) return;
    setSaving(true);
    const { error } = await supabase.from("turmas").update({
      nome: editTurma.nome,
      turno: editTurma.turno as "MANHA" | "TARDE" | "INTEGRAL",
      faixa_etaria: editTurma.faixa_etaria || null,
    }).eq("id", editTurma.id);
    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Turma atualizada! ✅" });
      setEditOpen(false);
      onRefresh?.();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    const alunoCount = alunos.filter(a => a.turma_id === id).length;
    if (alunoCount > 0) {
      toast({ title: "Atenção", description: `Existem ${alunoCount} alunos nesta turma. Mova-os antes de excluir.`, variant: "destructive" });
      setDeleteId(null);
      return;
    }
    const { error } = await supabase.from("turmas").update({ ativo: false }).eq("id", id);
    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Turma removida!" });
      onRefresh?.();
    }
    setDeleteId(null);
  };

  return (
    <>
      <div className="space-y-2">
        {turmas.map((t) => (
          <div key={t.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 group">
            <div className="w-8 h-8 rounded-lg gradient-secondary flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-secondary-foreground" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-foreground text-sm">{t.nome}</p>
              <p className="text-xs text-muted-foreground">
                {t.turno === "MANHA" ? "Manhã" : t.turno === "TARDE" ? "Tarde" : "Integral"}
                {t.faixa_etaria && ` • ${t.faixa_etaria}`}
              </p>
            </div>
            <span className="text-xs text-muted-foreground mr-2">
              {alunos.filter((a) => a.turma_id === t.id).length} alunos
            </span>
            <div className="flex gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              <button onClick={() => handleEdit(t)} className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors">
                <Pencil className="w-3.5 h-3.5" />
              </button>
              {deleteId === t.id ? (
                <div className="flex gap-1">
                  <button onClick={() => handleDelete(t.id)} className="p-1.5 rounded-lg bg-destructive/10 text-destructive text-xs font-bold">Sim</button>
                  <button onClick={() => setDeleteId(null)} className="p-1.5 rounded-lg bg-muted text-muted-foreground text-xs">Não</button>
                </div>
              ) : (
                <button onClick={() => setDeleteId(t.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle className="font-display">Editar Turma</DialogTitle></DialogHeader>
          {editTurma && (
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label className="font-display font-bold">Nome</Label>
                <Input value={editTurma.nome} onChange={(e) => setEditTurma({ ...editTurma, nome: e.target.value })} className="h-12 rounded-xl border-2" />
              </div>
              <div className="space-y-2">
                <Label className="font-display font-bold">Turno</Label>
                <Select value={editTurma.turno} onValueChange={(v) => setEditTurma({ ...editTurma, turno: v })}>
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
                <Input value={editTurma.faixa_etaria || ""} onChange={(e) => setEditTurma({ ...editTurma, faixa_etaria: e.target.value })} className="h-12 rounded-xl border-2" />
              </div>
              <KidButton variant="primary" className="w-full" onClick={handleSave} isLoading={saving} loadingText="Salvando...">Salvar</KidButton>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

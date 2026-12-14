import React, { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Copy, Pencil, Trash2, ChevronLeft, ChevronRight, FileBarChart } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KidButton } from "@/components/ui/kid-button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Aluno {
  id: string;
  nome: string;
  codigo: string | null;
  turma_id: string | null;
  data_nascimento?: string | null;
  senha_pin?: string | null;
}

interface Turma {
  id: string;
  nome: string;
}

interface AlunosListProps {
  alunos: Aluno[];
  turmas?: Turma[];
  showPin?: boolean;
  gradientClass?: string;
  onRefresh?: () => void;
  pageSize?: number;
  showReportLink?: boolean;
}

export const AlunosList = ({
  alunos,
  turmas = [],
  showPin = false,
  gradientClass = "gradient-primary",
  onRefresh,
  pageSize = 15,
  showReportLink = false,
}: AlunosListProps) => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);
  const [editAluno, setEditAluno] = useState<Aluno | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(0);

  const totalPages = Math.max(1, Math.ceil(alunos.length / pageSize));
  const paginatedAlunos = useMemo(() => {
    const start = currentPage * pageSize;
    return alunos.slice(start, start + pageSize);
  }, [alunos, currentPage, pageSize]);

  // Reset page when alunos list changes
  React.useEffect(() => {
    setCurrentPage(0);
  }, [alunos.length]);

  if (alunos.length === 0) {
    return <p className="text-muted-foreground text-center py-6">Nenhum aluno encontrado.</p>;
  }

  const handleEdit = (a: Aluno) => {
    setEditAluno({ ...a });
    setEditOpen(true);
  };

  const handleSave = async () => {
    if (!editAluno) return;
    setSaving(true);
    const { error } = await supabase.from("alunos").update({
      nome: editAluno.nome,
      turma_id: editAluno.turma_id || null,
      data_nascimento: editAluno.data_nascimento || null,
      senha_pin: editAluno.senha_pin || null,
    }).eq("id", editAluno.id);
    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Aluno atualizado! ✅" });
      setEditOpen(false);
      onRefresh?.();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("alunos").update({ ativo: false }).eq("id", id);
    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Aluno removido!" });
      onRefresh?.();
    }
    setDeleteId(null);
  };

  return (
    <>
      <div className="space-y-2 max-h-[28rem] overflow-y-auto">
        {paginatedAlunos.map((a) => (
          <div key={a.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 group">
            <div className={`w-10 h-10 rounded-full ${gradientClass} flex items-center justify-center text-primary-foreground font-bold text-sm`}>
              {a.nome.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-foreground text-sm truncate">{a.nome}</p>
              <p className="text-xs text-muted-foreground font-mono">
                {a.codigo || "—"} {showPin && a.senha_pin && `• PIN: ${a.senha_pin}`}
              </p>
            </div>
            <div className="flex gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
              {showReportLink && (
                <button onClick={() => navigate(`/relatorio/${a.id}`)} className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors" title="Ver relatório">
                  <FileBarChart className="w-3.5 h-3.5" />
                </button>
              )}
              <button onClick={() => handleEdit(a)} className="p-1.5 rounded-lg hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors">
                <Pencil className="w-3.5 h-3.5" />
              </button>
              {deleteId === a.id ? (
                <div className="flex gap-1">
                  <button onClick={() => handleDelete(a.id)} className="p-1.5 rounded-lg bg-destructive/10 text-destructive text-xs font-bold">Sim</button>
                  <button onClick={() => setDeleteId(null)} className="p-1.5 rounded-lg bg-muted text-muted-foreground text-xs">Não</button>
                </div>
              ) : (
                <button onClick={() => setDeleteId(a.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            {a.codigo && (
              <button
                onClick={() => {
                  navigator.clipboard.writeText(showPin ? `${a.codigo} / PIN: ${a.senha_pin || "—"}` : a.codigo!);
                  toast({ title: "Dados copiados!" });
                }}
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Copy className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-3 border-t border-border mt-3">
          <span className="text-xs text-muted-foreground">
            {currentPage * pageSize + 1}–{Math.min((currentPage + 1) * pageSize, alunos.length)} de {alunos.length}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
              disabled={currentPage === 0}
              className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i)}
                className={`w-7 h-7 rounded-lg text-xs font-bold transition-colors ${
                  i === currentPage
                    ? "bg-primary text-primary-foreground"
                    : "hover:bg-muted text-muted-foreground"
                }`}
              >
                {i + 1}
              </button>
            )).slice(
              Math.max(0, currentPage - 2),
              Math.min(totalPages, currentPage + 3)
            )}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={currentPage === totalPages - 1}
              className="p-1.5 rounded-lg hover:bg-muted disabled:opacity-30 disabled:cursor-not-allowed text-muted-foreground hover:text-foreground transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle className="font-display">Editar Aluno</DialogTitle></DialogHeader>
          {editAluno && (
            <div className="space-y-4 pt-4">
              <div className="space-y-2">
                <Label className="font-display font-bold">Nome</Label>
                <Input value={editAluno.nome} onChange={(e) => setEditAluno({ ...editAluno, nome: e.target.value })} className="h-12 rounded-xl border-2" />
              </div>
              <div className="space-y-2">
                <Label className="font-display font-bold">Data de nascimento</Label>
                <Input type="date" value={editAluno.data_nascimento || ""} onChange={(e) => setEditAluno({ ...editAluno, data_nascimento: e.target.value })} className="h-12 rounded-xl border-2" />
              </div>
              {turmas.length > 0 && (
                <div className="space-y-2">
                  <Label className="font-display font-bold">Turma</Label>
                  <Select value={editAluno.turma_id || "none"} onValueChange={(v) => setEditAluno({ ...editAluno, turma_id: v === "none" ? null : v })}>
                    <SelectTrigger className="h-12 rounded-xl border-2"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Sem turma</SelectItem>
                      {turmas.map((t) => (<SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div className="space-y-2">
                <Label className="font-display font-bold">PIN</Label>
                <Input value={editAluno.senha_pin || ""} onChange={(e) => setEditAluno({ ...editAluno, senha_pin: e.target.value.replace(/\D/g, "").slice(0, 4) })} maxLength={4} className="h-12 rounded-xl border-2 font-mono text-center text-2xl tracking-widest" />
              </div>
              <KidButton variant="primary" className="w-full" onClick={handleSave} isLoading={saving} loadingText="Salvando...">Salvar</KidButton>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

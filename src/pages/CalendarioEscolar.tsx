import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, Pencil, Trash2, Filter } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard, KidCardContent } from "@/components/ui/kid-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { NotificationPanel } from "@/components/dashboard/NotificationPanel";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, addMonths, subMonths } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Evento {
  id: string;
  titulo: string;
  descricao: string | null;
  tipo: string;
  data_inicio: string;
  data_fim: string | null;
  cor: string;
}

const TIPO_CORES: Record<string, string> = {
  prova: "#ef4444",
  feriado: "#22c55e",
  evento: "#6366f1",
  reuniao: "#f59e0b",
};

const TIPO_LABELS: Record<string, string> = {
  prova: "Prova",
  feriado: "Feriado",
  evento: "Evento",
  reuniao: "Reunião",
};

const EMPTY_FORM = { titulo: "", descricao: "", tipo: "evento", data_inicio: "", data_fim: "" };

const CalendarioEscolar = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [loading, setLoading] = useState(true);
  const [instituicaoId, setInstituicaoId] = useState<string | null>(null);
  const [canCreate, setCanCreate] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeFilters, setActiveFilters] = useState<Set<string>>(new Set(["prova", "feriado", "evento", "reuniao"]));

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) { navigate("/auth"); return; }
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
      setInstituicaoId(instId);
      setCanCreate(profile?.role === "DIRETORIA" || profile?.role === "PROFESSOR");
      setLoading(false);
    };
    init();
  }, [navigate]);

  const fetchEventos = async () => {
    if (!instituicaoId) return;
    const { data } = await supabase
      .from("eventos_escolares")
      .select("*")
      .eq("instituicao_id", instituicaoId)
      .order("data_inicio", { ascending: true });
    if (data) setEventos(data as Evento[]);
  };

  useEffect(() => { fetchEventos(); }, [instituicaoId, currentMonth]);

  const handleSave = async () => {
    if (!formData.titulo || !formData.data_inicio || !instituicaoId) return;
    setSaving(true);
    const { data: { session } } = await supabase.auth.getSession();
    const payload = {
      instituicao_id: instituicaoId,
      titulo: formData.titulo,
      descricao: formData.descricao || null,
      tipo: formData.tipo,
      data_inicio: formData.data_inicio,
      data_fim: formData.data_fim || null,
      cor: TIPO_CORES[formData.tipo] || "#6366f1",
      created_by: session?.user?.id,
    };

    let error;
    if (editingId) {
      ({ error } = await supabase.from("eventos_escolares").update(payload).eq("id", editingId));
    } else {
      ({ error } = await supabase.from("eventos_escolares").insert(payload));
    }
    setSaving(false);
    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    } else {
      toast({ title: editingId ? "Evento atualizado! ✏️" : "Evento criado! 📅" });
      setAddOpen(false);
      setEditOpen(false);
      setEditingId(null);
      setFormData(EMPTY_FORM);
      fetchEventos();
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("eventos_escolares").delete().eq("id", id);
    if (error) {
      toast({ title: "Erro ao deletar", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Evento removido 🗑️" });
      fetchEventos();
    }
  };

  const openEdit = (ev: Evento) => {
    setEditingId(ev.id);
    setFormData({
      titulo: ev.titulo,
      descricao: ev.descricao || "",
      tipo: ev.tipo,
      data_inicio: ev.data_inicio,
      data_fim: ev.data_fim || "",
    });
    setEditOpen(true);
  };

  const toggleFilter = (tipo: string) => {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      if (next.has(tipo)) next.delete(tipo);
      else next.add(tipo);
      return next;
    });
  };

  const filteredEventos = eventos.filter((e) => activeFilters.has(e.tipo));

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
  const startPad = getDay(monthStart);

  const getEventsForDay = (day: Date) =>
    filteredEventos.filter((e) => {
      const start = new Date(e.data_inicio);
      const end = e.data_fim ? new Date(e.data_fim) : start;
      return day >= start && day <= end;
    });

  const EventForm = () => (
    <div className="space-y-3">
      <div><Label>Título</Label><Input value={formData.titulo} onChange={(e) => setFormData({ ...formData, titulo: e.target.value })} /></div>
      <div><Label>Descrição</Label><Input value={formData.descricao} onChange={(e) => setFormData({ ...formData, descricao: e.target.value })} /></div>
      <div>
        <Label>Tipo</Label>
        <Select value={formData.tipo} onValueChange={(v) => setFormData({ ...formData, tipo: v })}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="evento">Evento</SelectItem>
            <SelectItem value="prova">Prova</SelectItem>
            <SelectItem value="feriado">Feriado</SelectItem>
            <SelectItem value="reuniao">Reunião</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div><Label>Data Início</Label><Input type="date" value={formData.data_inicio} onChange={(e) => setFormData({ ...formData, data_inicio: e.target.value })} /></div>
        <div><Label>Data Fim (opc.)</Label><Input type="date" value={formData.data_fim} onChange={(e) => setFormData({ ...formData, data_fim: e.target.value })} /></div>
      </div>
      <KidButton className="w-full" onClick={handleSave} disabled={saving}>
        {saving ? "Salvando..." : editingId ? "Salvar Alterações" : "Criar Evento"}
      </KidButton>
    </div>
  );

  if (loading) return <div className="min-h-screen flex items-center justify-center"><p>Carregando...</p></div>;

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b shadow-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <EduKidsLogo size="sm" />
            <h1 className="font-display text-lg font-bold text-foreground">Calendário Escolar</h1>
          </div>
          <div className="flex items-center gap-2">
            {instituicaoId && <NotificationPanel instituicaoId={instituicaoId} />}
            <KidButton variant="ghost" size="sm" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline">Voltar</span>
            </KidButton>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Month nav + add */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <KidButton variant="outline" size="sm" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>{"←"}</KidButton>
              <h2 className="text-lg font-bold capitalize">
                {format(currentMonth, "MMMM yyyy", { locale: ptBR })}
              </h2>
              <KidButton variant="outline" size="sm" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>{"→"}</KidButton>
            </div>
            {canCreate && (
              <Dialog open={addOpen} onOpenChange={(o) => { setAddOpen(o); if (o) { setEditingId(null); setFormData(EMPTY_FORM); } }}>
                <DialogTrigger asChild>
                  <KidButton size="sm"><Plus className="w-4 h-4" /> Novo Evento</KidButton>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Novo Evento</DialogTitle></DialogHeader>
                  <EventForm />
                </DialogContent>
              </Dialog>
            )}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <Filter className="w-4 h-4 text-muted-foreground" />
            {Object.entries(TIPO_LABELS).map(([key, label]) => {
              const active = activeFilters.has(key);
              return (
                <button
                  key={key}
                  onClick={() => toggleFilter(key)}
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-all ${
                    active
                      ? "border-transparent text-white shadow-sm"
                      : "border-border bg-card text-muted-foreground opacity-60"
                  }`}
                  style={active ? { backgroundColor: TIPO_CORES[key] } : undefined}
                >
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: TIPO_CORES[key] }} />
                  {label}
                </button>
              );
            })}
          </div>

          {/* Calendar grid */}
          <KidCard>
            <KidCardContent>
              <div className="grid grid-cols-7 gap-px">
                {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((d) => (
                  <div key={d} className="text-center text-xs font-semibold text-muted-foreground py-2">{d}</div>
                ))}
                {Array.from({ length: startPad }).map((_, i) => (
                  <div key={`pad-${i}`} className="min-h-[80px]" />
                ))}
                {days.map((day) => {
                  const dayEvents = getEventsForDay(day);
                  const isToday = isSameDay(day, new Date());
                  return (
                    <div
                      key={day.toISOString()}
                      className={`min-h-[80px] border rounded-lg p-1 ${
                        isToday ? "bg-primary/10 border-primary" : "border-border"
                      }`}
                    >
                      <span className={`text-xs font-medium ${isToday ? "text-primary font-bold" : "text-foreground"}`}>
                        {format(day, "d")}
                      </span>
                      <div className="space-y-0.5 mt-0.5">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <div
                            key={ev.id}
                            className="text-[10px] px-1 py-0.5 rounded truncate text-white cursor-pointer hover:opacity-80"
                            style={{ backgroundColor: ev.cor || "#6366f1" }}
                            title={`${ev.titulo} — clique para editar`}
                            onClick={() => canCreate && openEdit(ev)}
                          >
                            {ev.titulo}
                          </div>
                        ))}
                        {dayEvents.length > 2 && (
                          <span className="text-[10px] text-muted-foreground">+{dayEvents.length - 2}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </KidCardContent>
          </KidCard>

          {/* Upcoming events list */}
          <div className="mt-6">
            <h3 className="font-semibold text-foreground mb-3">Próximos Eventos</h3>
            <div className="space-y-2">
              {filteredEventos
                .filter((e) => new Date(e.data_inicio) >= new Date(new Date().toDateString()))
                .slice(0, 10)
                .map((ev) => (
                  <div key={ev.id} className="flex items-center gap-3 p-3 rounded-xl bg-card border group">
                    <span className="w-3 h-10 rounded-full flex-shrink-0" style={{ backgroundColor: ev.cor || "#6366f1" }} />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{ev.titulo}</p>
                      {ev.descricao && <p className="text-xs text-muted-foreground">{ev.descricao}</p>}
                    </div>
                    <div className="text-right flex-shrink-0">
                      <Badge variant="outline" className="text-[10px]">{TIPO_LABELS[ev.tipo] || ev.tipo}</Badge>
                      <p className="text-xs text-muted-foreground mt-1">
                        {format(new Date(ev.data_inicio), "dd/MM")}
                        {ev.data_fim && ` - ${format(new Date(ev.data_fim), "dd/MM")}`}
                      </p>
                    </div>
                    {canCreate && (
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <button onClick={() => openEdit(ev)} className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDelete(ev.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              {filteredEventos.filter((e) => new Date(e.data_inicio) >= new Date(new Date().toDateString())).length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">Nenhum evento próximo</p>
              )}
            </div>
          </div>
        </motion.div>
      </main>

      {/* Edit dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Editar Evento</DialogTitle></DialogHeader>
          <EventForm />
          <button
            onClick={() => { if (editingId) handleDelete(editingId); setEditOpen(false); }}
            className="w-full text-sm text-destructive hover:underline mt-2"
          >
            Excluir este evento
          </button>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CalendarioEscolar;

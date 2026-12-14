import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { KidButton } from "@/components/ui/kid-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft, Search, Users, Building2, GraduationCap, Shield, Edit, Trash2,
  RefreshCw, ChevronLeft, ChevronRight, UserCheck, UserX
} from "lucide-react";

interface Profile {
  id: string;
  nome: string;
  email: string;
  role: string;
  ativo: boolean;
  telefone: string | null;
  instituicao_id: string | null;
  created_at: string;
  instituicao_nome?: string;
}

const ROLES = ["DIRETORIA", "PROFESSOR", "RESPONSAVEL", "ALUNO"] as const;
const PAGE_SIZE = 15;

const Admin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isMaster, setIsMaster] = useState<boolean | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Edit dialog
  const [editProfile, setEditProfile] = useState<Profile | null>(null);
  const [editForm, setEditForm] = useState({ nome: "", email: "", role: "", telefone: "", ativo: true });

  // Delete dialog
  const [deleteProfile, setDeleteProfile] = useState<Profile | null>(null);

  // Stats
  const [stats, setStats] = useState({ total: 0, escola: 0, professor: 0, responsavel: 0 });

  const checkMasterAccess = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session?.user) { navigate("/auth"); return; }

    const { data } = await (supabase as any).from("master_emails").select("email").eq("email", session.user.email!).maybeSingle();
    if (!data) {
      navigate("/");
      toast({ title: "Acesso negado", description: "Você não tem permissão de administrador.", variant: "destructive" });
      return;
    }
    setIsMaster(true);
  }, [navigate, toast]);

  const fetchProfiles = useCallback(async () => {
    setLoading(true);
    let query = supabase.from("profiles").select("*", { count: "exact" });

    if (search) query = query.or(`nome.ilike.%${search}%,email.ilike.%${search}%`);
    if (roleFilter !== "all") query = query.eq("role", roleFilter as any);
    if (statusFilter !== "all") query = query.eq("ativo", statusFilter === "active");

    query = query.order("created_at", { ascending: false }).range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1);

    const { data, count, error } = await query;
    if (error) {
      toast({ title: "Erro ao carregar", description: error.message, variant: "destructive" });
      setLoading(false);
      return;
    }

    // Fetch institution names for users with instituicao_id
    const instIds = [...new Set((data || []).filter(p => p.instituicao_id).map(p => p.instituicao_id!))];
    let instMap: Record<string, string> = {};
    if (instIds.length > 0) {
      const { data: insts } = await supabase.from("instituicoes").select("id, nome").in("id", instIds);
      if (insts) instMap = Object.fromEntries(insts.map(i => [i.id, i.nome]));
    }

    setProfiles((data || []).map(p => ({ ...p, instituicao_nome: p.instituicao_id ? instMap[p.instituicao_id] : undefined })));
    setTotalCount(count || 0);
    setLoading(false);
  }, [search, roleFilter, statusFilter, page, toast]);

  const fetchStats = useCallback(async () => {
    const { count: total } = await supabase.from("profiles").select("*", { count: "exact", head: true });
    const { count: escola } = await supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "DIRETORIA");
    const { count: professor } = await supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "PROFESSOR");
    const { count: responsavel } = await supabase.from("profiles").select("*", { count: "exact", head: true }).eq("role", "RESPONSAVEL");
    setStats({ total: total || 0, escola: escola || 0, professor: professor || 0, responsavel: responsavel || 0 });
  }, []);

  useEffect(() => { checkMasterAccess(); }, [checkMasterAccess]);
  useEffect(() => { if (isMaster) { fetchProfiles(); fetchStats(); } }, [isMaster, fetchProfiles, fetchStats]);

  const handleEdit = (profile: Profile) => {
    setEditProfile(profile);
    setEditForm({ nome: profile.nome, email: profile.email, role: profile.role, telefone: profile.telefone || "", ativo: profile.ativo });
  };

  const saveEdit = async () => {
    if (!editProfile) return;
    const { error } = await supabase.from("profiles").update({
      nome: editForm.nome,
      role: editForm.role as any,
      telefone: editForm.telefone || null,
      ativo: editForm.ativo,
    }).eq("id", editProfile.id);

    if (error) {
      toast({ title: "Erro ao salvar", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Usuário atualizado", description: `${editForm.nome} foi atualizado com sucesso.` });
    setEditProfile(null);
    fetchProfiles();
    fetchStats();
  };

  const confirmDelete = async () => {
    if (!deleteProfile) return;
    const { error } = await supabase.from("profiles").delete().eq("id", deleteProfile.id);
    if (error) {
      toast({ title: "Erro ao excluir", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Usuário excluído", description: `${deleteProfile.nome} foi removido.` });
    setDeleteProfile(null);
    fetchProfiles();
    fetchStats();
  };

  const toggleStatus = async (profile: Profile) => {
    const { error } = await supabase.from("profiles").update({ ativo: !profile.ativo }).eq("id", profile.id);
    if (error) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
      return;
    }
    fetchProfiles();
  };

  const totalPages = Math.ceil(totalCount / PAGE_SIZE);

  const roleBadge = (role: string) => {
    const colors: Record<string, string> = {
      DIRETORIA: "bg-primary/10 text-primary border-primary/30",
      PROFESSOR: "bg-accent/10 text-accent border-accent/30",
      RESPONSAVEL: "bg-secondary/10 text-secondary-foreground border-secondary/30",
      ALUNO: "bg-muted text-muted-foreground border-border",
    };
    return <Badge variant="outline" className={colors[role] || ""}>{role}</Badge>;
  };

  if (isMaster === null) {
    return (
      <div className="min-h-screen gradient-hero flex items-center justify-center">
        <div className="animate-bounce-soft"><EduKidsLogo size="xl" /></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <KidButton variant="ghost" size="sm" onClick={() => navigate("/")}>
                <ArrowLeft className="w-5 h-5" />
              </KidButton>
              <EduKidsLogo size="sm" />
              <div className="flex items-center gap-2 ml-2">
                <Shield className="w-5 h-5 text-primary" />
                <span className="font-display font-bold text-lg text-foreground">Painel Admin</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: Users, label: "Total Usuários", value: stats.total, color: "text-foreground" },
            { icon: Building2, label: "Escolas", value: stats.escola, color: "text-primary" },
            { icon: GraduationCap, label: "Professores", value: stats.professor, color: "text-accent" },
            { icon: Users, label: "Responsáveis", value: stats.responsavel, color: "text-secondary-foreground" },
          ].map((s) => (
            <div key={s.label} className="bg-card rounded-2xl border border-border p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl bg-muted flex items-center justify-center ${s.color}`}>
                <s.icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="bg-card rounded-2xl border border-border p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome ou email..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                className="pl-10"
              />
            </div>
            <Select value={roleFilter} onValueChange={(v) => { setRoleFilter(v); setPage(0); }}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Perfil" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os perfis</SelectItem>
                {ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(0); }}>
              <SelectTrigger className="w-full sm:w-36">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="active">Ativos</SelectItem>
                <SelectItem value="inactive">Inativos</SelectItem>
              </SelectContent>
            </Select>
            <KidButton variant="ghost" size="sm" onClick={() => { fetchProfiles(); fetchStats(); }}>
              <RefreshCw className="w-4 h-4" />
            </KidButton>
          </div>
        </div>

        {/* Table */}
        <div className="bg-card rounded-2xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Perfil</TableHead>
                  <TableHead>Instituição</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Cadastro</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      {Array.from({ length: 7 }).map((_, j) => (
                        <TableCell key={j}><div className="h-4 bg-muted rounded animate-pulse w-full" /></TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : profiles.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-12 text-muted-foreground">
                      Nenhum usuário encontrado.
                    </TableCell>
                  </TableRow>
                ) : (
                  profiles.map((p) => (
                    <TableRow key={p.id} className={!p.ativo ? "opacity-50" : ""}>
                      <TableCell className="font-medium">{p.nome}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">{p.email}</TableCell>
                      <TableCell>{roleBadge(p.role)}</TableCell>
                      <TableCell className="text-sm">{p.instituicao_nome || "—"}</TableCell>
                      <TableCell>
                        <button onClick={() => toggleStatus(p)} className="flex items-center gap-1.5">
                          {p.ativo ? (
                            <span className="flex items-center gap-1 text-green-600 text-sm"><UserCheck className="w-3.5 h-3.5" /> Ativo</span>
                          ) : (
                            <span className="flex items-center gap-1 text-destructive text-sm"><UserX className="w-3.5 h-3.5" /> Inativo</span>
                          )}
                        </button>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(p.created_at).toLocaleDateString("pt-BR")}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <KidButton variant="ghost" size="sm" onClick={() => handleEdit(p)}>
                            <Edit className="w-4 h-4" />
                          </KidButton>
                          <KidButton variant="ghost" size="sm" onClick={() => setDeleteProfile(p)}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </KidButton>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-border">
              <span className="text-sm text-muted-foreground">
                {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, totalCount)} de {totalCount}
              </span>
              <div className="flex items-center gap-2">
                <KidButton variant="ghost" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
                  <ChevronLeft className="w-4 h-4" />
                </KidButton>
                <span className="text-sm font-medium">{page + 1} / {totalPages}</span>
                <KidButton variant="ghost" size="sm" disabled={page >= totalPages - 1} onClick={() => setPage(page + 1)}>
                  <ChevronRight className="w-4 h-4" />
                </KidButton>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Edit Dialog */}
      <Dialog open={!!editProfile} onOpenChange={(open) => !open && setEditProfile(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Usuário</DialogTitle>
            <DialogDescription>Altere os dados do usuário abaixo.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label>Nome</Label>
              <Input value={editForm.nome} onChange={(e) => setEditForm({ ...editForm, nome: e.target.value })} />
            </div>
            <div>
              <Label>Email</Label>
              <Input value={editForm.email} disabled className="opacity-60" />
            </div>
            <div>
              <Label>Perfil</Label>
              <Select value={editForm.role} onValueChange={(v) => setEditForm({ ...editForm, role: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Telefone</Label>
              <Input value={editForm.telefone} onChange={(e) => setEditForm({ ...editForm, telefone: e.target.value })} />
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={editForm.ativo} onCheckedChange={(checked) => setEditForm({ ...editForm, ativo: checked })} />
              <Label>Usuário ativo</Label>
            </div>
          </div>
          <DialogFooter>
            <KidButton variant="outline" onClick={() => setEditProfile(null)}>Cancelar</KidButton>
            <KidButton variant="primary" onClick={saveEdit}>Salvar</KidButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={!!deleteProfile} onOpenChange={(open) => !open && setDeleteProfile(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir Usuário</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja excluir <strong>{deleteProfile?.nome}</strong> ({deleteProfile?.email})?
              Esta ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <KidButton variant="outline" onClick={() => setDeleteProfile(null)}>Cancelar</KidButton>
            <KidButton variant="primary" onClick={confirmDelete} className="!bg-destructive hover:!bg-destructive/90 !text-destructive-foreground">Excluir</KidButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Admin;

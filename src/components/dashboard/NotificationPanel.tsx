import React, { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { KidButton } from "@/components/ui/kid-button";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Aviso {
  id: string;
  titulo: string;
  conteudo: string;
  importante: boolean;
  created_at: string;
}

interface NotificationPanelProps {
  instituicaoId: string;
}

export const NotificationPanel: React.FC<NotificationPanelProps> = ({ instituicaoId }) => {
  const [avisos, setAvisos] = useState<Aviso[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState(false);

  const fetchAvisos = async () => {
    const { data } = await supabase
      .from("avisos")
      .select("id, titulo, conteudo, importante, created_at")
      .eq("instituicao_id", instituicaoId)
      .order("created_at", { ascending: false })
      .limit(20);
    if (data) setAvisos(data);
  };

  useEffect(() => {
    if (!instituicaoId) return;
    fetchAvisos();

    // Load read IDs from localStorage
    const stored = localStorage.getItem(`read_avisos_${instituicaoId}`);
    if (stored) setReadIds(new Set(JSON.parse(stored)));

    // Realtime
    const channel = supabase
      .channel("notif-avisos")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "avisos" }, () => {
        fetchAvisos();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [instituicaoId]);

  const unreadCount = avisos.filter((a) => !readIds.has(a.id)).length;

  const markAllRead = () => {
    const allIds = new Set(avisos.map((a) => a.id));
    setReadIds(allIds);
    localStorage.setItem(`read_avisos_${instituicaoId}`, JSON.stringify([...allIds]));
  };

  const handleOpen = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen && unreadCount > 0) {
      markAllRead();
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpen}>
      <PopoverTrigger asChild>
        <KidButton variant="ghost" size="sm" className="relative">
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px] bg-destructive text-destructive-foreground animate-pulse">
              {unreadCount > 9 ? "9+" : unreadCount}
            </Badge>
          )}
        </KidButton>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="p-3 border-b flex items-center justify-between">
          <h4 className="font-semibold text-sm">Notificações</h4>
          {avisos.length > 0 && (
            <button onClick={markAllRead} className="text-xs text-primary hover:underline">
              Marcar todas como lidas
            </button>
          )}
        </div>
        <ScrollArea className="h-72">
          {avisos.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-8">Nenhuma notificação</p>
          ) : (
            avisos.map((aviso) => (
              <div
                key={aviso.id}
                className={`p-3 border-b last:border-b-0 hover:bg-muted/50 transition-colors ${
                  !readIds.has(aviso.id) ? "bg-primary/5" : ""
                }`}
              >
                <div className="flex items-start gap-2">
                  {aviso.importante && <span className="text-xs mt-0.5">🔴</span>}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{aviso.titulo}</p>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{aviso.conteudo}</p>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {formatDistanceToNow(new Date(aviso.created_at), { addSuffix: true, locale: ptBR })}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
};

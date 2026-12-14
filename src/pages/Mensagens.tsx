import React, { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Send, MessageSquare } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard, KidCardContent, KidCardHeader, KidCardTitle } from "@/components/ui/kid-card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  conteudo: string;
  remetente_id: string;
  created_at: string;
  remetente_nome?: string;
}

interface Contact {
  id: string;
  nome: string;
  role: string;
}

const Mensagens = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [userId, setUserId] = useState<string | null>(null);
  const [instituicaoId, setInstituicaoId] = useState<string | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedContact, setSelectedContact] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) { navigate("/auth"); return; }

      setUserId(session.user.id);

      const { data: profile } = await supabase
        .from("profiles")
        .select("instituicao_id")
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

      // Fetch contacts (other users in same institution)
      const { data: contactsData } = await supabase
        .from("profiles")
        .select("id, nome, role")
        .eq("instituicao_id", instId)
        .neq("id", session.user.id)
        .order("nome");

      if (contactsData) setContacts(contactsData);
    };
    init();
  }, [navigate]);

  useEffect(() => {
    if (!selectedContact || !userId || !instituicaoId) return;

    const fetchMessages = async () => {
      const { data } = await supabase
        .from("mensagens")
        .select("id, conteudo, remetente_id, created_at")
        .eq("instituicao_id", instituicaoId)
        .or(`and(remetente_id.eq.${userId},destinatario_id.eq.${selectedContact}),and(remetente_id.eq.${selectedContact},destinatario_id.eq.${userId})`)
        .order("created_at", { ascending: true });

      if (data) {
        const enriched = data.map((m) => ({
          ...m,
          remetente_nome: m.remetente_id === userId ? "Você" : contacts.find((c) => c.id === m.remetente_id)?.nome || "—",
        }));
        setMessages(enriched);
      }
    };

    fetchMessages();

    // Subscribe to realtime
    const channel = supabase
      .channel(`mensagens-${userId}-${selectedContact}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "mensagens" },
        (payload) => {
          const newMsg = payload.new as any;
          if (
            (newMsg.remetente_id === userId && newMsg.destinatario_id === selectedContact) ||
            (newMsg.remetente_id === selectedContact && newMsg.destinatario_id === userId)
          ) {
            setMessages((prev) => [
              ...prev,
              {
                ...newMsg,
                remetente_nome: newMsg.remetente_id === userId ? "Você" : contacts.find((c) => c.id === newMsg.remetente_id)?.nome || "—",
              },
            ]);
          }
        }
      )
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [selectedContact, userId, instituicaoId, contacts]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!newMessage.trim() || !selectedContact || !userId || !instituicaoId) return;
    setSending(true);

    const { error } = await supabase.from("mensagens").insert({
      conteudo: newMessage.trim(),
      remetente_id: userId,
      destinatario_id: selectedContact,
      instituicao_id: instituicaoId,
    });

    if (error) {
      toast({ title: "Erro ao enviar", description: error.message, variant: "destructive" });
    } else {
      setNewMessage("");
    }
    setSending(false);
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "DIRETORIA": return "🏫 Diretor";
      case "PROFESSOR": return "👨‍🏫 Professor";
      case "RESPONSAVEL": return "👨‍👩‍👧 Responsável";
      default: return role;
    }
  };

  const selectedContactName = contacts.find((c) => c.id === selectedContact)?.nome || "";

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 bg-card border-b border-border shadow-soft">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <KidButton variant="ghost" size="sm" onClick={() => navigate(-1)}>
              <ArrowLeft className="w-5 h-5" />
            </KidButton>
            <EduKidsLogo size="sm" />
            <span className="font-display font-bold text-foreground">Mensagens</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <div className="grid md:grid-cols-3 gap-6 h-[calc(100vh-140px)]">
          {/* Contacts */}
          <div className="md:col-span-1">
            <KidCard className="h-full">
              <KidCardHeader>
                <KidCardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" /> Contatos
                </KidCardTitle>
              </KidCardHeader>
              <KidCardContent>
                <div className="space-y-2 max-h-[60vh] overflow-y-auto">
                  {contacts.length === 0 ? (
                    <p className="text-muted-foreground text-center py-6 text-sm">Nenhum contato disponível.</p>
                  ) : (
                    contacts.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setSelectedContact(c.id)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left ${
                          selectedContact === c.id ? "bg-primary/10 ring-2 ring-primary" : "bg-muted/50 hover:bg-muted"
                        }`}
                      >
                        <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold">
                          {c.nome.charAt(0)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-foreground text-sm truncate">{c.nome}</p>
                          <p className="text-xs text-muted-foreground">{getRoleBadge(c.role)}</p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </KidCardContent>
            </KidCard>
          </div>

          {/* Chat */}
          <div className="md:col-span-2">
            <KidCard className="h-full flex flex-col">
              {selectedContact ? (
                <>
                  <KidCardHeader>
                    <KidCardTitle>{selectedContactName}</KidCardTitle>
                  </KidCardHeader>
                  <KidCardContent className="flex-1 flex flex-col min-h-0">
                    <div className="flex-1 overflow-y-auto space-y-3 mb-4 max-h-[50vh]">
                      {messages.length === 0 ? (
                        <p className="text-muted-foreground text-center py-12 text-sm">Nenhuma mensagem ainda. Comece uma conversa!</p>
                      ) : (
                        messages.map((m) => (
                          <motion.div
                            key={m.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex ${m.remetente_id === userId ? "justify-end" : "justify-start"}`}
                          >
                            <div className={`max-w-[75%] px-4 py-2 rounded-2xl ${
                              m.remetente_id === userId
                                ? "bg-primary text-primary-foreground rounded-br-md"
                                : "bg-muted text-foreground rounded-bl-md"
                            }`}>
                              <p className="text-sm">{m.conteudo}</p>
                              <p className={`text-xs mt-1 ${m.remetente_id === userId ? "opacity-70" : "text-muted-foreground"}`}>
                                {new Date(m.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                              </p>
                            </div>
                          </motion.div>
                        ))
                      )}
                      <div ref={messagesEndRef} />
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Digite sua mensagem..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleSend()}
                        className="h-12 rounded-xl border-2"
                      />
                      <KidButton variant="primary" onClick={handleSend} disabled={sending || !newMessage.trim()}>
                        <Send className="w-5 h-5" />
                      </KidButton>
                    </div>
                  </KidCardContent>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <MessageSquare className="w-16 h-16 mx-auto mb-4 opacity-30" />
                    <p className="font-display text-lg">Selecione um contato para conversar</p>
                  </div>
                </div>
              )}
            </KidCard>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Mensagens;

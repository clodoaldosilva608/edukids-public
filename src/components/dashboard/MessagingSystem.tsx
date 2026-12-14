import React, { useState } from "react";
import {
    Send, Paperclip, CheckCircle2, Clock,
    MessageSquare, User, School, Plus,
    FileText, Image as ImageIcon, X,
    Search
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard, KidCardContent, KidCardHeader, KidCardTitle } from "@/components/ui/kid-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Progress } from "@/components/ui/progress";

interface Message {
    id: string;
    conteudo: string;
    remetente_id: string;
    destinatario_id: string | null;
    created_at: string;
    lida: boolean;
    status: 'pendente' | 'respondida' | 'em_espera';
    anexo_url?: string;
    respondido_at?: string;
    remetente_nome?: string;
    destinatario_nome?: string;
}

interface MessagingSystemProps {
    role: 'PROFESSOR' | 'RESPONSAVEL' | 'DIRETORIA';
    currentUserId: string;
    instituicaoId: string;
    recipientId?: string; // Optional direct recipient
}

export const MessagingSystem = ({ role, currentUserId, instituicaoId, recipientId }: MessagingSystemProps) => {
    const { toast } = useToast();
    const queryClient = useQueryClient();
    const [selectedContact, setSelectedContact] = useState<string | null>(recipientId || null);
    const [messageText, setMessageText] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [attachment, setAttachment] = useState<File | null>(null);
    const [showNewMessage, setShowNewMessage] = useState(false);

    // Query contacts (Professors if Parent, Parents if Professor/Director, etc.)
    const { data: contacts = [] } = useQuery({
        queryKey: ["contacts", role, instituicaoId],
        queryFn: async () => {
            let targetRole: string[] = [];
            if (role === 'RESPONSAVEL') targetRole = ['PROFESSOR', 'DIRETORIA'];
            else if (role === 'PROFESSOR') targetRole = ['DIRETORIA', 'RESPONSAVEL'];
            else if (role === 'DIRETORIA') targetRole = ['PROFESSOR', 'RESPONSAVEL'];

            const { data } = await supabase
                .from("profiles")
                .select("id, nome, role")
                .eq("instituicao_id", instituicaoId)
                .in("role", targetRole)
                .order("nome");

            return data || [];
        },
        enabled: !!instituicaoId,
    });

    // Query messages
    const { data: messages = [], isLoading: messagesLoading } = useQuery({
        queryKey: ["messages", currentUserId, selectedContact],
        queryFn: async () => {
            if (!selectedContact) return [];
            const { data } = await supabase
                .from("mensagens")
                .select("*")
                .or(`and(remetente_id.eq.${currentUserId},destinatario_id.eq.${selectedContact}),and(remetente_id.eq.${selectedContact},destinatario_id.eq.${currentUserId})`)
                .order("created_at", { ascending: true });

            return data || [];
        },
        enabled: !!selectedContact,
    });

    const handleSendMessage = async () => {
        if (!messageText.trim() || !selectedContact) return;
        setIsSending(true);

        let anexoUrl = null;
        if (attachment) {
            const fileExt = attachment.name.split('.').pop();
            const fileName = `${Math.random()}.${fileExt}`;
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('mensagens-anexos')
                .upload(fileName, attachment);

            if (!uploadError) {
                const { data: { publicUrl } } = supabase.storage.from('mensagens-anexos').getPublicUrl(fileName);
                anexoUrl = publicUrl;
            }
        }

        const { error } = await supabase.from("mensagens").insert({
            conteudo: messageText.trim(),
            remetente_id: currentUserId,
            destinatario_id: selectedContact,
            instituicao_id: instituicaoId,
            // @ts-ignore - these fields might need migration
            status: 'pendente',
            anexo_url: anexoUrl
        });

        if (error) {
            toast({ title: "Erro ao enviar", description: error.message, variant: "destructive" });
        } else {
            setMessageText("");
            setAttachment(null);
            queryClient.invalidateQueries({ queryKey: ["messages"] });
        }
        setIsSending(false);
    };

    return (
        <div className="flex flex-col h-[600px] bg-card rounded-3xl border-2 border-border overflow-hidden shadow-soft">
            <div className="flex h-full">
                {/* Sidebar Contacts */}
                <div className="w-1/3 border-r-2 border-border bg-muted/30">
                    <div className="p-4 border-b-2 border-border flex items-center justify-between">
                        <h3 className="font-display font-bold text-foreground">Mensagens</h3>
                        <KidButton variant="soft" size="sm" onClick={() => setShowNewMessage(true)}>
                            <Plus className="w-4 h-4" />
                        </KidButton>
                    </div>
                    <div className="overflow-y-auto h-[calc(100%-80px)]">
                        {contacts.map(contact => (
                            <button
                                key={contact.id}
                                onClick={() => { setSelectedContact(contact.id); setShowNewMessage(false); }}
                                className={`w-full p-4 flex items-center gap-3 transition-colors hover:bg-muted/50 ${selectedContact === contact.id ? 'bg-primary/10' : ''}`}
                            >
                                <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                                    {contact.nome?.charAt(0)}
                                </div>
                                <div className="text-left overflow-hidden">
                                    <p className="font-bold text-sm text-foreground truncate">{contact.nome}</p>
                                    <p className="text-xs text-muted-foreground">{contact.role.toLowerCase()}</p>
                                </div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Chat Area */}
                <div className="flex-1 flex flex-col bg-card">
                    {selectedContact ? (
                        <>
                            <div className="p-4 border-b-2 border-border bg-card flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                                        {contacts.find(c => c.id === selectedContact)?.nome?.charAt(0)}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-foreground text-sm">{contacts.find(c => c.id === selectedContact)?.nome}</h4>
                                        <span className="text-xs text-green-500 flex items-center gap-1">
                                            <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div> Online
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                                {messages.map((msg: any) => (
                                    <div key={msg.id} className={`flex ${msg.remetente_id === currentUserId ? 'justify-end' : 'justify-start'}`}>
                                        <div className={`max-w-[80%] p-3 rounded-2xl ${msg.remetente_id === currentUserId ? 'bg-primary text-primary-foreground rounded-tr-none' : 'bg-muted text-foreground rounded-tl-none'}`}>
                                            <p className="text-sm">{msg.conteudo}</p>
                                            {msg.anexo_url && (
                                                <div className="mt-2 p-2 bg-black/10 rounded-lg flex items-center gap-2">
                                                    <ImageIcon className="w-4 h-4" />
                                                    <a href={msg.anexo_url} target="_blank" rel="noopener noreferrer" className="text-xs underline">Ver anexo</a>
                                                </div>
                                            )}
                                            <div className="flex items-center justify-end gap-1 mt-1 opacity-70">
                                                <span className="text-[10px]">{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                {msg.remetente_id === currentUserId && (
                                                    msg.lida ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="p-4 border-t-2 border-border bg-card">
                                {attachment && (
                                    <div className="mb-2 p-2 bg-muted rounded-xl flex items-center justify-between">
                                        <span className="text-xs truncate">{attachment.name}</span>
                                        <button onClick={() => setAttachment(null)}><X className="w-4 h-4" /></button>
                                    </div>
                                )}
                                <div className="flex items-center gap-2">
                                    <input
                                        type="file"
                                        id="attachment"
                                        className="hidden"
                                        onChange={(e) => setAttachment(e.target.files?.[0] || null)}
                                    />
                                    <KidButton variant="soft" size="sm" onClick={() => document.getElementById('attachment')?.click()}>
                                        <Paperclip className="w-4 h-4" />
                                    </KidButton>
                                    <Input
                                        placeholder="Escreva sua mensagem..."
                                        value={messageText}
                                        onChange={(e) => setMessageText(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                                        className="flex-1 rounded-xl h-10"
                                    />
                                    <KidButton variant="primary" size="sm" onClick={handleSendMessage} isLoading={isSending}>
                                        <Send className="w-4 h-4" />
                                    </KidButton>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-8">
                            <MessageSquare className="w-16 h-16 mb-4 opacity-20" />
                            <p className="text-center font-display">Selecione um contato para iniciar uma conversa dedicada.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

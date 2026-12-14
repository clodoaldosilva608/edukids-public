import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Shield, Lock, Mail, ArrowLeft, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { KidCard, KidCardContent } from "@/components/ui/kid-card";
import { KidButton } from "@/components/ui/kid-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const LoginAdmin = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ email: "", password: "" });

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session?.user) navigate("/admin");
        });
    }, [navigate]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // 1. Check if email is in master_emails
            const { data: master, error: masterError } = await (supabase as any)
                .from("master_emails")
                .select("email")
                .eq("email", formData.email)
                .maybeSingle();

            if (masterError || !master) {
                toast({
                    title: "Acesso Negado",
                    description: "Este email não possui privilégios administrativos.",
                    variant: "destructive"
                });
                setLoading(false);
                return;
            }

            // 2. Perform regular auth
            const { error } = await supabase.auth.signInWithPassword({
                email: formData.email,
                password: formData.password,
            });

            if (error) {
                toast({ title: "Erro no Login", description: "Senha incorreta ou erro no servidor.", variant: "destructive" });
                return;
            }

            toast({ title: "Bem-vindo, Administrador!", description: "Acesso autorizado." });
            navigate("/admin");
        } catch (err) {
            toast({ title: "Erro", description: "Ocorreu um erro inesperado.", variant: "destructive" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-md"
            >
                <div className="flex justify-center mb-8">
                    <EduKidsLogo size="md" />
                </div>

                <KidCard className="border-slate-800 bg-slate-900 shadow-2xl overflow-visible">
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2">
                        <div className="w-12 h-12 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center shadow-elevated">
                            <Shield className="w-6 h-6 text-primary" />
                        </div>
                    </div>

                    <KidCardContent className="pt-10 pb-8">
                        <div className="text-center mb-8">
                            <h1 className="font-display text-2xl font-bold text-white">Acesso Administrativo</h1>
                            <p className="text-slate-400 text-sm mt-1">Área restrita a desenvolvedores e master admins</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label className="text-slate-300 font-bold">Email Master</Label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                    <Input
                                        type="email"
                                        required
                                        placeholder="admin@edukidss.com"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="pl-12 bg-slate-800 border-slate-700 text-white placeholder:text-slate-600 h-12 rounded-xl"
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-slate-300 font-bold">Senha de Segurança</Label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                    <Input
                                        type="password"
                                        required
                                        placeholder="••••••••"
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="pl-12 bg-slate-800 border-slate-700 text-white placeholder:text-slate-600 h-12 rounded-xl"
                                    />
                                </div>
                            </div>

                            <KidButton
                                type="submit"
                                variant="primary"
                                size="lg"
                                className="w-full mt-4"
                                disabled={loading}
                            >
                                {loading ? "Autenticando..." : (
                                    <>Autenticar no Sistema <ArrowRight className="ml-2 w-5 h-5" /></>
                                )}
                            </KidButton>
                        </form>

                        <div className="mt-8 flex justify-center">
                            <KidButton
                                variant="ghost"
                                size="sm"
                                onClick={() => navigate("/")}
                                className="text-slate-500 hover:text-slate-300"
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" /> Voltar ao Início
                            </KidButton>
                        </div>
                    </KidCardContent>
                </KidCard>

                <p className="text-center text-slate-600 text-xs mt-8">
                    Sua conexão está protegida por criptografia de ponta a ponta.
                </p>
            </motion.div>
        </div>
    );
};

export default LoginAdmin;

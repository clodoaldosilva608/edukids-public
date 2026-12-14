import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Users, Sparkles, ArrowLeft } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { KidCard } from "@/components/ui/kid-card";
import { KidButton } from "@/components/ui/kid-button";
import { LoginForm } from "@/components/auth/LoginForm";
import { SignupForm } from "@/components/auth/SignupForm";

const LoginPais = () => {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);

    useEffect(() => {
        const checkSession = async (session: any) => {
            if (!session?.user) return;
            // Check if user is RESPONSAVEL before redirecting
            const { data: profile } = await supabase
                .from("profiles")
                .select("role, instituicao_id")
                .eq("id", session.user.id)
                .single();
            if (profile?.role === "RESPONSAVEL") {
                navigate("/dashboard");
            }
            // If not RESPONSAVEL, stay on login page (user needs to log out first or use correct portal)
        };

        supabase.auth.getSession().then(({ data: { session } }) => {
            checkSession(session);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === "SIGNED_IN" && session?.user) {
                checkSession(session);
            }
        });

        return () => subscription.unsubscribe();
    }, [navigate]);

    return (
        <div className="min-h-screen gradient-hero flex flex-col">
            <header className="container mx-auto px-4 py-6 flex items-center justify-between">
                <a href="/">
                    <EduKidsLogo size="md" />
                </a>
                <KidButton variant="ghost" onClick={() => navigate("/auth")} size="sm">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
                </KidButton>
            </header>

            <main className="flex-1 flex items-center justify-center px-4 py-8">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md"
                >
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 rounded-2xl gradient-secondary flex items-center justify-center mx-auto mb-4 shadow-soft">
                            <Users className="w-8 h-8 text-secondary-foreground" />
                        </div>
                        <h1 className="font-display text-3xl font-bold text-foreground">Portal dos Pais</h1>
                        <p className="text-muted-foreground mt-2">Acompanhe cada conquista do seu pequeno</p>
                    </div>

                    <KidCard padding="lg" className="relative overflow-visible">
                        <div className="absolute -top-4 -left-4">
                            <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center shadow-soft animate-bounce-soft">
                                <Sparkles className="w-5 h-5 text-accent-foreground" />
                            </div>
                        </div>

                        <div className="flex gap-2 p-1 bg-muted rounded-2xl mb-8">
                            <button
                                onClick={() => setIsLogin(true)}
                                className={`flex-1 py-3 px-4 rounded-xl font-display font-bold transition-all duration-200 ${isLogin
                                        ? "gradient-secondary text-secondary-foreground shadow-soft"
                                        : "text-muted-foreground hover:text-foreground"
                                    }`}
                            >
                                Entrar
                            </button>
                            <button
                                onClick={() => setIsLogin(false)}
                                className={`flex-1 py-3 px-4 rounded-xl font-display font-bold transition-all duration-200 ${!isLogin
                                        ? "gradient-secondary text-secondary-foreground shadow-soft"
                                        : "text-muted-foreground hover:text-foreground"
                                    }`}
                            >
                                Cadastrar
                            </button>
                        </div>

                        <AnimatePresence mode="wait">
                            {isLogin ? (
                                <motion.div
                                    key="login"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <LoginForm onToggleMode={() => setIsLogin(false)} />
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="signup"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ duration: 0.3 }}
                                >
                                    <SignupForm onToggleMode={() => setIsLogin(true)} forceRole="RESPONSAVEL" />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </KidCard>
                </motion.div>
            </main>
        </div>
    );
};

export default LoginPais;

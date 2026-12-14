import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Lock, Eye, EyeOff, KeyRound, CheckCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { KidCard } from "@/components/ui/kid-card";
import { KidButton } from "@/components/ui/kid-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

const ResetPassword = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [isRecovery, setIsRecovery] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setIsRecovery(true);
      }
    });

    // Check hash for recovery token
    const hash = window.location.hash;
    if (hash.includes("type=recovery")) {
      setIsRecovery(true);
    }

    return () => subscription.unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password.length < 6) {
      toast({ title: "Senha muito curta", description: "A senha deve ter no mínimo 6 caracteres.", variant: "destructive" });
      return;
    }

    if (password !== confirmPassword) {
      toast({ title: "Senhas não coincidem", description: "As senhas digitadas são diferentes.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        toast({ title: "Erro", description: error.message, variant: "destructive" });
        return;
      }

      setSuccess(true);
      toast({ title: "Senha atualizada! 🎉", description: "Sua senha foi redefinida com sucesso." });

      setTimeout(() => navigate("/dashboard"), 2000);
    } catch {
      toast({ title: "Erro", description: "Ocorreu um erro inesperado.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-hero flex flex-col">
      <header className="container mx-auto px-4 py-6">
        <a href="/">
          <EduKidsLogo size="md" />
        </a>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 shadow-soft">
              {success ? (
                <CheckCircle className="w-8 h-8 text-primary-foreground" />
              ) : (
                <KeyRound className="w-8 h-8 text-primary-foreground" />
              )}
            </div>
            <h1 className="font-display text-3xl font-bold text-foreground">
              {success ? "Senha atualizada!" : "Nova senha"}
            </h1>
            <p className="text-muted-foreground mt-2">
              {success
                ? "Redirecionando para o painel..."
                : "Digite sua nova senha abaixo"}
            </p>
          </div>

          {!success && (
            <KidCard padding="lg">
              {!isRecovery ? (
                <div className="text-center py-4">
                  <p className="text-muted-foreground">
                    Link inválido ou expirado. Solicite um novo link de recuperação.
                  </p>
                  <KidButton
                    variant="primary"
                    className="mt-4"
                    onClick={() => navigate("/auth")}
                  >
                    Voltar ao login
                  </KidButton>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="new-password" className="font-display font-bold">Nova senha</Label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        id="new-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Mínimo 6 caracteres"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="pl-12 pr-12 h-12 rounded-xl border-2 border-border focus:border-primary"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirm-password" className="font-display font-bold">Confirmar senha</Label>
                    <div className="relative">
                      <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                      <Input
                        id="confirm-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Repita a senha"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="pl-12 h-12 rounded-xl border-2 border-border focus:border-primary"
                      />
                    </div>
                  </div>

                  <KidButton type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
                    {loading ? (
                      <span className="animate-pulse">Atualizando...</span>
                    ) : (
                      "Redefinir senha"
                    )}
                  </KidButton>
                </form>
              )}
            </KidCard>
          )}
        </motion.div>
      </main>
    </div>
  );
};

export default ResetPassword;

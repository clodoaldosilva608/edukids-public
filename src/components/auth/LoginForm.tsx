import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KidButton } from "@/components/ui/kid-button";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  email: z.string().email("Email inválido").max(255),
  password: z.string().min(6, "Mínimo 6 caracteres").max(100),
});

interface LoginFormProps {
  onToggleMode: () => void;
}

export const LoginForm = ({ onToggleMode }: LoginFormProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      loginSchema.parse(formData);
      setErrors({});
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) newErrors[err.path[0] as string] = err.message;
        });
        setErrors(newErrors);
      }
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        if (error.message.includes("Invalid login")) {
          toast({ title: "Erro ao entrar", description: "Email ou senha incorretos.", variant: "destructive" });
        } else if (error.message.includes("Email not confirmed")) {
          toast({ title: "Email não confirmado", description: "Verifique seu email para confirmar sua conta.", variant: "destructive" });
        } else {
          toast({ title: "Erro ao entrar", description: error.message, variant: "destructive" });
        }
        return;
      }

      toast({ title: "Bem-vindo de volta! 🎉", description: "Login realizado com sucesso." });
      navigate("/dashboard");
    } catch {
      toast({ title: "Erro", description: "Ocorreu um erro inesperado.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      toast({ title: "Email obrigatório", description: "Digite seu email para recuperar a senha.", variant: "destructive" });
      return;
    }

    setForgotLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(forgotEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        toast({ title: "Erro", description: error.message, variant: "destructive" });
        return;
      }

      toast({
        title: "Email enviado! 📧",
        description: "Verifique sua caixa de entrada para redefinir sua senha.",
      });
      setShowForgot(false);
    } catch {
      toast({ title: "Erro", description: "Ocorreu um erro inesperado.", variant: "destructive" });
    } finally {
      setForgotLoading(false);
    }
  };

  if (showForgot) {
    return (
      <form onSubmit={handleForgotPassword} className="space-y-5">
        <div className="text-center mb-4">
          <h3 className="font-display text-xl font-bold text-foreground">Recuperar senha</h3>
          <p className="text-muted-foreground text-sm mt-1">
            Digite seu email e enviaremos um link para redefinir sua senha.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="forgot-email" className="font-display font-bold">Email</Label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              id="forgot-email"
              type="email"
              placeholder="seu@email.com"
              value={forgotEmail}
              onChange={(e) => setForgotEmail(e.target.value)}
              className="pl-12 h-12 rounded-xl border-2 border-border focus:border-primary"
            />
          </div>
        </div>

        <KidButton type="submit" variant="primary" size="lg" className="w-full" disabled={forgotLoading}>
          {forgotLoading ? (
            <span className="animate-pulse">Enviando...</span>
          ) : (
            <>Enviar link de recuperação</>
          )}
        </KidButton>

        <p className="text-center text-muted-foreground text-sm">
          <button type="button" onClick={() => setShowForgot(false)} className="text-primary font-bold hover:underline">
            Voltar ao login
          </button>
        </p>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="login-email" className="font-display font-bold">Email</Label>
        <div className="relative">
          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            id="login-email"
            type="email"
            placeholder="seu@email.com"
            value={formData.email}
            onChange={(e) => handleInputChange("email", e.target.value)}
            className="pl-12 h-12 rounded-xl border-2 border-border focus:border-primary"
          />
        </div>
        {errors.email && <p className="text-destructive text-sm">{errors.email}</p>}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="login-password" className="font-display font-bold">Senha</Label>
          <button
            type="button"
            onClick={() => { setShowForgot(true); setForgotEmail(formData.email); }}
            className="text-xs text-primary font-semibold hover:underline"
          >
            Esqueceu a senha?
          </button>
        </div>
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            id="login-password"
            type={showPassword ? "text" : "password"}
            placeholder="Sua senha"
            value={formData.password}
            onChange={(e) => handleInputChange("password", e.target.value)}
            className="pl-12 pr-12 h-12 rounded-xl border-2 border-border focus:border-primary"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
          >
            {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
        {errors.password && <p className="text-destructive text-sm">{errors.password}</p>}
      </div>

      <KidButton type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
        {loading ? (
          <span className="animate-pulse">Aguarde...</span>
        ) : (
          <>
            Entrar
            <ArrowRight className="ml-2" />
          </>
        )}
      </KidButton>

      <p className="text-center text-muted-foreground text-sm">
        Não tem conta?{" "}
        <button type="button" onClick={onToggleMode} className="text-primary font-bold hover:underline">
          Cadastre-se
        </button>
      </p>
    </form>
  );
};

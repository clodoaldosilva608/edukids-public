import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Sparkles, ArrowLeft, Lock, KeyRound, Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard } from "@/components/ui/kid-card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

type Step = "identify" | "create_password" | "enter_password";

const LoginAluno = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState<Step>("identify");
  const [codigo, setCodigo] = useState("");
  const [pin, setPin] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alunoNome, setAlunoNome] = useState("");
  const [alunoEmail, setAlunoEmail] = useState("");

  const handlePinChange = (value: string) => {
    setPin(value.replace(/\D/g, "").slice(0, 4));
  };

  const handleCheckIdentity = async () => {
    if (!codigo.trim() || pin.length !== 4) {
      toast({ title: "Preencha todos os campos", description: "Digite seu código ALU e PIN de 4 dígitos.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("student-auth", {
        body: { action: "check", codigo: codigo.trim().toUpperCase(), pin },
      });

      if (error || data?.error) {
        toast({ title: "Dados incorretos 😕", description: data?.error || "Verifique seu código e PIN.", variant: "destructive" });
        return;
      }

      setAlunoNome(data.nome);

      if (data.has_account) {
        // Returning student - get email for login
        const { data: loginData } = await supabase.functions.invoke("student-auth", {
          body: { action: "login", codigo: codigo.trim().toUpperCase() },
        });
        if (loginData?.email) {
          setAlunoEmail(loginData.email);
        }
        setStep("enter_password");
      } else {
        setStep("create_password");
      }
    } catch {
      toast({ title: "Erro", description: "Erro inesperado. Tente novamente.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePassword = async () => {
    if (password.length < 4) {
      toast({ title: "Senha muito curta", description: "A senha deve ter pelo menos 4 caracteres.", variant: "destructive" });
      return;
    }
    if (password !== confirmPassword) {
      toast({ title: "Senhas diferentes", description: "As senhas não coincidem.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("student-auth", {
        body: { action: "create_account", codigo: codigo.trim().toUpperCase(), pin, password },
      });

      if (error || data?.error) {
        toast({ title: "Erro", description: data?.error || "Erro ao criar conta.", variant: "destructive" });
        return;
      }

      // Sign in with the new account
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password,
      });

      if (signInError) {
        toast({ title: "Erro ao entrar", description: "Conta criada, mas erro ao fazer login.", variant: "destructive" });
        return;
      }

      // Store aluno session for game context
      localStorage.setItem("aluno_session", JSON.stringify({
        id: data.aluno_id,
        nome: data.nome,
        codigo: data.codigo,
      }));

      toast({ title: `Conta criada, ${data.nome}! 🎉`, description: "Agora seus scores serão salvos!" });
      navigate("/");
    } catch {
      toast({ title: "Erro", description: "Erro inesperado. Tente novamente.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    if (!password) {
      toast({ title: "Digite sua senha", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: alunoEmail,
        password,
      });

      if (error) {
        toast({ title: "Senha incorreta 😕", description: "Verifique sua senha e tente novamente.", variant: "destructive" });
        return;
      }

      // Get aluno data for localStorage
      const { data: loginData } = await supabase.functions.invoke("student-auth", {
        body: { action: "login", codigo: codigo.trim().toUpperCase() },
      });

      localStorage.setItem("aluno_session", JSON.stringify({
        id: loginData?.aluno_id,
        nome: loginData?.nome || alunoNome,
        codigo: loginData?.codigo || codigo,
      }));

      toast({ title: `Olá, ${alunoNome}! 🎉`, description: "Vamos aprender brincando!" });
      navigate("/");
    } catch {
      toast({ title: "Erro", description: "Erro inesperado.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen gradient-hero flex flex-col">
      <header className="container mx-auto px-4 py-6 flex items-center gap-4">
        <KidButton variant="ghost" size="sm" onClick={() => step === "identify" ? navigate("/auth") : setStep("identify")}>
          <ArrowLeft className="w-5 h-5" />
        </KidButton>
        <EduKidsLogo size="md" />
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-sm"
        >
          <KidCard padding="lg" className="relative">
            <div className="absolute -top-6 left-1/2 -translate-x-1/2">
              <div className="w-14 h-14 rounded-full gradient-secondary flex items-center justify-center shadow-elevated">
                <span className="text-3xl">
                  {step === "identify" ? "🎮" : step === "create_password" ? "🔐" : "🔑"}
                </span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {step === "identify" && (
                <motion.div
                  key="identify"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="pt-8 text-center"
                >
                  <h1 className="font-display text-2xl font-bold text-foreground mb-2">
                    Entrar como Aluno
                  </h1>
                  <p className="text-muted-foreground mb-8">
                    Use seu código e PIN para começar!
                  </p>

                  <div className="space-y-6">
                    <div className="space-y-2 text-left">
                      <Label className="font-display font-bold">Código do Aluno</Label>
                      <Input
                        placeholder="ALU-XXXXXX"
                        value={codigo}
                        onChange={(e) => setCodigo(e.target.value.toUpperCase())}
                        className="h-14 rounded-xl border-2 font-mono text-center text-xl tracking-wider"
                      />
                    </div>

                    <div className="space-y-2 text-left">
                      <Label className="font-display font-bold">PIN (4 dígitos)</Label>
                      <div className="flex justify-center gap-3">
                        {[0, 1, 2, 3].map((i) => (
                          <div
                            key={i}
                            className={`w-14 h-14 rounded-xl border-2 flex items-center justify-center text-2xl font-bold transition-all ${pin[i] ? "border-primary bg-primary/10 text-primary" : "border-muted bg-muted"
                              }`}
                          >
                            {pin[i] ? "●" : ""}
                          </div>
                        ))}
                      </div>
                      <Input
                        type="tel"
                        inputMode="numeric"
                        value={pin}
                        onChange={(e) => handlePinChange(e.target.value)}
                        maxLength={4}
                        className="h-14 rounded-xl border-2 font-mono text-center text-2xl tracking-[1em] mt-2"
                        placeholder="● ● ● ●"
                      />
                    </div>

                    <KidButton
                      variant="primary"
                      size="lg"
                      className="w-full"
                      onClick={handleCheckIdentity}
                      disabled={loading || pin.length !== 4 || !codigo.trim()}
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <span className="animate-spin">⏳</span> Verificando...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Sparkles className="w-5 h-5" /> Continuar 🚀
                        </span>
                      )}
                    </KidButton>
                  </div>
                </motion.div>
              )}

              {step === "create_password" && (
                <motion.div
                  key="create_password"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="pt-8 text-center"
                >
                  <h1 className="font-display text-2xl font-bold text-foreground mb-2">
                    Olá, {alunoNome}! 🎉
                  </h1>
                  <p className="text-muted-foreground mb-6">
                    Crie uma senha para salvar seus scores nos jogos!
                  </p>

                  <div className="space-y-4">
                    <div className="space-y-2 text-left">
                      <Label className="font-display font-bold flex items-center gap-2">
                        <Lock className="w-4 h-4" /> Criar Senha
                      </Label>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="Mínimo 4 caracteres"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="h-14 rounded-xl border-2 text-center text-lg pr-12"
                          maxLength={20}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-2 text-left">
                      <Label className="font-display font-bold flex items-center gap-2">
                        <KeyRound className="w-4 h-4" /> Confirmar Senha
                      </Label>
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="Repita a senha"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="h-14 rounded-xl border-2 text-center text-lg"
                        maxLength={20}
                      />
                    </div>

                    {password.length > 0 && password.length < 4 && (
                      <p className="text-sm text-destructive">A senha deve ter pelo menos 4 caracteres</p>
                    )}

                    {confirmPassword.length > 0 && password !== confirmPassword && (
                      <p className="text-sm text-destructive">As senhas não coincidem</p>
                    )}

                    <KidButton
                      variant="primary"
                      size="lg"
                      className="w-full"
                      onClick={handleCreatePassword}
                      disabled={loading || password.length < 4 || password !== confirmPassword}
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <span className="animate-spin">⏳</span> Criando conta...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Sparkles className="w-5 h-5" /> Criar e Jogar! 🎮
                        </span>
                      )}
                    </KidButton>
                  </div>
                </motion.div>
              )}

              {step === "enter_password" && (
                <motion.div
                  key="enter_password"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="pt-8 text-center"
                >
                  <h1 className="font-display text-2xl font-bold text-foreground mb-2">
                    Bem-vindo de volta, {alunoNome}! 👋
                  </h1>
                  <p className="text-muted-foreground mb-6">
                    Digite sua senha para continuar jogando!
                  </p>

                  <div className="space-y-4">
                    <div className="space-y-2 text-left">
                      <Label className="font-display font-bold flex items-center gap-2">
                        <Lock className="w-4 h-4" /> Sua Senha
                      </Label>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="Digite sua senha"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                          className="h-14 rounded-xl border-2 text-center text-lg pr-12"
                          maxLength={20}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                        >
                          {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                        </button>
                      </div>
                    </div>

                    <KidButton
                      variant="primary"
                      size="lg"
                      className="w-full"
                      onClick={handleLogin}
                      disabled={loading || !password}
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <span className="animate-spin">⏳</span> Entrando...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <Sparkles className="w-5 h-5" /> Vamos Jogar! 🚀
                        </span>
                      )}
                    </KidButton>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </KidCard>
        </motion.div>
      </main>
    </div>
  );
};

export default LoginAluno;

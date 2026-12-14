import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { z } from "zod";
import {
  Mail, Lock, Eye, EyeOff, ArrowRight, ArrowLeft,
  User, Building2, Phone, MapPin, FileText,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { KidButton } from "@/components/ui/kid-button";
import { RoleSelector, type UserRole } from "./RoleSelector";
import { useToast } from "@/hooks/use-toast";

const baseSchema = z.object({
  name: z.string().min(2, "Nome muito curto").max(100),
  email: z.string().email("Email inválido").max(255),
  password: z.string().min(6, "Mínimo 6 caracteres").max(100),
});

const escolaSchema = baseSchema.extend({
  institution_name: z.string().min(2, "Nome da escola muito curto").max(200),
  cnpj: z.string().optional(),
  endereco: z.string().optional(),
  telefone: z.string().optional(),
});

interface SignupFormProps {
  onToggleMode: () => void;
  forceRole?: UserRole;
}

export const SignupForm = ({ onToggleMode, forceRole }: SignupFormProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [step, setStep] = useState<1 | 2>(forceRole ? 2 : 1);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(forceRole || null);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    institution_name: "",
    cnpj: "",
    endereco: "",
    telefone: "",
  });

  const formatCNPJ = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    return numbers
      .replace(/(\d{2})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1/$2")
      .replace(/(\d{4})(\d)/, "$1-$2")
      .slice(0, 18);
  };

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "");
    return numbers
      .replace(/(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{5})(\d)/, "$1-$2")
      .slice(0, 15);
  };

  const handleInputChange = (field: string, value: string) => {
    let formattedValue = value;
    if (field === "cnpj") formattedValue = formatCNPJ(value);
    if (field === "telefone") formattedValue = formatPhone(value);

    setFormData((prev) => ({ ...prev, [field]: formattedValue }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
    setStep(2);
  };

  const validateForm = () => {
    try {
      if (selectedRole === "DIRETORIA") {
        escolaSchema.parse(formData);
      } else {
        baseSchema.parse(formData);
      }
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) newErrors[err.path[0] as string] = err.message;
        });
        setErrors(newErrors);
      }
      return false;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole || !validateForm()) return;

    setLoading(true);
    try {
      const redirectUrl = `${window.location.origin}/dashboard`;

      const metadata: Record<string, string> = {
        name: formData.name,
        role: selectedRole,
      };

      if (selectedRole === "DIRETORIA") {
        metadata.institution_name = formData.institution_name;
        if (formData.cnpj) metadata.cnpj = formData.cnpj;
        if (formData.endereco) metadata.endereco = formData.endereco;
        if (formData.telefone) metadata.telefone = formData.telefone;
      }

      const { error } = await supabase.auth.signUp({
        email: formData.email,
        password: formData.password,
        options: {
          emailRedirectTo: redirectUrl,
          data: metadata,
        },
      });

      if (error) {
        if (error.message.includes("already registered")) {
          toast({ title: "Email já cadastrado", description: "Esse email já está em uso. Tente fazer login.", variant: "destructive" });
        } else {
          toast({ title: "Erro ao criar conta", description: error.message, variant: "destructive" });
        }
        return;
      }

      toast({
        title: "Conta criada com sucesso! 🎉",
        description: "Verifique seu email para confirmar sua conta.",
      });

      // Se o Supabase logar automaticamente após o cadastro, redireciona
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        navigate("/dashboard");
      }
    } catch {
      toast({ title: "Erro", description: "Ocorreu um erro inesperado.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const roleLabel = {
    DIRETORIA: "📍 Cadastro de Escola",
    PROFESSOR: "👨‍🏫 Cadastro de Professor",
    RESPONSAVEL: "👨‍👩‍👧 Cadastro de Responsável",
  };

  return (
    <div>
      <AnimatePresence mode="wait">
        {step === 1 ? (
          <motion.div
            key="role-selection"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <RoleSelector selectedRole={selectedRole} onSelect={handleRoleSelect} />
          </motion.div>
        ) : (
          <motion.form
            key="signup-form"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            onSubmit={handleSubmit}
            className="space-y-4"
          >
            {!forceRole && (
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-2"
              >
                <ArrowLeft className="w-4 h-4" />
                <span className="text-sm font-medium">Voltar</span>
              </button>
            )}

            {selectedRole && (
              <div className="text-center mb-4">
                <span className="inline-flex items-center gap-2 bg-primary/10 rounded-full px-4 py-1.5 text-sm font-medium text-primary">
                  {roleLabel[selectedRole]}
                </span>
              </div>
            )}

            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="signup-name" className="font-display font-bold">Nome completo</Label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="signup-name"
                  type="text"
                  placeholder="Seu nome"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  className="pl-12 h-12 rounded-xl border-2 border-border focus:border-primary"
                />
              </div>
              {errors.name && <p className="text-destructive text-sm">{errors.name}</p>}
            </div>

            {/* School-specific fields */}
            {selectedRole === "DIRETORIA" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="signup-institution" className="font-display font-bold">
                    Nome da Escola *
                  </Label>
                  <div className="relative">
                    <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      id="signup-institution"
                      type="text"
                      placeholder="Nome da sua escola"
                      value={formData.institution_name}
                      onChange={(e) => handleInputChange("institution_name", e.target.value)}
                      className="pl-12 h-12 rounded-xl border-2 border-border focus:border-primary"
                    />
                  </div>
                  {errors.institution_name && (
                    <p className="text-destructive text-sm">{errors.institution_name}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="signup-cnpj" className="font-display font-bold text-sm">CNPJ</Label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="signup-cnpj"
                        type="text"
                        placeholder="Opcional"
                        value={formData.cnpj}
                        onChange={(e) => handleInputChange("cnpj", e.target.value)}
                        className="pl-10 h-10 rounded-xl border-2 border-border focus:border-primary text-sm"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-telefone" className="font-display font-bold text-sm">Telefone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        id="signup-telefone"
                        type="tel"
                        placeholder="Opcional"
                        value={formData.telefone}
                        onChange={(e) => handleInputChange("telefone", e.target.value)}
                        className="pl-10 h-10 rounded-xl border-2 border-border focus:border-primary text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="signup-endereco" className="font-display font-bold text-sm">Endereço</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="signup-endereco"
                      type="text"
                      placeholder="Opcional"
                      value={formData.endereco}
                      onChange={(e) => handleInputChange("endereco", e.target.value)}
                      className="pl-10 h-10 rounded-xl border-2 border-border focus:border-primary text-sm"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="signup-email" className="font-display font-bold">Email</Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="signup-email"
                  type="email"
                  placeholder="seu@email.com"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className="pl-12 h-12 rounded-xl border-2 border-border focus:border-primary"
                />
              </div>
              {errors.email && <p className="text-destructive text-sm">{errors.email}</p>}
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="signup-password" className="font-display font-bold">Senha</Label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Mínimo 6 caracteres"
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
                  Criar conta
                  <ArrowRight className="ml-2" />
                </>
              )}
            </KidButton>
          </motion.form>
        )}
      </AnimatePresence>

      <p className="text-center text-muted-foreground text-sm mt-6">
        Já tem conta?{" "}
        <button type="button" onClick={onToggleMode} className="text-primary font-bold hover:underline">
          Entrar
        </button>
      </p>
    </div>
  );
};

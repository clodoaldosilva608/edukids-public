import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { Building2, GraduationCap, Users, Gamepad2, Sparkles, ArrowRight } from "lucide-react";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { KidCard, KidCardContent } from "@/components/ui/kid-card";

const authOptions = [
  {
    title: "Escola",
    description: "Para diretores e gestores da instituição.",
    icon: Building2,
    path: "/login-escola",
    gradient: "gradient-primary",
  },
  {
    title: "Professor",
    description: "Área exclusiva para professores e mediadores.",
    icon: GraduationCap,
    path: "/login-professor",
    gradient: "gradient-accent",
  },
  {
    title: "Pais",
    description: "Para responsáveis que querem acompanhar seus filhos.",
    icon: Users,
    path: "/login-pais",
    gradient: "gradient-secondary",
  },
  {
    title: "Aluno",
    description: "Para crianças acessarem os jogos com seu código e PIN.",
    icon: Gamepad2,
    path: "/login-aluno",
    gradient: "gradient-accent",
  },
];

const AuthPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen gradient-hero flex flex-col">
      <header className="container mx-auto px-4 py-8 text-center md:text-left">
        <a href="/" title="Voltar para a home">
          <EduKidsLogo size="md" />
        </a>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8 flex flex-col items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 bg-primary/20 rounded-full px-4 py-2 mb-4">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-sm font-bold text-primary">Bem-vindo ao EduKids</span>
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground mb-4">
            Como você deseja entrar?
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Selecione o seu perfil para acessar a área exclusiva da plataforma.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl">
          {authOptions.map((option, index) => (
            <motion.div
              key={option.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <KidCard
                className="h-full group cursor-pointer hover:border-primary transition-all duration-300 shadow-soft hover:shadow-elevated overflow-hidden"
                onClick={() => navigate(option.path)}
              >
                <div className={`h-2 ${option.gradient}`} />
                <KidCardContent className="pt-8 pb-10 text-center">
                  <div className={`w-20 h-20 mx-auto rounded-3xl ${option.gradient} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-soft`}>
                    <option.icon className="w-10 h-10 text-primary-foreground" />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-foreground mb-3">{option.title}</h3>
                  <p className="text-muted-foreground mb-8 text-balance">
                    {option.description}
                  </p>
                  <div className="flex justify-center mt-auto">
                    <div className="inline-flex items-center gap-2 text-primary font-bold group-hover:gap-4 transition-all">
                      Acessar <ArrowRight className="w-5 h-5" />
                    </div>
                  </div>
                </KidCardContent>
              </KidCard>
            </motion.div>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-muted-foreground"
        >
          Ainda não tem conta? <a href="/login-escola" className="text-primary font-bold hover:underline">Comece agora mesmo</a>
        </motion.p>
      </main>
    </div>
  );
};

export default AuthPage;

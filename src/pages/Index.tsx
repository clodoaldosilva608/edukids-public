import React, { Suspense, lazy } from "react";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  Users,
  BookOpen,
  MessageCircle,
  Shield,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Gamepad2
} from "lucide-react";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard, KidCardContent, KidCardHeader, KidCardTitle, KidCardDescription } from "@/components/ui/kid-card";
import { GamesCarousel } from "@/components/ui/games-carousel";
import { LazyImage } from "@/components/ui/lazy-image";
import { Skeleton } from "@/components/ui/skeleton";
import heroImage from "@/assets/hero-illustration.png";

const features = [
  {
    icon: GraduationCap,
    title: "Gestão Escolar",
    description: "Administre turmas, professores e alunos de forma simples e intuitiva.",
    gradient: "gradient-primary",
  },
  {
    icon: Users,
    title: "Comunicação",
    description: "Conecte pais, professores e diretoria em tempo real.",
    gradient: "gradient-secondary",
  },
  {
    icon: BookOpen,
    title: "Conteúdos Interativos",
    description: "Materiais educacionais envolventes para cada faixa etária.",
    gradient: "gradient-accent",
  },
  {
    icon: MessageCircle,
    title: "Mensagens Seguras",
    description: "Chat protegido entre responsáveis e educadores.",
    gradient: "gradient-coral",
  },
];

const benefits = [
  "Acompanhamento diário do desenvolvimento",
  "Notificações em tempo real",
  "Calendário de atividades integrado",
  "Relatórios de desempenho",
  "Galeria de fotos segura",
  "Agenda digital completa",
];

const games = [
  {
    emoji: "🔤",
    title: "ABC Divertido",
    description: "Jogo de alfabetização com letras animadas",
    gradient: "gradient-primary",
    path: "/jogos/abc-divertido",
  },
  {
    emoji: "🔢",
    title: "Números Mágicos",
    description: "Aprenda a contar de forma divertida",
    gradient: "gradient-secondary",
    path: "/jogos/numeros-magicos",
  },
  {
    emoji: "🎨",
    title: "Cores e Formas",
    description: "Identifique cores e formas geométricas",
    gradient: "gradient-accent",
    path: "/jogos/cores-formas",
  },
  {
    emoji: "🧩",
    title: "Quebra-Cabeça",
    description: "Monte puzzles educativos",
    gradient: "gradient-coral",
    path: "/jogos/quebra-cabeca",
  },
  {
    emoji: "🧠",
    title: "Jogo da Memória",
    description: "Encontre os pares de cartas",
    gradient: "gradient-primary",
    path: "/jogos/memoria",
  },
  {
    emoji: "🔍",
    title: "Caça-Palavras",
    description: "Encontre palavras escondidas",
    gradient: "gradient-secondary",
    path: "/jogos/caca-palavras",
  },
  {
    emoji: "❌⭕",
    title: "Jogo da Velha",
    description: "Desafie o computador",
    gradient: "gradient-accent",
    path: "/jogos/jogo-da-velha",
  },
  {
    emoji: "🎯",
    title: "Jogo da Forca",
    description: "Adivinhe a palavra secreta",
    gradient: "gradient-coral",
    path: "/jogos/forca",
  },
  {
    emoji: "🧩",
    title: "Sequência Lógica",
    description: "Complete os padrões",
    gradient: "gradient-lavender",
    path: "/jogos/sequencia-logica",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: "easeOut" as const,
    },
  },
};

// Skeleton loader for sections
const SectionSkeleton = () => (
  <div className="space-y-4">
    <Skeleton className="h-8 w-64 mx-auto" />
    <Skeleton className="h-4 w-96 mx-auto" />
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
      {[1, 2, 3, 4].map((i) => (
        <Skeleton key={i} className="h-48 rounded-3xl" />
      ))}
    </div>
  </div>
);

const Index = () => {
  const [isMaster, setIsMaster] = React.useState(false);

  React.useEffect(() => {
    const checkMaster = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.email) return;
      const { data } = await (supabase as any).from("master_emails").select("email").eq("email", session.user.email).maybeSingle();
      if (data) setIsMaster(true);
    };
    checkMaster();
  }, []);

  return (
    <div className="min-h-screen gradient-hero">
      {/* Skip to main content link for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-primary focus:text-primary-foreground focus:px-4 focus:py-2 focus:rounded-xl"
      >
        Pular para o conteúdo principal
      </a>

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="container mx-auto px-4 py-6"
        role="banner"
      >
        <nav className="flex items-center justify-between gap-2" aria-label="Navegação principal">
          <EduKidsLogo size="md" />
          <div className="flex items-center gap-2 sm:gap-4">
            {isMaster && (
              <Link to="/admin" aria-label="Painel Admin">
                <KidButton variant="ghost" size="sm">
                  <Shield className="w-4 h-4 sm:mr-1" /> <span className="hidden sm:inline">Admin</span>
                </KidButton>
              </Link>
            )}
            <div className="hidden lg:flex items-center gap-6 mr-6">
              <Link to="/login-escola" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Escolas</Link>
              <Link to="/login-professor" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Professores</Link>
              <Link to="/login-pais" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">Responsáveis</Link>
            </div>
            <Link to="/auth" aria-label="Entrar na plataforma">
              <KidButton variant="outline" size="sm">
                Entrar
              </KidButton>
            </Link>
            <Link to="/auth?mode=signup" aria-label="Criar nova conta" className="hidden sm:block">
              <KidButton variant="primary" size="sm">
                Cadastrar
              </KidButton>
            </Link>
          </div>
        </nav>
      </motion.header>

      {/* Main Content */}
      <main id="main-content">
        {/* Hero Section */}
        <section className="container mx-auto px-4 py-12 md:py-20" aria-labelledby="hero-title">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center lg:text-left"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="inline-flex items-center gap-2 bg-secondary/20 rounded-full px-4 py-2 mb-6"
              >
                <Sparkles className="w-4 h-4 text-secondary-foreground" aria-hidden="true" />
                <span className="text-sm font-medium text-secondary-foreground">
                  Educação Infantil Inteligente
                </span>
              </motion.div>

              <h1
                id="hero-title"
                className="font-display text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6 leading-tight"
              >
                Aprender é uma{" "}
                <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  aventura
                </span>{" "}
                mágica! <span aria-hidden="true">✨</span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-xl mx-auto lg:mx-0">
                Plataforma completa para creches e pré-escolas. Gestão escolar,
                comunicação com pais e aprendizado interativo em um só lugar.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link to="/auth?mode=signup">
                  <KidButton variant="primary" size="xl" className="w-full sm:w-auto">
                    Começar Grátis
                    <ArrowRight className="ml-2" aria-hidden="true" />
                  </KidButton>
                </Link>
                <KidButton
                  variant="outline"
                  size="xl"
                  className="w-full sm:w-auto"
                  aria-label="Assistir demonstração da plataforma"
                >
                  Ver Demonstração
                </KidButton>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="absolute inset-0 gradient-primary rounded-3xl blur-3xl opacity-20 animate-pulse-glow" aria-hidden="true" />
              <LazyImage
                src={heroImage}
                alt="Crianças felizes aprendendo com tablets e livros em uma sala de aula colorida"
                className="relative rounded-3xl shadow-elevated w-full"
                fallback="/placeholder.svg"
              />
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section
          className="container mx-auto px-4 py-16 md:py-24"
          aria-labelledby="features-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <h2
              id="features-title"
              className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4"
            >
              Tudo que sua escola precisa <span aria-hidden="true">🎓</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Ferramentas poderosas e fáceis de usar para transformar a experiência educacional.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
            role="list"
          >
            {features.map((feature) => (
              <motion.div key={feature.title} variants={itemVariants} role="listitem">
                <KidCard className="h-full group cursor-pointer">
                  <KidCardHeader>
                    <div
                      className={`w-14 h-14 rounded-2xl ${feature.gradient} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300`}
                      aria-hidden="true"
                    >
                      <feature.icon className="w-7 h-7 text-primary-foreground" />
                    </div>
                    <KidCardTitle className="text-xl">{feature.title}</KidCardTitle>
                    <KidCardDescription>{feature.description}</KidCardDescription>
                  </KidCardHeader>
                </KidCard>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* Games Section with Carousel */}
        <section
          className="container mx-auto px-4 py-16 md:py-24 bg-muted/30 rounded-3xl my-8"
          aria-labelledby="games-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 bg-accent/20 rounded-full px-4 py-2 mb-4">
              <Gamepad2 className="w-4 h-4 text-accent" aria-hidden="true" />
              <span className="text-sm font-medium text-accent">
                Aprenda Brincando
              </span>
            </div>
            <h2
              id="games-title"
              className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4"
            >
              Jogos Educativos <span aria-hidden="true">🎮</span>
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Jogos interativos e divertidos para estimular o aprendizado das crianças.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <GamesCarousel games={games} />
          </motion.div>
        </section>

        {/* Benefits Section */}
        <section
          className="container mx-auto px-4 py-16 md:py-24"
          aria-labelledby="benefits-title"
        >
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <KidCard variant="gradient" padding="lg" className="relative overflow-hidden">
                <div className="absolute top-4 right-4" aria-hidden="true">
                  <Shield className="w-20 h-20 text-primary/10" />
                </div>
                <h3
                  id="benefits-title"
                  className="font-display text-2xl md:text-3xl font-bold text-foreground mb-6"
                >
                  Segurança em primeiro lugar <span aria-hidden="true">🔒</span>
                </h3>
                <p className="text-muted-foreground text-lg mb-8">
                  Dados criptografados, acesso controlado por perfil e conformidade total com a LGPD.
                  Sua escola e famílias protegidas.
                </p>
                <ul className="grid gap-3" role="list">
                  {benefits.map((benefit, index) => (
                    <motion.li
                      key={benefit}
                      initial={{ opacity: 0, x: -10 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center gap-3"
                    >
                      <CheckCircle2 className="w-5 h-5 text-accent flex-shrink-0" aria-hidden="true" />
                      <span className="text-foreground font-medium">{benefit}</span>
                    </motion.li>
                  ))}
                </ul>
              </KidCard>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <KidCard variant="primary" padding="lg">
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-2xl bg-primary-foreground/20 flex items-center justify-center flex-shrink-0"
                    aria-hidden="true"
                  >
                    <GraduationCap className="w-6 h-6 text-primary-foreground" />
                  </div>
                  <div>
                    <h4 className="font-display text-xl font-bold mb-2">Para Diretoria</h4>
                    <p className="opacity-90">
                      Dashboard completo, relatórios gerenciais e controle total da instituição.
                    </p>
                  </div>
                </div>
              </KidCard>

              <KidCard variant="accent" padding="lg">
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-2xl bg-accent-foreground/20 flex items-center justify-center flex-shrink-0"
                    aria-hidden="true"
                  >
                    <BookOpen className="w-6 h-6 text-accent-foreground" />
                  </div>
                  <div>
                    <h4 className="font-display text-xl font-bold mb-2">Para Professores</h4>
                    <p className="opacity-90">
                      Gestão de turmas, lançamento de atividades e comunicação fácil com responsáveis.
                    </p>
                  </div>
                </div>
              </KidCard>

              <KidCard variant="secondary" padding="lg">
                <div className="flex items-start gap-4">
                  <div
                    className="w-12 h-12 rounded-2xl bg-secondary-foreground/20 flex items-center justify-center flex-shrink-0"
                    aria-hidden="true"
                  >
                    <Users className="w-6 h-6 text-secondary-foreground" />
                  </div>
                  <div>
                    <h4 className="font-display text-xl font-bold mb-2">Para Famílias</h4>
                    <p className="opacity-90">
                      Acompanhe o dia a dia do seu filho, receba avisos e converse com a escola.
                    </p>
                  </div>
                </div>
              </KidCard>
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section
          className="container mx-auto px-4 py-16 md:py-24"
          aria-labelledby="cta-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <KidCard variant="primary" padding="lg" className="text-center">
              <div className="max-w-2xl mx-auto py-8">
                <h2
                  id="cta-title"
                  className="font-display text-3xl md:text-4xl font-bold mb-4"
                >
                  Pronto para transformar sua escola? <span aria-hidden="true">🚀</span>
                </h2>
                <p className="text-lg opacity-90 mb-8">
                  Junte-se a milhares de escolas que já estão usando o EduKids para
                  proporcionar a melhor experiência educacional.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link to="/auth?mode=signup">
                    <KidButton variant="secondary" size="xl">
                      Criar Conta Grátis
                      <ArrowRight className="ml-2" aria-hidden="true" />
                    </KidButton>
                  </Link>
                </div>
              </div>
            </KidCard>
          </motion.div>
        </section>
      </main>

      {/* Footer */}
      <footer
        className="container mx-auto px-4 py-12 border-t border-border mt-12"
        role="contentinfo"
      >
        <div className="grid md:grid-cols-3 gap-8 items-center text-center md:text-left">
          <div className="flex flex-col items-center md:items-start gap-4">
            <EduKidsLogo size="sm" />
            <p className="text-muted-foreground text-sm">
              Potencializando o futuro das crianças através da educação e tecnologia.
            </p>
          </div>

          <div className="flex flex-col items-center gap-2">
            <h4 className="font-display font-bold text-foreground">Links Úteis</h4>
            <Link to="/auth" className="text-sm text-muted-foreground hover:text-primary">Entrar</Link>
            <Link to="/auth?mode=signup" className="text-sm text-muted-foreground hover:text-primary">Cadastrar</Link>
          </div>

          <div className="flex flex-col items-center md:items-end gap-3">
            <h4 className="font-display font-bold text-foreground">Área Restrita</h4>
            <Link to="/login-admin">
              <KidButton variant="ghost" size="sm" className="text-muted-foreground hover:text-primary">
                <Shield className="w-4 h-4 mr-2" />
                Acesso Administrativo
              </KidButton>
            </Link>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-border/50 text-center">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} EduKids. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
import React, { Suspense, lazy } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Skeleton } from "@/components/ui/skeleton";
import { GameSettingsProvider } from "./contexts/GameSettingsContext";

// Eager load critical pages
import Index from "./pages/Index";
import AuthPage from "./pages/AuthPage";
import NotFound from "./pages/NotFound";

// Lazy load pages
const Dashboard = lazy(() => import("./pages/Dashboard"));
const DashboardEscola = lazy(() => import("./pages/DashboardEscola"));
const DashboardProfessor = lazy(() => import("./pages/DashboardProfessor"));
const DashboardPais = lazy(() => import("./pages/DashboardPais"));
const AguardandoVinculacao = lazy(() => import("./pages/AguardandoVinculacao"));
const ABCDivertido = lazy(() => import("./pages/games/ABCDivertido"));
const NumerosMagicos = lazy(() => import("./pages/games/NumerosMagicos"));
const CoresFormas = lazy(() => import("./pages/games/CoresFormas"));
const QuebraCabeca = lazy(() => import("./pages/games/QuebraCabeca"));
const JogoMemoria = lazy(() => import("./pages/games/JogoMemoria"));
const CacaPalavras = lazy(() => import("./pages/games/CacaPalavras"));
const JogoDaVelha = lazy(() => import("./pages/games/JogoDaVelha"));
const JogoDaForca = lazy(() => import("./pages/games/JogoDaForca"));
const SequenciaLogica = lazy(() => import("./pages/games/SequenciaLogica"));
const Mensagens = lazy(() => import("./pages/Mensagens"));
const Avisos = lazy(() => import("./pages/Avisos"));
const LoginAluno = lazy(() => import("./pages/LoginAluno"));
const LoginEscola = lazy(() => import("./pages/LoginEscola"));
const LoginProfessor = lazy(() => import("./pages/LoginProfessor"));
const LoginPais = lazy(() => import("./pages/LoginPais"));
const LoginAdmin = lazy(() => import("./pages/LoginAdmin"));
const Admin = lazy(() => import("./pages/Admin"));
const RelatorioAluno = lazy(() => import("./pages/RelatorioAluno"));
const CalendarioEscolar = lazy(() => import("./pages/CalendarioEscolar"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));

const queryClient = new QueryClient();

const PageLoader = () => (
  <div className="min-h-screen gradient-hero flex items-center justify-center p-4">
    <div className="text-center space-y-4">
      <div className="w-16 h-16 mx-auto rounded-full gradient-primary animate-pulse" />
      <Skeleton className="h-8 w-48 mx-auto" />
      <Skeleton className="h-4 w-32 mx-auto" />
    </div>
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <GameSettingsProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/dashboard/escola" element={<DashboardEscola />} />
              <Route path="/dashboard/professor" element={<DashboardProfessor />} />
              <Route path="/dashboard/pais" element={<DashboardPais />} />
              <Route path="/aguardando-vinculacao" element={<AguardandoVinculacao />} />
              <Route path="/jogos/abc-divertido" element={<ABCDivertido />} />
              <Route path="/jogos/numeros-magicos" element={<NumerosMagicos />} />
              <Route path="/jogos/cores-formas" element={<CoresFormas />} />
              <Route path="/jogos/quebra-cabeca" element={<QuebraCabeca />} />
              <Route path="/jogos/memoria" element={<JogoMemoria />} />
              <Route path="/jogos/caca-palavras" element={<CacaPalavras />} />
              <Route path="/jogos/jogo-da-velha" element={<JogoDaVelha />} />
              <Route path="/jogos/forca" element={<JogoDaForca />} />
              <Route path="/jogos/sequencia-logica" element={<SequenciaLogica />} />
              <Route path="/mensagens" element={<Mensagens />} />
              <Route path="/avisos" element={<Avisos />} />
              <Route path="/login-aluno" element={<LoginAluno />} />
              <Route path="/login-escola" element={<LoginEscola />} />
              <Route path="/login-professor" element={<LoginProfessor />} />
              <Route path="/login-pais" element={<LoginPais />} />
              <Route path="/login-admin" element={<LoginAdmin />} />
              <Route path="/admin" element={<Admin />} />
              <Route path="/relatorio/:alunoId" element={<RelatorioAluno />} />
              <Route path="/calendario" element={<CalendarioEscolar />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="*" element={<NotFound />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </GameSettingsProvider>
  </QueryClientProvider>
);

export default App;

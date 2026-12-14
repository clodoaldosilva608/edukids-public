import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Volume2, Star, RotateCcw, Sparkles } from "lucide-react";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard } from "@/components/ui/kid-card";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { useSpeak, type Language } from "@/hooks/useSpeak";
import { useGameScore } from "@/hooks/useGameScore";

interface Color {
  name: Record<Language, string>;
  hex: string;
  emoji: string;
}

const colors: Color[] = [
  { name: { pt: "Vermelho", en: "Red", es: "Rojo" }, hex: "#EF4444", emoji: "🔴" },
  { name: { pt: "Azul", en: "Blue", es: "Azul" }, hex: "#3B82F6", emoji: "🔵" },
  { name: { pt: "Amarelo", en: "Yellow", es: "Amarillo" }, hex: "#EAB308", emoji: "🟡" },
  { name: { pt: "Verde", en: "Green", es: "Verde" }, hex: "#22C55E", emoji: "🟢" },
  { name: { pt: "Laranja", en: "Orange", es: "Naranja" }, hex: "#F97316", emoji: "🟠" },
  { name: { pt: "Roxo", en: "Purple", es: "Morado" }, hex: "#A855F7", emoji: "🟣" },
  { name: { pt: "Rosa", en: "Pink", es: "Rosa" }, hex: "#EC4899", emoji: "💗" },
  { name: { pt: "Marrom", en: "Brown", es: "Marrón" }, hex: "#92400E", emoji: "🟤" },
  { name: { pt: "Preto", en: "Black", es: "Negro" }, hex: "#1F2937", emoji: "⚫" },
  { name: { pt: "Branco", en: "White", es: "Blanco" }, hex: "#F9FAFB", emoji: "⚪" },
  { name: { pt: "Cinza", en: "Gray", es: "Gris" }, hex: "#6B7280", emoji: "🩶" },
  { name: { pt: "Ciano", en: "Cyan", es: "Cian" }, hex: "#06B6D4", emoji: "🩵" },
  { name: { pt: "Dourado", en: "Gold", es: "Dorado" }, hex: "#D97706", emoji: "🥇" },
  { name: { pt: "Prata", en: "Silver", es: "Plata" }, hex: "#9CA3AF", emoji: "🥈" },
  { name: { pt: "Turquesa", en: "Turquoise", es: "Turquesa" }, hex: "#14B8A6", emoji: "💎" },
  { name: { pt: "Coral", en: "Coral", es: "Coral" }, hex: "#FB7185", emoji: "🪸" },
  { name: { pt: "Lavanda", en: "Lavender", es: "Lavanda" }, hex: "#A78BFA", emoji: "💜" },
  { name: { pt: "Pêssego", en: "Peach", es: "Durazno" }, hex: "#FDBA74", emoji: "🍑" },
  { name: { pt: "Menta", en: "Mint", es: "Menta" }, hex: "#6EE7B7", emoji: "🌿" },
  { name: { pt: "Índigo", en: "Indigo", es: "Índigo" }, hex: "#6366F1", emoji: "🔮" },
];

interface Shape {
  name: Record<Language, string>;
  emoji: string;
  svg: React.ReactNode;
}

const shapes: Shape[] = [
  { name: { pt: "Círculo", en: "Circle", es: "Círculo" }, emoji: "⭕", svg: <circle cx="50" cy="50" r="40" className="fill-primary" /> },
  { name: { pt: "Quadrado", en: "Square", es: "Cuadrado" }, emoji: "🟦", svg: <rect x="10" y="10" width="80" height="80" className="fill-secondary" /> },
  { name: { pt: "Triângulo", en: "Triangle", es: "Triángulo" }, emoji: "🔺", svg: <polygon points="50,10 90,90 10,90" className="fill-accent" /> },
  { name: { pt: "Retângulo", en: "Rectangle", es: "Rectángulo" }, emoji: "📘", svg: <rect x="10" y="25" width="80" height="50" className="fill-primary" /> },
  { name: { pt: "Estrela", en: "Star", es: "Estrella" }, emoji: "⭐", svg: <polygon points="50,5 61,40 98,40 68,62 79,97 50,75 21,97 32,62 2,40 39,40" className="fill-secondary" /> },
  { name: { pt: "Coração", en: "Heart", es: "Corazón" }, emoji: "❤️", svg: <path d="M50,88 C20,60 5,45 5,30 C5,15 20,5 35,5 C45,5 50,15 50,15 C50,15 55,5 65,5 C80,5 95,15 95,30 C95,45 80,60 50,88 Z" className="fill-destructive" /> },
];

type GameMode = "colors" | "shapes" | "quiz";

const labels = {
  pt: { colors: "🎨 Cores", shapes: "🔷 Formas", quiz: "🎯 Quiz", listen: "Ouvir", prev: "← Anterior", next: "Próxima →", allColors: "Todas as Cores", allShapes: "Todas as Formas", whatColor: "Qual é esta cor?", great: "Muito bem! +10 pontos", tryAgain: "Tente novamente!", newQ: "Nova pergunta", answered: "Perguntas respondidas" },
  en: { colors: "🎨 Colors", shapes: "🔷 Shapes", quiz: "🎯 Quiz", listen: "Listen", prev: "← Previous", next: "Next →", allColors: "All Colors", allShapes: "All Shapes", whatColor: "What color is this?", great: "Great job! +10 points", tryAgain: "Try again!", newQ: "New question", answered: "Questions answered" },
  es: { colors: "🎨 Colores", shapes: "🔷 Formas", quiz: "🎯 Quiz", listen: "Escuchar", prev: "← Anterior", next: "Siguiente →", allColors: "Todos los Colores", allShapes: "Todas las Formas", whatColor: "¿Qué color es este?", great: "¡Muy bien! +10 puntos", tryAgain: "¡Inténtalo de nuevo!", newQ: "Nueva pregunta", answered: "Preguntas respondidas" },
};

const CoresFormas = () => {
  const navigate = useNavigate();
  const { speak } = useSpeak();
  const { saveScore } = useGameScore();
  const [gameMode, setGameMode] = useState<GameMode>("colors");
  const [currentColorIndex, setCurrentColorIndex] = useState(0);
  const [currentShapeIndex, setCurrentShapeIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [language, setLanguage] = useState<Language>("pt");
  const [quizTarget, setQuizTarget] = useState<Color | null>(null);
  const [quizOptions, setQuizOptions] = useState<Color[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [quizCount, setQuizCount] = useState(0);

  const currentColor = colors[currentColorIndex];
  const currentShape = shapes[currentShapeIndex];
  const t = labels[language];

  useEffect(() => { if (gameMode === "quiz") generateQuiz(); }, [gameMode]);

  const generateQuiz = () => {
    const shuffled = [...colors].sort(() => Math.random() - 0.5);
    setQuizTarget(shuffled[0]);
    setQuizOptions(shuffled.slice(0, 4).sort(() => Math.random() - 0.5));
    setSelectedAnswer(null);
    setIsCorrect(null);
  };

  const getName = (color: Color) => color.name[language];
  const getShapeName = (shape: Shape) => shape.name[language];

  const handleQuizAnswer = (answer: string) => {
    if (!quizTarget) return;
    setSelectedAnswer(answer);
    const correct = answer === getName(quizTarget);
    setIsCorrect(correct);
    if (correct) {
      const newScore = score + 10;
      const newQuizCount = quizCount + 1;
      setScore(newScore);
      setQuizCount(newQuizCount);
      speak(language === "pt" ? "Muito bem!" : language === "en" ? "Great job!" : "¡Muy bien!", language);

      if (newQuizCount % 5 === 0) {
        saveScore({
          game_name: "Cores e Formas",
          score: newScore,
          level: "QUIZ",
        });
      }

      setTimeout(() => generateQuiz(), 1500);
    }
  };

  const nextColor = () => setCurrentColorIndex((prev) => (prev + 1) % colors.length);
  const prevColor = () => setCurrentColorIndex((prev) => (prev - 1 + colors.length) % colors.length);
  const nextShape = () => setCurrentShapeIndex((prev) => (prev + 1) % shapes.length);
  const prevShape = () => setCurrentShapeIndex((prev) => (prev - 1 + shapes.length) % shapes.length);

  return (
    <div className="min-h-screen gradient-hero">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b border-border shadow-soft">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <KidButton variant="ghost" size="sm" onClick={() => navigate("/")}>
                <ArrowLeft className="w-5 h-5" />
              </KidButton>
              <EduKidsLogo size="sm" />
            </div>
            <div className="flex items-center gap-2">
              <KidButton variant={language === "pt" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("pt")}>🇧🇷</KidButton>
              <KidButton variant={language === "en" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("en")}>🇺🇸</KidButton>
              <KidButton variant={language === "es" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("es")}>🇪🇸</KidButton>
              <div className="flex items-center gap-2 bg-secondary/20 px-4 py-2 rounded-full">
                <Star className="w-5 h-5 text-secondary fill-secondary" />
                <span className="font-display font-bold text-foreground">{score}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-center gap-2 md:gap-4 mb-8 flex-wrap">
          <KidButton variant={gameMode === "colors" ? "primary" : "outline"} size="sm" onClick={() => setGameMode("colors")}>{t.colors}</KidButton>
          <KidButton variant={gameMode === "shapes" ? "primary" : "outline"} size="sm" onClick={() => setGameMode("shapes")}>{t.shapes}</KidButton>
          <KidButton variant={gameMode === "quiz" ? "primary" : "outline"} size="sm" onClick={() => setGameMode("quiz")}>{t.quiz}</KidButton>
        </div>

        <AnimatePresence mode="wait">
          {gameMode === "colors" ? (
            <motion.div key={`color-${currentColorIndex}`} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="max-w-lg mx-auto">
              <KidCard className="text-center">
                <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}
                  className="w-40 h-40 rounded-full mx-auto mb-6 shadow-elevated"
                  style={{ backgroundColor: currentColor.hex, border: currentColor.hex === "#F9FAFB" ? "3px solid #D1D5DB" : "none" }}
                />
                <h3 className="font-display text-4xl font-bold mb-2" style={{ color: currentColor.hex === "#F9FAFB" ? "#1F2937" : currentColor.hex }}>
                  {getName(currentColor)}
                </h3>
                <div className="text-6xl mb-6">{currentColor.emoji}</div>
                <KidButton variant="accent" size="lg" onClick={() => speak(getName(currentColor), language)} className="mb-6">
                  <Volume2 className="w-6 h-6" /> {t.listen}
                </KidButton>
                <div className="flex justify-center gap-4">
                  <KidButton variant="outline" size="lg" onClick={prevColor}>{t.prev}</KidButton>
                  <KidButton variant="primary" size="lg" onClick={nextColor}>{t.next}</KidButton>
                </div>
              </KidCard>
              <div className="mt-8">
                <h4 className="font-display text-xl font-bold text-center text-foreground mb-4">{t.allColors} ({colors.length})</h4>
                <div className="flex flex-wrap justify-center gap-3">
                  {colors.map((color, index) => (
                    <motion.button key={index} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setCurrentColorIndex(index)}
                      className={`w-12 h-12 rounded-full transition-all shadow-card ${index === currentColorIndex ? "ring-4 ring-foreground scale-110" : ""}`}
                      style={{ backgroundColor: color.hex, border: color.hex === "#F9FAFB" ? "2px solid #D1D5DB" : "none" }}
                      title={getName(color)}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          ) : gameMode === "shapes" ? (
            <motion.div key={`shape-${currentShapeIndex}`} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="max-w-lg mx-auto">
              <KidCard className="text-center">
                <motion.svg viewBox="0 0 100 100" className="w-40 h-40 mx-auto mb-6" animate={{ rotate: [0, 5, -5, 0] }} transition={{ duration: 3, repeat: Infinity }}>
                  {currentShape.svg}
                </motion.svg>
                <h3 className="font-display text-4xl font-bold text-foreground mb-4">{getShapeName(currentShape)}</h3>
                <div className="text-6xl mb-6">{currentShape.emoji}</div>
                <KidButton variant="accent" size="lg" onClick={() => speak(getShapeName(currentShape), language)} className="mb-6">
                  <Volume2 className="w-6 h-6" /> {t.listen}
                </KidButton>
                <div className="flex justify-center gap-4">
                  <KidButton variant="outline" size="lg" onClick={prevShape}>{t.prev}</KidButton>
                  <KidButton variant="primary" size="lg" onClick={nextShape}>{t.next}</KidButton>
                </div>
              </KidCard>
              <div className="mt-8">
                <h4 className="font-display text-xl font-bold text-center text-foreground mb-4">{t.allShapes}</h4>
                <div className="flex flex-wrap justify-center gap-4">
                  {shapes.map((shape, index) => (
                    <motion.button key={index} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setCurrentShapeIndex(index)}
                      className={`text-4xl p-3 rounded-xl transition-all ${index === currentShapeIndex ? "bg-primary/20 ring-2 ring-primary" : "bg-muted hover:bg-primary/10"}`}
                    >{shape.emoji}</motion.button>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div key="quiz" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-lg mx-auto">
              <KidCard className="text-center">
                <div className="mb-4"><span className="text-sm font-bold text-muted-foreground">{t.answered}: {quizCount}</span></div>
                <h3 className="font-display text-2xl font-bold text-foreground mb-6">{t.whatColor}</h3>
                {quizTarget && (
                  <>
                    <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 1.5, repeat: Infinity }}
                      className="w-32 h-32 rounded-full mx-auto mb-6 shadow-elevated"
                      style={{ backgroundColor: quizTarget.hex, border: quizTarget.hex === "#F9FAFB" ? "3px solid #D1D5DB" : "none" }}
                    />
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      {quizOptions.map((option, i) => {
                        const optName = getName(option);
                        const targetName = getName(quizTarget);
                        return (
                          <motion.button key={i} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                            onClick={() => !selectedAnswer && handleQuizAnswer(optName)}
                            disabled={!!selectedAnswer}
                            className={`text-xl font-display font-bold p-4 rounded-2xl transition-all ${selectedAnswer === optName ? (isCorrect ? "bg-green-500 text-white" : "bg-destructive text-white")
                              : selectedAnswer && optName === targetName ? "bg-green-500 text-white"
                                : "bg-muted hover:bg-primary/20 text-foreground"
                              }`}
                          >{option.emoji} {optName}</motion.button>
                        );
                      })}
                    </div>
                    {isCorrect !== null && (
                      <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} className={`text-2xl font-bold ${isCorrect ? "text-green-500" : "text-destructive"}`}>
                        {isCorrect ? <span className="flex items-center justify-center gap-2"><Sparkles className="w-6 h-6" /> {t.great}</span> : <span>{t.tryAgain}</span>}
                      </motion.div>
                    )}
                    {!isCorrect && selectedAnswer && (
                      <KidButton variant="outline" className="mt-4" onClick={generateQuiz}><RotateCcw className="w-5 h-5" /> {t.newQ}</KidButton>
                    )}
                  </>
                )}
              </KidCard>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default CoresFormas;

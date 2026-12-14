import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Volume2, Star, RotateCcw, Sparkles } from "lucide-react";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard } from "@/components/ui/kid-card";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { Progress } from "@/components/ui/progress";
import { useSpeak, type Language } from "@/hooks/useSpeak";
import { useGameScore } from "@/hooks/useGameScore";
import { useGameSettings } from "@/contexts/GameSettingsContext";
import { GameSettingsPanel } from "@/components/dashboard/GameSettingsPanel";

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const letterWords: Record<string, Record<Language, { word: string; emoji: string }>> = {
  A: { pt: { word: "Abelha", emoji: "🐝" }, en: { word: "Apple", emoji: "🍎" }, es: { word: "Abeja", emoji: "🐝" } },
  B: { pt: { word: "Bola", emoji: "⚽" }, en: { word: "Ball", emoji: "⚽" }, es: { word: "Balón", emoji: "⚽" } },
  C: { pt: { word: "Casa", emoji: "🏠" }, en: { word: "Cat", emoji: "🐱" }, es: { word: "Casa", emoji: "🏠" } },
  D: { pt: { word: "Dado", emoji: "🎲" }, en: { word: "Dog", emoji: "🐶" }, es: { word: "Dado", emoji: "🎲" } },
  E: { pt: { word: "Elefante", emoji: "🐘" }, en: { word: "Elephant", emoji: "🐘" }, es: { word: "Elefante", emoji: "🐘" } },
  F: { pt: { word: "Flor", emoji: "🌸" }, en: { word: "Fish", emoji: "🐟" }, es: { word: "Flor", emoji: "🌸" } },
  G: { pt: { word: "Gato", emoji: "🐱" }, en: { word: "Grape", emoji: "🍇" }, es: { word: "Gato", emoji: "🐱" } },
  H: { pt: { word: "Hipopótamo", emoji: "🦛" }, en: { word: "Horse", emoji: "🐴" }, es: { word: "Hipopótamo", emoji: "🦛" } },
  I: { pt: { word: "Iglu", emoji: "🏔️" }, en: { word: "Ice cream", emoji: "🍦" }, es: { word: "Iglú", emoji: "🏔️" } },
  J: { pt: { word: "Jacaré", emoji: "🐊" }, en: { word: "Juice", emoji: "🧃" }, es: { word: "Jaguar", emoji: "🐆" } },
  K: { pt: { word: "Kiwi", emoji: "🥝" }, en: { word: "Kite", emoji: "🪁" }, es: { word: "Koala", emoji: "🐨" } },
  L: { pt: { word: "Leão", emoji: "🦁" }, en: { word: "Lion", emoji: "🦁" }, es: { word: "León", emoji: "🦁" } },
  M: { pt: { word: "Macaco", emoji: "🐵" }, en: { word: "Moon", emoji: "🌙" }, es: { word: "Mono", emoji: "🐵" } },
  N: { pt: { word: "Navio", emoji: "🚢" }, en: { word: "Nest", emoji: "🪹" }, es: { word: "Nube", emoji: "☁️" } },
  O: { pt: { word: "Ovo", emoji: "🥚" }, en: { word: "Orange", emoji: "🍊" }, es: { word: "Oso", emoji: "🐻" } },
  P: { pt: { word: "Pato", emoji: "🦆" }, en: { word: "Penguin", emoji: "🐧" }, es: { word: "Pato", emoji: "🦆" } },
  Q: { pt: { word: "Queijo", emoji: "🧀" }, en: { word: "Queen", emoji: "👑" }, es: { word: "Queso", emoji: "🧀" } },
  R: { pt: { word: "Rato", emoji: "🐭" }, en: { word: "Rabbit", emoji: "🐰" }, es: { word: "Ratón", emoji: "🐭" } },
  S: { pt: { word: "Sol", emoji: "☀️" }, en: { word: "Sun", emoji: "☀️" }, es: { word: "Sol", emoji: "☀️" } },
  T: { pt: { word: "Tartaruga", emoji: "🐢" }, en: { word: "Tiger", emoji: "🐯" }, es: { word: "Tortuga", emoji: "🐢" } },
  U: { pt: { word: "Uva", emoji: "🍇" }, en: { word: "Umbrella", emoji: "☂️" }, es: { word: "Uva", emoji: "🍇" } },
  V: { pt: { word: "Vaca", emoji: "🐄" }, en: { word: "Violin", emoji: "🎻" }, es: { word: "Vaca", emoji: "🐄" } },
  W: { pt: { word: "Waffle", emoji: "🧇" }, en: { word: "Whale", emoji: "🐳" }, es: { word: "Waffle", emoji: "🧇" } },
  X: { pt: { word: "Xícara", emoji: "☕" }, en: { word: "Xylophone", emoji: "🎵" }, es: { word: "Xilófono", emoji: "🎵" } },
  Y: { pt: { word: "Yakisoba", emoji: "🍜" }, en: { word: "Yarn", emoji: "🧶" }, es: { word: "Yate", emoji: "⛵" } },
  Z: { pt: { word: "Zebra", emoji: "🦓" }, en: { word: "Zebra", emoji: "🦓" }, es: { word: "Zorro", emoji: "🦊" } },
};

const t = {
  pt: { letter: "Letra", of: "de", explore: "🔍 Explorar", quiz: "🎯 Quiz", listen: "Ouvir", prev: "← Anterior", next: "Próxima →", allLetters: "Todas as Letras", whichLetter: "Qual letra começa com...", great: "Muito bem! +10 pontos", tryAgain: "Tente novamente!", retry: "Tentar de novo", congrats: "Parabéns!", completed: "Você completou o alfabeto!", score: "Pontuação:", playAgain: "Jogar Novamente" },
  en: { letter: "Letter", of: "of", explore: "🔍 Explore", quiz: "🎯 Quiz", listen: "Listen", prev: "← Previous", next: "Next →", allLetters: "All Letters", whichLetter: "Which letter starts with...", great: "Great job! +10 points", tryAgain: "Try again!", retry: "Try again", congrats: "Congratulations!", completed: "You completed the alphabet!", score: "Score:", playAgain: "Play Again" },
  es: { letter: "Letra", of: "de", explore: "🔍 Explorar", quiz: "🎯 Quiz", listen: "Escuchar", prev: "← Anterior", next: "Siguiente →", allLetters: "Todas las Letras", whichLetter: "¿Qué letra empieza con...", great: "¡Muy bien! +10 puntos", tryAgain: "¡Inténtalo de nuevo!", retry: "Intentar de nuevo", congrats: "¡Felicidades!", completed: "¡Completaste el alfabeto!", score: "Puntuación:", playAgain: "Jugar de Nuevo" },
};

const ABCDivertido = () => {
  const navigate = useNavigate();
  const { speak } = useSpeak();
  const { isAutoplay, isLocked } = useGameSettings();
  const [currentLetterIndex, setCurrentLetterIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [gameMode, setGameMode] = useState<"explore" | "quiz">("explore");
  const [quizOptions, setQuizOptions] = useState<string[]>([]);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [language, setLanguage] = useState<Language>("pt");
  const { saveScore } = useGameScore();

  const currentLetter = alphabet[currentLetterIndex];
  const letterInfo = letterWords[currentLetter][language];
  const labels = t[language];

  useEffect(() => { if (gameMode === "quiz") generateQuizOptions(); }, [currentLetterIndex, gameMode]);

  const generateQuizOptions = () => {
    const correctAnswer = currentLetter;
    const wrongOptions = alphabet.filter((l) => l !== correctAnswer).sort(() => Math.random() - 0.5).slice(0, 3);
    setQuizOptions([...wrongOptions, correctAnswer].sort(() => Math.random() - 0.5));
    setSelectedAnswer(null);
    setIsCorrect(null);
  };

  const speakLetter = () => {
    speak(`${currentLetter}. ${letterInfo.word}`, language);
    if (isAutoplay && gameMode === "explore") {
      setTimeout(() => {
        nextLetter();
      }, 3000);
    }
  };

  const nextLetter = () => {
    if (currentLetterIndex < alphabet.length - 1) {
      setCurrentLetterIndex((prev) => prev + 1);
    } else {
      setShowCelebration(true);
      saveScore({
        game_name: "ABCDivertido",
        score: score,
      });
    }
  };

  const prevLetter = () => { if (currentLetterIndex > 0) setCurrentLetterIndex((prev) => prev - 1); };

  const handleQuizAnswer = (answer: string) => {
    setSelectedAnswer(answer);
    const correct = answer === currentLetter;
    setIsCorrect(correct);
    if (correct) {
      setScore((prev) => prev + 10);
      speak(language === "pt" ? "Muito bem!" : language === "en" ? "Great job!" : "¡Muy bien!", language);
      setTimeout(() => nextLetter(), 1500);
    }
  };

  const resetGame = () => { setCurrentLetterIndex(0); setScore(0); setShowCelebration(false); setGameMode("explore"); };

  const progress = ((currentLetterIndex + 1) / alphabet.length) * 100;

  return (
    <div className="min-h-screen gradient-hero">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b border-border shadow-soft">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <KidButton variant="ghost" size="sm" onClick={() => navigate("/")} disabled={isLocked}><ArrowLeft className="w-5 h-5" /></KidButton>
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
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-bold text-muted-foreground">{labels.letter} {currentLetterIndex + 1} {labels.of} {alphabet.length}</span>
            <span className="text-sm font-bold text-primary">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-3" />
        </div>

        <div className="flex justify-center gap-4 mb-8">
          <KidButton variant={gameMode === "explore" ? "primary" : "outline"} onClick={() => setGameMode("explore")}>{labels.explore}</KidButton>
          <KidButton variant={gameMode === "quiz" ? "primary" : "outline"} onClick={() => setGameMode("quiz")}>{labels.quiz}</KidButton>
        </div>

        <AnimatePresence mode="wait">
          {showCelebration ? (
            <motion.div key="celebration" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-center">
              <KidCard variant="primary" padding="lg" className="max-w-md mx-auto">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="font-display text-3xl font-bold mb-4">{labels.congrats}</h2>
                <p className="text-xl mb-2">{labels.completed}</p>
                <p className="text-2xl font-bold mb-6">{labels.score} {score} <Star className="inline w-6 h-6 fill-secondary text-secondary" /></p>
                <KidButton variant="secondary" size="lg" onClick={resetGame}><RotateCcw className="w-5 h-5" /> {labels.playAgain}</KidButton>
              </KidCard>
            </motion.div>
          ) : gameMode === "explore" ? (
            <motion.div
              key={`explore-${currentLetter}`}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="max-w-lg mx-auto"
              onViewportEnter={() => {
                if (isAutoplay) {
                  setTimeout(() => speakLetter(), 500);
                }
              }}
            >
              <KidCard className="text-center">
                <motion.div animate={{ scale: [1, 1.1, 1], rotate: [0, -5, 5, 0] }} transition={{ duration: 2, repeat: Infinity }} className="text-9xl font-display font-bold text-primary mb-4">{currentLetter}</motion.div>
                <div className="text-7xl mb-4">{letterInfo.emoji}</div>
                <h3 className="font-display text-3xl font-bold text-foreground mb-6">{letterInfo.word}</h3>
                <KidButton variant="accent" size="lg" onClick={speakLetter} className="mb-6"><Volume2 className="w-6 h-6" /> {labels.listen}</KidButton>
                <div className="flex justify-center gap-4">
                  <KidButton variant="outline" size="lg" onClick={prevLetter} disabled={currentLetterIndex === 0 || isLocked}>{labels.prev}</KidButton>
                  <KidButton variant="primary" size="lg" onClick={nextLetter} disabled={isLocked}>{labels.next}</KidButton>
                </div>
              </KidCard>
            </motion.div>
          ) : (
            <motion.div key={`quiz-${currentLetter}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-lg mx-auto">
              <KidCard className="text-center">
                <h3 className="font-display text-2xl font-bold text-foreground mb-4">{labels.whichLetter}</h3>
                <div className="text-7xl mb-2">{letterInfo.emoji}</div>
                <p className="text-2xl font-bold text-primary mb-6">{letterInfo.word}</p>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {quizOptions.map((option) => (
                    <motion.button key={option} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => !selectedAnswer && handleQuizAnswer(option)} disabled={!!selectedAnswer}
                      className={`text-5xl font-display font-bold p-6 rounded-2xl transition-all ${selectedAnswer === option ? (isCorrect ? "bg-green-500 text-white" : "bg-destructive text-white")
                        : selectedAnswer && option === currentLetter ? "bg-green-500 text-white"
                          : "bg-muted hover:bg-primary/20 text-foreground"
                        }`}
                    >{option}</motion.button>
                  ))}
                </div>
                {isCorrect !== null && (
                  <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} className={`text-2xl font-bold ${isCorrect ? "text-green-500" : "text-destructive"}`}>
                    {isCorrect ? <span className="flex items-center justify-center gap-2"><Sparkles className="w-6 h-6" /> {labels.great}</span> : <span>{labels.tryAgain}</span>}
                  </motion.div>
                )}
                {!isCorrect && selectedAnswer && (
                  <KidButton variant="outline" className="mt-4" onClick={generateQuizOptions}><RotateCcw className="w-5 h-5" /> {labels.retry}</KidButton>
                )}
              </KidCard>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8">
          <h4 className="font-display text-xl font-bold text-center text-foreground mb-4">{labels.allLetters}</h4>
          <div className="flex flex-wrap justify-center gap-2">
            {alphabet.map((letter, index) => (
              <motion.button key={letter} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setCurrentLetterIndex(index)}
                className={`w-10 h-10 rounded-xl font-display font-bold text-lg transition-all ${index === currentLetterIndex ? "gradient-primary text-primary-foreground shadow-elevated"
                  : index < currentLetterIndex ? "bg-green-100 text-green-600 border-2 border-green-300"
                    : "bg-muted text-muted-foreground hover:bg-primary/10"
                  }`}
              >{letter}</motion.button>
            ))}
          </div>
        </div>
      </main>
      <GameSettingsPanel />
    </div>
  );
};

export default ABCDivertido;

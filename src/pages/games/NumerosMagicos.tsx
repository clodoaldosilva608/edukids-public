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

const numbers = Array.from({ length: 10 }, (_, i) => i + 1);

const numberEmojis: Record<number, string[]> = {
  1: ["🌟"], 2: ["🎈", "🎈"], 3: ["🍎", "🍎", "🍎"],
  4: ["🦋", "🦋", "🦋", "🦋"], 5: ["🌸", "🌸", "🌸", "🌸", "🌸"],
  6: ["🐟", "🐟", "🐟", "🐟", "🐟", "🐟"],
  7: ["🍀", "🍀", "🍀", "🍀", "🍀", "🍀", "🍀"],
  8: ["🌈", "🌈", "🌈", "🌈", "🌈", "🌈", "🌈", "🌈"],
  9: ["🎵", "🎵", "🎵", "🎵", "🎵", "🎵", "🎵", "🎵", "🎵"],
  10: ["⭐", "⭐", "⭐", "⭐", "⭐", "⭐", "⭐", "⭐", "⭐", "⭐"],
};

const numberWords: Record<Language, Record<number, string>> = {
  pt: { 1: "Um", 2: "Dois", 3: "Três", 4: "Quatro", 5: "Cinco", 6: "Seis", 7: "Sete", 8: "Oito", 9: "Nove", 10: "Dez" },
  en: { 1: "One", 2: "Two", 3: "Three", 4: "Four", 5: "Five", 6: "Six", 7: "Seven", 8: "Eight", 9: "Nine", 10: "Ten" },
  es: { 1: "Uno", 2: "Dos", 3: "Tres", 4: "Cuatro", 5: "Cinco", 6: "Seis", 7: "Siete", 8: "Ocho", 9: "Nueve", 10: "Diez" },
};

type GameMode = "explore" | "count" | "sum";

const t = {
  pt: {
    explore: "🔍 Explorar", count: "🔢 Contar", sum: "➕ Somar",
    congrats: "Parabéns!", learnedAll: "Você aprendeu todos os números!",
    score: "Pontuação:", playAgain: "Jogar Novamente", hear: "Ouvir",
    prev: "← Anterior", next: "Próximo →", allNumbers: "Todos os Números",
    howMany: "Quantos itens você vê?", great: "Muito bem! +10 pontos",
    tryAgain: "Tente novamente!", retry: "Tentar de novo",
    howMuch: "Quanto é...", excellent: "Excelente! +15 pontos",
    newProblem: "Nova conta", numberOf: "Número", of: "de",
  },
  en: {
    explore: "🔍 Explore", count: "🔢 Count", sum: "➕ Add",
    congrats: "Congratulations!", learnedAll: "You learned all the numbers!",
    score: "Score:", playAgain: "Play Again", hear: "Listen",
    prev: "← Previous", next: "Next →", allNumbers: "All Numbers",
    howMany: "How many items do you see?", great: "Great job! +10 points",
    tryAgain: "Try again!", retry: "Try again",
    howMuch: "What is...", excellent: "Excellent! +15 points",
    newProblem: "New problem", numberOf: "Number", of: "of",
  },
  es: {
    explore: "🔍 Explorar", count: "🔢 Contar", sum: "➕ Sumar",
    congrats: "¡Felicidades!", learnedAll: "¡Aprendiste todos los números!",
    score: "Puntuación:", playAgain: "Jugar de Nuevo", hear: "Escuchar",
    prev: "← Anterior", next: "Siguiente →", allNumbers: "Todos los Números",
    howMany: "¿Cuántos elementos ves?", great: "¡Muy bien! +10 puntos",
    tryAgain: "¡Inténtalo de nuevo!", retry: "Intentar de nuevo",
    howMuch: "¿Cuánto es...", excellent: "¡Excelente! +15 puntos",
    newProblem: "Nuevo problema", numberOf: "Número", of: "de",
  },
};

const NumerosMagicos = () => {
  const navigate = useNavigate();
  const { speak } = useSpeak();
  const { saveScore } = useGameScore();
  const { isAutoplay, isLocked } = useGameSettings();
  const [currentNumberIndex, setCurrentNumberIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const [gameMode, setGameMode] = useState<GameMode>("explore");
  const [language, setLanguage] = useState<Language>("pt");

  const [countOptions, setCountOptions] = useState<number[]>([]);
  const [selectedCount, setSelectedCount] = useState<number | null>(null);
  const [isCountCorrect, setIsCountCorrect] = useState<boolean | null>(null);

  const [sumProblem, setSumProblem] = useState<{ a: number; b: number } | null>(null);
  const [sumOptions, setSumOptions] = useState<number[]>([]);
  const [selectedSum, setSelectedSum] = useState<number | null>(null);
  const [isSumCorrect, setIsSumCorrect] = useState<boolean | null>(null);

  const currentNumber = numbers[currentNumberIndex];
  const labels = t[language];
  const words = numberWords[language];

  useEffect(() => {
    if (gameMode === "count") generateCountOptions();
    else if (gameMode === "sum") generateSumProblem();
  }, [currentNumberIndex, gameMode]);

  const generateCountOptions = () => {
    const correct = currentNumber;
    const wrongOptions = numbers.filter((n) => n !== correct).sort(() => Math.random() - 0.5).slice(0, 3);
    setCountOptions([...wrongOptions, correct].sort(() => Math.random() - 0.5));
    setSelectedCount(null);
    setIsCountCorrect(null);
  };

  const generateSumProblem = () => {
    const a = Math.floor(Math.random() * 5) + 1;
    const b = Math.floor(Math.random() * 5) + 1;
    const correct = a + b;
    const wrongOptions = [correct - 2, correct - 1, correct + 1, correct + 2]
      .filter((n) => n > 0 && n <= 10 && n !== correct).slice(0, 3);
    setSumProblem({ a, b });
    setSumOptions([...wrongOptions, correct].sort(() => Math.random() - 0.5));
    setSelectedSum(null);
    setIsSumCorrect(null);
  };

  const speakNumber = () => {
    speak(`${currentNumber}. ${words[currentNumber]}`, language);
    if (isAutoplay && gameMode === "explore") {
      setTimeout(() => {
        nextNumber();
      }, 3000);
    }
  };

  const nextNumber = () => {
    if (currentNumberIndex < numbers.length - 1) {
      setCurrentNumberIndex((prev) => prev + 1);
    } else {
      setShowCelebration(true);
      saveScore({
        game_name: "Números Mágicos",
        score: score,
        level: gameMode.toUpperCase(),
      });
    }
  };

  const prevNumber = () => {
    if (currentNumberIndex > 0) setCurrentNumberIndex((prev) => prev - 1);
  };

  const handleCountAnswer = (answer: number) => {
    if (selectedCount !== null) return;
    setSelectedCount(answer);
    const correct = answer === currentNumber;
    setIsCountCorrect(correct);
    if (correct) {
      setScore((prev) => prev + 10);
      speak(language === "pt" ? "Muito bem!" : language === "en" ? "Great job!" : "¡Muy bien!", language);
      setTimeout(() => nextNumber(), 1500);
    }
  };

  const handleSumAnswer = (answer: number) => {
    if (!sumProblem || selectedSum !== null) return;
    setSelectedSum(answer);
    const correct = answer === sumProblem.a + sumProblem.b;
    setIsSumCorrect(correct);
    if (correct) {
      setScore((prev) => prev + 15);
      speak(language === "pt" ? "Excelente!" : language === "en" ? "Excellent!" : "¡Excelente!", language);
      setTimeout(() => generateSumProblem(), 1500);
    }
  };

  const resetGame = () => {
    setCurrentNumberIndex(0);
    setScore(0);
    setShowCelebration(false);
    setGameMode("explore");
  };

  const progress = ((currentNumberIndex + 1) / numbers.length) * 100;

  return (
    <div className="min-h-screen gradient-hero">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b border-border shadow-soft">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <KidButton variant="ghost" size="sm" onClick={() => navigate("/")} disabled={isLocked}>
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
        {gameMode !== "sum" && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-muted-foreground">{labels.numberOf} {currentNumberIndex + 1} {labels.of} {numbers.length}</span>
              <span className="text-sm font-bold text-primary">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-3" />
          </div>
        )}

        <div className="flex justify-center gap-2 md:gap-4 mb-8 flex-wrap">
          <KidButton variant={gameMode === "explore" ? "primary" : "outline"} size="sm" onClick={() => setGameMode("explore")}>{labels.explore}</KidButton>
          <KidButton variant={gameMode === "count" ? "primary" : "outline"} size="sm" onClick={() => setGameMode("count")}>{labels.count}</KidButton>
          <KidButton variant={gameMode === "sum" ? "primary" : "outline"} size="sm" onClick={() => setGameMode("sum")}>{labels.sum}</KidButton>
        </div>

        <AnimatePresence mode="wait">
          {showCelebration ? (
            <motion.div key="celebration" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-center">
              <KidCard variant="primary" padding="lg" className="max-w-md mx-auto">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="font-display text-3xl font-bold mb-4">{labels.congrats}</h2>
                <p className="text-xl mb-2">{labels.learnedAll}</p>
                <p className="text-2xl font-bold mb-6">{labels.score} {score} <Star className="inline w-6 h-6 fill-secondary text-secondary" /></p>
                <KidButton variant="secondary" size="lg" onClick={resetGame}><RotateCcw className="w-5 h-5" /> {labels.playAgain}</KidButton>
              </KidCard>
            </motion.div>
          ) : gameMode === "explore" ? (
            <motion.div
              key={`explore-${currentNumber}`}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="max-w-lg mx-auto"
              onViewportEnter={() => {
                if (isAutoplay) {
                  setTimeout(() => speakNumber(), 500);
                }
              }}
            >
              <KidCard className="text-center">
                <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 1.5, repeat: Infinity }} className="text-8xl font-display font-bold text-primary mb-4">{currentNumber}</motion.div>
                <h3 className="font-display text-3xl font-bold text-foreground mb-4">{words[currentNumber]}</h3>
                <div className="flex flex-wrap justify-center gap-2 mb-6">
                  {numberEmojis[currentNumber].map((emoji, i) => (
                    <motion.span key={i} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.1 }} className="text-4xl">{emoji}</motion.span>
                  ))}
                </div>
                <KidButton variant="accent" size="lg" onClick={speakNumber} className="mb-6"><Volume2 className="w-6 h-6" /> {labels.hear}</KidButton>
                <div className="flex justify-center gap-4">
                  <KidButton variant="outline" size="lg" onClick={prevNumber} disabled={currentNumberIndex === 0 || isLocked}>{labels.prev}</KidButton>
                  <KidButton variant="primary" size="lg" onClick={nextNumber} disabled={isLocked}>{labels.next}</KidButton>
                </div>
              </KidCard>
            </motion.div>
          ) : gameMode === "count" ? (
            <motion.div key={`count-${currentNumber}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-lg mx-auto">
              <KidCard className="text-center">
                <h3 className="font-display text-2xl font-bold text-foreground mb-4">{labels.howMany}</h3>
                <div className="flex flex-wrap justify-center gap-3 mb-6 min-h-[100px]">
                  {numberEmojis[currentNumber].map((emoji, i) => (
                    <motion.span key={i} initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.15 }} className="text-5xl">{emoji}</motion.span>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {countOptions.map((option) => (
                    <motion.button key={option} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleCountAnswer(option)} disabled={!!selectedCount}
                      className={`text-4xl font-display font-bold p-6 rounded-2xl transition-all ${selectedCount === option ? (isCountCorrect ? "bg-green-500 text-white" : "bg-destructive text-white")
                        : selectedCount && option === currentNumber ? "bg-green-500 text-white"
                          : "bg-muted hover:bg-primary/20 text-foreground"
                        }`}
                    >{option}</motion.button>
                  ))}
                </div>
                {isCountCorrect !== null && (
                  <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} className={`text-2xl font-bold ${isCountCorrect ? "text-green-500" : "text-destructive"}`}>
                    {isCountCorrect ? <span className="flex items-center justify-center gap-2"><Sparkles className="w-6 h-6" /> {labels.great}</span> : <span>{labels.tryAgain}</span>}
                  </motion.div>
                )}
                {!isCountCorrect && selectedCount && (
                  <KidButton variant="outline" className="mt-4" onClick={generateCountOptions}><RotateCcw className="w-5 h-5" /> {labels.retry}</KidButton>
                )}
              </KidCard>
            </motion.div>
          ) : (
            <motion.div key="sum" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-lg mx-auto">
              <KidCard className="text-center">
                <h3 className="font-display text-2xl font-bold text-foreground mb-6">{labels.howMuch}</h3>
                {sumProblem && (
                  <>
                    <div className="flex items-center justify-center gap-4 mb-6">
                      <span className="text-6xl font-display font-bold text-primary">{sumProblem.a}</span>
                      <span className="text-4xl font-bold text-foreground">+</span>
                      <span className="text-6xl font-display font-bold text-primary">{sumProblem.b}</span>
                      <span className="text-4xl font-bold text-foreground">=</span>
                      <span className="text-6xl font-display font-bold text-muted-foreground">?</span>
                    </div>
                    <div className="flex flex-wrap justify-center gap-2 mb-6">
                      {Array.from({ length: sumProblem.a }).map((_, i) => (<span key={`a-${i}`} className="text-3xl">🔵</span>))}
                      <span className="text-2xl mx-2">+</span>
                      {Array.from({ length: sumProblem.b }).map((_, i) => (<span key={`b-${i}`} className="text-3xl">🔴</span>))}
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      {sumOptions.map((option) => (
                        <motion.button key={option} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleSumAnswer(option)} disabled={!!selectedSum}
                          className={`text-4xl font-display font-bold p-6 rounded-2xl transition-all ${selectedSum === option ? (isSumCorrect ? "bg-green-500 text-white" : "bg-destructive text-white")
                            : selectedSum && option === sumProblem.a + sumProblem.b ? "bg-green-500 text-white"
                              : "bg-muted hover:bg-primary/20 text-foreground"
                            }`}
                        >{option}</motion.button>
                      ))}
                    </div>
                    {isSumCorrect !== null && (
                      <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} className={`text-2xl font-bold ${isSumCorrect ? "text-green-500" : "text-destructive"}`}>
                        {isSumCorrect ? <span className="flex items-center justify-center gap-2"><Sparkles className="w-6 h-6" /> {labels.excellent}</span> : <span>{labels.tryAgain}</span>}
                      </motion.div>
                    )}
                    {!isSumCorrect && selectedSum && (
                      <KidButton variant="outline" className="mt-4" onClick={generateSumProblem}><RotateCcw className="w-5 h-5" /> {labels.newProblem}</KidButton>
                    )}
                  </>
                )}
              </KidCard>
            </motion.div>
          )}
        </AnimatePresence>

        {gameMode !== "sum" && (
          <div className="mt-8">
            <h4 className="font-display text-xl font-bold text-center text-foreground mb-4">{labels.allNumbers}</h4>
            <div className="flex flex-wrap justify-center gap-3">
              {numbers.map((num, index) => (
                <motion.button key={num} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => setCurrentNumberIndex(index)}
                  className={`w-12 h-12 rounded-xl font-display font-bold text-xl transition-all ${index === currentNumberIndex ? "gradient-primary text-primary-foreground shadow-elevated"
                    : index < currentNumberIndex ? "bg-green-100 text-green-600 border-2 border-green-300"
                      : "bg-muted text-muted-foreground hover:bg-primary/10"
                    }`}
                >{num}</motion.button>
              ))}
            </div>
          </div>
        )}
      </main>
      <GameSettingsPanel />
    </div>
  );
};

export default NumerosMagicos;

import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Star, RotateCcw, Trophy, Clock } from "lucide-react";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard } from "@/components/ui/kid-card";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { useGameScore } from "@/hooks/useGameScore";
import { useSpeak, type Language } from "@/hooks/useSpeak";

interface Card { id: number; emoji: string; isFlipped: boolean; isMatched: boolean; }
type Difficulty = "easy" | "medium" | "hard";

const themes = {
  animais: ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐨", "🐯", "🦁", "🐮"],
  frutas: ["🍎", "🍊", "🍋", "🍇", "🍓", "🍌", "🍑", "🍒", "🥝", "🍍", "🥭", "🍈"],
  esportes: ["⚽", "🏀", "🎾", "🏐", "🏈", "⚾", "🎱", "🏓", "🏸", "🥊", "🎯", "🏒"],
};

const t = {
  pt: { easy: "🌟 Fácil", medium: "⭐ Médio", hard: "💫 Difícil", memory: "🧠 Jogo da Memória", findPairs: "Encontre todos os pares de cartas!", moves: "Movimentos", pairs: "Pares", congrats: "Parabéns!", foundAll: "Você encontrou todos os pares!", time: "Tempo", scoreAdded: "Pontuação adicionada!", playAgain: "Jogar Novamente", restart: "Reiniciar", good: "Boa!" },
  en: { easy: "🌟 Easy", medium: "⭐ Medium", hard: "💫 Hard", memory: "🧠 Memory Game", findPairs: "Find all matching pairs!", moves: "Moves", pairs: "Pairs", congrats: "Congratulations!", foundAll: "You found all the pairs!", time: "Time", scoreAdded: "Score added!", playAgain: "Play Again", restart: "Restart", good: "Nice!" },
  es: { easy: "🌟 Fácil", medium: "⭐ Medio", hard: "💫 Difícil", memory: "🧠 Juego de Memoria", findPairs: "¡Encuentra todos los pares!", moves: "Movimientos", pairs: "Pares", congrats: "¡Felicidades!", foundAll: "¡Encontraste todos los pares!", time: "Tiempo", scoreAdded: "¡Puntuación añadida!", playAgain: "Jugar de Nuevo", restart: "Reiniciar", good: "¡Bien!" },
};

const JogoMemoria = () => {
  const navigate = useNavigate();
  const { saveScore, userId } = useGameScore();
  const { speak } = useSpeak();
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matches, setMatches] = useState(0);
  const [timer, setTimer] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [theme, setTheme] = useState<keyof typeof themes>("animais");
  const [score, setScore] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [language, setLanguage] = useState<Language>("pt");

  const labels = t[language];
  const getPairCount = () => difficulty === "easy" ? 4 : difficulty === "medium" ? 6 : 8;

  const initializeGame = useCallback(() => {
    const pairCount = getPairCount();
    const selectedEmojis = themes[theme].slice(0, pairCount);
    const shuffled = [...selectedEmojis, ...selectedEmojis]
      .map((emoji, index) => ({ id: index, emoji, isFlipped: false, isMatched: false }))
      .sort(() => Math.random() - 0.5);
    setCards(shuffled); setFlippedCards([]); setMoves(0); setMatches(0);
    setTimer(0); setIsComplete(false); setIsPlaying(true); setIsLocked(false);
  }, [difficulty, theme]);

  useEffect(() => { initializeGame(); }, [initializeGame]);
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && !isComplete) interval = setInterval(() => setTimer((prev) => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [isPlaying, isComplete]);

  useEffect(() => {
    const pairCount = getPairCount();
    if (matches === pairCount && matches > 0) {
      setIsComplete(true); setIsPlaying(false);
      const finalScore = Math.max(100 - moves * 2 - Math.floor(timer / 5) + (difficulty === "easy" ? 0 : difficulty === "medium" ? 50 : 100) + matches * 10, 10);
      setScore((prev) => prev + finalScore);
      speak(labels.congrats, language);
      if (userId) saveScore({ game_name: "memoria", score: finalScore, level: difficulty, time_seconds: timer, moves });
    }
  }, [matches]);

  const handleCardClick = (cardId: number) => {
    if (isLocked || isComplete) return;
    const card = cards.find((c) => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;

    const newFlipped = [...flippedCards, cardId];
    setFlippedCards(newFlipped);
    setCards((prev) => prev.map((c) => (c.id === cardId ? { ...c, isFlipped: true } : c)));

    if (newFlipped.length === 2) {
      setMoves((prev) => prev + 1);
      setIsLocked(true);
      const [first, second] = newFlipped;
      const firstCard = cards.find((c) => c.id === first);
      const secondCard = cards.find((c) => c.id === second);

      if (firstCard && secondCard && firstCard.emoji === secondCard.emoji) {
        setCards((prev) => prev.map((c) => c.id === first || c.id === second ? { ...c, isMatched: true, isFlipped: true } : c));
        setMatches((prev) => prev + 1);
        setFlippedCards([]); setIsLocked(false);
        speak(labels.good, language);
      } else {
        setTimeout(() => {
          setCards((prev) => prev.map((c) => c.id === first || c.id === second ? { ...c, isFlipped: false } : c));
          setFlippedCards([]); setIsLocked(false);
        }, 1000);
      }
    }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  return (
    <div className="min-h-screen gradient-hero">
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b border-border shadow-soft">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <KidButton variant="ghost" size="sm" onClick={() => navigate("/")}><ArrowLeft className="w-5 h-5" /></KidButton>
              <EduKidsLogo size="sm" />
            </div>
            <div className="flex items-center gap-2">
              <KidButton variant={language === "pt" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("pt")}>🇧🇷</KidButton>
              <KidButton variant={language === "en" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("en")}>🇺🇸</KidButton>
              <KidButton variant={language === "es" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("es")}>🇪🇸</KidButton>
              <div className="flex items-center gap-2 bg-muted px-3 py-1.5 rounded-full">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span className="font-mono font-bold text-foreground">{formatTime(timer)}</span>
              </div>
              <div className="flex items-center gap-2 bg-secondary/20 px-4 py-2 rounded-full">
                <Star className="w-5 h-5 text-secondary fill-secondary" />
                <span className="font-display font-bold text-foreground">{score}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
            <KidButton key={d} variant={difficulty === d ? "primary" : "outline"} size="sm" onClick={() => setDifficulty(d)}>
              {t[language][d]}
            </KidButton>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {Object.keys(themes).map((th) => (
            <KidButton key={th} variant={theme === th ? "secondary" : "ghost"} size="sm" onClick={() => setTheme(th as keyof typeof themes)}>
              {th === "animais" ? "🐶" : th === "frutas" ? "🍎" : "⚽"} {th.charAt(0).toUpperCase() + th.slice(1)}
            </KidButton>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {isComplete ? (
            <motion.div key="complete" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-center">
              <KidCard variant="primary" padding="lg" className="max-w-md mx-auto">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="font-display text-3xl font-bold mb-4">{labels.congrats}</h2>
                <p className="text-xl mb-2">{labels.foundAll}</p>
                <div className="grid grid-cols-2 gap-4 my-6">
                  <div className="bg-primary-foreground/20 rounded-xl p-4"><p className="text-sm opacity-80">{labels.moves}</p><p className="text-2xl font-bold">{moves}</p></div>
                  <div className="bg-primary-foreground/20 rounded-xl p-4"><p className="text-sm opacity-80">{labels.time}</p><p className="text-2xl font-bold">{formatTime(timer)}</p></div>
                </div>
                <div className="flex items-center justify-center gap-2 mb-6"><Trophy className="w-6 h-6" /><span className="text-xl">{labels.scoreAdded}</span></div>
                <KidButton variant="secondary" size="lg" onClick={initializeGame}><RotateCcw className="w-5 h-5" /> {labels.playAgain}</KidButton>
              </KidCard>
            </motion.div>
          ) : (
            <motion.div key="game" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-lg mx-auto">
              <KidCard className="text-center">
                <h3 className="font-display text-2xl font-bold text-foreground mb-2">{labels.memory}</h3>
                <p className="text-muted-foreground mb-4">{labels.findPairs}</p>
                <div className="flex justify-center gap-6 mb-4">
                  <span className="text-sm font-bold text-muted-foreground">{labels.moves}: {moves}</span>
                  <span className="text-sm font-bold text-muted-foreground">{labels.pairs}: {matches}/{getPairCount()}</span>
                </div>
                <div className="grid gap-3 mx-auto mb-6" style={{ gridTemplateColumns: `repeat(4, 1fr)`, maxWidth: "320px" }}>
                  {cards.map((card) => (
                    <motion.button key={card.id} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => handleCardClick(card.id)}
                      className={`aspect-square rounded-xl text-3xl flex items-center justify-center cursor-pointer transition-colors duration-200 ${
                        card.isMatched ? "bg-green-100 border-2 border-green-300" : card.isFlipped ? "bg-muted border-2 border-primary/30" : "bg-primary hover:bg-primary/90"
                      }`}
                    >
                      {card.isFlipped || card.isMatched ? <span className="text-3xl">{card.emoji}</span> : <span className="text-2xl">❓</span>}
                    </motion.button>
                  ))}
                </div>
                <KidButton variant="outline" onClick={initializeGame}><RotateCcw className="w-5 h-5" /> {labels.restart}</KidButton>
              </KidCard>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default JogoMemoria;

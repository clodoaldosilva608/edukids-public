import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Star, RotateCcw, Sparkles, Trophy, Clock, Volume2 } from "lucide-react";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard } from "@/components/ui/kid-card";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { useSpeak, type Language } from "@/hooks/useSpeak";
import { useGameScore } from "@/hooks/useGameScore";

interface PuzzlePiece { id: number; currentPosition: number; correctPosition: number; emoji: string; }
interface Puzzle { name: Record<Language, string>; pieces: string[]; size: number; }

const puzzles: Puzzle[] = [
  { name: { pt: "Animais da Fazenda", en: "Farm Animals", es: "Animales de Granja" }, pieces: ["🐄", "🐖", "🐔", "🐴", "🐑", "🐐", "🦆", "🐇", "🐈"], size: 3 },
  { name: { pt: "Frutas Deliciosas", en: "Delicious Fruits", es: "Frutas Deliciosas" }, pieces: ["🍎", "🍊", "🍋", "🍇", "🍓", "🍌", "🍑", "🍒", "🥝"], size: 3 },
  { name: { pt: "Animais do Mar", en: "Sea Animals", es: "Animales del Mar" }, pieces: ["🐳", "🐬", "🦈", "🐙", "🦀", "🐠", "🦑", "🐡", "🦞"], size: 3 },
  { name: { pt: "Esportes", en: "Sports", es: "Deportes" }, pieces: ["⚽", "🏀", "🎾", "🏐", "🏈", "⚾", "🎱", "🏓", "🏸"], size: 3 },
];

type Difficulty = "easy" | "medium" | "hard";

const t = {
  pt: { easy: "🌟 Fácil", medium: "⭐ Médio", hard: "💫 Difícil", congrats: "Parabéns!", completed: "Você completou o quebra-cabeça!", moves: "Movimentos", time: "Tempo", scoreAdded: "Pontuação ganha!", playAgain: "Jogar Novamente", next: "Próximo →", swap: "Clique em duas peças para trocar", restart: "Reiniciar", correctOrder: "Ordem correta:", listen: "Ouvir" },
  en: { easy: "🌟 Easy", medium: "⭐ Medium", hard: "💫 Hard", congrats: "Congratulations!", completed: "You completed the puzzle!", moves: "Moves", time: "Time", scoreAdded: "Score earned!", playAgain: "Play Again", next: "Next →", swap: "Click two pieces to swap them", restart: "Restart", correctOrder: "Correct order:", listen: "Listen" },
  es: { easy: "🌟 Fácil", medium: "⭐ Medio", hard: "💫 Difícil", congrats: "¡Felicidades!", completed: "¡Completaste el rompecabezas!", moves: "Movimientos", time: "Tiempo", scoreAdded: "¡Puntuación ganada!", playAgain: "Jugar de Nuevo", next: "Siguiente →", swap: "Haz clic en dos piezas para intercambiarlas", restart: "Reiniciar", correctOrder: "Orden correcto:", listen: "Escuchar" },
};

const QuebraCabeca = () => {
  const navigate = useNavigate();
  const { speak } = useSpeak();
  const [currentPuzzleIndex, setCurrentPuzzleIndex] = useState(0);
  const [pieces, setPieces] = useState<PuzzlePiece[]>([]);
  const [selectedPiece, setSelectedPiece] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [score, setScore] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [timer, setTimer] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [language, setLanguage] = useState<Language>("pt");
  const { saveScore, userId } = useGameScore();

  const currentPuzzle = puzzles[currentPuzzleIndex];
  const labels = t[language];

  const initializePuzzle = useCallback(() => {
    const shuffleAmount = difficulty === "easy" ? 5 : difficulty === "medium" ? 15 : 30;
    const initialPieces: PuzzlePiece[] = currentPuzzle.pieces.map((emoji, index) => ({ id: index, currentPosition: index, correctPosition: index, emoji }));
    const shuffledPieces = [...initialPieces];
    for (let i = 0; i < shuffleAmount; i++) {
      const idx1 = Math.floor(Math.random() * shuffledPieces.length);
      const idx2 = Math.floor(Math.random() * shuffledPieces.length);
      const temp = shuffledPieces[idx1].currentPosition;
      shuffledPieces[idx1].currentPosition = shuffledPieces[idx2].currentPosition;
      shuffledPieces[idx2].currentPosition = temp;
    }
    setPieces(shuffledPieces); setMoves(0); setTimer(0); setIsComplete(false); setIsPlaying(true); setSelectedPiece(null);
  }, [currentPuzzle, difficulty]);

  useEffect(() => { initializePuzzle(); }, [initializePuzzle]);
  useEffect(() => { let interval: NodeJS.Timeout; if (isPlaying && !isComplete) interval = setInterval(() => setTimer((p) => p + 1), 1000); return () => clearInterval(interval); }, [isPlaying, isComplete]);
  useEffect(() => {
    if (pieces.length > 0 && pieces.every((p) => p.currentPosition === p.correctPosition) && isPlaying) {
      setIsComplete(true); setIsPlaying(false);
      const finalScore = Math.max(100 - moves * 2 - Math.floor(timer / 10) + (difficulty === "easy" ? 0 : difficulty === "medium" ? 50 : 100), 10);
      setScore((p) => p + finalScore);
      speak(labels.congrats, language);
      if (userId) saveScore({ game_name: "quebra-cabeca", score: finalScore, level: difficulty });
    }
  }, [pieces, isPlaying, labels.congrats, language, saveScore, score, userId, difficulty, moves, timer]);

  const handlePieceClick = (pieceId: number) => {
    if (isComplete) return;
    if (selectedPiece === null) { setSelectedPiece(pieceId); }
    else {
      if (selectedPiece !== pieceId) {
        setPieces((prev) => { const np = [...prev]; const p1 = np.find((p) => p.id === selectedPiece)!; const p2 = np.find((p) => p.id === pieceId)!; const tmp = p1.currentPosition; p1.currentPosition = p2.currentPosition; p2.currentPosition = tmp; return np; });
        setMoves((p) => p + 1);
      }
      setSelectedPiece(null);
    }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
  const gridSize = currentPuzzle.size;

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
              <div className="flex items-center gap-2 bg-muted px-3 py-1.5 rounded-full"><Clock className="w-4 h-4 text-muted-foreground" /><span className="font-mono font-bold text-foreground">{formatTime(timer)}</span></div>
              <div className="flex items-center gap-2 bg-secondary/20 px-4 py-2 rounded-full"><Star className="w-5 h-5 text-secondary fill-secondary" /><span className="font-display font-bold text-foreground">{score}</span></div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-center gap-2 md:gap-4 mb-6 flex-wrap">
          {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
            <KidButton key={d} variant={difficulty === d ? "primary" : "outline"} size="sm" onClick={() => setDifficulty(d)}>{labels[d]}</KidButton>
          ))}
        </div>
        <div className="flex justify-center gap-2 mb-8 flex-wrap">
          {puzzles.map((puzzle, index) => (
            <KidButton key={index} variant={index === currentPuzzleIndex ? "secondary" : "ghost"} size="sm" onClick={() => setCurrentPuzzleIndex(index)}>
              {puzzle.pieces[0]} {puzzle.name[language]}
            </KidButton>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {isComplete ? (
            <motion.div key="complete" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-center">
              <KidCard variant="primary" padding="lg" className="max-w-md mx-auto">
                <div className="text-6xl mb-4">🎉</div>
                <h2 className="font-display text-3xl font-bold mb-4">{labels.congrats}</h2>
                <p className="text-xl mb-2">{labels.completed}</p>
                <div className="grid grid-cols-2 gap-4 my-6">
                  <div className="bg-primary-foreground/20 rounded-xl p-4"><p className="text-sm opacity-80">{labels.moves}</p><p className="text-2xl font-bold">{moves}</p></div>
                  <div className="bg-primary-foreground/20 rounded-xl p-4"><p className="text-sm opacity-80">{labels.time}</p><p className="text-2xl font-bold">{formatTime(timer)}</p></div>
                </div>
                <div className="flex items-center justify-center gap-2 mb-6"><Trophy className="w-6 h-6" /><span className="text-xl">{labels.scoreAdded}</span></div>
                <div className="flex gap-4 justify-center">
                  <KidButton variant="secondary" size="lg" onClick={initializePuzzle}><RotateCcw className="w-5 h-5" /> {labels.playAgain}</KidButton>
                  <KidButton variant="outline" size="lg" onClick={() => setCurrentPuzzleIndex((p) => (p + 1) % puzzles.length)}>{labels.next}</KidButton>
                </div>
              </KidCard>
            </motion.div>
          ) : (
            <motion.div key="puzzle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-md mx-auto">
              <KidCard className="text-center">
                <h3 className="font-display text-2xl font-bold text-foreground mb-2">{currentPuzzle.name[language]}</h3>
                <p className="text-muted-foreground mb-4">{labels.swap}</p>
                <div className="flex justify-center gap-6 mb-4"><span className="text-sm font-bold text-muted-foreground">{labels.moves}: {moves}</span></div>
                <div className="grid gap-2 mx-auto mb-6" style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)`, maxWidth: `${gridSize * 80}px` }}>
                  {Array.from({ length: gridSize * gridSize }).map((_, position) => {
                    const piece = pieces.find((p) => p.currentPosition === position);
                    if (!piece) return null;
                    const isSelected = selectedPiece === piece.id;
                    const isCorrect = piece.currentPosition === piece.correctPosition;
                    return (
                      <motion.button key={piece.id} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                        animate={{ scale: isSelected ? 1.1 : 1, boxShadow: isSelected ? "0 0 20px rgba(59, 130, 246, 0.5)" : "none" }}
                        onClick={() => {
                          handlePieceClick(piece.id);
                          speak(piece.emoji, language);
                        }}
                        className={`aspect-square rounded-xl text-4xl flex items-center justify-center transition-all cursor-pointer ${
                          isSelected ? "bg-primary/30 ring-4 ring-primary" : isCorrect ? "bg-green-100 border-2 border-green-300" : "bg-muted hover:bg-primary/10"
                        }`}
                      >{piece.emoji}</motion.button>
                    );
                  })}
                </div>
                <div className="border-t border-border pt-4">
                  <p className="text-sm text-muted-foreground mb-3">{labels.correctOrder}</p>
                  <div className="grid gap-1 mx-auto" style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)`, maxWidth: `${gridSize * 40}px` }}>
                    {currentPuzzle.pieces.map((emoji, index) => (<div key={index} className="aspect-square rounded-lg bg-muted/50 flex items-center justify-center text-xl">{emoji}</div>))}
                  </div>
                </div>
                <div className="mt-6">
                  <KidButton variant="outline" onClick={initializePuzzle}><RotateCcw className="w-5 h-5" /> {labels.restart}</KidButton>
                </div>
              </KidCard>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};

export default QuebraCabeca;

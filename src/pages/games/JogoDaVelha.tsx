import React, { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Star, RotateCcw, Trophy, Bot, User } from "lucide-react";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard } from "@/components/ui/kid-card";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { useGameScore } from "@/hooks/useGameScore";
import { useSpeak, type Language } from "@/hooks/useSpeak";

type Player = "X" | "O" | null;
type Board = Player[];
type Difficulty = "easy" | "medium" | "hard";

const winningCombinations = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];

const t = {
  pt: { easy: "🌟 Fácil", medium: "⭐ Médio", hard: "💫 Difícil", title: "❌⭕ Jogo da Velha", youWon: "🎉 Você ganhou!", computerWon: "🤖 Computador ganhou!", tie: "🤝 Empate!", yourTurn: "Sua vez! (❌)", computerTurn: "Vez do computador... (⭕)", scoreAdded: "Pontuação adicionada!", playAgain: "Jogar Novamente", restart: "Reiniciar", congrats: "Parabéns, você ganhou!", computerWins: "O computador ganhou!", tieMsg: "Empate!" },
  en: { easy: "🌟 Easy", medium: "⭐ Medium", hard: "💫 Hard", title: "❌⭕ Tic Tac Toe", youWon: "🎉 You won!", computerWon: "🤖 Computer won!", tie: "🤝 Tie!", yourTurn: "Your turn! (❌)", computerTurn: "Computer's turn... (⭕)", scoreAdded: "Score added!", playAgain: "Play Again", restart: "Restart", congrats: "Congratulations, you won!", computerWins: "Computer won!", tieMsg: "It's a tie!" },
  es: { easy: "🌟 Fácil", medium: "⭐ Medio", hard: "💫 Difícil", title: "❌⭕ Tres en Raya", youWon: "🎉 ¡Ganaste!", computerWon: "🤖 ¡Ganó la computadora!", tie: "🤝 ¡Empate!", yourTurn: "¡Tu turno! (❌)", computerTurn: "Turno de la computadora... (⭕)", scoreAdded: "¡Puntuación añadida!", playAgain: "Jugar de Nuevo", restart: "Reiniciar", congrats: "¡Felicidades, ganaste!", computerWins: "¡Ganó la computadora!", tieMsg: "¡Empate!" },
};

const JogoDaVelha = () => {
  const navigate = useNavigate();
  const { saveScore, userId } = useGameScore();
  const { speak } = useSpeak();
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [isPlayerTurn, setIsPlayerTurn] = useState(true);
  const [winner, setWinner] = useState<Player | "tie" | null>(null);
  const [score, setScore] = useState(0);
  const [wins, setWins] = useState(0);
  const [losses, setLosses] = useState(0);
  const [ties, setTies] = useState(0);
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [winningLine, setWinningLine] = useState<number[] | null>(null);
  const [language, setLanguage] = useState<Language>("pt");

  const labels = t[language];

  const checkWinner = useCallback((b: Board): Player | "tie" | null => {
    for (const combo of winningCombinations) {
      const [a, bc, c] = combo;
      if (b[a] && b[a] === b[bc] && b[a] === b[c]) { setWinningLine(combo); return b[a]; }
    }
    return b.every((cell) => cell !== null) ? "tie" : null;
  }, []);

  const getAIMove = useCallback((b: Board): number => {
    const empty = b.map((c, i) => c === null ? i : null).filter((i) => i !== null) as number[];
    if (empty.length === 0) return -1;
    if (difficulty === "easy") return empty[Math.floor(Math.random() * empty.length)];
    if (difficulty === "medium" && Math.random() < 0.5) return empty[Math.floor(Math.random() * empty.length)];
    for (const cell of empty) { const test = [...b]; test[cell] = "O"; if (checkWinner(test) === "O") return cell; }
    for (const cell of empty) { const test = [...b]; test[cell] = "X"; if (checkWinner(test) === "X") return cell; }
    if (empty.includes(4)) return 4;
    const corners = [0, 2, 6, 8].filter((c) => empty.includes(c));
    if (corners.length > 0) return corners[Math.floor(Math.random() * corners.length)];
    return empty[Math.floor(Math.random() * empty.length)];
  }, [difficulty, checkWinner]);

  const makeAIMove = useCallback(() => {
    const move = getAIMove(board);
    if (move !== -1) {
      const newBoard = [...board]; newBoard[move] = "O"; setBoard(newBoard);
      const result = checkWinner(newBoard);
      if (result) {
        setWinner(result);
        if (result === "O") { setLosses((p) => p + 1); speak(labels.computerWins, language); }
        else if (result === "tie") { setTies((p) => p + 1); speak(labels.tieMsg, language); }
      } else setIsPlayerTurn(true);
    }
  }, [board, getAIMove, checkWinner, speak, language, labels]);

  useEffect(() => { if (!isPlayerTurn && !winner) { const to = setTimeout(makeAIMove, 500); return () => clearTimeout(to); } }, [isPlayerTurn, winner, makeAIMove]);

  const handleCellClick = (index: number) => {
    if (board[index] || winner || !isPlayerTurn) return;
    const newBoard = [...board]; newBoard[index] = "X"; setBoard(newBoard);
    const result = checkWinner(newBoard);
    if (result) {
      setWinner(result);
      if (result === "X") {
        setWins((p) => p + 1);
        const finalScore = 100 + (difficulty === "easy" ? 0 : difficulty === "medium" ? 50 : 100);
        setScore((p) => p + finalScore);
        if (userId) saveScore({ game_name: "jogo-da-velha", score: finalScore, level: difficulty });
        speak(labels.congrats, language);
      } else if (result === "tie") { setTies((p) => p + 1); speak(labels.tieMsg, language); }
    } else setIsPlayerTurn(false);
  };

  const resetGame = () => { setBoard(Array(9).fill(null)); setWinner(null); setIsPlayerTurn(true); setWinningLine(null); };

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
              <div className="flex items-center gap-2 bg-secondary/20 px-4 py-2 rounded-full">
                <Star className="w-5 h-5 text-secondary fill-secondary" /><span className="font-display font-bold text-foreground">{score}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
            <KidButton key={d} variant={difficulty === d ? "primary" : "outline"} size="sm" onClick={() => { setDifficulty(d); resetGame(); }}>{labels[d]}</KidButton>
          ))}
        </div>

        <div className="max-w-sm mx-auto">
          <KidCard className="text-center">
            <h3 className="font-display text-2xl font-bold text-foreground mb-2">{labels.title}</h3>
            <p className="text-muted-foreground mb-4">
              {winner ? (winner === "X" ? labels.youWon : winner === "O" ? labels.computerWon : labels.tie) : isPlayerTurn ? labels.yourTurn : labels.computerTurn}
            </p>
            <div className="flex justify-center gap-4 mb-6">
              <div className="flex items-center gap-2 bg-green-100 px-3 py-1 rounded-full"><User className="w-4 h-4 text-green-700" /><span className="font-bold text-green-700">{wins}</span></div>
              <div className="flex items-center gap-2 bg-muted px-3 py-1 rounded-full"><span className="font-bold text-muted-foreground">{ties}</span></div>
              <div className="flex items-center gap-2 bg-red-100 px-3 py-1 rounded-full"><Bot className="w-4 h-4 text-red-700" /><span className="font-bold text-red-700">{losses}</span></div>
            </div>
            <div className="grid grid-cols-3 gap-2 mx-auto mb-6 max-w-[240px]">
              {board.map((cell, index) => (
                <motion.button key={index} whileHover={{ scale: cell ? 1 : 1.05 }} whileTap={{ scale: cell ? 1 : 0.95 }} onClick={() => handleCellClick(index)}
                  className={`aspect-square rounded-xl text-4xl flex items-center justify-center transition-all ${
                    winningLine?.includes(index) ? "bg-green-200 ring-4 ring-green-400" : cell ? "bg-muted" : "bg-muted/50 hover:bg-primary/10"
                  } ${!cell && !winner && isPlayerTurn ? "cursor-pointer" : "cursor-default"}`}
                  disabled={!!cell || !!winner || !isPlayerTurn}
                >
                  <AnimatePresence>
                    {cell && (
                      <motion.span initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
                        {cell === "X" ? "❌" : "⭕"}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              ))}
            </div>
            <AnimatePresence>
              {winner && winner === "X" && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-4">
                  <div className="flex items-center justify-center gap-2 text-green-600 mb-4"><Trophy className="w-6 h-6" /><span className="font-bold">{labels.scoreAdded}</span></div>
                </motion.div>
              )}
            </AnimatePresence>
            <KidButton variant="primary" onClick={resetGame}><RotateCcw className="w-5 h-5" /> {winner ? labels.playAgain : labels.restart}</KidButton>
          </KidCard>
        </div>
      </main>
    </div>
  );
};

export default JogoDaVelha;

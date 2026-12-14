import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Star, RotateCcw, Trophy, Clock } from "lucide-react";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard } from "@/components/ui/kid-card";
import { EduKidsLogo } from "@/components/icons/EduKidsLogo";
import { useGameScore } from "@/hooks/useGameScore";
import { useSpeak, type Language } from "@/hooks/useSpeak";

interface WordPosition {
  word: string;
  startRow: number;
  startCol: number;
  direction: "horizontal" | "vertical";
  found: boolean;
  cells: [number, number][];
}

type Difficulty = "easy" | "medium" | "hard";

const wordThemes: Record<string, Record<Language, string[]>> = {
  animais: {
    pt: ["GATO", "CAO", "LEAO", "URSO", "PATO", "RATO", "LOBO", "VACA"],
    en: ["CAT", "DOG", "LION", "BEAR", "DUCK", "FISH", "WOLF", "DEER"],
    es: ["GATO", "OSO", "LEON", "PATO", "LOBO", "VACA", "RANA", "BUHO"],
  },
  frutas: {
    pt: ["UVA", "PERA", "MACA", "COCO", "KIWI", "LIMA", "FIGO", "ROMA"],
    en: ["PEAR", "KIWI", "LIME", "PLUM", "FIG", "DATE", "GRAPE", "MANGO"],
    es: ["UVA", "PERA", "KIWI", "HIGO", "LIMA", "COCO", "MORA", "MANGO"],
  },
  cores: {
    pt: ["AZUL", "ROSA", "ROXO", "VERDE", "BEGE", "CORAL"],
    en: ["BLUE", "PINK", "RED", "GREEN", "GOLD", "TEAL"],
    es: ["AZUL", "ROSA", "ROJO", "VERDE", "GRIS", "CORAL"],
  },
};

const t = {
  pt: { easy: "🌟 Fácil", medium: "⭐ Médio", hard: "💫 Difícil", title: "🔍 Caça-Palavras", drag: "Arraste o dedo pelas letras para formar palavras!", tip: "👆 Toque e arraste na horizontal ou vertical", congrats: "Parabéns!", foundAll: "Você encontrou todas as palavras!", time: "Tempo", scoreAdded: "Pontuação adicionada!", playAgain: "Jogar Novamente", restart: "Reiniciar", found: "Encontrou" },
  en: { easy: "🌟 Easy", medium: "⭐ Medium", hard: "💫 Hard", title: "🔍 Word Search", drag: "Drag across letters to find words!", tip: "👆 Tap and drag horizontally or vertically", congrats: "Congratulations!", foundAll: "You found all the words!", time: "Time", scoreAdded: "Score added!", playAgain: "Play Again", restart: "Restart", found: "Found" },
  es: { easy: "🌟 Fácil", medium: "⭐ Medio", hard: "💫 Difícil", title: "🔍 Sopa de Letras", drag: "¡Arrastra por las letras para formar palabras!", tip: "👆 Toca y arrastra horizontal o verticalmente", congrats: "¡Felicidades!", foundAll: "¡Encontraste todas las palabras!", time: "Tiempo", scoreAdded: "¡Puntuación añadida!", playAgain: "Jugar de Nuevo", restart: "Reiniciar", found: "Encontró" },
};

const CacaPalavras = () => {
  const navigate = useNavigate();
  const { saveScore, userId } = useGameScore();
  const { speak } = useSpeak();
  const [grid, setGrid] = useState<string[][]>([]);
  const [words, setWords] = useState<WordPosition[]>([]);
  const [selectedCells, setSelectedCells] = useState<[number, number][]>([]);
  const [foundCells, setFoundCells] = useState<Set<string>>(new Set());
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [timer, setTimer] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>("easy");
  const [theme, setTheme] = useState<string>("animais");
  const [score, setScore] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragDirection, setDragDirection] = useState<"horizontal" | "vertical" | null>(null);
  const [language, setLanguage] = useState<Language>("pt");

  const labels = t[language];
  const getGridSize = () => difficulty === "easy" ? 7 : difficulty === "medium" ? 9 : 11;
  const getWordCount = () => difficulty === "easy" ? 3 : difficulty === "medium" ? 4 : 5;

  const placeWord = (g: string[][], word: string, gridSize: number): WordPosition | null => {
    const directions: ("horizontal" | "vertical")[] = ["horizontal", "vertical"];
    for (let attempt = 0; attempt < 200; attempt++) {
      const direction = directions[Math.floor(Math.random() * directions.length)];
      const startRow = direction === "horizontal" ? Math.floor(Math.random() * gridSize) : Math.floor(Math.random() * (gridSize - word.length + 1));
      const startCol = direction === "horizontal" ? Math.floor(Math.random() * (gridSize - word.length + 1)) : Math.floor(Math.random() * gridSize);
      let canPlace = true;
      const cells: [number, number][] = [];
      for (let i = 0; i < word.length; i++) {
        const row = direction === "horizontal" ? startRow : startRow + i;
        const col = direction === "horizontal" ? startCol + i : startCol;
        cells.push([row, col]);
        if (g[row][col] !== "" && g[row][col] !== word[i]) { canPlace = false; break; }
      }
      if (canPlace) {
        for (let i = 0; i < word.length; i++) {
          const [r, c] = cells[i];
          g[r][c] = word[i];
        }
        return { word, startRow, startCol, direction, found: false, cells };
      }
    }
    return null;
  };

  const initializeGame = useCallback(() => {
    const gridSize = getGridSize();
    const wordCount = getWordCount();
    const newGrid: string[][] = Array(gridSize).fill(null).map(() => Array(gridSize).fill(""));
    const wordList = wordThemes[theme]?.[language] || wordThemes.animais.pt;
    const selectedWords = [...wordList].sort(() => Math.random() - 0.5).slice(0, wordCount);
    const placedWords: WordPosition[] = [];
    for (const word of selectedWords) {
      const position = placeWord(newGrid, word, gridSize);
      if (position) placedWords.push(position);
    }
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    for (let i = 0; i < gridSize; i++) for (let j = 0; j < gridSize; j++) if (newGrid[i][j] === "") newGrid[i][j] = letters[Math.floor(Math.random() * letters.length)];
    setGrid(newGrid); setWords(placedWords); setFoundWords([]); setFoundCells(new Set());
    setSelectedCells([]); setTimer(0); setIsComplete(false); setIsPlaying(true); setDragDirection(null);
  }, [difficulty, theme, language]);

  useEffect(() => { initializeGame(); }, [initializeGame]);
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && !isComplete) interval = setInterval(() => setTimer((prev) => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [isPlaying, isComplete]);

  useEffect(() => {
    if (foundWords.length === words.length && words.length > 0) {
      setIsComplete(true); setIsPlaying(false);
      const finalScore = Math.max(100 - Math.floor(timer / 10) + (difficulty === "easy" ? 0 : difficulty === "medium" ? 50 : 100) + foundWords.length * 20, 10);
      setScore((prev) => prev + finalScore);
      speak(labels.congrats, language);
      if (userId) saveScore({ game_name: "caca-palavras", score: finalScore, level: difficulty, time_seconds: timer });
    }
  }, [foundWords, words]);

  const cellKey = (r: number, c: number) => `${r}-${c}`;
  const getCellFromPoint = (x: number, y: number): [number, number] | null => {
    const el = document.elementFromPoint(x, y);
    if (!el) return null;
    const row = el.getAttribute("data-row");
    const col = el.getAttribute("data-col");
    if (row === null || col === null) return null;
    return [parseInt(row), parseInt(col)];
  };

  const buildSelection = (sr: number, sc: number, er: number, ec: number, dir: "horizontal" | "vertical"): [number, number][] => {
    const cells: [number, number][] = [];
    if (dir === "horizontal") { const min = Math.min(sc, ec); const max = Math.max(sc, ec); for (let c = min; c <= max; c++) cells.push([sr, c]); }
    else { const min = Math.min(sr, er); const max = Math.max(sr, er); for (let r = min; r <= max; r++) cells.push([r, sc]); }
    return cells;
  };

  const checkWordMatch = (cells: [number, number][]) => {
    if (cells.length < 2) return;
    const letters = cells.map(([r, c]) => grid[r][c]).join("");
    const reversed = letters.split("").reverse().join("");
    const match = words.find((w) => !w.found && (w.word === letters || w.word === reversed));
    if (match) {
      setFoundWords((prev) => [...prev, match.word]);
      setWords((prev) => prev.map((w) => w.word === match.word ? { ...w, found: true } : w));
      const newFound = new Set(foundCells);
      match.cells.forEach(([r, c]) => newFound.add(cellKey(r, c)));
      setFoundCells(newFound);
      speak(`${labels.found} ${match.word}!`, language);
    }
  };

  const handleCellMouseDown = (row: number, col: number) => { if (isComplete) return; setIsDragging(true); setSelectedCells([[row, col]]); setDragDirection(null); };
  const handleCellMouseEnter = (row: number, col: number) => {
    if (!isDragging || isComplete || selectedCells.length === 0) return;
    const [sr, sc] = selectedCells[0];
    let dir = dragDirection;
    if (!dir) { if (row === sr && col !== sc) dir = "horizontal"; else if (col === sc && row !== sr) dir = "vertical"; else return; setDragDirection(dir); }
    if (dir === "horizontal" && row !== sr) return;
    if (dir === "vertical" && col !== sc) return;
    setSelectedCells(buildSelection(sr, sc, row, col, dir));
  };
  const handleMouseUp = () => { if (!isDragging) return; setIsDragging(false); checkWordMatch(selectedCells); setSelectedCells([]); setDragDirection(null); };
  const handleTouchStart = (e: React.TouchEvent, row: number, col: number) => { e.preventDefault(); if (isComplete) return; setIsDragging(true); setSelectedCells([[row, col]]); setDragDirection(null); };
  const handleTouchMove = (e: React.TouchEvent) => {
    e.preventDefault(); if (!isDragging || selectedCells.length === 0) return;
    const touch = e.touches[0]; const cell = getCellFromPoint(touch.clientX, touch.clientY); if (!cell) return;
    const [row, col] = cell; const [sr, sc] = selectedCells[0];
    let dir = dragDirection;
    if (!dir) { if (row === sr && col !== sc) dir = "horizontal"; else if (col === sc && row !== sr) dir = "vertical"; else return; setDragDirection(dir); }
    if (dir === "horizontal" && row !== sr) return;
    if (dir === "vertical" && col !== sc) return;
    setSelectedCells(buildSelection(sr, sc, row, col, dir));
  };
  const handleTouchEnd = (e: React.TouchEvent) => { e.preventDefault(); if (!isDragging) return; setIsDragging(false); checkWordMatch(selectedCells); setSelectedCells([]); setDragDirection(null); };

  const isCellSelected = (r: number, c: number) => selectedCells.some(([sr, sc]) => sr === r && sc === c);
  const isCellFound = (r: number, c: number) => foundCells.has(cellKey(r, c));
  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
  const gridSize = getGridSize();

  return (
    <div className="min-h-screen gradient-hero" onMouseUp={handleMouseUp}>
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
                <Clock className="w-4 h-4 text-muted-foreground" /><span className="font-mono font-bold text-foreground">{formatTime(timer)}</span>
              </div>
              <div className="flex items-center gap-2 bg-secondary/20 px-4 py-2 rounded-full">
                <Star className="w-5 h-5 text-secondary fill-secondary" /><span className="font-display font-bold text-foreground">{score}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
            <KidButton key={d} variant={difficulty === d ? "primary" : "outline"} size="sm" onClick={() => setDifficulty(d)}>{labels[d]}</KidButton>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {Object.keys(wordThemes).map((th) => (
            <KidButton key={th} variant={theme === th ? "secondary" : "ghost"} size="sm" onClick={() => setTheme(th)}>
              {th === "animais" ? "🐶" : th === "frutas" ? "🍎" : "🎨"} {th.charAt(0).toUpperCase() + th.slice(1)}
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
                <div className="bg-primary-foreground/20 rounded-xl p-4 my-6"><p className="text-sm opacity-80">{labels.time}</p><p className="text-2xl font-bold">{formatTime(timer)}</p></div>
                <div className="flex items-center justify-center gap-2 mb-6"><Trophy className="w-6 h-6" /><span className="text-xl">{labels.scoreAdded}</span></div>
                <KidButton variant="secondary" size="lg" onClick={initializeGame}><RotateCcw className="w-5 h-5" /> {labels.playAgain}</KidButton>
              </KidCard>
            </motion.div>
          ) : (
            <motion.div key="game" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-lg mx-auto">
              <KidCard className="text-center">
                <h3 className="font-display text-2xl font-bold text-foreground mb-2">{labels.title}</h3>
                <p className="text-muted-foreground mb-1">{labels.drag}</p>
                <p className="text-xs text-primary font-semibold mb-4">{labels.tip}</p>
                <div className="flex flex-wrap justify-center gap-2 mb-4">
                  {words.map((w) => (
                    <span key={w.word} className={`px-3 py-1 rounded-full text-sm font-bold ${w.found ? "bg-green-100 text-green-700 line-through" : "bg-muted text-muted-foreground"}`}>{w.word}</span>
                  ))}
                </div>
                <div className="grid gap-1 mx-auto mb-6 select-none touch-none"
                  style={{ gridTemplateColumns: `repeat(${gridSize}, 1fr)`, maxWidth: `${gridSize * 44}px` }}
                  onTouchMove={handleTouchMove} onTouchEnd={handleTouchEnd}
                >
                  {grid.map((row, ri) => row.map((cell, ci) => (
                    <button key={`${ri}-${ci}`} data-row={ri} data-col={ci}
                      onMouseDown={() => handleCellMouseDown(ri, ci)} onMouseEnter={() => handleCellMouseEnter(ri, ci)}
                      onTouchStart={(e) => handleTouchStart(e, ri, ci)}
                      className={`aspect-square rounded-lg text-base sm:text-lg font-bold flex items-center justify-center transition-colors cursor-pointer select-none ${
                        isCellFound(ri, ci) ? "bg-green-200 text-green-800 ring-2 ring-green-400"
                        : isCellSelected(ri, ci) ? "bg-primary text-primary-foreground scale-110 ring-2 ring-primary"
                        : "bg-muted hover:bg-primary/10"
                      }`}
                    >{cell}</button>
                  )))}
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

export default CacaPalavras;

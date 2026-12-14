import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, RefreshCw, Trophy, Star, HelpCircle } from "lucide-react";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard, KidCardHeader, KidCardTitle } from "@/components/ui/kid-card";
import { useGameScore } from "@/hooks/useGameScore";
import { useToast } from "@/hooks/use-toast";
import { useSpeak, type Language } from "@/hooks/useSpeak";

type SequenceType = "colors" | "shapes" | "numbers" | "emojis";

interface Level { id: number; name: Record<Language, string>; sequenceLength: number; optionsCount: number; type: SequenceType; }

const LEVELS: Level[] = [
  { id: 1, name: { pt: "Iniciante", en: "Beginner", es: "Principiante" }, sequenceLength: 3, optionsCount: 3, type: "colors" },
  { id: 2, name: { pt: "Fácil", en: "Easy", es: "Fácil" }, sequenceLength: 4, optionsCount: 4, type: "shapes" },
  { id: 3, name: { pt: "Médio", en: "Medium", es: "Medio" }, sequenceLength: 5, optionsCount: 4, type: "emojis" },
  { id: 4, name: { pt: "Difícil", en: "Hard", es: "Difícil" }, sequenceLength: 6, optionsCount: 5, type: "numbers" },
  { id: 5, name: { pt: "Expert", en: "Expert", es: "Experto" }, sequenceLength: 7, optionsCount: 5, type: "emojis" },
];

const COLORS = [
  { id: "red", color: "bg-red-500", name: { pt: "Vermelho", en: "Red", es: "Rojo" } },
  { id: "blue", color: "bg-blue-500", name: { pt: "Azul", en: "Blue", es: "Azul" } },
  { id: "green", color: "bg-green-500", name: { pt: "Verde", en: "Green", es: "Verde" } },
  { id: "yellow", color: "bg-yellow-500", name: { pt: "Amarelo", en: "Yellow", es: "Amarillo" } },
  { id: "purple", color: "bg-purple-500", name: { pt: "Roxo", en: "Purple", es: "Morado" } },
  { id: "orange", color: "bg-orange-500", name: { pt: "Laranja", en: "Orange", es: "Naranja" } },
];

const SHAPES = [
  { id: "circle", emoji: "🔴" }, { id: "square", emoji: "🟦" }, { id: "triangle", emoji: "🔺" },
  { id: "star", emoji: "⭐" }, { id: "heart", emoji: "❤️" }, { id: "diamond", emoji: "💎" },
];

const EMOJIS = [
  { id: "sun", emoji: "☀️" }, { id: "moon", emoji: "🌙" }, { id: "star", emoji: "⭐" },
  { id: "cloud", emoji: "☁️" }, { id: "rainbow", emoji: "🌈" }, { id: "flower", emoji: "🌸" },
  { id: "tree", emoji: "🌳" }, { id: "butterfly", emoji: "🦋" },
];

const NUMBER_PATTERNS = [
  { pattern: [2, 4, 6, 8, 10, 12, 14] }, { pattern: [1, 3, 5, 7, 9, 11, 13] },
  { pattern: [1, 2, 3, 4, 5, 6, 7] }, { pattern: [10, 9, 8, 7, 6, 5, 4] },
];

const labels = {
  pt: { title: "Sequência Lógica 🧩", desc: "Complete a sequência! Encontre o elemento que está faltando.", completeSeq: "Complete a sequência:", findMissing: "Encontre o elemento que está faltando", chooseCorrect: "Escolha a resposta correta:", correct: "🎉 Correto!", tryAgain: "Tente novamente!", congrats: "Parabéns!", completed: "Você completou o nível", score: "Pontuação:", playAgain: "Jogar Novamente", changeLevel: "Trocar Nível", level: "Nível:", round: "Rodada", great: "Muito bem!" },
  en: { title: "Logic Sequence 🧩", desc: "Complete the sequence! Find the missing element.", completeSeq: "Complete the sequence:", findMissing: "Find the missing element", chooseCorrect: "Choose the correct answer:", correct: "🎉 Correct!", tryAgain: "Try again!", congrats: "Congratulations!", completed: "You completed level", score: "Score:", playAgain: "Play Again", changeLevel: "Change Level", level: "Level:", round: "Round", great: "Great job!" },
  es: { title: "Secuencia Lógica 🧩", desc: "¡Completa la secuencia! Encuentra el elemento que falta.", completeSeq: "Completa la secuencia:", findMissing: "Encuentra el elemento que falta", chooseCorrect: "Elige la respuesta correcta:", correct: "🎉 ¡Correcto!", tryAgain: "¡Inténtalo de nuevo!", congrats: "¡Felicidades!", completed: "Completaste el nivel", score: "Puntuación:", playAgain: "Jugar de Nuevo", changeLevel: "Cambiar Nivel", level: "Nivel:", round: "Ronda", great: "¡Muy bien!" },
};

const SequenciaLogica = () => {
  const { speak } = useSpeak();
  const [language, setLanguage] = useState<Language>("pt");
  const [level, setLevel] = useState<Level | null>(null);
  const [sequence, setSequence] = useState<string[]>([]);
  const [hiddenIndex, setHiddenIndex] = useState(-1);
  const [options, setOptions] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [round, setRound] = useState(1);
  const [showResult, setShowResult] = useState<"correct" | "wrong" | null>(null);
  const [correctAnswer, setCorrectAnswer] = useState("");
  const { saveScore, userId } = useGameScore();
  const { toast } = useToast();
  const t = labels[language];

  const generateSequence = useCallback((lvl: Level) => {
    let seq: string[] = []; let opts: string[] = [];
    const genPattern = (items: { id: string }[]) => {
      const shuffled = [...items].sort(() => Math.random() - 0.5).slice(0, lvl.optionsCount);
      const patLen = 2 + Math.floor(Math.random() * 2);
      const pattern = shuffled.slice(0, patLen);
      for (let i = 0; i < lvl.sequenceLength; i++) seq.push(pattern[i % patLen].id);
      opts = shuffled.map(s => s.id);
    };
    switch (lvl.type) {
      case "colors": genPattern(COLORS); break;
      case "shapes": genPattern(SHAPES); break;
      case "emojis": genPattern(EMOJIS); break;
      case "numbers": {
        const p = NUMBER_PATTERNS[Math.floor(Math.random() * NUMBER_PATTERNS.length)];
        seq = p.pattern.slice(0, lvl.sequenceLength).map(n => n.toString());
        const correctNum = parseInt(seq[Math.floor(Math.random() * seq.length)]);
        opts = [correctNum.toString()];
        while (opts.length < lvl.optionsCount) {
          const w = correctNum + (Math.floor(Math.random() * 10) - 5);
          if (!opts.includes(w.toString()) && w > 0) opts.push(w.toString());
        }
        opts = opts.sort(() => Math.random() - 0.5);
        break;
      }
    }
    const hideIdx = Math.floor(Math.random() * seq.length);
    const answer = seq[hideIdx];
    if (!opts.includes(answer)) { opts[0] = answer; opts = opts.sort(() => Math.random() - 0.5); }
    setSequence(seq); setHiddenIndex(hideIdx); setOptions(opts); setCorrectAnswer(answer); setShowResult(null);
  }, []);

  const startGame = (lvl: Level) => { setLevel(lvl); setScore(0); setStreak(0); setRound(1); generateSequence(lvl); speak(`${t.level} ${lvl.name[language]}`, language); };

  const handleAnswer = (answer: string) => {
    if (showResult) return;
    if (answer === correctAnswer) {
      const points = level ? level.id * 10 + streak * 5 : 10;
      setScore(prev => prev + points); setStreak(prev => prev + 1); setShowResult("correct");
      speak(t.great, language);
      toast({ title: t.correct, description: `+${points}!` });
      setTimeout(() => {
        if (level && round < 10) { setRound(prev => prev + 1); generateSequence(level); }
        else if (userId) saveScore({ game_name: "sequencia-logica", score: score + points, level: level?.name[language] });
      }, 1500);
    } else { setStreak(0); setShowResult("wrong"); speak(t.tryAgain, language); setTimeout(() => setShowResult(null), 1500); }
  };

  const getDisplay = (id: string, type: SequenceType) => {
    switch (type) {
      case "colors": return COLORS.find(c => c.id === id)?.color || "";
      case "shapes": return SHAPES.find(s => s.id === id)?.emoji || "";
      case "emojis": return EMOJIS.find(e => e.id === id)?.emoji || "";
      case "numbers": return id;
    }
  };

  const resetGame = () => { setLevel(null); setSequence([]); setScore(0); setStreak(0); setRound(1); };
  const isGameComplete = round > 10;

  const langButtons = (
    <div className="flex items-center gap-1 justify-center mb-4">
      <KidButton variant={language === "pt" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("pt")}>🇧🇷</KidButton>
      <KidButton variant={language === "en" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("en")}>🇺🇸</KidButton>
      <KidButton variant={language === "es" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("es")}>🇪🇸</KidButton>
    </div>
  );

  if (!level) {
    return (
      <div className="min-h-screen gradient-hero p-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-8">
            <Link to="/"><KidButton variant="ghost" size="icon"><ArrowLeft className="w-6 h-6" /></KidButton></Link>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">{t.title}</h1>
          </div>
          {langButtons}
          <KidCard variant="gradient" padding="lg" className="text-center mb-8"><p className="text-lg text-muted-foreground">{t.desc}</p></KidCard>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {LEVELS.map((lvl) => (
              <motion.div key={lvl.id} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <KidCard className="cursor-pointer hover:shadow-glow transition-all h-full" onClick={() => startGame(lvl)}>
                  <KidCardHeader className="text-center">
                    <div className="flex justify-center gap-1 mb-4">{Array.from({ length: lvl.id }).map((_, i) => <Star key={i} className="w-6 h-6 text-accent fill-accent" />)}</div>
                    <KidCardTitle>{lvl.name[language]}</KidCardTitle>
                  </KidCardHeader>
                </KidCard>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-hero p-4">
      <div className="container mx-auto max-w-4xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <KidButton variant="ghost" size="icon" onClick={resetGame}><ArrowLeft className="w-6 h-6" /></KidButton>
            <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">{t.level} {level.name[language]}</h1>
          </div>
          <div className="flex items-center gap-2">
            <KidButton variant={language === "pt" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("pt")}>🇧🇷</KidButton>
            <KidButton variant={language === "en" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("en")}>🇺🇸</KidButton>
            <KidButton variant={language === "es" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("es")}>🇪🇸</KidButton>
            <div className="flex items-center gap-2 bg-secondary/20 rounded-full px-4 py-2"><span className="text-sm text-muted-foreground">{t.round}</span><span className="font-bold text-foreground">{Math.min(round, 10)}/10</span></div>
            <div className="flex items-center gap-2 bg-accent/20 rounded-full px-4 py-2"><Trophy className="w-5 h-5 text-accent" /><span className="font-bold text-foreground">{score}</span></div>
            {streak > 1 && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex items-center gap-1 bg-primary/20 rounded-full px-3 py-1"><span className="text-sm">🔥 {streak}x</span></motion.div>}
          </div>
        </div>

        {isGameComplete ? (
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
            <KidCard variant="accent" padding="lg" className="text-center">
              <motion.div className="text-8xl mb-4" animate={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 0.5, repeat: 3 }}>🎉</motion.div>
              <h2 className="font-display text-3xl font-bold mb-4">{t.congrats}</h2>
              <p className="text-xl mb-2">{t.completed} {level.name[language]}!</p>
              <p className="text-2xl font-bold mb-6">{t.score} {score}</p>
              <div className="flex gap-4 justify-center">
                <KidButton variant="primary" onClick={() => startGame(level)}><RefreshCw className="w-5 h-5 mr-2" />{t.playAgain}</KidButton>
                <KidButton variant="outline" onClick={resetGame}>{t.changeLevel}</KidButton>
              </div>
            </KidCard>
          </motion.div>
        ) : (
          <>
            <KidCard padding="lg" className="mb-8">
              <div className="text-center mb-6">
                <h2 className="font-display text-xl font-bold text-foreground mb-2">{t.completeSeq}</h2>
                <p className="text-muted-foreground text-sm"><HelpCircle className="inline w-4 h-4 mr-1" />{t.findMissing}</p>
              </div>
              <div className="flex justify-center gap-3 flex-wrap">
                {sequence.map((item, index) => {
                  const isHidden = index === hiddenIndex;
                  const display = getDisplay(item, level.type);
                  return (
                    <motion.div key={index} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }}
                      className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center shadow-card border-2 transition-all ${
                        isHidden ? "border-dashed border-primary bg-muted" : level.type === "colors" ? `${display} border-transparent` : "border-transparent bg-card"
                      } ${showResult === "correct" && isHidden ? "bg-accent border-accent" : ""} ${showResult === "wrong" && isHidden ? "bg-red-200 border-red-500" : ""}`}
                    >
                      {isHidden ? (showResult ? <span className="text-3xl md:text-4xl">{level.type === "colors" ? "" : display}</span> : <span className="text-3xl text-muted-foreground">?</span>)
                        : <span className="text-3xl md:text-4xl">{level.type === "colors" ? "" : display}</span>}
                    </motion.div>
                  );
                })}
              </div>
            </KidCard>

            <KidCard padding="lg">
              <h3 className="font-display text-lg font-bold text-center mb-6 text-foreground">{t.chooseCorrect}</h3>
              <div className="flex justify-center gap-4 flex-wrap">
                {options.map((option, index) => {
                  const display = getDisplay(option, level.type);
                  const isCorrectOpt = showResult && option === correctAnswer;
                  const isWrong = showResult === "wrong" && option !== correctAnswer;
                  return (
                    <motion.button key={option} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.1 }}
                      whileHover={{ scale: showResult ? 1 : 1.1 }} whileTap={{ scale: showResult ? 1 : 0.9 }}
                      onClick={() => handleAnswer(option)} disabled={!!showResult}
                      className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl flex items-center justify-center shadow-card border-2 transition-all cursor-pointer ${
                        level.type === "colors" ? `${display} border-transparent hover:shadow-glow` : "bg-card border-border hover:border-primary hover:shadow-glow"
                      } ${isCorrectOpt ? "ring-4 ring-accent" : ""} ${isWrong ? "opacity-50" : ""}`}
                    >
                      <span className="text-3xl md:text-4xl font-bold">{level.type === "colors" ? "" : display}</span>
                    </motion.button>
                  );
                })}
              </div>
            </KidCard>

            <AnimatePresence>
              {showResult && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="fixed inset-x-0 bottom-8 flex justify-center z-50">
                  <div className={`px-8 py-4 rounded-2xl shadow-elevated text-xl font-bold ${showResult === "correct" ? "bg-accent text-accent-foreground" : "bg-destructive text-destructive-foreground"}`}>
                    {showResult === "correct" ? t.correct : t.tryAgain}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
};

export default SequenciaLogica;

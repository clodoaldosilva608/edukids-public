import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, RefreshCw, Trophy, Heart, Lightbulb } from "lucide-react";
import { KidButton } from "@/components/ui/kid-button";
import { KidCard, KidCardHeader, KidCardTitle } from "@/components/ui/kid-card";
import { useGameScore } from "@/hooks/useGameScore";
import { useToast } from "@/hooks/use-toast";
import { useSpeak, type Language } from "@/hooks/useSpeak";

const WORDS_BY_CATEGORY: Record<string, Record<Language, { word: string; hint: string }[]>> = {
  animais: {
    pt: [{ word: "GATO", hint: "Animal que mia" }, { word: "CACHORRO", hint: "Animal que late" }, { word: "ELEFANTE", hint: "Maior animal terrestre" }, { word: "LEAO", hint: "Rei da selva" }, { word: "GIRAFA", hint: "Pescoço longo" }],
    en: [{ word: "CAT", hint: "Says meow" }, { word: "DOG", hint: "Says woof" }, { word: "ELEPHANT", hint: "Largest land animal" }, { word: "LION", hint: "King of the jungle" }, { word: "GIRAFFE", hint: "Long neck" }],
    es: [{ word: "GATO", hint: "Dice miau" }, { word: "PERRO", hint: "Dice guau" }, { word: "ELEFANTE", hint: "Animal terrestre más grande" }, { word: "LEON", hint: "Rey de la selva" }, { word: "JIRAFA", hint: "Cuello largo" }],
  },
  frutas: {
    pt: [{ word: "BANANA", hint: "Fruta amarela curvada" }, { word: "MACA", hint: "Fruta vermelha ou verde" }, { word: "LARANJA", hint: "Fruta cítrica" }, { word: "UVA", hint: "Fruta em cachos" }, { word: "ABACAXI", hint: "Fruta tropical" }],
    en: [{ word: "BANANA", hint: "Yellow curved fruit" }, { word: "APPLE", hint: "Red or green fruit" }, { word: "ORANGE", hint: "Citrus fruit" }, { word: "GRAPE", hint: "Grows in bunches" }, { word: "MANGO", hint: "Tropical fruit" }],
    es: [{ word: "BANANA", hint: "Fruta amarilla curva" }, { word: "MANZANA", hint: "Fruta roja o verde" }, { word: "NARANJA", hint: "Fruta cítrica" }, { word: "UVA", hint: "Crece en racimos" }, { word: "MANGO", hint: "Fruta tropical" }],
  },
  escola: {
    pt: [{ word: "LAPIS", hint: "Usado para escrever" }, { word: "CADERNO", hint: "Onde escrevemos" }, { word: "LIVRO", hint: "Lemos histórias" }, { word: "MOCHILA", hint: "Carregamos materiais" }],
    en: [{ word: "PENCIL", hint: "Used to write" }, { word: "NOTEBOOK", hint: "We write in it" }, { word: "BOOK", hint: "We read stories" }, { word: "BACKPACK", hint: "Carries supplies" }],
    es: [{ word: "LAPIZ", hint: "Para escribir" }, { word: "CUADERNO", hint: "Donde escribimos" }, { word: "LIBRO", hint: "Leemos historias" }, { word: "MOCHILA", hint: "Cargamos materiales" }],
  },
};

const CATEGORIES = [
  { id: "animais", name: { pt: "Animais", en: "Animals", es: "Animales" }, emoji: "🐾" },
  { id: "frutas", name: { pt: "Frutas", en: "Fruits", es: "Frutas" }, emoji: "🍎" },
  { id: "escola", name: { pt: "Escola", en: "School", es: "Escuela" }, emoji: "📚" },
];

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const MAX_ERRORS = 6;

const labels = {
  pt: { choose: "Escolha uma categoria para começar.", discover: "Descubra a palavra!", showHint: "Mostrar Dica (-20 pts)", congrats: "🎉 Parabéns!", sorry: "😢 Que pena!", youGot: "Você acertou! Palavras:", wordWas: "A palavra era:", nextWord: "Próxima Palavra", newCat: "Nova Categoria", ops: "Ops!", great: "Parabéns! Você acertou!", letsPlay: "Vamos jogar! Categoria:", nextW: "Próxima palavra!", wordWasS: "Que pena! A palavra era" },
  en: { choose: "Choose a category to start.", discover: "Discover the word!", showHint: "Show Hint (-20 pts)", congrats: "🎉 Congratulations!", sorry: "😢 Too bad!", youGot: "You got it! Words:", wordWas: "The word was:", nextWord: "Next Word", newCat: "New Category", ops: "Oops!", great: "Congratulations! You got it!", letsPlay: "Let's play! Category:", nextW: "Next word!", wordWasS: "Too bad! The word was" },
  es: { choose: "Elige una categoría para empezar.", discover: "¡Descubre la palabra!", showHint: "Mostrar Pista (-20 pts)", congrats: "🎉 ¡Felicidades!", sorry: "😢 ¡Qué lástima!", youGot: "¡Acertaste! Palabras:", wordWas: "La palabra era:", nextWord: "Siguiente Palabra", newCat: "Nueva Categoría", ops: "¡Ups!", great: "¡Felicidades! ¡Acertaste!", letsPlay: "¡Vamos a jugar! Categoría:", nextW: "¡Siguiente palabra!", wordWasS: "¡Qué lástima! La palabra era" },
};

const JogoDaForca = () => {
  const { speak } = useSpeak();
  const [language, setLanguage] = useState<Language>("pt");
  const [category, setCategory] = useState<string | null>(null);
  const [currentWord, setCurrentWord] = useState<{ word: string; hint: string } | null>(null);
  const [guessedLetters, setGuessedLetters] = useState<string[]>([]);
  const [errors, setErrors] = useState(0);
  const [score, setScore] = useState(0);
  const [wordsCompleted, setWordsCompleted] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [usedWords, setUsedWords] = useState<string[]>([]);
  const { saveScore, userId } = useGameScore();
  const { toast } = useToast();

  const t = labels[language];

  const selectNewWord = useCallback((cat: string) => {
    const wordList = WORDS_BY_CATEGORY[cat]?.[language] || WORDS_BY_CATEGORY[cat]?.pt || [];
    const available = wordList.filter(w => !usedWords.includes(w.word));
    const selected = available.length === 0 ? wordList[Math.floor(Math.random() * wordList.length)] : available[Math.floor(Math.random() * available.length)];
    if (available.length === 0) setUsedWords([selected.word]); else setUsedWords(prev => [...prev, selected.word]);
    setCurrentWord(selected); setGuessedLetters([]); setErrors(0); setGameOver(false); setWon(false); setShowHint(false);
  }, [usedWords, language]);

  const startGame = (cat: string) => {
    setCategory(cat); setScore(0); setWordsCompleted(0); setUsedWords([]);
    selectNewWord(cat);
    speak(`${t.letsPlay} ${CATEGORIES.find(c => c.id === cat)?.name[language]}`, language);
  };

  const handleGuess = (letter: string) => {
    if (guessedLetters.includes(letter) || gameOver) return;
    const newGuessed = [...guessedLetters, letter];
    setGuessedLetters(newGuessed);
    if (currentWord && !currentWord.word.includes(letter)) {
      const newErrors = errors + 1; setErrors(newErrors); speak(t.ops, language);
      if (newErrors >= MAX_ERRORS) {
        setGameOver(true); setWon(false); speak(`${t.wordWasS} ${currentWord.word}`, language);
        if (userId && score > 0) saveScore({ game_name: "forca", score, level: category || undefined });
      }
    } else {
      speak(letter, language);
      if (currentWord && currentWord.word.split("").every(l => newGuessed.includes(l))) {
        const wordScore = (MAX_ERRORS - errors) * 10 + (showHint ? 0 : 20);
        setScore(prev => prev + wordScore); setWordsCompleted(prev => prev + 1); setWon(true); setGameOver(true);
        speak(t.great, language);
        toast({ title: "🎉", description: `+${wordScore}!` });
      }
    }
  };

  const resetGame = () => { setCategory(null); setCurrentWord(null); setGuessedLetters([]); setErrors(0); setScore(0); setWordsCompleted(0); setGameOver(false); setWon(false); setShowHint(false); setUsedWords([]); };

  const renderHangman = () => {
    const parts = [
      <motion.circle key="head" initial={{ scale: 0 }} animate={{ scale: 1 }} cx="100" cy="35" r="15" stroke="currentColor" strokeWidth="3" fill="none" />,
      <motion.line key="body" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} x1="100" y1="50" x2="100" y2="90" stroke="currentColor" strokeWidth="3" />,
      <motion.line key="lArm" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} x1="100" y1="60" x2="75" y2="75" stroke="currentColor" strokeWidth="3" />,
      <motion.line key="rArm" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} x1="100" y1="60" x2="125" y2="75" stroke="currentColor" strokeWidth="3" />,
      <motion.line key="lLeg" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} x1="100" y1="90" x2="75" y2="115" stroke="currentColor" strokeWidth="3" />,
      <motion.line key="rLeg" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} x1="100" y1="90" x2="125" y2="115" stroke="currentColor" strokeWidth="3" />,
    ];
    return (
      <svg viewBox="0 0 150 130" className="w-full h-full text-foreground">
        <line x1="20" y1="125" x2="80" y2="125" stroke="currentColor" strokeWidth="3" />
        <line x1="50" y1="125" x2="50" y2="10" stroke="currentColor" strokeWidth="3" />
        <line x1="50" y1="10" x2="100" y2="10" stroke="currentColor" strokeWidth="3" />
        <line x1="100" y1="10" x2="100" y2="20" stroke="currentColor" strokeWidth="3" />
        {parts.slice(0, errors)}
      </svg>
    );
  };

  const langButtons = (
    <div className="flex items-center gap-1 mb-4 justify-center">
      <KidButton variant={language === "pt" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("pt")}>🇧🇷</KidButton>
      <KidButton variant={language === "en" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("en")}>🇺🇸</KidButton>
      <KidButton variant={language === "es" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("es")}>🇪🇸</KidButton>
    </div>
  );

  if (!category) {
    return (
      <div className="min-h-screen gradient-hero p-4">
        <div className="container mx-auto max-w-4xl">
          <div className="flex items-center gap-4 mb-8">
            <Link to="/"><KidButton variant="ghost" size="icon"><ArrowLeft className="w-6 h-6" /></KidButton></Link>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">{language === "pt" ? "Jogo da Forca" : language === "en" ? "Hangman" : "Ahorcado"} 🎯</h1>
          </div>
          {langButtons}
          <KidCard variant="gradient" padding="lg" className="text-center mb-8"><p className="text-lg text-muted-foreground mb-4">{t.choose}</p></KidCard>
          <div className="grid sm:grid-cols-3 gap-6">
            {CATEGORIES.map((cat) => (
              <motion.div key={cat.id} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <KidCard className="cursor-pointer hover:shadow-glow transition-all" onClick={() => startGame(cat.id)}>
                  <KidCardHeader className="text-center">
                    <motion.div className="text-6xl mb-4" animate={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}>{cat.emoji}</motion.div>
                    <KidCardTitle>{cat.name[language]}</KidCardTitle>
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
            <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground">{language === "pt" ? "Jogo da Forca" : language === "en" ? "Hangman" : "Ahorcado"} 🎯</h1>
          </div>
          <div className="flex items-center gap-2">
            <KidButton variant={language === "pt" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("pt")}>🇧🇷</KidButton>
            <KidButton variant={language === "en" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("en")}>🇺🇸</KidButton>
            <KidButton variant={language === "es" ? "primary" : "ghost"} size="sm" onClick={() => setLanguage("es")}>🇪🇸</KidButton>
            <div className="flex items-center gap-2 bg-accent/20 rounded-full px-4 py-2"><Trophy className="w-5 h-5 text-accent" /><span className="font-bold text-foreground">{score}</span></div>
            <div className="flex items-center gap-1">
              {Array.from({ length: MAX_ERRORS }).map((_, i) => (<Heart key={i} className={`w-5 h-5 ${i < MAX_ERRORS - errors ? "text-red-500 fill-red-500" : "text-muted"}`} />))}
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <KidCard padding="lg"><div className="aspect-square max-w-xs mx-auto">{renderHangman()}</div></KidCard>
          <div className="space-y-6">
            <KidCard padding="lg">
              <div className="text-center">
                <div className="flex justify-center gap-2 mb-4 flex-wrap">
                  {currentWord?.word.split("").map((letter, index) => (
                    <motion.div key={index} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: index * 0.1 }} className="w-10 h-12 border-b-4 border-primary flex items-center justify-center">
                      <span className="font-display text-2xl font-bold text-foreground">{guessedLetters.includes(letter) || gameOver ? letter : ""}</span>
                    </motion.div>
                  ))}
                </div>
                <AnimatePresence>
                  {showHint && currentWord && (
                    <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="bg-secondary/20 rounded-xl p-3 mb-4">
                      <p className="text-muted-foreground"><Lightbulb className="inline w-4 h-4 mr-2" />{currentWord.hint}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
                {!showHint && !gameOver && (
                  <KidButton variant="outline" size="sm" onClick={() => { setShowHint(true); speak(currentWord?.hint || "", language); }}>
                    <Lightbulb className="w-4 h-4 mr-2" />{t.showHint}
                  </KidButton>
                )}
              </div>
            </KidCard>

            <AnimatePresence>
              {gameOver && (
                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                  <KidCard variant={won ? "accent" : "primary"} padding="lg" className="text-center">
                    <h2 className="font-display text-2xl font-bold mb-2">{won ? t.congrats : t.sorry}</h2>
                    <p className="text-lg mb-4">{won ? `${t.youGot} ${wordsCompleted}` : `${t.wordWas} ${currentWord?.word}`}</p>
                    <div className="flex gap-3 justify-center">
                      {won && <KidButton variant="secondary" onClick={() => selectNewWord(category!)}>{t.nextWord}</KidButton>}
                      <KidButton variant="outline" onClick={resetGame}><RefreshCw className="w-4 h-4 mr-2" />{t.newCat}</KidButton>
                    </div>
                  </KidCard>
                </motion.div>
              )}
            </AnimatePresence>

            {!gameOver && (
              <KidCard padding="md">
                <div className="grid grid-cols-7 sm:grid-cols-9 gap-2">
                  {ALPHABET.map((letter) => {
                    const isGuessed = guessedLetters.includes(letter);
                    const isCorrectLetter = currentWord?.word.includes(letter);
                    return (
                      <motion.button key={letter} whileHover={{ scale: isGuessed ? 1 : 1.1 }} whileTap={{ scale: isGuessed ? 1 : 0.9 }} onClick={() => handleGuess(letter)} disabled={isGuessed}
                        className={`w-9 h-9 rounded-xl font-bold text-lg transition-all ${isGuessed ? (isCorrectLetter ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground") : "bg-primary text-primary-foreground hover:shadow-glow"}`}
                      >{letter}</motion.button>
                    );
                  })}
                </div>
              </KidCard>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JogoDaForca;

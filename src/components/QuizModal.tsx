import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  ArrowLeft, 
  Orbit, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Trophy, 
  Smile, 
  Zap, 
  Flame, 
  Globe, 
  Disc, 
  Rocket, 
  Play, 
  Star, 
  Clock, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  Award, 
  Crown, 
  Compass, 
  RotateCcw, 
  Sliders
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { recordQuizCompletion } from '../data/careerChallengesData';

interface QuizModalProps {
  onBack: () => void;
}

export type QuizDifficulty = 'easy' | 'medium' | 'expert';
export type QuizCategory = 'all' | 'planets' | 'missions' | 'curiosities';

export interface QuizQuestion {
  id: number;
  category: 'planets' | 'missions' | 'curiosities';
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

// 16 Questions de la banque officielle (Français)
const QUESTIONS_DATABASE_FR: QuizQuestion[] = [
  // Planètes & Lunes
  {
    id: 1,
    category: "planets",
    question: "Quelle est la plus grande planète du système solaire ?",
    options: ["Saturne", "Jupiter", "Neptune", "Uranus"],
    correct: 1,
    explanation: "Jupiter est une géante gazeuse si volumineuse qu'elle pourrait contenir plus de 1 300 Terres !"
  },
  {
    id: 2,
    category: "planets",
    question: "Quelle planète est surnommée la 'Planète Rouge' ?",
    options: ["Vénus", "Mercure", "Mars", "Jupiter"],
    correct: 2,
    explanation: "Sa couleur rougeâtre est due à l'abondance d'oxyde de fer (rouille) à sa surface."
  },
  {
    id: 3,
    category: "planets",
    question: "Quelle est la planète la plus chaude du système solaire ?",
    options: ["Mercure", "Vénus", "Mars", "Jupiter"],
    correct: 1,
    explanation: "Bien que Mercure soit plus proche du Soleil, Vénus subit un effet de serre extrême générant des températures moyennes de 465 °C !"
  },
  {
    id: 4,
    category: "planets",
    question: "Quelle planète possède les anneaux les plus spectaculaires faits de glace et roche ?",
    options: ["Uranus", "Neptune", "Saturne", "Jupiter"],
    correct: 2,
    explanation: "Saturne possède des milliers d'anneaux composés à 99% de particules de glace d'eau pure."
  },
  {
    id: 5,
    category: "planets",
    question: "Quelle est la plus grande lune de notre système solaire (plus grande que Mercure) ?",
    options: ["Titan (Saturne)", "Ganymède (Jupiter)", "Europe (Jupiter)", "Triton (Neptune)"],
    correct: 1,
    explanation: "Ganymède, lune de Jupiter, mesure 5 268 km de diamètre et possède son propre champ magnétique."
  },
  {
    id: 6,
    category: "planets",
    question: "Quelle planète tourne sur elle-même presque complètement couchée sur son orbite ?",
    options: ["Uranus", "Neptune", "Vénus", "Pluton"],
    correct: 0,
    explanation: "L'axe de rotation d'Uranus est incliné à 98°, probablement à la suite d'une collision géante passée."
  },
  {
    id: 7,
    category: "planets",
    question: "Sur quelle planète se trouve le Mont Olympus, le plus grand volcan du système solaire ?",
    options: ["Vénus", "La Terre", "Mars", "Io"],
    correct: 2,
    explanation: "Olympus Mons sur Mars culmine à près de 22 km de hauteur, soit près de trois fois l'Everest !"
  },

  // Missions & Exploration
  {
    id: 8,
    category: "missions",
    question: "Quelle sonde spatiale lancée en 1977 est la première à être entrée dans le milieu interstellaire ?",
    options: ["Voyager 1", "Pioneer 10", "New Horizons", "Cassini"],
    correct: 0,
    explanation: "Voyager 1 a franchi l'héliopause en 2012 et continue d'émettre des données à plus de 24 milliards de kilomètres !"
  },
  {
    id: 9,
    category: "missions",
    question: "Quel robot de la NASA s'est posé sur Mars en février 2021 avec le petit hélicoptère Ingenuity ?",
    options: ["Curiosity", "Opportunity", "Perseverance", "Spirit"],
    correct: 2,
    explanation: "Perseverance explore le cratère Jezero à la recherche de traces d'une vie microbienne passée."
  },
  {
    id: 10,
    category: "missions",
    question: "Quelle mission spatiale de l'ESA a réussi l'exploit d'atterrir sur la comète 67P/Tchourioumov en 2014 ?",
    options: ["Rosetta (avec le poseur Philae)", "Hayabusa 2", "Dawn", "Juno"],
    correct: 0,
    explanation: "Rosetta et son atterrisseur Philae ont accompli le premier appontage contrôlé sur un noyau cométaire."
  },
  {
    id: 11,
    category: "missions",
    question: "En quelle année l'Homme a-t-il marché pour la première fois sur la Lune (Apollo 11) ?",
    options: ["1961", "1969", "1972", "1975"],
    correct: 1,
    explanation: "Le 20 juillet 1969, Neil Armstrong et Buzz Aldrin sont devenus les premiers hommes à fouler le sol lunaire."
  },

  // Curiosités Cosmiques & Sciences
  {
    id: 12,
    category: "curiosities",
    question: "Combien de temps faut-il environ à la lumière du Soleil pour atteindre la Terre ?",
    options: ["8 secondes", "8 minutes", "8 heures", "Instantané"],
    correct: 1,
    explanation: "À 300 000 km/s, la lumière met environ 8 minutes et 20 secondes pour parcourir les 150 millions de kilomètres."
  },
  {
    id: 13,
    category: "curiosities",
    question: "Où se situe la ceinture principale d'astéroïdes du système solaire ?",
    options: ["Entre la Terre et Mars", "Entre Mars et Jupiter", "Au-delà de Neptune", "Autour du Soleil"],
    correct: 1,
    explanation: "La ceinture d'astéroïdes abrite des millions de blocs rocheux entre les orbites de Mars et Jupiter."
  },
  {
    id: 14,
    category: "curiosities",
    question: "En quelle année la planète Pluton a-t-elle été reclassée en 'planète naine' ?",
    options: ["1998", "2006", "2012", "2018"],
    correct: 1,
    explanation: "L'Union Astronomique Internationale a redéfini la notion de planète en 2006, créant la catégorie des planètes naines."
  },
  {
    id: 15,
    category: "curiosities",
    question: "De quoi est principalement composée la queue lumineuse d'une comète ?",
    options: ["De lave en fusion", "De gaz et de poussières sublimés", "D'électricité statique", "De métaux purs"],
    correct: 1,
    explanation: "À l'approche du Soleil, la glace de la comète se sublime, libérant gaz et poussières repoussés par le vent solaire."
  },
  {
    id: 16,
    category: "curiosities",
    question: "Quel astre représente à lui seul environ 99,86 % de la masse totale du système solaire ?",
    options: ["Jupiter", "La Terre", "Le Soleil", "Saturne"],
    correct: 2,
    explanation: "Le Soleil domine totalement le système solaire par sa masse, imposant sa gravité à tous les autres corps célestes."
  }
];

// 16 Questions Database (English)
const QUESTIONS_DATABASE_EN: QuizQuestion[] = [
  // Planets & Moons
  {
    id: 1,
    category: "planets",
    question: "What is the largest planet in the solar system?",
    options: ["Saturn", "Jupiter", "Neptune", "Uranus"],
    correct: 1,
    explanation: "Jupiter is a gas giant so immense that more than 1,300 Earths could fit inside it!"
  },
  {
    id: 2,
    category: "planets",
    question: "Which planet is nicknamed the 'Red Planet'?",
    options: ["Venus", "Mercury", "Mars", "Jupiter"],
    correct: 2,
    explanation: "Its reddish appearance is caused by the abundance of iron oxide (rust) on its surface."
  },
  {
    id: 3,
    category: "planets",
    question: "Which is the hottest planet in the solar system?",
    options: ["Mercury", "Venus", "Mars", "Jupiter"],
    correct: 1,
    explanation: "Although Mercury is closer to the Sun, Venus suffers an extreme greenhouse effect causing average temperatures of 465 °C!"
  },
  {
    id: 4,
    category: "planets",
    question: "Which planet has the most spectacular rings made of ice and rock?",
    options: ["Uranus", "Neptune", "Saturn", "Jupiter"],
    correct: 2,
    explanation: "Saturn has thousands of rings composed 99% of pure water ice particles."
  },
  {
    id: 5,
    category: "planets",
    question: "What is the largest moon in our solar system (larger than Mercury)?",
    options: ["Titan (Saturn)", "Ganymede (Jupiter)", "Europa (Jupiter)", "Triton (Neptune)"],
    correct: 1,
    explanation: "Ganymede, Jupiter's moon, spans 5,268 km in diameter and possesses its own magnetic field."
  },
  {
    id: 6,
    category: "planets",
    question: "Which planet rotates on its side with an axial tilt of 98°?",
    options: ["Uranus", "Neptune", "Venus", "Pluto"],
    correct: 0,
    explanation: "Uranus has an axial tilt of 98°, rolling along its orbit likely due to an ancient giant impact."
  },
  {
    id: 7,
    category: "planets",
    question: "On which planet is Olympus Mons, the largest volcano in the solar system, located?",
    options: ["Venus", "Earth", "Mars", "Io"],
    correct: 2,
    explanation: "Olympus Mons on Mars rises nearly 22 km high, almost three times the height of Mount Everest!"
  },

  // Missions & Exploration
  {
    id: 8,
    category: "missions",
    question: "Which space probe launched in 1977 was the first to enter interstellar space?",
    options: ["Voyager 1", "Pioneer 10", "New Horizons", "Cassini"],
    correct: 0,
    explanation: "Voyager 1 crossed the heliopause in 2012 and continues sending data from over 24 billion km away!"
  },
  {
    id: 9,
    category: "missions",
    question: "Which NASA rover landed on Mars in February 2021 accompanied by Ingenuity?",
    options: ["Curiosity", "Opportunity", "Perseverance", "Spirit"],
    correct: 2,
    explanation: "Perseverance explores Jezero Crater searching for signs of ancient microbial life."
  },
  {
    id: 10,
    category: "missions",
    question: "Which ESA mission achieved the historic feat of landing on comet 67P in 2014?",
    options: ["Rosetta (with Philae)", "Hayabusa 2", "Dawn", "Juno"],
    correct: 0,
    explanation: "Rosetta and its Philae lander accomplished the first soft touchdown on a comet nucleus."
  },
  {
    id: 11,
    category: "missions",
    question: "In which year did humans first walk on the Moon (Apollo 11)?",
    options: ["1961", "1969", "1972", "1975"],
    correct: 1,
    explanation: "On July 20, 1969, Neil Armstrong and Buzz Aldrin became the first humans to walk on the lunar surface."
  },

  // Curiosities & Science
  {
    id: 12,
    category: "curiosities",
    question: "How long does it take for sunlight to travel from the Sun to Earth?",
    options: ["8 seconds", "8 minutes", "8 hours", "Instant"],
    correct: 1,
    explanation: "Traveling at 300,000 km/s, light takes roughly 8 minutes and 20 seconds to travel 150 million kilometers."
  },
  {
    id: 13,
    category: "curiosities",
    question: "Where is the solar system's main asteroid belt located?",
    options: ["Between Earth and Mars", "Between Mars and Jupiter", "Beyond Neptune", "Around the Sun"],
    correct: 1,
    explanation: "The asteroid belt contains millions of rocky bodies orbiting between Mars and Jupiter."
  },
  {
    id: 14,
    category: "curiosities",
    question: "In what year was Pluto reclassified as a 'dwarf planet'?",
    options: ["1998", "2006", "2012", "2018"],
    correct: 1,
    explanation: "The International Astronomical Union redefined what constitutes a planet in 2006."
  },
  {
    id: 15,
    category: "curiosities",
    question: "What is a comet's glowing tail primarily made of?",
    options: ["Molten lava", "Sublimated gas and dust", "Static electricity", "Pure metal"],
    correct: 1,
    explanation: "As it approaches the Sun, the comet's ice sublimates, expelling gas and dust pushed by the solar wind."
  },
  {
    id: 16,
    category: "curiosities",
    question: "Which celestial body accounts for roughly 99.86% of the solar system's mass?",
    options: ["Jupiter", "Earth", "The Sun", "Saturn"],
    correct: 2,
    explanation: "The Sun overwhelmingly accounts for the solar system's mass, exerting gravitational control on all bodies."
  }
];

const DIFFICULTY_CONFIG: Record<QuizDifficulty, { questionsCount: number; timePerQuestion: number; scoreMultiplier: number }> = {
  easy: { questionsCount: 8, timePerQuestion: 20, scoreMultiplier: 10 },
  medium: { questionsCount: 10, timePerQuestion: 15, scoreMultiplier: 15 },
  expert: { questionsCount: 10, timePerQuestion: 10, scoreMultiplier: 25 }
};

export const QuizModal: React.FC<QuizModalProps> = ({ onBack }) => {
  const { language, t } = useSettings();
  const questionsPool = language === 'en' ? QUESTIONS_DATABASE_EN : QUESTIONS_DATABASE_FR;

  // Screens: 'home' | 'quiz' | 'result'
  const [screen, setScreen] = useState<'home' | 'quiz' | 'result'>('home');

  // Configuration
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('medium');
  const [category, setCategory] = useState<QuizCategory>('all');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  // Best score
  const [bestScore, setBestScore] = useState<number>(() => {
    try {
      return parseInt(localStorage.getItem('astroquiz_best_score') || '0', 10);
    } catch {
      return 0;
    }
  });

  // Active quiz session
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [correctAnswersCount, setCorrectAnswersCount] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(15);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState<number | null>(null);
  const [isTimedOut, setIsTimedOut] = useState<boolean>(false);
  const [quizStartTime, setQuizStartTime] = useState<number>(0);
  const [finalTimeSpent, setFinalTimeSpent] = useState<number>(0);

  // Web Audio Context reference
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const starsCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Audio Synthesizer (Exact match with user code)
  const initAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
  }, []);

  const playSound = useCallback((type: 'correct' | 'wrong' | 'tick' | 'click') => {
    if (!soundEnabled) return;
    try {
      initAudio();
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      const now = ctx.currentTime;

      if (type === 'correct') {
        // Arpeggio Success Chime
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.08);
          gain.gain.setValueAtTime(0.15, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.3);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.3);
        });
      } else if (type === 'wrong') {
        // Buzz / Error synth tone
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(80, now + 0.3);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.3);
      } else if (type === 'tick') {
        // Subtle Timer Tick
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, now);
        gain.gain.setValueAtTime(0.03, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'click') {
        // UI Click Sound
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.04);
      }
    } catch (e) {
      console.warn("Audio playback not ready:", e);
    }
  }, [soundEnabled, initAudio]);

  // Starfield Canvas Animation
  useEffect(() => {
    const canvas = starsCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    const stars: Array<{ x: number; y: number; radius: number; alpha: number; speed: number }> = [];
    const count = Math.floor((width * height) / 3200);

    for (let i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        radius: Math.random() * 1.5,
        alpha: Math.random(),
        speed: 0.005 + Math.random() * 0.015
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      stars.forEach((star) => {
        star.alpha += star.speed;
        if (star.alpha > 1 || star.alpha < 0) {
          star.speed = -star.speed;
        }
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.abs(star.alpha)})`;
        ctx.fill();
      });
      animId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Timer Tick and Expiration handler
  useEffect(() => {
    if (screen !== 'quiz' || isAnswered) return;

    timerIntervalRef.current = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 4 && prev > 1) {
          playSound('tick');
        }
        if (prev <= 1) {
          if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
          handleTimeout();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [screen, isAnswered, currentQuestionIndex, playSound]);

  const handleTimeout = () => {
    if (isAnswered) return;
    setIsAnswered(true);
    setIsTimedOut(true);
    setSelectedAnswerIndex(null);
    playSound('wrong');
  };

  // Start the Quiz
  const handleStartQuiz = () => {
    playSound('click');
    initAudio();

    // Filter questions by category using active language question pool
    let pool = questionsPool;
    if (category !== 'all') {
      pool = questionsPool.filter((q) => q.category === category);
      if (pool.length < 5) pool = questionsPool; // Fallback
    }

    // Shuffle pool & select required count
    const shuffled = [...pool].sort(() => 0.5 - Math.random());
    const count = DIFFICULTY_CONFIG[difficulty].questionsCount;
    const selected = shuffled.slice(0, Math.min(count, shuffled.length));

    setActiveQuestions(selected);
    setCurrentQuestionIndex(0);
    setScore(0);
    setCorrectAnswersCount(0);
    setSelectedAnswerIndex(null);
    setIsAnswered(false);
    setIsTimedOut(false);
    setTimeLeft(DIFFICULTY_CONFIG[difficulty].timePerQuestion);
    setQuizStartTime(Date.now());
    setScreen('quiz');
  };

  // Check answer clicked
  const handleCheckAnswer = (index: number) => {
    if (isAnswered) return;
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

    setIsAnswered(true);
    setSelectedAnswerIndex(index);
    const currentQ = activeQuestions[currentQuestionIndex];
    const cfg = DIFFICULTY_CONFIG[difficulty];

    if (index === currentQ.correct) {
      playSound('correct');
      setCorrectAnswersCount((prev) => prev + 1);
      const bonusPoints = timeLeft * 2;
      const pointsEarned = cfg.scoreMultiplier + bonusPoints;
      setScore((prev) => prev + pointsEarned);
    } else {
      playSound('wrong');
    }
  };

  // Go to next question or results
  const handleNextQuestion = () => {
    playSound('click');
    if (currentQuestionIndex + 1 < activeQuestions.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedAnswerIndex(null);
      setIsAnswered(false);
      setIsTimedOut(false);
      setTimeLeft(DIFFICULTY_CONFIG[difficulty].timePerQuestion);
    } else {
      // Show results
      const totalTime = Math.round((Date.now() - quizStartTime) / 1000);
      setFinalTimeSpent(totalTime);

      // Best score check & save
      if (score > bestScore) {
        setBestScore(score);
        try {
          localStorage.setItem('astroquiz_best_score', score.toString());
        } catch {
          // ignore storage errors
        }
      }

      recordQuizCompletion();
      setScreen('result');
    }
  };

  // Category labels helper
  const getCategoryLabel = (catKey: string) => {
    switch (catKey) {
      case 'planets': return t('quizCatPlanets');
      case 'missions': return t('quizCatMissions');
      case 'curiosities': return t('quizCatCuriosities');
      default: return t('quizCatAll');
    }
  };

  // Result rank computation
  const currentQ = activeQuestions[currentQuestionIndex] || questionsPool[0];
  const progressPercent = activeQuestions.length > 0 ? (currentQuestionIndex / activeQuestions.length) * 100 : 0;
  const accuracy = activeQuestions.length > 0 ? Math.round((correctAnswersCount / activeQuestions.length) * 100) : 0;

  let rankTitle = t('quizRankNovice');
  let rankMessage = t('quizRankNoviceDesc');
  let RankIconComponent = Award;
  let rankColor = "text-amber-400";

  if (accuracy >= 90) {
    rankTitle = t('quizRankCommander');
    rankMessage = t('quizRankCommanderDesc');
    RankIconComponent = Crown;
    rankColor = "text-amber-300";
  } else if (accuracy >= 70) {
    rankTitle = t('quizRankExplorer');
    rankMessage = t('quizRankExplorerDesc');
    RankIconComponent = Compass;
    rankColor = "text-cyan-400";
  } else if (accuracy >= 40) {
    rankTitle = t('quizRankCadet');
    rankMessage = t('quizRankCadetDesc');
    RankIconComponent = Rocket;
    rankColor = "text-pink-400";
  }

  return (
    <div className="relative w-full flex-1 flex flex-col justify-between overflow-x-hidden min-h-full selection:bg-indigo-500 selection:text-white pb-6 z-20">
      
      {/* Background Starfield Canvas */}
      <canvas ref={starsCanvasRef} className="fixed inset-0 w-full h-full pointer-events-none z-0" />

      {/* Floating Glowing Nebulas */}
      <div className="fixed top-1/4 -left-20 w-96 h-96 bg-purple-900/30 rounded-full blur-3xl pointer-events-none" />
      <div className="fixed bottom-1/4 -right-20 w-96 h-96 bg-cyan-900/30 rounded-full blur-3xl pointer-events-none" />

      {/* Header Navigation */}
      <header className="relative z-10 w-full max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
        
        {/* Back to main Astro-Ma menu & Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              playSound('click');
              onBack();
            }}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700/80 hover:border-indigo-400 text-slate-200 hover:text-white transition-all cursor-pointer shadow-lg backdrop-blur-md group"
            title={t('quizBackToMenu')}
          >
            <ArrowLeft className="w-4 h-4 text-indigo-400 group-hover:-translate-x-1 transition-transform" />
            <span className="font-orbitron text-xs font-semibold uppercase tracking-wider hidden sm:inline">{t('quizBackToMenu')}</span>
          </button>

          <div 
            onClick={() => {
              playSound('click');
              setScreen('home');
            }}
            className="flex items-center gap-2.5 cursor-pointer ml-1"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Orbit className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-orbitron font-black text-lg tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-200 to-cyan-300">
                ASTROQUIZ
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-indigo-300 font-semibold -mt-1 font-orbitron">
                {t('quizSolarSystemSubtitle')}
              </span>
            </div>
          </div>
        </div>

        {/* Mute Sound & Audio Toggle */}
        <button 
          onClick={() => {
            playSound('click');
            setSoundEnabled(!soundEnabled);
          }} 
          className="px-3 py-2 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-indigo-400 text-slate-300 hover:text-white flex items-center gap-2 text-xs transition backdrop-blur-md shadow-lg cursor-pointer"
          title={soundEnabled ? t('quizSoundOff') : t('quizSoundOn')}
        >
          {soundEnabled ? (
            <>
              <Volume2 className="w-4 h-4 text-cyan-400" />
              <span className="hidden sm:inline font-medium">{t('quizSoundOn')}</span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4 text-slate-500" />
              <span className="hidden sm:inline font-medium text-slate-400">{t('quizSoundOff')}</span>
            </>
          )}
        </button>

      </header>

      {/* Main Content Area */}
      <main className="relative z-10 w-full max-w-4xl mx-auto px-4 py-4 flex-grow flex items-center justify-center">

        {/* ================= ÉCRAN 1: HOME MENU ================= */}
        {screen === 'home' && (
          <section className="w-full space-y-8 text-center animate-fadeIn">
            {/* Hero Title */}
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-semibold uppercase tracking-widest backdrop-blur-sm">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>{t('quizInteractiveAdventure')}</span>
              </div>
              <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-white tracking-tight leading-tight font-orbitron">
                {t('quizHeroTitlePrefix')}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-400 to-pink-500">
                  {t('quizHeroTitleHighlight')}
                </span>
              </h1>
              <p className="text-slate-400 max-w-xl mx-auto text-xs sm:text-sm md:text-base leading-relaxed">
                {t('quizHeroSubtitle')}
              </p>
            </div>

            {/* Best Score Badge */}
            <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-slate-900/80 border border-amber-500/40 text-amber-300 text-sm font-medium backdrop-blur-md shadow-lg shadow-amber-500/10">
              <Trophy className="w-5 h-5 text-amber-400" />
              <span>{t('quizBestScore')} <strong className="text-white font-bold text-base font-orbitron">{bestScore}</strong> pts</span>
            </div>

            {/* Settings Options (Difficulty & Category) */}
            <div className="bg-slate-900/75 border border-white/10 p-6 md:p-8 rounded-3xl max-w-2xl mx-auto space-y-6 text-left shadow-2xl backdrop-blur-xl">
              
              {/* Difficulty Selection */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-400 font-semibold mb-3 font-orbitron">
                  {t('quizDifficultyStep')}
                </label>
                <div className="grid grid-cols-3 gap-3">
                  <button 
                    onClick={() => {
                      playSound('click');
                      setDifficulty('easy');
                    }}
                    className={`p-3 rounded-2xl text-center border transition-all cursor-pointer backdrop-blur-md ${
                      difficulty === 'easy'
                        ? 'border-emerald-500 bg-emerald-600/20 text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <Smile className="w-5 h-5 mx-auto mb-1 text-emerald-400" />
                    <div className="font-bold text-sm font-orbitron">{t('quizDiffEasy')}</div>
                    <div className="text-[10px] text-slate-400">{t('quizDiffEasySub')}</div>
                  </button>

                  <button 
                    onClick={() => {
                      playSound('click');
                      setDifficulty('medium');
                    }}
                    className={`p-3 rounded-2xl text-center border transition-all cursor-pointer backdrop-blur-md ${
                      difficulty === 'medium'
                        ? 'border-indigo-500 bg-indigo-600/20 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)]'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <Zap className="w-5 h-5 mx-auto mb-1 text-indigo-400" />
                    <div className="font-bold text-sm font-orbitron">{t('quizDiffMedium')}</div>
                    <div className="text-[10px] text-slate-400">{t('quizDiffMediumSub')}</div>
                  </button>

                  <button 
                    onClick={() => {
                      playSound('click');
                      setDifficulty('expert');
                    }}
                    className={`p-3 rounded-2xl text-center border transition-all cursor-pointer backdrop-blur-md ${
                      difficulty === 'expert'
                        ? 'border-rose-500 bg-rose-600/20 text-white shadow-[0_0_15px_rgba(244,63,94,0.4)]'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <Flame className="w-5 h-5 mx-auto mb-1 text-rose-400" />
                    <div className="font-bold text-sm font-orbitron">{t('quizDiffExpert')}</div>
                    <div className="text-[10px] text-slate-400">{t('quizDiffExpertSub')}</div>
                  </button>
                </div>
              </div>

              {/* Theme Selection */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-400 font-semibold mb-3 font-orbitron">
                  {t('quizThemeStep')}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button 
                    onClick={() => {
                      playSound('click');
                      setCategory('all');
                    }}
                    className={`p-3 rounded-2xl text-left flex items-center gap-3 border transition-all cursor-pointer backdrop-blur-md ${
                      category === 'all'
                        ? 'border-cyan-500 bg-cyan-600/20 text-white shadow-[0_0_15px_rgba(6,182,212,0.4)]'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <Globe className="w-5 h-5 text-cyan-400 shrink-0" />
                    <div>
                      <div className="font-semibold text-xs font-orbitron">{t('quizThemeAll')}</div>
                      <div className="text-[10px] text-slate-400">{t('quizThemeAllSub')}</div>
                    </div>
                  </button>

                  <button 
                    onClick={() => {
                      playSound('click');
                      setCategory('planets');
                    }}
                    className={`p-3 rounded-2xl text-left flex items-center gap-3 border transition-all cursor-pointer backdrop-blur-md ${
                      category === 'planets'
                        ? 'border-indigo-500 bg-indigo-600/20 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <Disc className="w-5 h-5 text-indigo-400 shrink-0" />
                    <div>
                      <div className="font-semibold text-xs font-orbitron">{t('quizThemePlanets')}</div>
                      <div className="text-[10px] text-slate-400">{t('quizThemePlanetsSub')}</div>
                    </div>
                  </button>

                  <button 
                    onClick={() => {
                      playSound('click');
                      setCategory('missions');
                    }}
                    className={`p-3 rounded-2xl text-left flex items-center gap-3 border transition-all cursor-pointer backdrop-blur-md ${
                      category === 'missions'
                        ? 'border-pink-500 bg-pink-600/20 text-white shadow-[0_0_15px_rgba(236,72,153,0.4)]'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <Rocket className="w-5 h-5 text-pink-400 shrink-0" />
                    <div>
                      <div className="font-semibold text-xs font-orbitron">{t('quizThemeMissions')}</div>
                      <div className="text-[10px] text-slate-400">{t('quizThemeMissionsSub')}</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Start Button */}
              <button 
                onClick={handleStartQuiz}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white font-bold text-base sm:text-lg shadow-xl shadow-pink-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-3 cursor-pointer font-orbitron uppercase tracking-wider"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>{t('quizStartBtn')}</span>
              </button>
            </div>
          </section>
        )}

        {/* ================= ÉCRAN 2: INTERFACE QUIZ ================= */}
        {screen === 'quiz' && currentQ && (
          <section className="w-full max-w-2xl mx-auto space-y-5 animate-fadeIn">
            {/* Progress Bar & Question Stats Header */}
            <div className="bg-slate-900/80 border border-white/10 p-4 rounded-2xl space-y-3 backdrop-blur-xl shadow-xl">
              <div className="flex items-center justify-between text-xs sm:text-sm font-medium">
                <div className="flex items-center gap-2 text-indigo-300">
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-500/20 border border-indigo-500/40 font-bold font-orbitron text-xs">
                    Q {currentQuestionIndex + 1}/{activeQuestions.length}
                  </span>
                  <span className="hidden sm:inline-block text-slate-400 text-xs">
                    {getCategoryLabel(currentQ.category)}
                  </span>
                </div>

                {/* Live Score */}
                <div className="flex items-center gap-1.5 text-amber-300 font-bold font-orbitron text-sm">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{score} pts</span>
                </div>

                {/* Timer Bar */}
                <div className={`flex items-center gap-2 font-mono font-bold text-xs sm:text-sm ${
                  timeLeft <= 3 ? 'text-rose-400' : 'text-slate-300'
                }`}>
                  <Clock className="w-4 h-4 text-cyan-400" />
                  <span>{timeLeft}s</span>
                </div>
              </div>

              {/* Visual Progress Bar */}
              <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden p-0.5 border border-white/5">
                <div 
                  className="h-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-pink-500 rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(8, progressPercent)}%` }}
                />
              </div>
            </div>

            {/* Question Card */}
            <div className="bg-slate-900/85 border border-white/10 p-6 sm:p-8 rounded-3xl space-y-6 shadow-2xl backdrop-blur-xl relative overflow-hidden">
              <h2 className="text-lg sm:text-2xl font-bold text-white leading-snug font-orbitron">
                {currentQ.question}
              </h2>

              {/* Multiple Choice Options Grid */}
              <div className="grid grid-cols-1 gap-3">
                {currentQ.options.map((opt, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const isSelected = selectedAnswerIndex === idx;
                  const isCorrect = idx === currentQ.correct;

                  let btnStyle = "bg-slate-950/60 border-white/10 text-slate-200 hover:border-indigo-500/50 hover:bg-slate-900";
                  let icon = <div className="w-5 h-5 rounded-full border-2 border-slate-700" />;

                  if (isAnswered) {
                    if (isCorrect) {
                      btnStyle = "bg-emerald-500/20 border-emerald-500 text-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.3)]";
                      icon = <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
                    } else if (isSelected) {
                      btnStyle = "bg-rose-500/20 border-rose-500 text-rose-200 shadow-[0_0_15px_rgba(244,63,94,0.3)]";
                      icon = <XCircle className="w-5 h-5 text-rose-400" />;
                    } else {
                      btnStyle = "bg-slate-950/40 border-slate-900 text-slate-500 opacity-60";
                    }
                  }

                  return (
                    <button
                      key={idx}
                      disabled={isAnswered}
                      onClick={() => handleCheckAnswer(idx)}
                      className={`w-full p-4 rounded-2xl border text-left font-medium flex items-center justify-between transition-all group backdrop-blur-md cursor-pointer ${btnStyle}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-xl bg-slate-900 border border-white/10 flex items-center justify-center text-xs font-bold text-indigo-300 font-orbitron group-hover:border-indigo-500/50">
                          {letter}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold">{opt}</span>
                      </div>
                      {icon}
                    </button>
                  );
                })}
              </div>

              {/* Immediate Feedback / Explanation Panel (Visible once answered or timed out) */}
              {isAnswered && (
                <div className={`rounded-2xl p-4 sm:p-5 border transition-all animate-fadeIn space-y-2.5 ${
                  selectedAnswerIndex === currentQ.correct
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : 'bg-rose-500/10 border-rose-500/30'
                }`}>
                  <div className={`flex items-center gap-2 font-bold text-sm font-orbitron ${
                    selectedAnswerIndex === currentQ.correct ? 'text-emerald-300' : 'text-rose-300'
                  }`}>
                    {selectedAnswerIndex === currentQ.correct ? (
                      <>
                        <Sparkles className="w-4 h-4 text-emerald-400" />
                        <span>{t('quizExcellentAnswer')} (+{DIFFICULTY_CONFIG[difficulty].scoreMultiplier + timeLeft * 2} pts)</span>
                      </>
                    ) : isTimedOut ? (
                      <>
                        <Clock className="w-4 h-4 text-rose-400" />
                        <span>{t('quizTimeUp')}</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-rose-400" />
                        <span>{t('quizWrongAnswer')}</span>
                      </>
                    )}
                  </div>

                  <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                    <strong className="text-white font-orbitron font-semibold">{t('quizDidYouKnow')} </strong>
                    {currentQ.explanation}
                  </p>

                  <div className="pt-2 flex justify-end">
                    <button 
                      onClick={handleNextQuestion}
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm font-orbitron uppercase tracking-wider flex items-center gap-2 shadow-lg transition-all cursor-pointer"
                    >
                      <span>{t('quizNextQuestion')}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

            </div>
          </section>
        )}

        {/* ================= ÉCRAN 3: RÉSULTATS ================= */}
        {screen === 'result' && (
          <section className="w-full max-w-xl mx-auto text-center space-y-6 animate-fadeIn">
            <div className="bg-slate-900/85 border border-indigo-500/40 p-8 rounded-3xl space-y-6 shadow-2xl backdrop-blur-xl">
              
              {/* Rank Badge Icon */}
              <div className="w-24 h-24 mx-auto rounded-3xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 p-0.5 shadow-2xl shadow-indigo-500/40">
                <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center">
                  <RankIconComponent className={`w-12 h-12 ${rankColor}`} />
                </div>
              </div>

              {/* Rank Title & Subtitle */}
              <div className="space-y-1">
                <div className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-indigo-200 to-cyan-300 font-orbitron">
                  {rankTitle}
                </div>
                <p className="text-slate-300 text-xs sm:text-sm">
                  {rankMessage}
                </p>
              </div>

              {/* Detailed Stats Grid */}
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/5 space-y-1">
                  <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold font-orbitron">{t('quizScoreLabel')}</div>
                  <div className="text-lg sm:text-xl font-bold text-white font-orbitron">{score} pts</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/5 space-y-1">
                  <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold font-orbitron">{t('quizAccuracyLabel')}</div>
                  <div className="text-lg sm:text-xl font-bold text-cyan-400 font-orbitron">{accuracy}%</div>
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-950/70 border border-white/5 space-y-1">
                  <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold font-orbitron">{t('quizTimeLabel')}</div>
                  <div className="text-lg sm:text-xl font-bold text-pink-400 font-orbitron">{finalTimeSpent}s</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex flex-col sm:flex-row gap-3">
                <button 
                  onClick={handleStartQuiz}
                  className="flex-1 py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold text-xs sm:text-sm font-orbitron uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t('quizPlayAgain')}</span>
                </button>

                <button 
                  onClick={() => {
                    playSound('click');
                    setScreen('home');
                  }}
                  className="flex-1 py-3.5 rounded-xl bg-slate-950/80 border border-slate-700 hover:border-indigo-400 text-slate-300 hover:text-white font-semibold text-xs sm:text-sm font-orbitron uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Sliders className="w-4 h-4" />
                  <span>{t('quizChangeMode')}</span>
                </button>
              </div>

            </div>
          </section>
        )}

      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full py-2 text-center text-xs text-slate-500 font-inter">
        {t('quizFooterText')}
      </footer>

    </div>
  );
};

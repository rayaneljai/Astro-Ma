import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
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
  Sliders,
  Lightbulb,
  Scissors,
  ScrollText,
  History,
  Infinity as InfinityIcon,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { recordQuizCompletion } from '../data/careerChallengesData';
import {
  QUESTIONS_DATABASE_EN,
  QUESTIONS_DATABASE_FR,
  QuizCategory,
  QuizDifficulty,
  QuizQuestion,
} from '../data/quizQuestions';

interface QuizModalProps {
  onBack: () => void;
}

export type { QuizDifficulty, QuizCategory, QuizQuestion };

interface QuizHistoryEntry {
  date: string;
  score: number;
  accuracy: number;
  correct: number;
  total: number;
  difficulty: QuizDifficulty;
  category: QuizCategory;
  bestStreak: number;
}

interface QuizStats {
  gamesPlayed: number;
  totalAnswered: number;
  totalCorrect: number;
  bestScore: number;
  bestStreak: number;
  history: QuizHistoryEntry[];
}

interface AnswerRecord {
  question: QuizQuestion;
  selectedIndex: number | null;
  timedOut: boolean;
  isCorrect: boolean;
  pointsEarned: number;
}

const STATS_KEY = 'astroquiz_stats_v1';

const DIFFICULTY_CONFIG: Record<
  QuizDifficulty,
  { questionsCount: number; timePerQuestion: number; scoreMultiplier: number }
> = {
  easy: { questionsCount: 8, timePerQuestion: 20, scoreMultiplier: 10 },
  medium: { questionsCount: 10, timePerQuestion: 15, scoreMultiplier: 15 },
  expert: { questionsCount: 12, timePerQuestion: 12, scoreMultiplier: 25 },
};

function loadQuizStats(): QuizStats {
  let legacyBest = 0;
  try {
    legacyBest = parseInt(localStorage.getItem('astroquiz_best_score') || '0', 10) || 0;
  } catch {
    legacyBest = 0;
  }
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) {
      return {
        gamesPlayed: 0,
        totalAnswered: 0,
        totalCorrect: 0,
        bestScore: legacyBest,
        bestStreak: 0,
        history: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<QuizStats>;
    return {
      gamesPlayed: Number(parsed.gamesPlayed) || 0,
      totalAnswered: Number(parsed.totalAnswered) || 0,
      totalCorrect: Number(parsed.totalCorrect) || 0,
      bestScore: Math.max(legacyBest, Number(parsed.bestScore) || 0),
      bestStreak: Number(parsed.bestStreak) || 0,
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 6) : [],
    };
  } catch {
    return {
      gamesPlayed: 0,
      totalAnswered: 0,
      totalCorrect: 0,
      bestScore: legacyBest,
      bestStreak: 0,
      history: [],
    };
  }
}

function saveQuizStats(stats: QuizStats): void {
  try {
    localStorage.setItem('astroquiz_best_score', String(stats.bestScore));
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage errors
  }
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export const QuizModal: React.FC<QuizModalProps> = ({ onBack }) => {
  const { language, t, effectiveTheme } = useSettings();
  const isEn = language === 'en';
  const isLight = effectiveTheme === 'light';
  const questionsPool = isEn ? QUESTIONS_DATABASE_EN : QUESTIONS_DATABASE_FR;

  const [screen, setScreen] = useState<'home' | 'quiz' | 'result'>('home');
  const [difficulty, setDifficulty] = useState<QuizDifficulty>('medium');
  const [category, setCategory] = useState<QuizCategory>('all');
  const [timedMode, setTimedMode] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [stats, setStats] = useState<QuizStats>(() => loadQuizStats());

  // Session state
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [correctAnswersCount, setCorrectAnswersCount] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [sessionBestStreak, setSessionBestStreak] = useState<number>(0);
  const [lastPointsEarned, setLastPointsEarned] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(15);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState<number | null>(null);
  const [isTimedOut, setIsTimedOut] = useState<boolean>(false);
  const [quizStartTime, setQuizStartTime] = useState<number>(0);
  const [finalTimeSpent, setFinalTimeSpent] = useState<number>(0);
  const [isNewBest, setIsNewBest] = useState<boolean>(false);
  const [answerRecords, setAnswerRecords] = useState<AnswerRecord[]>([]);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'missed'>('all');

  // Lifelines
  const [fiftyFiftyLeft, setFiftyFiftyLeft] = useState<number>(2);
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);
  const [hintShown, setHintShown] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const starsCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const initAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
  }, []);

  const playSound = useCallback(
    (type: 'correct' | 'wrong' | 'tick' | 'click' | 'streak' | 'hint') => {
      if (!soundEnabled) return;
      try {
        initAudio();
        const ctx = audioCtxRef.current;
        if (!ctx) return;
        const now = ctx.currentTime;

        if (type === 'correct' || type === 'streak') {
          const notes =
            type === 'streak'
              ? [523.25, 659.25, 783.99, 1046.5, 1318.5]
              : [523.25, 659.25, 783.99, 1046.5];
          notes.forEach((freq, idx) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.07);
            gain.gain.setValueAtTime(0.13, now + idx * 0.07);
            gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.28);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(now + idx * 0.07);
            osc.stop(now + idx * 0.07 + 0.28);
          });
        } else if (type === 'wrong') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(160, now);
          osc.frequency.exponentialRampToValueAtTime(82, now + 0.28);
          gain.gain.setValueAtTime(0.16, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.28);
        } else if (type === 'tick') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(820, now);
          gain.gain.setValueAtTime(0.03, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.05);
        } else if (type === 'hint') {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(660, now);
          osc.frequency.exponentialRampToValueAtTime(990, now + 0.14);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.18);
        } else {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(420, now);
          gain.gain.setValueAtTime(0.05, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.04);
        }
      } catch {
        // ignore audio errors
      }
    },
    [soundEnabled, initAudio]
  );

  // Subtle twinkling starfield canvas (dark mode only for clean contrast)
  useEffect(() => {
    const canvas = starsCanvasRef.current;
    if (!canvas || isLight) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const count = Math.min(180, Math.floor((width * height) / 5500));
    const stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.6 + Math.random() * 1.2,
      alpha: Math.random(),
      speed: 0.004 + Math.random() * 0.012,
    }));

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        s.alpha += s.speed;
        if (s.alpha > 1 || s.alpha < 0) s.speed = -s.speed;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.abs(s.alpha) * 0.65})`;
        ctx.fill();
      }
      animId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [isLight]);

  const currentQ = activeQuestions[currentQuestionIndex] || questionsPool[0];

  const handleTimeout = useCallback(() => {
    setIsAnswered((already) => {
      if (already) return true;
      setIsTimedOut(true);
      setSelectedAnswerIndex(null);
      setStreak(0);
      setLastPointsEarned(0);
      setAnswerRecords((prev) => [
        ...prev,
        {
          question: currentQ,
          selectedIndex: null,
          timedOut: true,
          isCorrect: false,
          pointsEarned: 0,
        },
      ]);
      playSound('wrong');
      return true;
    });
  }, [currentQ, playSound]);

  // Timer tick
  useEffect(() => {
    if (screen !== 'quiz' || isAnswered || !timedMode) return;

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
  }, [screen, isAnswered, currentQuestionIndex, timedMode, playSound, handleTimeout]);

  const handleStartQuiz = () => {
    playSound('click');
    initAudio();

    const byCategory =
      category === 'all'
        ? questionsPool
        : questionsPool.filter((q) => q.category === category);

    const matchingDiff = byCategory.filter((q) => q.difficulty === difficulty);
    const otherDiff = byCategory.filter((q) => q.difficulty !== difficulty);

    const orderedPool = [...shuffleArray(matchingDiff), ...shuffleArray(otherDiff)];
    const desiredCount = DIFFICULTY_CONFIG[difficulty].questionsCount;
    const selected = orderedPool.slice(0, Math.min(desiredCount, orderedPool.length));

    setActiveQuestions(selected);
    setCurrentQuestionIndex(0);
    setScore(0);
    setCorrectAnswersCount(0);
    setStreak(0);
    setSessionBestStreak(0);
    setLastPointsEarned(0);
    setSelectedAnswerIndex(null);
    setIsAnswered(false);
    setIsTimedOut(false);
    setAnswerRecords([]);
    setReviewFilter('all');
    setIsNewBest(false);
    setFiftyFiftyLeft(2);
    setEliminatedOptions([]);
    setHintShown(false);
    setTimeLeft(DIFFICULTY_CONFIG[difficulty].timePerQuestion);
    setQuizStartTime(Date.now());
    setScreen('quiz');
  };

  const handleUseFiftyFifty = useCallback(() => {
    if (isAnswered || fiftyFiftyLeft <= 0 || eliminatedOptions.length > 0) return;
    playSound('hint');
    const wrongIndices = currentQ.options
      .map((_, i) => i)
      .filter((i) => i !== currentQ.correct);
    const toRemove = shuffleArray(wrongIndices).slice(0, 2);
    setEliminatedOptions(toRemove);
    setFiftyFiftyLeft((prev) => prev - 1);
  }, [isAnswered, fiftyFiftyLeft, eliminatedOptions.length, currentQ, playSound]);

  const handleShowHint = useCallback(() => {
    if (isAnswered || hintShown) return;
    playSound('hint');
    setHintShown(true);
  }, [isAnswered, hintShown, playSound]);

  const handleCheckAnswer = useCallback(
    (index: number) => {
      if (isAnswered || eliminatedOptions.includes(index)) return;
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

      setIsAnswered(true);
      setSelectedAnswerIndex(index);
      const cfg = DIFFICULTY_CONFIG[difficulty];
      const isCorrect = index === currentQ.correct;

      let pointsEarned = 0;
      if (isCorrect) {
        const nextStreak = streak + 1;
        setStreak(nextStreak);
        setSessionBestStreak((prev) => Math.max(prev, nextStreak));
        setCorrectAnswersCount((prev) => prev + 1);

        const speedBonus = timedMode ? timeLeft * 2 : 6;
        const streakBonus = nextStreak >= 5 ? 15 : nextStreak >= 3 ? 8 : nextStreak >= 2 ? 4 : 0;
        const hintPenalty = hintShown ? 4 : 0;
        pointsEarned = Math.max(5, cfg.scoreMultiplier + speedBonus + streakBonus - hintPenalty);
        setScore((prev) => prev + pointsEarned);
        playSound(nextStreak >= 3 ? 'streak' : 'correct');
      } else {
        setStreak(0);
        playSound('wrong');
      }

      setLastPointsEarned(pointsEarned);
      setAnswerRecords((prev) => [
        ...prev,
        {
          question: currentQ,
          selectedIndex: index,
          timedOut: false,
          isCorrect,
          pointsEarned,
        },
      ]);
    },
    [isAnswered, eliminatedOptions, difficulty, currentQ, streak, timedMode, timeLeft, hintShown, playSound]
  );

  const handleNextQuestion = useCallback(() => {
    playSound('click');
    if (currentQuestionIndex + 1 < activeQuestions.length) {
      setCurrentQuestionIndex((prev) => prev + 1);
      setSelectedAnswerIndex(null);
      setIsAnswered(false);
      setIsTimedOut(false);
      setEliminatedOptions([]);
      setHintShown(false);
      setLastPointsEarned(0);
      setTimeLeft(DIFFICULTY_CONFIG[difficulty].timePerQuestion);
    } else {
      const totalTime = Math.round((Date.now() - quizStartTime) / 1000);
      setFinalTimeSpent(totalTime);

      const finalAccuracy =
        activeQuestions.length > 0
          ? Math.round((correctAnswersCount / activeQuestions.length) * 100)
          : 0;

      setStats((prev) => {
        const newBest = score > prev.bestScore;
        setIsNewBest(newBest);
        const entry: QuizHistoryEntry = {
          date: new Date().toLocaleDateString(isEn ? 'en-US' : 'fr-FR', {
            day: '2-digit',
            month: 'short',
          }),
          score,
          accuracy: finalAccuracy,
          correct: correctAnswersCount,
          total: activeQuestions.length,
          difficulty,
          category,
          bestStreak: sessionBestStreak,
        };
        const updated: QuizStats = {
          gamesPlayed: prev.gamesPlayed + 1,
          totalAnswered: prev.totalAnswered + activeQuestions.length,
          totalCorrect: prev.totalCorrect + correctAnswersCount,
          bestScore: Math.max(prev.bestScore, score),
          bestStreak: Math.max(prev.bestStreak, sessionBestStreak),
          history: [entry, ...prev.history].slice(0, 6),
        };
        saveQuizStats(updated);
        return updated;
      });

      recordQuizCompletion();
      setScreen('result');
    }
  }, [
    playSound,
    currentQuestionIndex,
    activeQuestions.length,
    difficulty,
    quizStartTime,
    correctAnswersCount,
    score,
    category,
    sessionBestStreak,
    isEn,
  ]);

  // Keyboard shortcuts during quiz
  useEffect(() => {
    if (screen !== 'quiz') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      if (!isAnswered) {
        if (['1', 'a'].includes(key)) handleCheckAnswer(0);
        else if (['2', 'b'].includes(key)) handleCheckAnswer(1);
        else if (['3', 'c'].includes(key)) handleCheckAnswer(2);
        else if (['4', 'd'].includes(key)) handleCheckAnswer(3);
        else if (key === 'h') handleShowHint();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleNextQuestion();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, isAnswered, handleCheckAnswer, handleNextQuestion, handleShowHint]);

  const getCategoryLabel = (catKey: QuizCategory) => {
    switch (catKey) {
      case 'planets':
        return isEn ? 'Planets & Moons' : 'Planètes & Lunes';
      case 'missions':
        return isEn ? 'Missions' : 'Missions';
      case 'curiosities':
        return isEn ? 'Curiosities' : 'Curiosités';
      case 'mythology':
        return isEn ? 'Mythology' : 'Mythologie';
      default:
        return isEn ? 'All themes' : 'Tous les thèmes';
    }
  };

  const categoryCards: Array<{
    id: QuizCategory;
    label: string;
    sub: string;
    icon: React.ComponentType<{ className?: string }>;
    activeCls: string;
    iconCls: string;
  }> = [
    {
      id: 'all',
      label: isEn ? 'All themes' : 'Tout',
      sub: isEn ? '32 mixed questions' : '32 questions variées',
      icon: Globe,
      activeCls: 'border-cyan-500 bg-cyan-500/15',
      iconCls: 'text-cyan-400',
    },
    {
      id: 'planets',
      label: isEn ? 'Planets' : 'Planètes',
      sub: isEn ? '10 questions' : '10 questions',
      icon: Disc,
      activeCls: 'border-indigo-500 bg-indigo-500/15',
      iconCls: 'text-indigo-400',
    },
    {
      id: 'missions',
      label: isEn ? 'Missions' : 'Missions',
      sub: isEn ? '8 questions' : '8 questions',
      icon: Rocket,
      activeCls: 'border-pink-500 bg-pink-500/15',
      iconCls: 'text-pink-400',
    },
    {
      id: 'curiosities',
      label: isEn ? 'Curiosities' : 'Curiosités',
      sub: isEn ? '8 questions' : '8 questions',
      icon: Sparkles,
      activeCls: 'border-amber-500 bg-amber-500/15',
      iconCls: 'text-amber-400',
    },
    {
      id: 'mythology',
      label: isEn ? 'Mythology' : 'Mythologie',
      sub: isEn ? '6 questions' : '6 questions',
      icon: ScrollText,
      activeCls: 'border-violet-500 bg-violet-500/15',
      iconCls: 'text-violet-400',
    },
  ];

  const progressPercent =
    activeQuestions.length > 0
      ? ((currentQuestionIndex + (isAnswered ? 1 : 0)) / activeQuestions.length) * 100
      : 0;
  const accuracy =
    activeQuestions.length > 0
      ? Math.round((correctAnswersCount / activeQuestions.length) * 100)
      : 0;
  const globalAccuracy =
    stats.totalAnswered > 0 ? Math.round((stats.totalCorrect / stats.totalAnswered) * 100) : 0;

  let rankTitle = t('quizRankNovice');
  let rankMessage = t('quizRankNoviceDesc');
  let RankIconComponent = Award;
  let rankColor = 'text-amber-400';

  if (accuracy >= 90) {
    rankTitle = t('quizRankCommander');
    rankMessage = t('quizRankCommanderDesc');
    RankIconComponent = Crown;
    rankColor = 'text-amber-300';
  } else if (accuracy >= 70) {
    rankTitle = t('quizRankExplorer');
    rankMessage = t('quizRankExplorerDesc');
    RankIconComponent = Compass;
    rankColor = 'text-cyan-400';
  } else if (accuracy >= 40) {
    rankTitle = t('quizRankCadet');
    rankMessage = t('quizRankCadetDesc');
    RankIconComponent = Rocket;
    rankColor = 'text-pink-400';
  }

  const filteredReviews = useMemo(
    () => (reviewFilter === 'missed' ? answerRecords.filter((r) => !r.isCorrect) : answerRecords),
    [answerRecords, reviewFilter]
  );

  const surfaceCard = isLight
    ? 'bg-white/90 border-slate-200 text-slate-900 shadow-lg'
    : 'bg-slate-900/80 border-white/10 text-slate-100 shadow-2xl backdrop-blur-xl';

  return (
    <div className="relative w-full flex-1 flex flex-col justify-between overflow-x-hidden min-h-full selection:bg-indigo-500 selection:text-white pb-6 z-20">
      {!isLight && (
        <canvas
          ref={starsCanvasRef}
          className="fixed inset-0 w-full h-full pointer-events-none z-0"
        />
      )}

      {/* Header */}
      <header className="relative z-10 w-full max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              playSound('click');
              onBack();
            }}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition-colors cursor-pointer shadow-md group ${
              isLight
                ? 'bg-white/90 border-slate-300 text-slate-700 hover:border-indigo-400 hover:text-slate-900'
                : 'bg-slate-900/80 border-slate-700/80 hover:border-indigo-400 text-slate-200 hover:text-white backdrop-blur-md'
            }`}
            title={t('quizBackToMenu')}
          >
            <ArrowLeft className="w-4 h-4 text-indigo-400 group-hover:-translate-x-0.5 transition-transform" />
            <span className="font-orbitron text-xs font-semibold uppercase tracking-wider hidden sm:inline">
              {t('quizBackToMenu')}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound('click');
              setScreen('home');
            }}
            className="flex items-center gap-2.5 cursor-pointer text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <Orbit className="w-5 h-5 text-white" />
            </div>
            <div>
              <span
                className={`font-orbitron font-black text-lg tracking-wider block leading-none ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                ASTROQUIZ
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-indigo-400 font-semibold font-orbitron mt-0.5">
                {isEn ? '32 Questions · 4 Themes' : '32 Questions · 4 Thèmes'}
              </span>
            </div>
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            playSound('click');
            setSoundEnabled((prev) => !prev);
          }}
          className={`px-3 py-2 rounded-xl border flex items-center gap-2 text-xs transition cursor-pointer shadow-md ${
            isLight
              ? 'bg-white/90 border-slate-300 text-slate-700 hover:border-indigo-400'
              : 'bg-slate-900/80 border-slate-700 hover:border-indigo-400 text-slate-300 hover:text-white backdrop-blur-md'
          }`}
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
              <span className="hidden sm:inline font-medium text-slate-400">
                {t('quizSoundOff')}
              </span>
            </>
          )}
        </button>
      </header>

      {/* Main Content */}
      <main className="relative z-10 w-full max-w-4xl mx-auto px-4 py-4 flex-grow flex items-center justify-center">
        {/* === SCREEN 1: HOME === */}
        {screen === 'home' && (
          <section className="w-full space-y-6 text-center">
            <div className="space-y-3">
              <h1
                className={`text-3xl sm:text-5xl font-black tracking-tight leading-tight font-orbitron ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {t('quizHeroTitlePrefix')}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-cyan-400 to-pink-500">
                  {t('quizHeroTitleHighlight')}
                </span>
              </h1>
              <p
                className={`max-w-xl mx-auto text-xs sm:text-sm leading-relaxed ${
                  isLight ? 'text-slate-600' : 'text-slate-300'
                }`}
              >
                {isEn
                  ? '32 astronomy questions across planets, missions, cosmic physics, and Greek mythology — with streaks, 50/50 lifeline, hints, Zen mode, and full answer review.'
                  : '32 questions d’astronomie sur les planètes, les missions, la physique spatiale et la mythologie grecque — avec séries, joker 50/50, indices, mode Zen et correction détaillée.'}
              </p>
            </div>

            {/* Compact stats bar */}
            <div className="grid grid-cols-3 gap-2.5 max-w-lg mx-auto">
              <div className={`p-3 rounded-2xl border ${surfaceCard}`}>
                <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-amber-400 font-orbitron">
                  <Trophy className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Best' : 'Record'}</span>
                </div>
                <div className="text-lg sm:text-xl font-bold font-orbitron tabular-nums mt-0.5">
                  {stats.bestScore} <span className="text-[11px] font-normal text-slate-400">pts</span>
                </div>
              </div>
              <div className={`p-3 rounded-2xl border ${surfaceCard}`}>
                <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-cyan-400 font-orbitron">
                  <Flame className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Best streak' : 'Série max'}</span>
                </div>
                <div className="text-lg sm:text-xl font-bold font-orbitron tabular-nums mt-0.5">
                  {stats.bestStreak}
                </div>
              </div>
              <div className={`p-3 rounded-2xl border ${surfaceCard}`}>
                <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-emerald-400 font-orbitron">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Accuracy' : 'Précision'}</span>
                </div>
                <div className="text-lg sm:text-xl font-bold font-orbitron tabular-nums mt-0.5">
                  {globalAccuracy}%
                </div>
              </div>
            </div>

            {/* Configuration card */}
            <div className={`border p-5 sm:p-7 rounded-3xl max-w-2xl mx-auto space-y-6 text-left ${surfaceCard}`}>
              {/* Difficulty */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-400 font-semibold mb-2.5 font-orbitron">
                  {t('quizDifficultyStep')}
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      {
                        id: 'easy',
                        label: t('quizDiffEasy'),
                        sub: isEn ? '8 Q · 20s' : '8 Q · 20s',
                        icon: Smile,
                        iconCls: 'text-emerald-400',
                        activeCls: 'border-emerald-500 bg-emerald-500/15',
                      },
                      {
                        id: 'medium',
                        label: t('quizDiffMedium'),
                        sub: isEn ? '10 Q · 15s' : '10 Q · 15s',
                        icon: Zap,
                        iconCls: 'text-indigo-400',
                        activeCls: 'border-indigo-500 bg-indigo-500/15',
                      },
                      {
                        id: 'expert',
                        label: t('quizDiffExpert'),
                        sub: isEn ? '12 Q · 12s' : '12 Q · 12s',
                        icon: Flame,
                        iconCls: 'text-rose-400',
                        activeCls: 'border-rose-500 bg-rose-500/15',
                      },
                    ] as const
                  ).map((d) => {
                    const DIcon = d.icon;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setDifficulty(d.id);
                        }}
                        className={`p-3 rounded-2xl text-center border transition-colors cursor-pointer ${
                          difficulty === d.id
                            ? d.activeCls
                            : isLight
                              ? 'border-slate-200 bg-slate-50 hover:border-slate-300'
                              : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                        }`}
                      >
                        <DIcon className={`w-5 h-5 mx-auto mb-1 ${d.iconCls}`} />
                        <div className="font-bold text-xs sm:text-sm font-orbitron">{d.label}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{d.sub}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Theme selection (ALL 5 categories!) */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-slate-400 font-semibold mb-2.5 font-orbitron">
                  {t('quizThemeStep')}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {categoryCards.map((c) => {
                    const CIcon = c.icon;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          playSound('click');
                          setCategory(c.id);
                        }}
                        className={`p-3 rounded-2xl text-left flex items-center gap-2.5 border transition-colors cursor-pointer ${
                          category === c.id
                            ? c.activeCls
                            : isLight
                              ? 'border-slate-200 bg-slate-50 hover:border-slate-300'
                              : 'border-slate-800 bg-slate-950/60 hover:border-slate-700'
                        }`}
                      >
                        <CIcon className={`w-4 h-4 shrink-0 ${c.iconCls}`} />
                        <div className="min-w-0">
                          <div className="font-semibold text-xs font-orbitron truncate">
                            {c.label}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">{c.sub}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Timer mode toggle */}
              <div
                className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border ${
                  isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {timedMode ? (
                    <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
                  ) : (
                    <InfinityIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                  <div>
                    <div className="text-xs font-orbitron font-semibold">
                      {timedMode
                        ? isEn
                          ? 'Timed Mode (Speed bonus)'
                          : 'Mode Chronométré (Bonus rapidité)'
                        : isEn
                          ? 'Zen Mode (No timer)'
                          : 'Mode Zen (Sans chronomètre)'}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {timedMode
                        ? isEn
                          ? 'Earn extra points for fast answers.'
                          : 'Gagnez plus de points en répondant vite.'
                        : isEn
                          ? 'Take your time to learn calmly.'
                          : 'Prenez votre temps pour apprendre tranquillement.'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={timedMode}
                  onClick={() => {
                    playSound('click');
                    setTimedMode((prev) => !prev);
                  }}
                  className={`w-12 h-6 flex items-center rounded-full p-1 transition-colors cursor-pointer shrink-0 ${
                    timedMode ? 'bg-cyan-500 justify-end' : 'bg-slate-500/50 justify-start'
                  }`}
                >
                  <div className="w-4 h-4 rounded-full bg-white shadow" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleStartQuiz}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-500 hover:from-indigo-400 hover:via-purple-400 hover:to-cyan-400 text-white font-bold text-sm sm:text-base shadow-xl transition-all flex items-center justify-center gap-2.5 cursor-pointer font-orbitron uppercase tracking-wider"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>{t('quizStartBtn')}</span>
              </button>
            </div>

            {/* Recent sessions */}
            {stats.history.length > 0 && (
              <div className={`max-w-2xl mx-auto rounded-2xl border p-4 text-left ${surfaceCard}`}>
                <div className="flex items-center gap-2 text-xs font-orbitron font-semibold text-slate-400 uppercase tracking-wider mb-3">
                  <History className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{isEn ? 'Recent sessions' : 'Dernières parties'}</span>
                </div>
                <div className="space-y-1.5">
                  {stats.history.slice(0, 4).map((h, i) => (
                    <div
                      key={i}
                      className={`flex items-center justify-between text-xs px-3 py-2 rounded-xl border ${
                        isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/60 border-slate-800/80'
                      }`}
                    >
                      <span className="text-slate-400 font-mono">{h.date}</span>
                      <span className="font-medium truncate px-2">
                        {getCategoryLabel(h.category)}
                      </span>
                      <span className="font-mono tabular-nums text-cyan-400 font-semibold">
                        {h.correct}/{h.total} ({h.accuracy}%)
                      </span>
                      <span className="font-orbitron font-bold text-amber-400 tabular-nums">
                        {h.score} pts
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* === SCREEN 2: ACTIVE QUIZ === */}
        {screen === 'quiz' && currentQ && (
          <section className="w-full max-w-2xl mx-auto space-y-4">
            {/* Top status bar */}
            <div className={`border p-4 rounded-2xl space-y-3 ${surfaceCard}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-medium">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-500/20 border border-indigo-500/40 font-bold font-orbitron text-xs text-indigo-300">
                    Q {currentQuestionIndex + 1}/{activeQuestions.length}
                  </span>
                  <span className="hidden sm:inline text-slate-400 text-xs">
                    {getCategoryLabel(currentQ.category)}
                  </span>
                </div>

                {streak >= 2 && (
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-orbitron font-bold">
                    <Flame className="w-3.5 h-3.5" />
                    <span>
                      {isEn ? 'Streak' : 'Série'} ×{streak}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-1.5 text-amber-400 font-bold font-orbitron text-sm tabular-nums">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{score} pts</span>
                </div>

                <div
                  className={`flex items-center gap-1.5 font-mono font-bold text-xs sm:text-sm tabular-nums ${
                    timedMode && timeLeft <= 3 ? 'text-rose-400' : 'text-cyan-400'
                  }`}
                >
                  {timedMode ? (
                    <>
                      <Clock className="w-4 h-4" />
                      <span>{timeLeft}s</span>
                    </>
                  ) : (
                    <>
                      <InfinityIcon className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-400">Zen</span>
                    </>
                  )}
                </div>
              </div>

              <div
                className={`w-full h-2 rounded-full overflow-hidden ${
                  isLight ? 'bg-slate-200' : 'bg-slate-950'
                }`}
              >
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 via-indigo-500 to-pink-500 rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(4, progressPercent)}%` }}
                />
              </div>
            </div>

            {/* Question Card */}
            <div className={`border p-5 sm:p-7 rounded-3xl space-y-5 ${surfaceCard}`}>
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-base sm:text-xl font-bold leading-snug font-orbitron">
                  {currentQ.question}
                </h2>
                <span className="px-2 py-1 rounded-lg text-[10px] font-mono uppercase border border-slate-500/30 text-slate-400 shrink-0">
                  {currentQ.difficulty === 'easy'
                    ? isEn
                      ? 'Easy'
                      : 'Facile'
                    : currentQ.difficulty === 'medium'
                      ? isEn
                        ? 'Med'
                        : 'Moyen'
                      : 'Expert'}
                </span>
              </div>

              {/* Lifelines row */}
              {!isAnswered && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={fiftyFiftyLeft <= 0 || eliminatedOptions.length > 0}
                    onClick={handleUseFiftyFifty}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-700 hover:border-cyan-500'
                        : 'bg-slate-950/70 border-slate-700 text-slate-200 hover:border-cyan-400'
                    }`}
                  >
                    <Scissors className="w-3.5 h-3.5 text-cyan-400" />
                    <span>50/50 ({fiftyFiftyLeft})</span>
                  </button>

                  <button
                    type="button"
                    disabled={hintShown}
                    onClick={handleShowHint}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isLight
                        ? 'bg-slate-50 border-slate-300 text-slate-700 hover:border-amber-500'
                        : 'bg-slate-950/70 border-slate-700 text-slate-200 hover:border-amber-400'
                    }`}
                  >
                    <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                    <span>{isEn ? 'Hint (-4 pts)' : 'Indice (-4 pts)'}</span>
                  </button>

                  <span className="ml-auto hidden sm:inline text-[10px] font-mono text-slate-500">
                    {isEn ? 'Keys 1–4 / A–D · H hint' : 'Touches 1–4 / A–D · H indice'}
                  </span>
                </div>
              )}

              {hintShown && !isAnswered && (
                <div
                  className={`p-3 rounded-xl border text-xs flex items-start gap-2 ${
                    isLight
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : 'bg-amber-950/35 border-amber-500/40 text-amber-200'
                  }`}
                >
                  <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{currentQ.hint}</span>
                </div>
              )}

              {/* Answer options */}
              <div className="grid grid-cols-1 gap-2.5">
                {currentQ.options.map((opt, idx) => {
                  const letter = String.fromCharCode(65 + idx);
                  const isEliminated = eliminatedOptions.includes(idx);
                  const isSelected = selectedAnswerIndex === idx;
                  const isCorrect = idx === currentQ.correct;

                  let btnStyle = isLight
                    ? 'bg-slate-50 border-slate-200 text-slate-800 hover:border-indigo-400 hover:bg-indigo-50/40'
                    : 'bg-slate-950/60 border-white/10 text-slate-200 hover:border-indigo-500/50 hover:bg-slate-900';
                  let icon = <div className="w-5 h-5 rounded-full border-2 border-slate-600/50" />;

                  if (isEliminated && !isAnswered) {
                    btnStyle = 'opacity-30 line-through border-slate-700/40 cursor-not-allowed';
                  } else if (isAnswered) {
                    if (isCorrect) {
                      btnStyle =
                        'bg-emerald-500/20 border-emerald-500 text-emerald-300';
                      icon = <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />;
                    } else if (isSelected) {
                      btnStyle = 'bg-rose-500/20 border-rose-500 text-rose-300';
                      icon = <XCircle className="w-5 h-5 text-rose-400 shrink-0" />;
                    } else {
                      btnStyle = 'opacity-45 border-slate-700/40';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={isAnswered || isEliminated}
                      onClick={() => handleCheckAnswer(idx)}
                      className={`w-full p-3.5 sm:p-4 rounded-2xl border text-left font-medium flex items-center justify-between gap-3 transition-all cursor-pointer ${btnStyle}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-xl border flex items-center justify-center text-xs font-bold font-orbitron shrink-0 ${
                            isLight
                              ? 'bg-white border-slate-300 text-indigo-600'
                              : 'bg-slate-900 border-white/10 text-indigo-300'
                          }`}
                        >
                          {letter}
                        </span>
                        <span className="text-xs sm:text-sm font-semibold">{opt}</span>
                      </div>
                      {icon}
                    </button>
                  );
                })}
              </div>

              {/* Explanation panel */}
              {isAnswered && (
                <div
                  className={`rounded-2xl p-4 border space-y-2.5 ${
                    selectedAnswerIndex === currentQ.correct
                      ? 'bg-emerald-500/10 border-emerald-500/35'
                      : 'bg-rose-500/10 border-rose-500/35'
                  }`}
                >
                  <div
                    className={`flex flex-wrap items-center gap-2 font-bold text-sm font-orbitron ${
                      selectedAnswerIndex === currentQ.correct
                        ? 'text-emerald-400'
                        : 'text-rose-400'
                    }`}
                  >
                    {selectedAnswerIndex === currentQ.correct ? (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>
                          {t('quizExcellentAnswer')} (+{lastPointsEarned} pts)
                        </span>
                      </>
                    ) : isTimedOut ? (
                      <>
                        <Clock className="w-4 h-4" />
                        <span>{t('quizTimeUp')}</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>{t('quizWrongAnswer')}</span>
                      </>
                    )}
                  </div>

                  <p
                    className={`text-xs sm:text-sm leading-relaxed ${
                      isLight ? 'text-slate-700' : 'text-slate-300'
                    }`}
                  >
                    <strong className="font-orbitron font-semibold">
                      {t('quizDidYouKnow')}{' '}
                    </strong>
                    {currentQ.explanation}
                  </p>

                  <div className="pt-1 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs sm:text-sm font-orbitron uppercase tracking-wider flex items-center gap-2 shadow-lg transition-colors cursor-pointer"
                    >
                      <span>
                        {currentQuestionIndex + 1 < activeQuestions.length
                          ? t('quizNextQuestion')
                          : isEn
                            ? 'See results'
                            : 'Voir les résultats'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* === SCREEN 3: RESULTS + FULL ANSWER REVIEW === */}
        {screen === 'result' && (
          <section className="w-full max-w-2xl mx-auto space-y-5">
            <div className={`border p-6 sm:p-8 rounded-3xl space-y-6 text-center ${surfaceCard}`}>
              <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-cyan-500 p-0.5 shadow-xl">
                <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center">
                  <RankIconComponent className={`w-10 h-10 ${rankColor}`} />
                </div>
              </div>

              <div className="space-y-1">
                {isNewBest && (
                  <p className="text-xs font-orbitron font-bold text-amber-400 uppercase tracking-wider">
                    {isEn ? 'New personal best!' : 'Nouveau record personnel !'}
                  </p>
                )}
                <div className="text-2xl sm:text-3xl font-black font-orbitron">{rankTitle}</div>
                <p className={`text-xs sm:text-sm ${isLight ? 'text-slate-600' : 'text-slate-300'}`}>
                  {rankMessage}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div
                  className={`p-3 rounded-2xl border ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-white/5'
                  }`}
                >
                  <div className="text-[10px] text-slate-400 uppercase font-orbitron">
                    {t('quizScoreLabel')}
                  </div>
                  <div className="text-lg font-bold font-orbitron tabular-nums">{score} pts</div>
                </div>
                <div
                  className={`p-3 rounded-2xl border ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-white/5'
                  }`}
                >
                  <div className="text-[10px] text-slate-400 uppercase font-orbitron">
                    {t('quizAccuracyLabel')}
                  </div>
                  <div className="text-lg font-bold text-cyan-400 font-orbitron tabular-nums">
                    {accuracy}%
                  </div>
                </div>
                <div
                  className={`p-3 rounded-2xl border ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-white/5'
                  }`}
                >
                  <div className="text-[10px] text-slate-400 uppercase font-orbitron">
                    {isEn ? 'Best streak' : 'Série max'}
                  </div>
                  <div className="text-lg font-bold text-amber-400 font-orbitron tabular-nums">
                    {sessionBestStreak}
                  </div>
                </div>
                <div
                  className={`p-3 rounded-2xl border ${
                    isLight ? 'bg-slate-50 border-slate-200' : 'bg-slate-950/70 border-white/5'
                  }`}
                >
                  <div className="text-[10px] text-slate-400 uppercase font-orbitron">
                    {t('quizTimeLabel')}
                  </div>
                  <div className="text-lg font-bold text-pink-400 font-orbitron tabular-nums">
                    {finalTimeSpent}s
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={handleStartQuiz}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 text-white font-bold text-xs sm:text-sm font-orbitron uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t('quizPlayAgain')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playSound('click');
                    setScreen('home');
                  }}
                  className={`flex-1 py-3 rounded-xl border font-semibold text-xs sm:text-sm font-orbitron uppercase tracking-wider flex items-center justify-center gap-2 transition cursor-pointer ${
                    isLight
                      ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                      : 'bg-slate-950/80 border-slate-700 hover:border-indigo-400 text-slate-300 hover:text-white'
                  }`}
                >
                  <Sliders className="w-4 h-4" />
                  <span>{t('quizChangeMode')}</span>
                </button>
              </div>
            </div>

            {/* Detailed Question Review */}
            {answerRecords.length > 0 && (
              <div className={`border rounded-3xl p-5 sm:p-6 space-y-4 ${surfaceCard}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-orbitron font-bold text-sm">
                    {isEn ? 'Answer review' : 'Correction détaillée'}
                  </h3>
                  <div className="flex items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => setReviewFilter('all')}
                      className={`px-3 py-1 rounded-lg border cursor-pointer transition-colors ${
                        reviewFilter === 'all'
                          ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 font-semibold'
                          : 'border-slate-700/60 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {isEn ? `All (${answerRecords.length})` : `Toutes (${answerRecords.length})`}
                    </button>
                    <button
                      type="button"
                      onClick={() => setReviewFilter('missed')}
                      className={`px-3 py-1 rounded-lg border cursor-pointer transition-colors ${
                        reviewFilter === 'missed'
                          ? 'bg-rose-500/20 border-rose-400 text-rose-300 font-semibold'
                          : 'border-slate-700/60 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {isEn
                        ? `To review (${answerRecords.filter((r) => !r.isCorrect).length})`
                        : `À revoir (${answerRecords.filter((r) => !r.isCorrect).length})`}
                    </button>
                  </div>
                </div>

                <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                  {filteredReviews.map((rec, idx) => (
                    <div
                      key={`${rec.question.id}-${idx}`}
                      className={`p-3.5 rounded-2xl border text-left space-y-1.5 ${
                        rec.isCorrect
                          ? isLight
                            ? 'bg-emerald-50/70 border-emerald-200'
                            : 'bg-emerald-950/20 border-emerald-500/30'
                          : isLight
                            ? 'bg-rose-50/70 border-rose-200'
                            : 'bg-rose-950/20 border-rose-500/30'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs sm:text-sm font-semibold">{rec.question.question}</p>
                        {rec.isCorrect ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                        )}
                      </div>
                      <p className="text-xs text-emerald-400 font-medium">
                        {isEn ? 'Answer:' : 'Bonne réponse :'}{' '}
                        {rec.question.options[rec.question.correct]}
                      </p>
                      {!rec.isCorrect && (
                        <p className="text-xs text-rose-400">
                          {rec.timedOut
                            ? isEn
                              ? 'Time ran out'
                              : 'Temps écoulé'
                            : rec.selectedIndex !== null
                              ? `${isEn ? 'Your answer:' : 'Votre réponse :'} ${rec.question.options[rec.selectedIndex]}`
                              : ''}
                        </p>
                      )}
                      <p
                        className={`text-xs leading-relaxed ${
                          isLight ? 'text-slate-600' : 'text-slate-300'
                        }`}
                      >
                        {rec.question.explanation}
                      </p>
                    </div>
                  ))}
                  {filteredReviews.length === 0 && (
                    <p className="text-xs text-emerald-400 text-center py-4">
                      {isEn
                        ? 'Perfect round — nothing to review!'
                        : 'Sans-faute — aucune question à revoir !'}
                    </p>
                  )}
                </div>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="relative z-10 w-full py-2 text-center text-xs text-slate-500">
        {t('quizFooterText')}
      </footer>
    </div>
  );
};

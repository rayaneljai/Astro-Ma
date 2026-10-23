import React, { useState, useRef, useEffect } from 'react';
import { 
  ArrowLeft, 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  RotateCcw, 
  Radio, 
  Lightbulb
} from 'lucide-react';
import { soundEngine } from '../utils/audio';
import { useSettings } from '../context/SettingsContext';

interface Message {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  time: string;
}

interface SolarXAiModalProps {
  onBack: () => void;
}

const SUGGESTIONS_FR = [
  "Quelle est la planète la plus extrême du Système Solaire ?",
  "Combien de lunes ont officiellement Jupiter et Saturne ?",
  "Parle-moi de la mission Artemis II et de l'astronaute canadien Jeremy Hansen.",
  "Comment fonctionne Astro-Ma et son observatoire 3D ?",
  "Pourquoi Pluton est-elle classée parmi les planètes naines ?"
];

const SUGGESTIONS_EN = [
  "What is the most extreme planet in the Solar System?",
  "How many moons do Jupiter and Saturn officially have?",
  "Tell me about the Artemis II mission and Canadian astronaut Jeremy Hansen.",
  "How does Astro-Ma and its 3D observatory work?",
  "Why is Pluto classified as a dwarf planet?"
];

export const SolarXAiModal: React.FC<SolarXAiModalProps> = ({ onBack }) => {
  const { language, t, effectiveTheme } = useSettings();
  const isLight = effectiveTheme === 'light';
  const isEn = language === 'en';

  const welcomeText = isEn
    ? "Hello and welcome to the Astro-Ma Universal Observatory! I am SolarX AI, your astrophysics copilot. Ask me anything about the Solar System, the 8 planets, moons, rovers, the Canadian Space Agency, or the 3D observatory."
    : "Bonjour et bienvenue à l'Observatoire Universelle Astro-Ma ! Je suis SolarX AI, votre copilote astrophysique. Posez-moi vos questions sur le Système Solaire, les 8 planètes, les lunes, les rovers, l'Agence Spatiale Canadienne ou le fonctionnement de l'observatoire 3D.";

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: welcomeText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Sync welcome message if language switches while only welcome message is present
  useEffect(() => {
    if (messages.length === 1 && messages[0].id === 'welcome') {
      setMessages([
        {
          id: 'welcome',
          sender: 'bot',
          text: welcomeText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
    }
  }, [language, welcomeText]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const suggestions = isEn ? SUGGESTIONS_EN : SUGGESTIONS_FR;

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text || isLoading) return;

    soundEngine.playClickSound();

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/solarx-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          language: language,
          history: messages,
        }),
      });

      if (!response.ok) {
        throw new Error('Erreur de transmission avec le réseau spatial');
      }

      const data = await response.json();
      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: data.reply || (isEn ? "Transmission received, but response was empty." : "Transmission reçue mais réponse vide."),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      const fallbackMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: isEn
          ? "Our orbital satellite array is experiencing a minor magnetic disturbance. Please retry your question or explore the planetary dossiers directly!"
          : "Nos télescopes subissent une légère perturbation magnétique. N'hésitez pas à reposer votre question ou à explorer directement les fiches d'information !",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full flex-1 flex flex-col max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 z-20 h-full">
      
      {/* Top Bar with back to menu */}
      <div className={`flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b ${
        isLight ? 'border-slate-300' : 'border-emerald-900/40'
      }`}>
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              soundEngine.playClickSound();
              onBack();
            }}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border transition-all cursor-pointer shadow-lg group backdrop-blur-md ${
              isLight 
                ? 'bg-white/90 border-slate-300 text-slate-800 hover:border-emerald-500 hover:text-emerald-600'
                : 'bg-slate-900/80 border-slate-700/80 hover:border-emerald-400 text-slate-200 hover:text-white'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-emerald-400 group-hover:-translate-x-1 transition-transform" />
            <span className="font-orbitron text-xs font-semibold tracking-wider uppercase">{t('backToMenu')}</span>
          </button>

          <div className={`h-6 w-px ${isLight ? 'bg-slate-300' : 'bg-slate-800'}`} />

          <div>
            <span className="text-xs font-bold tracking-widest text-emerald-500 uppercase font-orbitron">{t('solarxSectionTag')}</span>
            <h2 className={`text-lg sm:text-xl font-black font-orbitron ${isLight ? 'text-slate-900' : 'text-white'}`}>
              {t('solarxTitle')}
            </h2>
          </div>
        </div>

        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs ${
          isLight ? 'bg-emerald-50 border-emerald-300 text-emerald-800' : 'bg-emerald-950/60 border-emerald-500/30 text-emerald-200'
        }`}>
          <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span>{isEn ? 'Quantum Uplink Active' : 'Liaison Quantique Active'}</span>
        </div>
      </div>

      {/* Main Chat Container */}
      <div className={`relative flex-1 flex flex-col rounded-2xl border-2 shadow-2xl backdrop-blur-xl overflow-hidden min-h-[500px] ${
        isLight
          ? 'bg-white/95 border-emerald-300 shadow-emerald-500/10'
          : 'bg-[#06120b]/90 border-emerald-500/50 glow-green'
      }`}>
        
        {/* Background Image */}
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
          <img
            src="/assets/aistudio/image_05662edd.png"
            alt="SolarX Quantum Matrix"
            className={`w-full h-full object-cover object-center ${isLight ? 'opacity-15' : 'opacity-35'}`}
          />
          <div className={`absolute inset-0 ${
            isLight
              ? 'bg-gradient-to-b from-white/90 via-emerald-50/70 to-white/95'
              : 'bg-gradient-to-b from-[#030d07]/85 via-[#020904]/75 to-[#030d07]/92'
          }`} />
        </div>

        {/* Chat Header Status */}
        <div className={`relative z-10 px-6 py-3.5 border-b flex items-center justify-between backdrop-blur-sm ${
          isLight
            ? 'bg-emerald-50/90 border-emerald-200 text-slate-800'
            : 'bg-emerald-950/40 border-emerald-900/50 text-white'
        }`}>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-emerald-500">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-orbitron font-bold tracking-wide">SOLARX-AI v4.5</div>
              <div className={`text-[10px] ${isLight ? 'text-emerald-700' : 'text-emerald-400'}`}>
                {isEn ? 'Solar System & Canadian Space Agency Scientific Intelligence' : 'Expertise Système Solaire & Agence Spatiale Canadienne'}
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              soundEngine.playClickSound();
              setMessages([
                {
                  id: 'welcome-reset',
                  sender: 'bot',
                  text: isEn ? "Conversation reset. Which celestial body or mission would you like to explore?" : "Discussion réinitialisée. Quel sujet spatial souhaitez-vous explorer ?",
                  time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
              ]);
            }}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-orbitron transition-all cursor-pointer ${
              isLight
                ? 'bg-white border-slate-300 hover:border-emerald-500 text-slate-700 hover:text-emerald-700'
                : 'bg-slate-900 border-slate-700 hover:border-emerald-400 text-slate-300 hover:text-white'
            }`}
            title={t('solarxResetChat')}
          >
            <RotateCcw className="w-3 h-3 text-emerald-400" />
            <span>{t('solarxResetChat')}</span>
          </button>
        </div>

        {/* Messages Feed */}
        <div className="relative z-10 flex-1 p-6 overflow-y-auto space-y-4 no-scrollbar">
          {messages.map((msg) => {
            const isBot = msg.sender === 'bot';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isBot ? 'justify-start' : 'justify-end'}`}
              >
                {isBot && (
                  <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-500/50 flex items-center justify-center text-emerald-300 shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[75%] p-4 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-lg whitespace-pre-line ${
                    isBot
                      ? isLight
                        ? 'bg-white/95 border border-slate-200 text-slate-800'
                        : 'bg-slate-900/90 border border-emerald-500/30 text-slate-200'
                      : 'bg-emerald-600 border border-emerald-400 text-white font-medium'
                  }`}
                >
                  {msg.text}
                  <div
                    className={`text-[9px] mt-2 text-right ${
                      isBot ? 'text-slate-400' : 'text-emerald-200'
                    }`}
                  >
                    {msg.time}
                  </div>
                </div>

                {!isBot && (
                  <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-600 flex items-center justify-center text-white shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-500/50 flex items-center justify-center text-emerald-300 shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className={`p-3.5 rounded-2xl border text-xs flex items-center gap-2 ${
                isLight ? 'bg-white border-emerald-300 text-emerald-800' : 'bg-slate-900/90 border-emerald-500/30 text-emerald-300'
              }`}>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-orbitron">{isEn ? 'Analyzing astronomical telemetry...' : 'Analyse des données orbitales en cours...'}</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggestion Chips */}
        <div className={`relative z-10 px-6 py-2.5 border-t flex items-center gap-2 overflow-x-auto no-scrollbar backdrop-blur-sm ${
          isLight ? 'bg-emerald-50/50 border-emerald-200' : 'bg-slate-950/70 border-emerald-950/80'
        }`}>
          <span className="text-[10px] font-orbitron font-bold text-emerald-500 shrink-0 flex items-center gap-1">
            <Lightbulb className="w-3 h-3" /> {isEn ? 'Questions:' : 'Questions :'}
          </span>
          {suggestions.map((sug, i) => (
            <button
              key={i}
              onClick={() => handleSendMessage(sug)}
              className={`px-3 py-1 rounded-full border text-[11px] whitespace-nowrap transition-all cursor-pointer ${
                isLight
                  ? 'bg-white hover:bg-emerald-100 border-emerald-300 text-emerald-900'
                  : 'bg-emerald-950/60 hover:bg-emerald-900/80 border-emerald-500/30 hover:border-emerald-400 text-emerald-200'
              }`}
            >
              {sug}
            </button>
          ))}
        </div>

        {/* Input bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className={`relative z-10 p-4 border-t flex items-center gap-3 backdrop-blur-sm ${
            isLight ? 'bg-white/95 border-emerald-200' : 'bg-slate-950/90 border-emerald-900/60'
          }`}
        >
          <input
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder={t('solarxInputPlaceholder')}
            className={`flex-1 border rounded-xl px-4 py-3 text-xs sm:text-sm focus:outline-none focus:ring-1 transition-all font-inter ${
              isLight
                ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder-slate-400 focus:border-emerald-500 focus:ring-emerald-500'
                : 'bg-slate-900 border-emerald-500/40 text-white placeholder-slate-500 focus:border-emerald-400 focus:ring-emerald-400'
            }`}
          />

          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:hover:bg-emerald-500 text-black font-orbitron font-bold text-xs uppercase tracking-wider transition-all cursor-pointer shadow-lg glow-green"
          >
            <span>{t('solarxSend')}</span>
            <Send className="w-4 h-4" />
          </button>
        </form>

      </div>

    </div>
  );
};

import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  X, 
  AlertCircle, 
  ShieldCheck, 
  Bot, 
  User, 
  Zap, 
  Layers, 
  RotateCcw 
} from 'lucide-react';
import { AirQualityData, HouseholdProfile } from '../../types';
import { geminiService } from '../../services/geminiAiService';

interface AetherAiDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  airQuality: AirQualityData | null;
  householdProfile: HouseholdProfile;
  locationName: string;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
}

export const AetherAiDrawer: React.FC<AetherAiDrawerProps> = ({
  isOpen,
  onClose,
  airQuality,
  householdProfile,
  locationName
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_welcome',
      sender: 'assistant',
      text: `Greetings. I am Aether AI, your mission-critical clean air navigator. I am actively monitoring telemetry in ${locationName}. How can I assist your family with emergency protection or emission reduction protocols?`,
      timestamp: 'Active Now'
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    'Emergency protocol: AQI crossed 400 for child/asthmatic',
    'How do I build a DIY Corsi-Rosenthal box under $35?',
    'Is it safe to run my split AC or heat pump right now?',
    'Flash ventilation: when and how to flush indoor CO2'
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || inputVal).trim();
    if (!query || isThinking || !airQuality) return;

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputVal('');
    setIsThinking(true);

    try {
      const response = await geminiService.askSmogCopilot(query, airQuality, householdProfile);
      const botMsg: ChatMessage = {
        id: `bot_${Date.now()}`,
        sender: 'assistant',
        text: response,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error('Copilot query error:', err);
    } finally {
      setIsThinking(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-obsidian-950/95 border-l border-white/10 shadow-2xl flex flex-col backdrop-blur-xl animate-fade-in">
      
      {/* Top Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-obsidian-900/60">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 border border-cyan-500/40 text-cyan-400 shadow-glow-cyan">
            <Sparkles className="w-4 h-4 animate-pulse-subtle" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Aether AI Copilot
              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-800">
                GEMINI 1.5
              </span>
            </h3>
            <p className="text-[10px] text-slate-400 font-mono">
              Live Context: {airQuality?.aqi ?? '--'} AQI • {locationName}
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Quick Prompt Carousel */}
      <div className="p-3 border-b border-white/5 bg-obsidian-900/30 overflow-x-auto no-scrollbar flex gap-2">
        {quickPrompts.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(prompt)}
            className="shrink-0 px-2.5 py-1 rounded-lg text-[11px] font-medium glass-card-subtle text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 border border-white/10 transition-all cursor-pointer whitespace-nowrap"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          return (
            <div
              key={msg.id}
              className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-7 h-7 rounded-lg bg-cyan-950 border border-cyan-800 text-cyan-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                  isUser
                    ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-tr-none'
                    : 'glass-panel text-slate-200 border-white/10 rounded-tl-none'
                }`}
              >
                {msg.text}
                <div className={`text-[9px] font-mono mt-1.5 opacity-60 ${isUser ? 'text-right text-cyan-100' : 'text-slate-400'}`}>
                  {msg.timestamp}
                </div>
              </div>

              {isUser && (
                <div className="w-7 h-7 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {isThinking && (
          <div className="flex gap-2.5 items-center text-xs text-cyan-400 font-mono">
            <div className="w-7 h-7 rounded-lg bg-cyan-950 border border-cyan-800 text-cyan-400 flex items-center justify-center">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <span>Evaluating atmospheric physics & clinical protocol...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div className="p-3 border-t border-white/10 bg-obsidian-900/80">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Ask anything about smog, masks, DIY filters..."
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            disabled={isThinking}
            className="flex-1 bg-obsidian-950 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60"
          />
          <button
            type="submit"
            disabled={!inputVal.trim() || isThinking}
            className="p-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold transition-all cursor-pointer disabled:opacity-40"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
};

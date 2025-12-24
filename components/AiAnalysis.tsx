import React, { useState, useRef, useEffect } from 'react';
import { analyzePhysics } from '../services/geminiService';
import { Send, Bot, User, Cpu } from 'lucide-react';
import { PYTHON_CODE } from './CodeBlock';
import ReactMarkdown from 'react-markdown';

interface Message {
  role: 'user' | 'ai';
  content: string;
}

export const AiAnalysis: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    { 
        role: 'ai', 
        content: "Hello! I am your research assistant. I have analyzed the FNO code provided. Ask me about Fourier modes, the H1 loss function, or the heat diffusion data generation." 
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;
    
    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    try {
        const result = await analyzePhysics(userMsg, PYTHON_CODE);
        setMessages(prev => [...prev, { role: 'ai', content: result }]);
    } catch (e) {
        setMessages(prev => [...prev, { role: 'ai', content: "Error communicating with research assistant." }]);
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="h-[600px] flex flex-col bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
      <div className="bg-slate-900 p-4 border-b border-slate-700 flex items-center gap-2">
        <Cpu className="w-5 h-5 text-purple-400" />
        <h3 className="font-semibold text-slate-200">Neural Operator Assistant</h3>
      </div>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((m, idx) => (
            <div key={idx} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${m.role === 'ai' ? 'bg-purple-900/50 text-purple-400' : 'bg-blue-900/50 text-blue-400'}`}>
                    {m.role === 'ai' ? <Bot size={16} /> : <User size={16} />}
                </div>
                <div className={`p-3 rounded-lg max-w-[80%] text-sm ${m.role === 'ai' ? 'bg-slate-700/50 text-slate-200' : 'bg-blue-600/20 text-blue-100 border border-blue-500/30'}`}>
                    <ReactMarkdown>{m.content}</ReactMarkdown>
                </div>
            </div>
        ))}
        {loading && (
            <div className="flex gap-3">
                 <div className="w-8 h-8 rounded-full bg-purple-900/50 flex items-center justify-center shrink-0">
                    <Bot size={16} className="text-purple-400 animate-pulse" />
                </div>
                <div className="bg-slate-700/50 p-3 rounded-lg text-slate-400 text-sm">
                    Running inference...
                </div>
            </div>
        )}
      </div>

      <div className="p-4 bg-slate-900 border-t border-slate-700">
        <div className="flex gap-2">
            <input 
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask about the FNO architecture or physics..."
                className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-purple-500 transition-colors"
            />
            <button 
                onClick={handleSend}
                disabled={loading}
                className="bg-purple-600 hover:bg-purple-500 text-white p-2 rounded-lg disabled:opacity-50 transition-colors"
            >
                <Send size={20} />
            </button>
        </div>
      </div>
    </div>
  );
};

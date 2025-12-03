import React, { useState, useEffect, useRef } from 'react';
import { generateResponse, generateSpeech, playAudioBuffer } from '../services/geminiService';
import { ChatMessage } from '../types';

interface OverlayProps {
  exploded: boolean;
  setExploded: (v: boolean) => void;
  selectedHotspot: string | null;
}

export const Overlay: React.FC<OverlayProps> = ({ exploded, setExploded, selectedHotspot }) => {
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', role: 'model', text: 'Welcome to Folde.AI. I am your FoldeBox specialist. Ask me anything about on-prem AI.' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, chatOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      // Format history for Gemini
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const textResponse = await generateResponse(history, userMsg.text);
      const modelMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: textResponse };
      setMessages(prev => [...prev, modelMsg]);

    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceTour = async () => {
     setChatOpen(true);
     setLoading(true);
     const prompt = "Give me a 20-second punchy sales pitch tour of the FoldeBox.";
     const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: "Give me a quick tour." };
     setMessages(prev => [...prev, userMsg]);

     const textResponse = await generateResponse([], prompt);
     const modelMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: textResponse, isAudio: true };
     setMessages(prev => [...prev, modelMsg]);
     setLoading(false);

     // Trigger TTS
     const audioBuffer = await generateSpeech(textResponse);
     if (audioBuffer) playAudioBuffer(audioBuffer);
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
      {/* Header */}
      <header className="flex justify-between items-start pointer-events-auto">
        <div>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              Folde<span className="text-cyan-400">Box</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1">Enterprise AI. On-Premise. Secure.</p>
        </div>
        <div className="flex gap-4">
             <button 
                onClick={handleVoiceTour}
                className="bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/50 px-4 py-2 rounded-full text-sm font-medium transition-all backdrop-blur-md flex items-center gap-2"
             >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/></svg>
                Audio Tour
             </button>
             <button 
                onClick={() => setExploded(!exploded)}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all backdrop-blur-md border ${exploded ? 'bg-white text-slate-900 border-white' : 'bg-black/40 text-white border-white/20 hover:border-white/50'}`}
             >
                {exploded ? 'Close Chassis' : 'Explode View'}
             </button>
        </div>
      </header>

      {/* Main Content Area (Center Left) */}
      <main className="flex-1 flex items-center pointer-events-none">
        <div className={`transition-opacity duration-500 max-w-sm ${exploded ? 'opacity-0' : 'opacity-100'}`}>
            <h2 className="text-5xl font-extralight text-white mb-6 leading-tight">
                Your Private <br/>
                <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-600">Intelligence Core</span>
            </h2>
            <ul className="space-y-4 text-slate-300 pointer-events-auto">
                <li className="flex items-center gap-3">
                    <div className="w-8 h-[1px] bg-cyan-500"></div>
                    <span>Zero Cloud Latency</span>
                </li>
                <li className="flex items-center gap-3">
                    <div className="w-8 h-[1px] bg-cyan-500"></div>
                    <span>100% Data Sovereignty</span>
                </li>
                <li className="flex items-center gap-3">
                    <div className="w-8 h-[1px] bg-cyan-500"></div>
                    <span>NVIDIA® Powered</span>
                </li>
            </ul>
        </div>
      </main>

      {/* Footer / Tech Specs */}
      <footer className="pointer-events-auto flex items-end justify-between">
         {/* Simple Spec Sheet */}
         <div className="bg-slate-900/80 backdrop-blur-lg border border-white/10 p-6 rounded-lg max-w-lg">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Specifications</h3>
            <div className="grid grid-cols-3 gap-8 text-sm">
                <div>
                    <div className="text-slate-400 text-xs">GPU</div>
                    <div className="text-white font-medium">RTX 5080</div>
                </div>
                <div>
                    <div className="text-slate-400 text-xs">VRAM</div>
                    <div className="text-white font-medium">32GB GDDR7</div>
                </div>
                <div>
                    <div className="text-slate-400 text-xs">Storage</div>
                    <div className="text-white font-medium">8TB NVMe</div>
                </div>
            </div>
         </div>

         {/* Chat Interface */}
         <div className={`fixed bottom-6 right-6 w-96 bg-slate-900/95 backdrop-blur-xl border border-slate-700 shadow-2xl rounded-2xl overflow-hidden flex flex-col transition-all duration-300 ${chatOpen ? 'h-[500px] translate-y-0' : 'h-14 translate-y-0'}`}>
            <div 
                className="p-4 bg-slate-800/50 border-b border-white/5 flex justify-between items-center cursor-pointer hover:bg-slate-800/80 transition-colors"
                onClick={() => setChatOpen(!chatOpen)}
            >
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                    <span className="font-medium text-sm">FoldeBox AI Assistant</span>
                </div>
                <svg className={`w-4 h-4 text-slate-400 transition-transform ${chatOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
            </div>

            {chatOpen && (
                <>
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide" ref={scrollRef}>
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] rounded-2xl p-3 text-sm ${msg.role === 'user' ? 'bg-cyan-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-200 rounded-bl-none'}`}>
                                    {msg.text}
                                    {msg.isAudio && (
                                        <div className="mt-2 flex items-center gap-2 text-xs text-cyan-200">
                                            <svg className="w-3 h-3 animate-pulse" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2c1.103 0 2 .897 2 2v7c0 1.103-.897 2-2 2s-2-.897-2-2V4c0-1.103.897-2 2-2z"/><path d="M19 10a7 7 0 1 1-14 0h2a5 5 0 1 0 10 0h2z"/><path d="M13 22h-2v-3h2v3z"/></svg>
                                            Playing audio...
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                         {loading && (
                            <div className="flex justify-start">
                                <div className="bg-slate-800 rounded-2xl p-3 flex gap-1">
                                    <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce"></div>
                                    <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-100"></div>
                                    <div className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce delay-200"></div>
                                </div>
                            </div>
                         )}
                    </div>

                    <div className="p-4 border-t border-white/5 bg-slate-900">
                        <div className="flex gap-2">
                            <input 
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                placeholder="Ask about specs, security..."
                                className="flex-1 bg-slate-800 border-none rounded-lg px-4 py-2 text-sm text-white focus:ring-1 focus:ring-cyan-500 outline-none"
                            />
                            <button 
                                onClick={handleSend}
                                disabled={loading || !input}
                                className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white rounded-lg p-2 transition-colors"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
                            </button>
                        </div>
                    </div>
                </>
            )}
         </div>
      </footer>
    </div>
  );
};

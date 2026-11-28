import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Bot, Send, X, Sparkles, User, RefreshCw } from 'lucide-react';

interface AiChatbotProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AiChatbot: React.FC<AiChatbotProps> = ({ isOpen, onClose }) => {
  const { chatMessages, sendChatMessage } = useApp();
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [chatMessages, isOpen]);

  if (!isOpen) return null;

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;

    const text = inputText;
    setInputText('');
    setIsSending(true);

    await sendChatMessage(text);
    setIsSending(false);
  };

  const sampleQuestions = [
    'Verify certificate REF1774170856412',
    'How does O(1) Bloom Filter reduce search time?',
    'Who issued Erla Venkatesh\'s degree?',
    'Explain Merkle Root and IPFS CID storage.',
  ];

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-[#0a0a0a] border-l border-stone-800 shadow-2xl flex flex-col font-sans">
      
      {/* Header */}
      <div className="p-4 bg-[#050505] border-b border-stone-800 flex items-center justify-between font-mono">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded bg-stone-900 border border-stone-800 flex items-center justify-center text-emerald-400">
            <Sparkles className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-stone-100 uppercase tracking-wider">CertiChain AI Assistant</h3>
            <p className="editorial-tag text-[9px] text-emerald-400">GEMINI 3.6 FLASH</p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded hover:bg-stone-800 text-stone-400 hover:text-stone-100 transition-all border border-transparent hover:border-stone-700"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 font-mono text-xs">
        {chatMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start space-x-2.5 ${
              msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''
            }`}
          >
            <div
              className={`w-7 h-7 rounded flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                msg.sender === 'user'
                  ? 'bg-emerald-500 text-black'
                  : 'bg-stone-900 border border-stone-800 text-emerald-400'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
            </div>

            <div
              className={`p-3.5 rounded text-xs leading-relaxed max-w-[80%] ${
                msg.sender === 'user'
                  ? 'bg-emerald-500/10 border border-emerald-500/30 text-stone-100 font-sans'
                  : 'bg-[#050505] border border-stone-800 text-stone-200 font-sans'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.text}</p>
              <span className="editorial-tag text-[9px] text-stone-500 mt-1 block text-right font-mono">
                {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
        ))}

        {isSending && (
          <div className="flex items-center space-x-2 text-xs text-emerald-400 bg-[#050505] p-3 rounded border border-stone-800 font-mono">
            <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
            <span>AI is reasoning & querying ledger...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      <div className="px-4 py-2 bg-[#050505] border-t border-stone-800 flex overflow-x-auto space-x-2 scrollbar-none font-mono">
        {sampleQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => {
              setInputText(q);
            }}
            className="px-2.5 py-1 rounded bg-stone-900 hover:bg-stone-800 text-[10px] text-stone-300 whitespace-nowrap border border-stone-800 transition-all hover:text-emerald-400"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSend} className="p-3 bg-[#050505] border-t border-stone-800 flex items-center space-x-2 font-mono">
        <input
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Ask AI about certificates, IPFS, hashes..."
          className="flex-1 px-3 py-2 rounded bg-[#0a0a0a] border border-stone-800 text-stone-100 placeholder-stone-600 text-xs focus:outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isSending}
          className="p-2 rounded bg-emerald-500 hover:bg-emerald-400 text-black transition-all font-bold disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

    </div>
  );
};

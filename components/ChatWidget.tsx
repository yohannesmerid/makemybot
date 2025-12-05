import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, X, Send, User, Bot, Sparkles, RefreshCw, Trash2 } from 'lucide-react';
import { WidgetConfig, ChatMessage, DocumentFile, ApiKeys } from '../types';
import { generateRAGResponse } from '../services/geminiService';

interface ChatWidgetProps {
  config: WidgetConfig;
  documents: DocumentFile[];
  apiKeys: ApiKeys;
}

// Helper to render bold text and line breaks from Gemini markdown
const FormattedText: React.FC<{ text: string }> = ({ text }) => {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return (
    <span>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        return <span key={i} className="whitespace-pre-wrap">{part}</span>;
      })}
    </span>
  );
};

const ChatWidget: React.FC<ChatWidgetProps> = ({ config, documents, apiKeys }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize
  useEffect(() => {
    if (messages.length === 0 && isOpen) {
      setMessages([{
        id: 'init',
        role: 'model',
        text: config.welcomeMessage,
        timestamp: Date.now()
      }]);
    }
  }, [isOpen, config.welcomeMessage]);

  // Scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, text: m.text }));
      // Pass the Google API Key from the state
      const responseText = await generateRAGResponse(userMsg.text, documents, history, apiKeys.google);

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "Sorry, I encountered a connection error. Please try again.",
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([{
      id: Date.now().toString(),
      role: 'model',
      text: config.welcomeMessage,
      timestamp: Date.now()
    }]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSend();
  };

  const primaryBg = { backgroundColor: config.primaryColor };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none font-sans">
      {/* Chat Window */}
      <div 
        className={`
          pointer-events-auto bg-white rounded-2xl shadow-2xl w-[350px] sm:w-[380px] h-[550px] 
          flex flex-col overflow-hidden transition-all duration-300 origin-bottom-right mb-4 border border-slate-100
          ${isOpen ? 'scale-100 opacity-100 translate-y-0' : 'scale-95 opacity-0 translate-y-10 pointer-events-none'}
        `}
      >
        {/* Header */}
        <div 
          className="p-4 flex justify-between items-center text-white shadow-md relative z-10"
          style={primaryBg}
        >
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm">
              <Sparkles size={18} className="text-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm tracking-wide">{config.title}</h3>
              <div className="flex items-center gap-1.5 opacity-90">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                <span className="text-xs font-medium">AI Agent Active</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button 
              onClick={clearChat}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white/80 hover:text-white"
              title="Clear Conversation"
            >
              <Trash2 size={16} />
            </button>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors text-white/80 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-50 space-y-5 scrollbar-thin scrollbar-thumb-slate-200">
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''} group animate-in slide-in-from-bottom-2 duration-300`}
            >
              <div 
                className={`
                  w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-sm
                  ${msg.role === 'user' ? 'bg-slate-200 text-slate-600' : 'text-white'}
                `}
                style={msg.role === 'model' ? primaryBg : {}}
              >
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div 
                className={`
                  max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm
                  ${msg.role === 'user' 
                    ? 'bg-slate-800 text-white rounded-tr-none' 
                    : 'bg-white border border-slate-100 text-slate-700 rounded-tl-none'}
                `}
              >
                <FormattedText text={msg.text} />
              </div>
            </div>
          ))}
          
          {isLoading && (
             <div className="flex gap-3 animate-in fade-in duration-300">
               <div className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white" style={primaryBg}>
                 <Bot size={16} />
               </div>
               <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm border border-slate-100 flex gap-1.5 items-center">
                 <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></span>
                 <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-100"></span>
                 <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce delay-200"></span>
               </div>
             </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 bg-white border-t border-slate-100">
          <div className="relative flex items-center shadow-sm rounded-xl overflow-hidden border border-slate-200 focus-within:border-brand-500 focus-within:ring-1 focus-within:ring-brand-200 transition-all">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Type your question..."
              className="w-full pl-4 pr-12 py-3.5 outline-none text-sm bg-transparent placeholder:text-slate-400"
              disabled={isLoading}
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="absolute right-2 p-2 rounded-lg text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 active:scale-95"
              style={primaryBg}
            >
              <Send size={16} />
            </button>
          </div>
          <div className="text-center mt-2 flex justify-center items-center gap-1.5">
             <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Powered by Gemini 2.5</span>
          </div>
        </div>
      </div>

      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="pointer-events-auto p-4 rounded-full shadow-xl text-white hover:scale-110 active:scale-95 transition-all duration-300 flex items-center gap-2 group relative overflow-hidden"
        style={primaryBg}
      >
        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 rounded-full"></div>
        <div className="relative flex items-center gap-2">
            {isOpen ? <X size={26} /> : <MessageCircle size={26} />}
            {!isOpen && (
            <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-300 whitespace-nowrap text-sm font-bold pr-1">
                Chat with us
            </span>
            )}
        </div>
      </button>
    </div>
  );
};

export default ChatWidget;
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const AI_RESPONSES = {
  welcome: "Hello! I am your AI Beauty Assistant. I can recommend skincare products tailored specifically to your skin type and current seasonal climate. How can I help you today?",
  summer: "☀️ Summer climate causes excess sebum and high UV exposure. I recommend lightweight gel moisturizers and a high-potency SPF 50 sunscreen. You can view our Summer Care collection from the main navigation. Would you like me to unlock Premium Summer Kits?",
  premium: "👑 Our Luxury Premium Club unlocks exclusive high-concentration body oils, Talcum Powders, and specialized Perfumes. Plus, you get an automatic 10% discount on all orders and 24h express shipping. You can click 'Go Premium' in the navbar or at the bottom to subscribe instantly!",
  delivery: "📦 We offer premium courier delivery across India. Standard orders are delivered in 48 hours. Premium members get priority dispatch within 12 hours with zero shipping costs.",
  winter: "❄️ Winter weather dries out the skin barrier. I recommend deep hydration creams, body butters, and lip balms. Check out our Winter Care section for nourishing products containing rich natural oils.",
  default: "I can assist you with seasonal product selections, premium memberships, and order support. Select one of the quick options below for instant guidance!"
};

const AiChatWidget = ({ onTriggerPremium }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'ai', text: AI_RESPONSES.welcome }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);
  const { isPremium } = useAuth();

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const handleOptionClick = (key, label) => {
    // Add user message
    setMessages(prev => [...prev, { sender: 'user', text: label }]);
    setIsTyping(true);

    setTimeout(() => {
      setIsTyping(false);
      let responseText = AI_RESPONSES[key] || AI_RESPONSES.default;
      setMessages(prev => [...prev, { sender: 'ai', text: responseText }]);

      // Trigger premium upgrade modal if requested
      if (key === 'premium' && !isPremium && onTriggerPremium) {
        setTimeout(() => {
          onTriggerPremium();
        }, 1500);
      }
    }, 1000);
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-[100] flex items-center gap-2 rounded-full bg-[#0D0B08] border border-[#C9A84C] text-[#C9A84C] px-5 py-3.5 shadow-[0_8px_30px_rgba(201,168,76,0.25)] font-bold text-xs uppercase tracking-widest transition-all duration-300"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C9A84C] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#C9A84C]"></span>
        </span>
        💬 Ask AI Assistant
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: 'spring', damping: 25, stiffness: 260 }}
            className="fixed bottom-24 right-6 z-[100] w-full max-w-sm overflow-hidden rounded-[24px] border border-[rgba(201,168,76,0.3)] bg-[#0D0B08]/95 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col h-[480px] text-white"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#0D0B08] to-[#1A1610] px-5 py-4 border-b border-[rgba(201,168,76,0.15)] flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#C9A84C] to-[#E8C97A] p-px flex items-center justify-center text-sm shadow">
                  ✦
                </div>
                <div>
                  <h4 className="text-xs font-black uppercase tracking-[0.15em] text-[#C9A84C]">AI Beauty Guide</h4>
                  <p className="text-[9px] text-white/40 tracking-wider">Dermatology & Skin Consultant</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/40 hover:text-white transition-colors text-lg"
              >
                &times;
              </button>
            </div>

            {/* Message Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4" style={{ scrollbarWidth: 'none' }}>
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-[18px] p-3 text-xs leading-relaxed ${
                      m.sender === 'user'
                        ? 'bg-[#C9A84C] text-black font-semibold rounded-tr-none'
                        : 'bg-white/5 border border-white/10 text-white/90 rounded-tl-none'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white/5 border border-white/10 rounded-[18px] rounded-tl-none p-3 text-xs text-white/55 flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce"></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                    <span className="w-1.5 h-1.5 rounded-full bg-white/40 animate-bounce" style={{ animationDelay: '0.4s' }}></span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Actions Footer */}
            <div className="p-3 border-t border-[rgba(201,168,76,0.15)] bg-black/40 space-y-2">
              <p className="text-[9px] uppercase tracking-widest text-[#C9A84C] font-bold px-1.5">Quick Questions:</p>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: 'summer', label: '☀️ Summer Skin' },
                  { key: 'winter', label: '❄️ Winter Care' },
                  { key: 'premium', label: '👑 Join Premium' },
                  { key: 'delivery', label: '📦 Delivery Info' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => handleOptionClick(opt.key, opt.label)}
                    className="text-[9px] font-bold uppercase tracking-wider bg-white/5 hover:bg-[rgba(201,168,76,0.15)] hover:text-[#C9A84C] border border-white/10 hover:border-[#C9A84C]/40 px-2.5 py-1.5 rounded-full transition-all duration-300"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AiChatWidget;

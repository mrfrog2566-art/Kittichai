/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState, useEffect, useRef } from 'react';
import { Message } from './types';
import { chatWithFinancialAssistant } from './services/geminiService';
import { Send, User, Bot, Wallet, PieChart, CreditCard, RefreshCw, Moon, Sun, DollarSign, Key, ExternalLink } from 'lucide-react';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      content: 'สวัสดีครับ! ผมคือ FinBuddy ผู้ช่วยจัดการเงินสำหรับชาวฟรีแลนซ์ \n\nวันนี้มีรายการรับเข้า หรือจ่ายออกอะไรบ้างครับ? หรืออยากให้ช่วยวางแผนการเงินเรื่องไหน บอกได้เลยนะครับ',
      timestamp: Date.now()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false); // Default to light for clean financial look
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // API Key State
  const [hasApiKey, setHasApiKey] = useState(false);
  const [checkingKey, setCheckingKey] = useState(true);

  // Dark Mode Toggle
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Check API Key
  useEffect(() => {
    const checkKey = async () => {
      try {
        if (window.aistudio && window.aistudio.hasSelectedApiKey) {
          const hasKey = await window.aistudio.hasSelectedApiKey();
          setHasApiKey(hasKey);
        } else {
          setHasApiKey(true);
        }
      } catch (e) {
        console.error("Error checking API key:", e);
      } finally {
        setCheckingKey(false);
      }
    };
    checkKey();
  }, []);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSelectKey = async () => {
    if (window.aistudio && window.aistudio.openSelectKey) {
      try {
        await window.aistudio.openSelectKey();
        setHasApiKey(true);
      } catch (e) {
        console.error("Failed to open key selector:", e);
      }
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      // Pass history excluding the message we just added locally to avoid duplication in state logic if we were re-rendering,
      // but service expects history SO FAR.
      // Filter out the welcome message for API context if needed, but it's fine to keep.
      const historyForApi = messages.filter(m => m.id !== 'welcome'); 
      
      const responseText = await chatWithFinancialAssistant(historyForApi, userMsg.content);

      const botMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: responseText,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: "ขออภัยครับ เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง หรือตรวจสอบ API Key ครับ",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearChat = () => {
    if (window.confirm('คุณต้องการลบประวัติการสนทนาทั้งหมดใช่หรือไม่?')) {
      setMessages([{
        id: 'welcome',
        role: 'model',
        content: 'รีเซ็ตระบบเรียบร้อยครับ เริ่มต้นบันทึกรับ-จ่ายรายการใหม่ได้เลยครับ',
        timestamp: Date.now()
      }]);
    }
  };

   // Modal for API Key Selection
   const KeySelectionModal = () => (
    <div className="fixed inset-0 z-[200] bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl max-w-md w-full p-8 text-center border border-slate-200 dark:border-slate-700">
            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-600 dark:text-blue-400">
                <Key className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">ต้องการ API Key</h2>
            <p className="text-slate-600 dark:text-slate-300 mb-6">
                กรุณาเลือก Google Cloud Project ที่เปิดใช้งาน Billing เพื่อใช้งาน FinBuddy
            </p>
            <button 
                onClick={handleSelectKey}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold transition-colors shadow-lg shadow-blue-500/30"
            >
                เลือก API Key
            </button>
             <a 
                href="https://ai.google.dev/gemini-api/docs/billing" 
                target="_blank" 
                rel="noopener noreferrer"
                className="block mt-4 text-xs text-slate-400 hover:text-blue-500 underline"
            >
                ดูข้อมูลเกี่ยวกับ Billing
            </a>
        </div>
    </div>
  );

  return (
    <div className="flex flex-col h-screen bg-slate-50 dark:bg-slate-950 font-sans text-slate-900 dark:text-slate-100 transition-colors duration-300">
      
      {!checkingKey && !hasApiKey && <KeySelectionModal />}

      {/* Header */}
      <header className="flex-none bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 py-3 shadow-sm z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center text-white shadow-lg">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-lg leading-tight">FinFreelance AI</h1>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">เพื่อนคู่คิดทางการเงิน</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
             <button 
              onClick={handleClearChat}
              className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
              title="ล้างแชท"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
              title={isDarkMode ? "โหมดสว่าง" : "โหมดมืด"}
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth">
        <div className="max-w-3xl mx-auto space-y-6">
          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`flex gap-3 md:gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div className={`flex-shrink-0 w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center ${
                msg.role === 'user' 
                  ? 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300' 
                  : 'bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400'
              }`}>
                {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>

              {/* Bubble */}
              <div className={`flex flex-col max-w-[85%] md:max-w-[75%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div 
                  className={`px-4 py-3 md:px-5 md:py-4 rounded-2xl shadow-sm whitespace-pre-wrap leading-relaxed text-sm md:text-base ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-tl-none'
                  }`}
                >
                  {/* Basic Markdown Rendering Replacement for simplicity */}
                  {msg.content.split('\n').map((line, i) => (
                      <React.Fragment key={i}>
                        {line.startsWith('- ') ? (
                             <div className="flex gap-2 ml-1">
                                <span className="opacity-50">•</span>
                                <span>{line.substring(2)}</span>
                             </div>
                        ) : line.startsWith('###') ? (
                            <strong className="block text-lg mt-2 mb-1">{line.replace(/^###\s/, '')}</strong>
                        ) : line.startsWith('**') && line.endsWith('**') ? (
                             <strong>{line.replace(/\*\*/g, '')}</strong>
                        ) : (
                             <span>{line}</span>
                        )}
                        {i < msg.content.split('\n').length - 1 && <br />}
                      </React.Fragment>
                  ))}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 px-1">
                  {new Date(msg.timestamp).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Bot className="w-5 h-5" />
              </div>
              <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 px-5 py-4 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="flex-none bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-4 z-20">
        <div className="max-w-3xl mx-auto">
          {/* Quick Suggestions (Optional) */}
          {messages.length < 3 && (
              <div className="flex gap-2 overflow-x-auto pb-3 scrollbar-hide">
                  <button onClick={() => setInputText("วันนี้รับเงินจากลูกค้า 3,000 บาท")} className="whitespace-nowrap px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full text-xs text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors">
                      💰 รับเงินลูกค้า 3,000
                  </button>
                  <button onClick={() => setInputText("จ่ายค่ากาแฟ 120 บาท")} className="whitespace-nowrap px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full text-xs text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors">
                      ☕ จ่ายค่ากาแฟ 120
                  </button>
                   <button onClick={() => setInputText("สรุปสถานะการเงินเดือนนี้ให้หน่อย")} className="whitespace-nowrap px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full text-xs text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors">
                      📊 สรุปภาพรวม
                  </button>
              </div>
          )}

          <form onSubmit={handleSendMessage} className="relative flex items-end gap-2 bg-slate-50 dark:bg-slate-950 p-2 rounded-3xl border border-slate-200 dark:border-slate-700 focus-within:border-blue-500/50 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
            <div className="p-2 text-slate-400">
                <DollarSign className="w-6 h-6" />
            </div>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="พิมพ์รายการรับ-จ่าย หรือถามเรื่องเงิน..."
              className="w-full bg-transparent border-none focus:ring-0 max-h-32 min-h-[44px] py-2.5 text-slate-900 dark:text-white placeholder:text-slate-400 resize-none leading-relaxed"
              rows={1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(e);
                }
              }}
            />
            <button 
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="p-3 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white rounded-2xl transition-all shadow-md shadow-blue-500/20 disabled:shadow-none flex-shrink-0 mb-0.5"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
          <p className="text-center text-[10px] text-slate-400 mt-2">
            AI อาจมีความคลาดเคลื่อน ควรตรวจสอบข้อมูลก่อนนำไปใช้จริง | FinFreelance v1.0
          </p>
        </div>
      </footer>
    </div>
  );
};

export default App;

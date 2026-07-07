import { useState, useEffect, useRef } from 'react';
import { Facility } from '../types';
import { Send, Phone, MessageSquare, AlertCircle, Info, Languages } from 'lucide-react';
import { getTranslation } from '../translation';

interface WhatsAppSimulatorProps {
  facilities: Facility[];
  onMessageProcessed: () => void;
  lang: 'en' | 'hi';
}

interface ChatMessage {
  id: string;
  sender: 'worker' | 'bot';
  text: string;
  timestamp: string;
}

export default function WhatsAppSimulator({ facilities, onMessageProcessed, lang }: WhatsAppSimulatorProps) {
  const [selectedPhone, setSelectedPhone] = useState(facilities[0]?.phone_number || '+14155238886');
  const [inputText, setInputText] = useState('');
  const [chatLog, setChatLog] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Fetch real-time chat log from backend
  const fetchChatLog = async (phone: string) => {
    try {
      const res = await fetch(`/api/whatsapp-chat?phone=${encodeURIComponent(phone)}`);
      if (res.ok) {
        const data = await res.json();
        setChatLog(data.chatLog || []);
      }
    } catch (err) {
      console.error("Failed to load chat log", err);
    }
  };

  useEffect(() => {
    // Scroll to bottom of chat log
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatLog]);

  useEffect(() => {
    // Load existing chat history on mount or phone change
    fetchChatLog(selectedPhone);
  }, [selectedPhone]);

  // Handle message send to backend webhook
  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend !== undefined ? textToSend : inputText.trim();
    if (!text) return;

    if (!textToSend) {
      setInputText('');
    }

    setLoading(true);
    setError('');

    try {
      // Reconstruct form-urlencoded payload just like Twilio does!
      const formData = new URLSearchParams();
      formData.append('From', selectedPhone);
      formData.append('Body', text);

      const response = await fetch('/api/whatsapp-webhook', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'x-skip-signature-verification': 'true' // Bypass signature for simulator testing
        },
        body: formData.toString()
      });

      if (response.ok) {
        // Let the parent know state has updated
        onMessageProcessed();

        // Fetch logs from server to show real-time response
        setTimeout(() => {
          fetchChatLog(selectedPhone);
        }, 500);
      } else {
        setError(getTranslation("Failed to communicate with Twilio webhook receiver.", lang));
      }
    } catch (err: any) {
      setError(err.message || getTranslation("Error processing message.", lang));
    } finally {
      setLoading(false);
    }
  };

  const getFacilityName = (phone: string) => {
    return facilities.find(f => f.phone_number === phone)?.name || 'Palghar Rural Hospital';
  };

  // Start intake bot (English)
  const startIntake = async () => {
    setLoading(true);
    try {
      await fetch('/api/whatsapp-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: selectedPhone, lang: 'en' })
      });
      setChatLog([]);
      await handleSendMessage('hello');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Start intake bot (Hindi)
  const startIntakeHindi = async () => {
    setLoading(true);
    try {
      await fetch('/api/whatsapp-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: selectedPhone, lang: 'hi' })
      });
      setChatLog([]);
      await handleSendMessage('नमस्ते');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 h-full max-w-4xl mx-auto text-slate-800 font-sans flex flex-col space-y-6">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-display font-semibold tracking-tight text-slate-900 flex items-center space-x-2">
          <span>{getTranslation("WhatsApp Bot Sandbox", lang)}</span>
        </h2>
        <p className="text-slate-500 text-sm mt-1 font-medium">
          {getTranslation("Interactive chat console mimicking twilio endpoints for real-time mobile database ingestion testing", lang)}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1 min-h-0">
        
        {/* Controls Column */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-xl p-5 space-y-5 h-fit text-slate-800">
          <div className="flex items-center space-x-2 text-indigo-600 border-b border-slate-100 pb-3">
            <Languages className="w-5 h-5" />
            <h3 className="font-bold text-slate-900">{getTranslation("Console Controls", lang)}</h3>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                {getTranslation("Simulate Health Worker:", lang)}
              </label>
              <select
                value={selectedPhone}
                onChange={(e) => setSelectedPhone(e.target.value)}
                className="w-full bg-white border border-slate-200 text-sm font-semibold text-slate-800 py-2.5 px-3 rounded-lg outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition duration-150 cursor-pointer"
              >
                {facilities.map((fac) => (
                  <option key={fac.id} value={fac.phone_number}>
                    {fac.name} ({fac.phone_number})
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-slate-50 p-4 border border-slate-100 rounded-lg space-y-3">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">{getTranslation("Quick Presets", lang)}</span>
              <button
                onClick={startIntake}
                className="w-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 py-2 rounded-lg text-xs font-bold transition cursor-pointer"
              >
                📱 {getTranslation("Start Intake Flow", lang)} (English)
              </button>
              <button
                onClick={startIntakeHindi}
                className="w-full bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200 py-2 rounded-lg text-xs font-bold transition cursor-pointer"
              >
                🇮🇳 {getTranslation("Start Intake Flow", lang)} (Hindi)
              </button>
            </div>

            <div className="text-[11px] text-slate-500 leading-relaxed bg-slate-50 border border-slate-100 rounded-lg p-3.5 space-y-1">
              <span className="font-bold text-slate-700">{getTranslation("Sandbox Information:", lang)}</span>
              <p>{getTranslation("Simulates real-time webhook operations. Submitting reports will instantly trigger forecasts, update statistics, and check threshold flags in Firestore!", lang)}</p>
            </div>
          </div>
        </div>

        {/* Chat Log Window Column */}
        <div className="bg-white border border-slate-200 rounded-xl flex flex-col h-[500px] md:col-span-2 overflow-hidden shadow-sm relative">
          
          {/* Mock Mobile Header */}
          <div className="bg-slate-900 px-4 py-3 flex items-center justify-between text-white rounded-t-xl">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold text-xs shadow-sm">
                CR
              </div>
              <div>
                <h4 className="text-sm font-semibold leading-tight text-white">{getTranslation("CareRoute Intake Bot", lang)}</h4>
                <p className="text-[10px] text-slate-400 font-mono">{getTranslation("From", lang)}: {getFacilityName(selectedPhone)}</p>
              </div>
            </div>
            <Phone className="w-4 h-4 text-slate-300 mr-2" />
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50 border-x border-slate-200/60">
            {chatLog.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center p-6 space-y-3 text-slate-400">
                <MessageSquare className="w-10 h-10 text-slate-300" />
                <p className="text-xs font-semibold">{getTranslation("No active chat session. Click \"Start Intake Flow\" on the left to begin.", lang)}</p>
              </div>
            ) : (
              chatLog.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                    msg.sender === 'worker'
                      ? 'bg-indigo-600 text-white font-medium self-end rounded-tr-none shadow-sm'
                      : 'bg-white border border-slate-200 text-slate-800 self-start rounded-tl-none shadow-sm'
                  }`}
                >
                  <p className="leading-relaxed whitespace-pre-line">{msg.text}</p>
                  <span className={`text-[9px] font-bold text-right mt-1.5 font-mono ${
                    msg.sender === 'worker' ? 'text-indigo-200' : 'text-slate-400'
                  }`}>
                    {msg.timestamp}
                  </span>
                </div>
              ))
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input Area */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center space-x-3 rounded-b-xl"
          >
            <input
              type="text"
              placeholder={getTranslation("Type menu number or response...", lang)}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-sm text-slate-800 py-2.5 px-4 rounded-xl outline-none transition duration-150"
            />
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white p-2.5 rounded-xl cursor-pointer transition shrink-0 shadow-sm"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>

    </div>
  );
}

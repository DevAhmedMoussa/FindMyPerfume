import { useState, useRef, useEffect } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { MessageCircle, X, Send, Loader2 } from 'lucide-react';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

// Simple heuristic: if the message contains Arabic script, treat as Arabic (RTL)
function isArabic(text: string): boolean {
    return /[\u0600-\u06FF]/.test(text);
}

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
    const rtl = lastUserMessage ? isArabic(lastUserMessage.content) : isArabic(input);

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages, loading]);

    const sendMessage = async () => {
        const trimmed = input.trim();
        if (!trimmed || loading) return;

        const newMessages: Message[] = [...messages, { role: 'user', content: trimmed }];
        setMessages(newMessages);
        setInput('');
        setLoading(true);

        try {
            const functions = getFunctions();
            const perfumeChat = httpsCallable(functions, 'perfumeChat');
            const result = await perfumeChat({ messages: newMessages });
            const reply = (result.data as { reply: string }).reply;
            setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
        } catch (err) {
            console.error('Chat error:', err);
            setMessages((prev) => [
                ...prev,
                {
                    role: 'assistant',
                    content: isArabic(trimmed)
                        ? 'عذرًا، حدث خطأ. حاول مرة أخرى.'
                        : 'Sorry, something went wrong. Please try again.',
                },
            ]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <>
            {/* Floating toggle button */}
            <button
                onClick={() => setIsOpen((prev) => !prev)}
                className="fixed bottom-5 right-5 z-50 w-14 h-14 rounded-full bg-gradient-to-br from-amber-600 to-orange-700 shadow-lg flex items-center justify-center text-white hover:scale-105 transition-transform"
                aria-label="Open perfume assistant"
            >
                {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
            </button>

            {/* Chat panel */}
            {isOpen && (
                <div className="fixed bottom-24 right-5 z-50 w-[90vw] max-w-sm h-[70vh] max-h-[560px] bg-white rounded-2xl shadow-2xl border border-amber-200 flex flex-col overflow-hidden">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-amber-700 to-orange-800 px-4 py-3 text-white">
                        <p className="font-semibold text-sm">Perfume Assistant · مساعد العطور</p>
                        <p className="text-xs text-amber-100/80">Tell me what you like</p>
                    </div>

                    {/* Messages */}
                    <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3 bg-amber-50/40">
                        {messages.length === 0 && (
                            <p className="text-sm text-amber-700/60 text-center mt-8 px-4">
                                Ask me things like "I want something fruity but not too sweet" or "اقترح لي عطر فيه لافندر"
                            </p>
                        )}
                        {messages.map((m, i) => (
                            <div
                                key={i}
                                dir={isArabic(m.content) ? 'rtl' : 'ltr'}
                                className={`max-w-[85%] px-3 py-2 rounded-xl text-sm leading-relaxed whitespace-pre-wrap ${m.role === 'user'
                                        ? 'ml-auto bg-amber-600 text-white rounded-br-sm'
                                        : 'mr-auto bg-white border border-amber-200 text-gray-800 rounded-bl-sm'
                                    }`}
                            >
                                {m.content}
                            </div>
                        ))}
                        {loading && (
                            <div className="mr-auto bg-white border border-amber-200 rounded-xl rounded-bl-sm px-3 py-2 flex items-center gap-2">
                                <Loader2 className="w-4 h-4 animate-spin text-amber-600" />
                                <span className="text-xs text-amber-700/60">Thinking…</span>
                            </div>
                        )}
                    </div>

                    {/* Input */}
                    <div dir={rtl ? 'rtl' : 'ltr'} className="border-t border-amber-100 p-3 flex gap-2 bg-white">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={rtl ? 'اكتب رسالتك…' : 'Type your message…'}
                            className="flex-1 text-sm px-3 py-2 rounded-lg border border-amber-200 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400/30"
                        />
                        <button
                            onClick={sendMessage}
                            disabled={loading || !input.trim()}
                            className="w-9 h-9 flex-shrink-0 rounded-lg bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white flex items-center justify-center transition-colors"
                            aria-label="Send"
                        >
                            <Send className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
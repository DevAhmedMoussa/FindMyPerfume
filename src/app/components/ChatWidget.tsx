import { useState, useRef, useEffect } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

// Simple heuristic: if the message contains Arabic script, treat as Arabic (RTL)
function isArabic(text: string): boolean {
    return /[؀-ۿ]/.test(text);
}

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const { user } = useAuth();
    const { t } = useLanguage();

    const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
    const rtl = lastUserMessage ? isArabic(lastUserMessage.content) : isArabic(input);

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages, loading]);

    useEffect(() => {
        const openHandler = () => setIsOpen(true);
        window.addEventListener('open-chat-widget', openHandler);
        return () => window.removeEventListener('open-chat-widget', openHandler);
    }, []);

    const sendMessage = async (text?: string) => {
        const trimmed = (text ?? input).trim();
        if (!trimmed || loading) return;

        const newMessages: Message[] = [...messages, { role: 'user', content: trimmed }];
        setMessages(newMessages);
        setInput('');
        setLoading(true);

        try {
            const functions = getFunctions();
            const perfumeChat = httpsCallable(functions, 'perfumeChat');
            const result = await perfumeChat({ messages: newMessages, uid: user?.uid });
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

    const suggestions = [t('chat_suggestion_1'), t('chat_suggestion_2'), t('chat_suggestion_3')];

    return (
        <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3.5">
            {isOpen && (
                <div
                    className="w-[90vw] max-w-[376px] max-h-[70vh] bg-ink text-cream flex flex-col overflow-hidden font-sans"
                    style={{ animation: 'panelIn .3s cubic-bezier(.2,.7,.2,1) both', boxShadow: '0 30px 70px -30px rgba(14,14,14,.6)' }}
                >
                    <div className="flex items-center justify-between px-5 py-[18px] border-b border-cream/10">
                        <div>
                            <div className="font-serif text-xl leading-[1.1]">{t('chat_title')}</div>
                            <div className="text-[11.5px] opacity-45 mt-0.5">{t('chat_subtitle')}</div>
                        </div>
                        <button
                            onClick={() => setIsOpen(false)}
                            className="cursor-pointer bg-transparent border-0 text-[#ff5f6d] text-[12.5px]"
                        >
                            {t('chat_close')}
                        </button>
                    </div>

                    <div ref={scrollRef} className="flex-1 overflow-y-auto px-5 py-[18px] grid gap-[18px] content-start">
                        {messages.length === 0 && (
                            <p className="font-serif italic font-light text-lg leading-[1.44] opacity-75">
                                {t('chat_empty')}
                            </p>
                        )}
                        {messages.map((m, i) => (
                            <div key={i} dir={isArabic(m.content) ? 'rtl' : 'ltr'}>
                                {m.role === 'user' ? (
                                    <div className="font-serif italic font-light text-lg leading-[1.44] opacity-90">
                                        {m.content}
                                    </div>
                                ) : (
                                    <div className="border-l-2 border-red pl-3.5 text-sm leading-[1.7] opacity-80 whitespace-pre-wrap">
                                        {m.content}
                                    </div>
                                )}
                            </div>
                        ))}
                        {loading && (
                            <div className="flex items-center gap-2 text-[13px] opacity-50">
                                <Loader2 className="w-4 h-4 animate-spin text-red" />
                                {t('chat_thinking')}
                            </div>
                        )}
                    </div>

                    {messages.length === 0 && (
                        <div className="flex gap-[2px] flex-wrap px-5 pb-3">
                            {suggestions.map((s) => (
                                <button
                                    key={s}
                                    onClick={() => sendMessage(s)}
                                    className="cursor-pointer bg-cream/[.07] border-0 px-3.5 py-2.5 text-[13px] text-cream transition-colors hover:bg-red"
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    )}

                    <div dir={rtl ? 'rtl' : 'ltr'} className="px-5 pb-[18px]">
                        <div className="flex items-center gap-3 py-[11px] border-b border-cream/25">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder={t('chat_placeholder')}
                                className="flex-1 border-0 bg-transparent outline-none text-sm text-cream min-w-0"
                            />
                            <button
                                onClick={() => sendMessage()}
                                disabled={loading || !input.trim()}
                                className="cursor-pointer bg-transparent border-0 text-red disabled:opacity-30 text-[15px]"
                                aria-label={t('chat_send_label')}
                            >
                                ⟶
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <button
                onClick={() => setIsOpen((prev) => !prev)}
                className="cursor-pointer border-0 bg-red text-white w-14 h-14 rounded-full flex items-center justify-center text-xl transition-all hover:bg-ink hover:-translate-y-0.5"
                aria-label={t('chat_open_label')}
            >
                {isOpen ? '×' : '✦'}
            </button>
        </div>
    );
}

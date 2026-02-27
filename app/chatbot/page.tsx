'use client';

import React, { useEffect, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Mic,
    Send,
    Bot,
    User as UserIcon,
    Loader2,
    Square,
    Volume2,
    VolumeX
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { getGeminiModel } from '@/lib/gemini';
import { Button, Card, Input, cn } from '@/components/ui-web';

export default function ChatbotPage() {
    const { t, i18n } = useTranslation();
    const { session } = useAuth();
    const [messages, setMessages] = useState<{ role: 'user' | 'assistant', text: string }[]>([
        { role: 'assistant', text: t('chatbot.greeting') }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [aiVoiceEnabled, setAiVoiceEnabled] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const recognitionRef = useRef<any>(null);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages, loading]);

    useEffect(() => {
        if (session?.user?.id) {
            setAiVoiceEnabled(session.user.user_metadata?.ai_voice_enabled === true);
        }
    }, [session]);

    const speak = (text: string) => {
        if (!aiVoiceEnabled || !window.speechSynthesis) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = i18n.language === 'vi' ? 'vi-VN' : 'en-US';
        window.speechSynthesis.speak(utterance);
    };

    useEffect(() => {
        // Initialize Web Speech API
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = i18n.language === 'vi' ? 'vi-VN' : 'en-US';

            recognition.onresult = (event: any) => {
                let interimTranscript = '';
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        setInput(prev => prev + event.results[i][0].transcript);
                    } else {
                        interimTranscript += event.results[i][0].transcript;
                    }
                }
                console.log('Interim transcript:', interimTranscript);
            };

            recognition.onerror = (event: any) => {
                console.error('Speech recognition error', event.error);
                setIsRecording(false);
            };

            recognition.onend = () => {
                setIsRecording(false);
            };

            recognitionRef.current = recognition;
        }
    }, [i18n.language]);

    const handleSend = async (e?: React.FormEvent) => {
        e?.preventDefault();
        if (!input.trim() || loading) return;

        const userMsg = input.trim();
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setInput('');
        setLoading(true);

        try {
            const model = getGeminiModel();

            // Fetch context (Simplified for web migration POC, could be expanded like mobile)
            const { data: categories } = await supabase.from('categories').select('*').eq('user_id', session?.user?.id);

            const today = new Date().toISOString().split('T')[0];
            const prompt = `
You are an Personal Finance Companion. Today's date is ${today}.
Context:
Categories: ${categories?.map(c => c.name).join(', ')}
User Input: "${userMsg}"
Return a helpful response. If it's a transaction, say you'll log it.
Include emojis. Response language: ${i18n.language === 'vi' ? 'Vietnamese' : 'English'}.
`;

            const result = await model.generateContent(prompt);
            const reply = result.response.text();

            setMessages(prev => [...prev, { role: 'assistant', text: reply }]);
            speak(reply);
        } catch (error: any) {
            console.error(error);
            setMessages(prev => [...prev, { role: 'assistant', text: `Error: ${error.message}` }]);
        } finally {
            setLoading(false);
        }
    };

    const startRecording = async () => {
        try {
            if (recognitionRef.current) {
                recognitionRef.current.lang = i18n.language === 'vi' ? 'vi-VN' : 'en-US';
                recognitionRef.current.start();
                setIsRecording(true);
            } else {
                // Fallback or alert if speech recognition is not supported
                console.error("Speech recognition not supported");

                // Keep existing media recorder logic as fallback or for higher quality if needed later
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                const mediaRecorder = new MediaRecorder(stream);
                mediaRecorderRef.current = mediaRecorder;
                const chunks: Blob[] = [];

                mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
                mediaRecorder.onstop = async () => {
                    console.log("Recording stopped");
                };

                mediaRecorder.start();
                setIsRecording(true);
            }
        } catch (err) {
            console.error("Mic access denied or error", err);
        }
    };

    const stopRecording = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
        }
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
        }
        setIsRecording(false);
    };

    return (
        <div className="flex flex-col h-[calc(100vh-120px)] max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-600/10 rounded-xl">
                        <Bot className="h-6 w-6 text-blue-500" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-white">{t('chatbot.title')}</h1>
                        <p className="text-sm text-gray-400">Ask me anything about your finances</p>
                    </div>
                </div>

                <button
                    onClick={() => setAiVoiceEnabled(!aiVoiceEnabled)}
                    className={cn(
                        "p-2 rounded-lg transition-colors",
                        aiVoiceEnabled ? "bg-blue-600/20 text-blue-500" : "bg-gray-800 text-gray-400"
                    )}
                >
                    {aiVoiceEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
                </button>
            </div>

            <Card className="flex-1 flex flex-col mb-6 overflow-hidden bg-gray-900/50">
                <div
                    ref={scrollRef}
                    className="flex-1 overflow-y-auto p-6 space-y-6 scroll-smooth"
                >
                    {messages.map((m, idx) => (
                        <div
                            key={idx}
                            className={cn(
                                "flex gap-4 max-w-[85%]",
                                m.role === 'user' ? "ml-auto flex-row-reverse" : "mr-auto"
                            )}
                        >
                            <div className={cn(
                                "h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0",
                                m.role === 'user' ? "bg-blue-600" : "bg-gray-800 border border-gray-700"
                            )}>
                                {m.role === 'user' ? <UserIcon className="h-4 w-4 text-white" /> : <Bot className="h-4 w-4 text-blue-500" />}
                            </div>
                            <div className={cn(
                                "p-4 rounded-2xl text-sm leading-relaxed",
                                m.role === 'user'
                                    ? "bg-blue-600 text-white rounded-tr-none"
                                    : "bg-gray-800 text-gray-200 border border-gray-700 rounded-tl-none"
                            )}>
                                {m.text}
                            </div>
                        </div>
                    ))}
                    {loading && (
                        <div className="flex gap-4 mr-auto">
                            <div className="h-8 w-8 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center flex-shrink-0 animate-pulse">
                                <Bot className="h-4 w-4 text-blue-500" />
                            </div>
                            <div className="p-4 rounded-2xl bg-gray-800 border border-gray-700 rounded-tl-none">
                                <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
                            </div>
                        </div>
                    )}
                </div>

                <div className="p-4 border-t border-gray-800 bg-gray-900">
                    <form onSubmit={handleSend} className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={isRecording ? stopRecording : startRecording}
                            className={cn(
                                "h-12 w-12 rounded-xl flex items-center justify-center transition-all",
                                isRecording ? "bg-red-600 animate-pulse text-white" : "bg-gray-800 text-gray-400 hover:text-white"
                            )}
                        >
                            {isRecording ? <Square className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                        </button>

                        <Input
                            placeholder={t('chatbot.placeholder')}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            className="flex-1 bg-gray-800 border-gray-700"
                        />

                        <Button
                            type="submit"
                            disabled={!input.trim() || loading}
                            className="h-12 w-12 rounded-xl p-0"
                        >
                            <Send className="h-5 w-5" />
                        </Button>
                    </form>
                </div>
            </Card>
        </div>
    );
}

"use client";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageCircle, X, Send, Bot } from "lucide-react";

const API_BASE = process.env.NEXT_PUBLIC_CHATBOT_API || "http://localhost:8000";

const QUICK_REPLIES = [
    "Any alerts in my area?",
    "Symptoms of cholera?",
    "How to prevent water-borne diseases?",
    "Emergency helpline number?",
];

const fetchBot = async (msg) => {
    try {
        const res = await fetch(`${API_BASE}/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: msg, language: "en" }),
        });
        const data = await res.json();
        if (data.success) {
            return data.answer;
        }
        return data.answer ?? "Sorry, I couldn't process that.";
    } catch (err) {
        console.error("Chatbot fetch error:", err);
        return "Connection error. Please make sure the chatbot server is running.";
    }
};

export function ChatBot() {
    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([{ role: "bot", text: "Hi! 👋 I'm your Health Assistant. How can I help you today?" }]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

    const send = async (text) => {
        const msg = text ?? input;
        if (!msg.trim()) return;
        setInput("");
        setMessages(p => [...p, { role: "user", text: msg }]);
        setLoading(true);
        const reply = await fetchBot(msg);
        setMessages(p => [...p, { role: "bot", text: reply }]);
        setLoading(false);
    };

    return (
        <>
            {/* Floating Button */}
            <button
                onClick={() => setOpen(true)}
                className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xl hover:scale-110 transition-transform"
            >
                <MessageCircle className="h-6 w-6" />
            </button>

            {/* Chat Panel */}
            {open && (
                <div className="fixed bottom-6 right-6 z-50 flex w-80 flex-col rounded-2xl border bg-card shadow-2xl overflow-hidden animate-in slide-in-from-bottom-2">
                    {/* Header */}
                    <div className="flex items-center gap-3 bg-primary p-4 text-primary-foreground">
                        <Bot className="h-5 w-5" />
                        <div className="flex-1">
                            <p className="font-semibold text-sm">Health Assistant</p>
                            <p className="text-xs opacity-75">AI-powered RAG guidance</p>
                        </div>
                        <button onClick={() => setOpen(false)}><X className="h-4 w-4" /></button>
                    </div>

                    {/* Messages */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3 max-h-72">
                        {messages.map((m, i) => (
                            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                                <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground rounded-br-sm" : "bg-muted rounded-bl-sm"}`}>
                                    {m.text}
                                </div>
                            </div>
                        ))}
                        {loading && (
                            <div className="flex justify-start">
                                <div className="bg-muted rounded-2xl rounded-bl-sm px-3 py-2 text-sm">
                                    <span className="animate-pulse">Typing…</span>
                                </div>
                            </div>
                        )}
                        <div ref={bottomRef} />
                    </div>

                    {/* Quick Replies */}
                    <div className="flex flex-wrap gap-1 px-4 pb-2">
                        {QUICK_REPLIES.map(q => (
                            <button key={q} onClick={() => send(q)} className="text-xs rounded-full border px-2 py-0.5 hover:bg-accent transition-colors">
                                {q}
                            </button>
                        ))}
                    </div>

                    {/* Input */}
                    <div className="flex gap-2 border-t p-3">
                        <Input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === "Enter" && send()}
                            placeholder="Ask a health question…"
                            className="flex-1 text-sm h-8"
                        />
                        <Button size="icon" className="h-8 w-8 shrink-0" onClick={() => send()}>
                            <Send className="h-3.5 w-3.5" />
                        </Button>
                    </div>
                </div>
            )}
        </>
    );
}

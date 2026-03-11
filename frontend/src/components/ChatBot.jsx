"use client";
import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageCircle, Send, Bot, Mic, MicOff, Volume2, Globe } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

const API_BASE = process.env.NEXT_PUBLIC_CHATBOT_API || "http://localhost:8000";

const QUICK_REPLIES = [
  "Any alerts in my area?",
  "Symptoms of cholera?",
  "How to prevent water-borne diseases?",
  "Emergency helpline number?",
];

const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "hi", name: "Hindi" },
  { code: "te", name: "Telugu" },
  { code: "ta", name: "Tamil" },
];

export function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: "bot", text: "Hi! 👋 I'm your Health Assistant. How can I help you today?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [language, setLanguage] = useState("en");

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const playAudio = (audioUrl) => {
    const audio = new Audio(audioUrl);
    audio.play().catch(e => console.error("Error playing audio:", e));
  };

  const fetchTextBot = async (msg) => {
    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: msg, language }),
      });
      const data = await res.json();
      return data.success ? data.answer : (data.answer ?? "Sorry, I couldn't process that.");
    } catch (err) {
      console.error("Chatbot fetch error:", err);
      return "Connection error. Please make sure the chatbot server is running.";
    }
  };

  const fetchVoiceBot = async (audioBlob) => {
    try {
      const formData = new FormData();
      formData.append("audio_file", audioBlob, "recording.wav");
      formData.append("language", language);

      const res = await fetch(`${API_BASE}/chat/voice`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (data.success) {
        // If there's an audio response, play it
        if (data.audio_file_path) {
          // Extract just the filename if it's a full path
          const filename = data.audio_file_path.split(/[\\/]/).pop();
          playAudio(`${API_BASE}/audio/${filename}`);
        }
        return {
          question: data.question,
          answer: data.text_response
        };
      }
      return { answer: data.text_response ?? "Sorry, I couldn't process that." };
    } catch (err) {
      console.error("Voice chatbot fetch error:", err);
      return { answer: "Connection error with voice server." };
    }
  };

  const send = async (text) => {
    const msg = text ?? input;
    if (!msg.trim()) return;

    setInput("");
    setMessages((p) => [...p, { role: "user", text: msg }]);
    setLoading(true);

    const reply = await fetchTextBot(msg);

    setMessages((p) => [...p, { role: "bot", text: reply }]);
    setLoading(false);
  };

  const toggleRecording = async () => {
    if (isRecording) {
      // Stop recording
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    } else {
      // Start recording
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            audioChunksRef.current.push(e.data);
          }
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" });
          
          // Stop all audio tracks
          stream.getTracks().forEach(track => track.stop());

          setLoading(true);
          // Show a temporary user message indicating voice processing
          setMessages((p) => [...p, { role: "user", text: "🎤 (Voice Input...)" }]);

          const { question, answer } = await fetchVoiceBot(audioBlob);

          // Replace the temporary voice input with the transcribed text if available
          setMessages((p) => {
            const newMessages = [...p];
            if (question) {
              newMessages[newMessages.length - 1] = { role: "user", text: `🎤 ${question}` };
            }
            return [...newMessages, { role: "bot", text: answer }];
          });

          setLoading(false);
        };

        mediaRecorder.start();
        setIsRecording(true);
        toast.info("Recording started. Speak your question.");
      } catch (err) {
        console.error("Error accessing microphone:", err);
        toast.error("Could not access microphone.");
      }
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <button className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-2xl hover:scale-110 transition-transform">
            <MessageCircle className="h-6 w-6" />
          </button>
        </DialogTrigger>

        <DialogContent className="sm:max-w-[600px] h-[80vh] flex flex-col p-0 overflow-hidden rounded-2xl">
          {/* Header */}
          <DialogHeader className="bg-primary p-4 text-primary-foreground m-0 flex flex-row items-center justify-between space-y-0">
            <div className="flex items-center gap-3">
              <Bot className="h-6 w-6" />
              <div>
                <DialogTitle className="text-lg">Health Assistant</DialogTitle>
                <p className="text-xs opacity-80 font-normal">AI-powered multilingual RAG guidance</p>
              </div>
            </div>

            <div className="flex items-center gap-2 pr-6">
              <Globe className="h-4 w-4 opacity-70" />
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger className="h-8 w-[110px] bg-primary-foreground/10 border-none text-primary-foreground focus:ring-0">
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code}>
                      {lang.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </DialogHeader>

          {/* Messages Area */}
          <ScrollArea className="flex-1 p-4 bg-slate-50/50 dark:bg-slate-950/50">
            <div className="space-y-4 pb-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-sm ${
                      m.role === "user"
                        ? "bg-primary text-primary-foreground rounded-br-sm"
                        : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-bl-sm"
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{m.text}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white dark:bg-slate-900 border rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
                    <span className="flex items-center gap-1 text-sm text-slate-500">
                      <Bot className="h-4 w-4 animate-pulse" /> Processing...
                    </span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          </ScrollArea>

          {/* Quick Replies */}
          <div className="bg-background px-4 py-2 border-t">
            <ScrollArea className="w-full whitespace-nowrap" orientation="horizontal">
              <div className="flex gap-2 pb-2">
                {QUICK_REPLIES.map((q) => (
                  <button
                    key={q}
                    onClick={() => send(q)}
                    className="text-xs rounded-full border bg-slate-50 dark:bg-slate-900 px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </ScrollArea>
          </div>

          {/* Input Area */}
          <div className="flex items-center gap-2 p-4 bg-background border-t">
            <Button
              type="button"
              variant={isRecording ? "destructive" : "outline"}
              size="icon"
              className={`h-12 w-12 shrink-0 rounded-full transition-all ${isRecording ? "animate-pulse shadow-lg" : ""}`}
              onClick={toggleRecording}
              title={isRecording ? "Stop Recording" : "Start Voice Input"}
            >
              {isRecording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </Button>

            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !isRecording && send()}
              placeholder={isRecording ? "Listening..." : "Ask a health question in your language..."}
              className="flex-1 h-12 rounded-full px-4 border-slate-300 shadow-sm"
              disabled={isRecording}
            />

            <Button
              size="icon"
              className="h-12 w-12 shrink-0 rounded-full shadow-md"
              onClick={() => send()}
              disabled={isRecording || (!input.trim() && !isRecording)}
            >
              <Send className="h-5 w-5 ml-1" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

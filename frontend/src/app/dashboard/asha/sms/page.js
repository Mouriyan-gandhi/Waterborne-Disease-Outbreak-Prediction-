"use client";
import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { MessageSquare, Send, Users, CheckCircle2, Loader2, X } from "lucide-react";
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";

const CFG = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
};
function getToken() {
    const app = getApps().find(a => a.name === "client") || initializeApp(CFG, "client");
    return getAuth(app).currentUser?.getIdToken();
}

export default function SendSmsPage() {
    const [mode, setMode] = useState("manual"); // 'manual' | 'area'
    const [message, setMessage] = useState("");
    const [area, setArea] = useState("");
    const [phones, setPhones] = useState([]);
    const [phoneInput, setPhoneInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");

    function addPhone() {
        const p = phoneInput.trim();
        if (!p || phones.includes(p)) return;
        setPhones(prev => [...prev, p]);
        setPhoneInput("");
    }

    async function handleSend(e) {
        e.preventDefault();
        if (!message.trim()) { setError("Message is required."); return; }
        setLoading(true); setError(""); setResult(null);
        try {
            const token = await getToken();
            const payload = {
                message,
                ...(mode === "area" ? { area } : { to: phones }),
            };
            const res = await fetch("/api/sms/send", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setResult(data);
            setMessage(""); setArea(""); setPhones([]);
        } catch (err) {
            setError(err.message ?? "Failed to send SMS.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <DashboardLayout role="asha" userName="ASHA Worker">
            <div className="p-6 max-w-2xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2"><MessageSquare className="h-6 w-6 text-primary" />Send SMS Notification</h1>
                    <p className="text-muted-foreground">Send SMS alerts and advisories to community members</p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Recipient Type</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-3">
                            <button type="button" onClick={() => setMode("manual")}
                                className={`flex items-center gap-3 rounded-xl border-2 p-4 transition-all ${mode === "manual" ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}`}>
                                <MessageSquare className={`h-5 w-5 ${mode === "manual" ? "text-primary" : "text-muted-foreground"}`} />
                                <div className="text-left">
                                    <p className="text-sm font-semibold">Specific Phones</p>
                                    <p className="text-xs text-muted-foreground">Enter phone numbers manually</p>
                                </div>
                            </button>
                            <button type="button" onClick={() => setMode("area")}
                                className={`flex items-center gap-3 rounded-xl border-2 p-4 transition-all ${mode === "area" ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}`}>
                                <Users className={`h-5 w-5 ${mode === "area" ? "text-primary" : "text-muted-foreground"}`} />
                                <div className="text-left">
                                    <p className="text-sm font-semibold">Entire Area</p>
                                    <p className="text-xs text-muted-foreground">All users in a pincode/area</p>
                                </div>
                            </button>
                        </div>
                    </CardContent>
                </Card>

                <form onSubmit={handleSend} className="space-y-4">
                    {result && (
                        <Alert className="border-green-200 bg-green-50 dark:bg-green-900/20">
                            <CheckCircle2 className="h-4 w-4 text-green-600" />
                            <AlertDescription className="text-green-800 dark:text-green-200">
                                ✅ SMS sent to <strong>{result.sentCount}</strong> recipient(s)!
                            </AlertDescription>
                        </Alert>
                    )}
                    {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}

                    {mode === "area" ? (
                        <div className="space-y-1">
                            <Label>Pincode / Area</Label>
                            <Input value={area} onChange={e => setArea(e.target.value)} placeholder="e.g. 781001 or Koramangala" required />
                            <p className="text-xs text-muted-foreground">All registered users in this area will receive the SMS</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <Label>Recipient Phone Numbers</Label>
                            <div className="flex gap-2">
                                <Input value={phoneInput} onChange={e => setPhoneInput(e.target.value)}
                                    onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addPhone(); } }}
                                    placeholder="e.g. +919876543210 or 9876543210" className="flex-1" />
                                <Button type="button" variant="outline" onClick={addPhone}>Add</Button>
                            </div>
                            {phones.length > 0 && (
                                <div className="flex flex-wrap gap-2 p-3 rounded-lg border bg-muted/30">
                                    {phones.map(p => (
                                        <Badge key={p} variant="secondary" className="gap-1">
                                            {p}
                                            <button type="button" onClick={() => setPhones(prev => prev.filter(x => x !== p))} className="hover:text-destructive"><X className="h-3 w-3" /></button>
                                        </Badge>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    <div className="space-y-1">
                        <Label>Message</Label>
                        <Textarea value={message} onChange={e => setMessage(e.target.value)} rows={6}
                            placeholder="Dear community members,\n\nThis is a health advisory for your area…" required />
                        <p className="text-xs text-muted-foreground">Tip: Use short messages. Twilio may split long SMS into multiple parts.</p>
                    </div>

                    <Button type="submit" className="w-full" disabled={loading || (mode === "manual" && phones.length === 0)}>
                        {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending…</> : <><Send className="mr-2 h-4 w-4" />Send SMS</>}
                    </Button>
                </form>
            </div>
        </DashboardLayout>
    );
}

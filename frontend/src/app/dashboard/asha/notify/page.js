"use client";
import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Mail, Send, Users, CheckCircle2, Loader2, X } from "lucide-react";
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

export default function SendNotificationPage() {
    const [mode, setMode] = useState("manual"); // 'manual' | 'area'
    const [subject, setSubject] = useState("");
    const [body, setBody] = useState("");
    const [area, setArea] = useState("");
    const [emails, setEmails] = useState([]);
    const [emailInput, setEmailInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState("");

    function addEmail() {
        const e = emailInput.trim().toLowerCase();
        if (!e || emails.includes(e)) return;
        setEmails(prev => [...prev, e]);
        setEmailInput("");
    }

    async function handleSend(e) {
        e.preventDefault();
        if (!subject.trim() || !body.trim()) { setError("Subject and message are required."); return; }
        setLoading(true); setError(""); setResult(null);
        try {
            const token = await getToken();
            const payload = {
                subject,
                html: `<div style="font-family:sans-serif;max-width:600px;margin:auto"><h2 style="color:#0f766e">${subject}</h2><p style="line-height:1.6">${body.replace(/\n/g, "<br>")}</p><hr><p style="font-size:12px;color:#888">Astrax Health – Smart Community Surveillance</p></div>`,
                saveNotification: true,
                ...(mode === "area" ? { area } : { to: emails }),
            };
            const res = await fetch("/api/email/send", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify(payload),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setResult(data);
            setSubject(""); setBody(""); setArea(""); setEmails([]);
        } catch (err) {
            setError(err.message ?? "Failed to send email.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <DashboardLayout role="asha" userName="ASHA Worker">
            <div className="p-6 max-w-2xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2"><Mail className="h-6 w-6 text-primary" />Send Email Notification</h1>
                    <p className="text-muted-foreground">Send health advisories and alerts to community members</p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Recipient Type</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 gap-3">
                            <button type="button" onClick={() => setMode("manual")}
                                className={`flex items-center gap-3 rounded-xl border-2 p-4 transition-all ${mode === "manual" ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}`}>
                                <Mail className={`h-5 w-5 ${mode === "manual" ? "text-primary" : "text-muted-foreground"}`} />
                                <div className="text-left">
                                    <p className="text-sm font-semibold">Specific Emails</p>
                                    <p className="text-xs text-muted-foreground">Enter email addresses manually</p>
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
                                ✅ Email sent to <strong>{result.recipientCount}</strong> recipient(s)! Message ID: {result.messageId}
                            </AlertDescription>
                        </Alert>
                    )}
                    {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}

                    {/* Recipients */}
                    {mode === "area" ? (
                        <div className="space-y-1">
                            <Label>Pincode / Area</Label>
                            <Input value={area} onChange={e => setArea(e.target.value)} placeholder="e.g. 781001 or Koramangala" required />
                            <p className="text-xs text-muted-foreground">All registered users in this area will receive the email</p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <Label>Recipient Emails</Label>
                            <div className="flex gap-2">
                                <Input value={emailInput} onChange={e => setEmailInput(e.target.value)}
                                    onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); addEmail(); } }}
                                    placeholder="email@example.com" className="flex-1" />
                                <Button type="button" variant="outline" onClick={addEmail}>Add</Button>
                            </div>
                            {emails.length > 0 && (
                                <div className="flex flex-wrap gap-2 p-3 rounded-lg border bg-muted/30">
                                    {emails.map(em => (
                                        <Badge key={em} variant="secondary" className="gap-1">
                                            {em}
                                            <button type="button" onClick={() => setEmails(p => p.filter(x => x !== em))} className="hover:text-destructive"><X className="h-3 w-3" /></button>
                                        </Badge>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    <div className="space-y-1">
                        <Label>Subject</Label>
                        <Input value={subject} onChange={e => setSubject(e.target.value)} placeholder="e.g. High Alert: Boil Water Advisory – Koramangala" required />
                    </div>

                    <div className="space-y-1">
                        <Label>Message Body</Label>
                        <Textarea value={body} onChange={e => setBody(e.target.value)} rows={6}
                            placeholder="Dear community members,&#10;&#10;We are issuing a water quality advisory for your area…" required />
                    </div>

                    {/* Preview */}
                    {body && (
                        <Card className="border-dashed">
                            <CardHeader className="pb-2"><CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">Email Preview</CardTitle></CardHeader>
                            <CardContent>
                                <h3 className="font-semibold text-sm mb-2">{subject || "(No subject)"}</h3>
                                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{body}</p>
                                <div className="mt-3 pt-3 border-t text-xs text-muted-foreground">Astrax Health – Smart Community Surveillance</div>
                            </CardContent>
                        </Card>
                    )}

                    <Button type="submit" className="w-full" disabled={loading || (mode === "manual" && emails.length === 0)}>
                        {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Sending…</> : <><Send className="mr-2 h-4 w-4" />Send Email</>}
                    </Button>
                </form>
            </div>
        </DashboardLayout>
    );
}

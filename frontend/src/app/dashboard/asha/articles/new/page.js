"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, Loader2, Newspaper } from "lucide-react";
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
const CATEGORIES = ["Prevention", "Cholera", "Typhoid", "Clean Water", "Community", "Technology", "General"];

export default function PostArticlePage() {
    const router = useRouter();
    const [form, setForm] = useState({ title: "", content: "", category: "Prevention", tags: "" });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true); setError("");
        try {
            const token = await getToken();
            const res = await fetch("/api/articles", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ ...form, tags: form.tags.split(",").map(t => t.trim()).filter(Boolean) }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setSuccess(true);
        } catch (err) {
            setError(err.message ?? "Publication failed.");
        } finally {
            setLoading(false);
        }
    }

    if (success) return (
        <DashboardLayout role="asha" userName="">
            <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                    <CheckCircle2 className="h-8 w-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Article Published!</h2>
                <p className="text-muted-foreground mb-6">Your health advisory is now visible to all community members.</p>
                <div className="flex gap-3">
                    <Button onClick={() => { setSuccess(false); setForm({ title: "", content: "", category: "Prevention", tags: "" }); }}>Post Another</Button>
                    <Button variant="outline" onClick={() => router.push("/dashboard/asha")}>Dashboard</Button>
                </div>
            </div>
        </DashboardLayout>
    );

    return (
        <DashboardLayout role="asha" userName="">
            <div className="p-6 max-w-2xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2"><Newspaper className="h-6 w-6 text-primary" />Post Health Article</h1>
                    <p className="text-muted-foreground">Share health advisories and educational content</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}

                    <div className="space-y-1">
                        <Label>Title</Label>
                        <Input value={form.title} onChange={set("title")} placeholder="e.g. How to prevent cholera outbreaks" required />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                            <Label>Category</Label>
                            <select value={form.category} onChange={set("category")} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm">
                                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <Label>Tags <span className="text-muted-foreground text-xs">(comma-separated)</span></Label>
                            <Input value={form.tags} onChange={set("tags")} placeholder="prevention, water, cholera" />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <Label>Article Content</Label>
                        <Textarea value={form.content} onChange={set("content")} rows={12}
                            placeholder="Write your health advisory here. Use clear, simple language that community members can understand.&#10;&#10;Key Points:&#10;1. &#10;2. &#10;3. " required />
                    </div>

                    {/* Live preview */}
                    {form.content && (
                        <Card className="border-dashed">
                            <CardHeader className="pb-2">
                                <CardTitle className="text-xs text-muted-foreground uppercase tracking-wider">Preview</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <h2 className="font-bold text-lg mb-2">{form.title || "(No title)"}</h2>
                                <p className="text-sm text-muted-foreground whitespace-pre-wrap leading-relaxed">{form.content}</p>
                            </CardContent>
                        </Card>
                    )}

                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Publishing…</> : "Publish Article"}
                    </Button>
                </form>
            </div>
        </DashboardLayout>
    );
}

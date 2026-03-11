"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, Loader2, Plus, Trash2, GripVertical } from "lucide-react";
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

const QUESTION_TYPES = ["Multiple Choice", "Text", "Rating (1-5)", "Yes/No"];
const newQ = () => ({ id: Date.now(), text: "", type: "Multiple Choice", options: ["Option A", "Option B"] });

export default function PostSurveyPage() {
    const router = useRouter();
    const [form, setForm] = useState({ title: "", description: "", pincode: "", startDate: "", endDate: "" });
    const [questions, setQuestions] = useState([newQ()]);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

    function addQuestion() { setQuestions(p => [...p, newQ()]); }
    function removeQuestion(id) { setQuestions(p => p.filter(q => q.id !== id)); }
    function updateQ(id, key, val) { setQuestions(p => p.map(q => q.id === id ? { ...q, [key]: val } : q)); }
    function addOption(id) { setQuestions(p => p.map(q => q.id === id ? { ...q, options: [...q.options, `Option ${q.options.length + 1}`] } : q)); }
    function updateOption(id, idx, val) { setQuestions(p => p.map(q => q.id === id ? { ...q, options: q.options.map((o, i) => i === idx ? val : o) } : q)); }

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true); setError("");
        try {
            const token = await getToken();
            const res = await fetch("/api/surveys", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ ...form, questions, isActive: true }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setSuccess(true);
        } catch (err) {
            setError(err.message ?? "Submission failed.");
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
                <h2 className="text-2xl font-bold mb-2">Survey Published!</h2>
                <p className="text-muted-foreground mb-6">Citizens in your area will now be able to take the survey.</p>
                <div className="flex gap-3">
                    <Button onClick={() => { setSuccess(false); setForm({ title: "", description: "", pincode: "", startDate: "", endDate: "" }); setQuestions([newQ()]); }}>Create Another</Button>
                    <Button variant="outline" onClick={() => router.push("/dashboard/asha")}>Dashboard</Button>
                </div>
            </div>
        </DashboardLayout>
    );

    return (
        <DashboardLayout role="asha" userName="">
            <div className="p-6 max-w-2xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-bold">Post a Survey</h1>
                    <p className="text-muted-foreground">Create a health survey for community members</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}

                    <Card>
                        <CardHeader><CardTitle className="text-base">Survey Details</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-1">
                                <Label>Title</Label>
                                <Input value={form.title} onChange={set("title")} placeholder="e.g. Water Quality Survey – June 2026" required />
                            </div>
                            <div className="space-y-1">
                                <Label>Description</Label>
                                <Textarea value={form.description} onChange={set("description")} rows={2} placeholder="Brief description of the survey purpose" />
                            </div>
                            <div className="grid grid-cols-3 gap-3">
                                <div className="space-y-1">
                                    <Label>Target Pincode</Label>
                                    <Input value={form.pincode} onChange={set("pincode")} placeholder="781001" />
                                </div>
                                <div className="space-y-1">
                                    <Label>Start Date</Label>
                                    <Input type="date" value={form.startDate} onChange={set("startDate")} />
                                </div>
                                <div className="space-y-1">
                                    <Label>End Date</Label>
                                    <Input type="date" value={form.endDate} onChange={set("endDate")} />
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="font-semibold">Questions ({questions.length})</h3>
                            <Button type="button" variant="outline" size="sm" onClick={addQuestion} className="gap-1">
                                <Plus className="h-3.5 w-3.5" />Add Question
                            </Button>
                        </div>

                        {questions.map((q, qi) => (
                            <Card key={q.id} className="relative">
                                <CardContent className="pt-4 space-y-3">
                                    <div className="flex items-start gap-3">
                                        <GripVertical className="h-4 w-4 text-muted-foreground mt-2.5 shrink-0" />
                                        <div className="flex-1 space-y-3">
                                            <div className="flex gap-2">
                                                <Input value={q.text} onChange={e => updateQ(q.id, "text", e.target.value)}
                                                    placeholder={`Question ${qi + 1}`} className="flex-1" required />
                                                <select value={q.type} onChange={e => updateQ(q.id, "type", e.target.value)}
                                                    className="h-9 rounded-md border border-input bg-transparent px-2 text-sm">
                                                    {QUESTION_TYPES.map(t => <option key={t}>{t}</option>)}
                                                </select>
                                            </div>
                                            {q.type === "Multiple Choice" && (
                                                <div className="space-y-2 pl-2">
                                                    {q.options.map((opt, oi) => (
                                                        <Input key={oi} value={opt} onChange={e => updateOption(q.id, oi, e.target.value)} placeholder={`Option ${oi + 1}`} className="h-8 text-sm" />
                                                    ))}
                                                    <button type="button" onClick={() => addOption(q.id)} className="text-xs text-primary hover:underline">+ Add option</button>
                                                </div>
                                            )}
                                        </div>
                                        {questions.length > 1 && (
                                            <button type="button" onClick={() => removeQuestion(q.id)} className="text-muted-foreground hover:text-destructive mt-2">
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>

                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Publishing…</> : "Publish Survey"}
                    </Button>
                </form>
            </div>
        </DashboardLayout>
    );
}

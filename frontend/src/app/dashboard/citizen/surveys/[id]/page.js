"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, Loader2, ArrowLeft, ArrowRight, RefreshCw } from "lucide-react";
import { initializeApp, getApps } from "firebase/app";
import { getAuth, onAuthStateChanged } from "firebase/auth";

const CFG = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
};
function getFirebase() {
    const app = getApps().find(a => a.name === "client") || initializeApp(CFG, "client");
    return { auth: getAuth(app) };
}

export default function TakeSurveyPage() {
    const router = useRouter();
    const params = useParams();
    const sid = params?.id;
    const [token, setToken] = useState(null);
    const [userName, setUserName] = useState("");
    const [survey, setSurvey] = useState(null);
    const [loading, setLoading] = useState(true);
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const { auth } = getFirebase();
        const unsub = onAuthStateChanged(auth, async (u) => {
            if (!u) { router.push("/login"); return; }
            setUserName(u.displayName ?? u.email ?? "");
            const tk = await u.getIdToken();
            setToken(tk);
            const res = await fetch(`/api/surveys/${sid}`, { headers: { Authorization: `Bearer ${tk}` } });
            const data = res.ok ? await res.json() : null;
            setSurvey(data?.survey ?? null);
            setLoading(false);
        });
        return unsub;
    }, [router, sid]);

    async function handleSubmit() {
        setSubmitting(true); setError("");
        try {
            const res = await fetch(`/api/surveys/${sid}/respond`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ answers }),
            });
            if (!res.ok) throw new Error("Submission failed.");
            setDone(true);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    }

    if (loading) return <div className="flex h-screen items-center justify-center"><RefreshCw className="h-6 w-6 animate-spin text-primary" /></div>;

    if (!survey) return (
        <DashboardLayout role="citizen" userName={userName}>
            <div className="p-6 text-center py-20">
                <p className="text-xl font-semibold">Survey not found</p>
                <Button variant="outline" className="mt-4" onClick={() => router.back()}>Go Back</Button>
            </div>
        </DashboardLayout>
    );

    if (done) return (
        <DashboardLayout role="citizen" userName={userName}>
            <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                    <CheckCircle2 className="h-8 w-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Thank You!</h2>
                <p className="text-muted-foreground mb-6">Your response has been recorded. Your input helps improve community health!</p>
                <Button onClick={() => router.push("/dashboard/citizen/surveys")}>Back to Surveys</Button>
            </div>
        </DashboardLayout>
    );

    const questions = survey.questions ?? [];
    const q = questions[step];
    const progress = Math.round(((step) / questions.length) * 100);

    return (
        <DashboardLayout role="citizen" userName={userName}>
            <div className="p-6 max-w-xl mx-auto space-y-6">
                <div>
                    <h1 className="text-xl font-bold">{survey.title}</h1>
                    <p className="text-muted-foreground text-sm">{survey.description}</p>
                </div>

                <div className="space-y-1">
                    <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Question {step + 1} of {questions.length}</span>
                        <span>{progress}% complete</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                </div>

                {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}

                {q && (
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base font-semibold leading-snug">{q.text}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {q.type === "Multiple Choice" && q.options?.map((opt, i) => (
                                <button key={i} type="button" onClick={() => setAnswers(p => ({ ...p, [q.id ?? step]: opt }))}
                                    className={`w-full text-left rounded-xl border-2 px-4 py-2.5 text-sm transition-all ${answers[q.id ?? step] === opt ? "border-primary bg-primary/10 font-semibold" : "border-border hover:border-primary/40"}`}>
                                    {opt}
                                </button>
                            ))}
                            {q.type === "Text" && (
                                <Input value={answers[q.id ?? step] ?? ""} onChange={e => setAnswers(p => ({ ...p, [q.id ?? step]: e.target.value }))} placeholder="Your answer…" />
                            )}
                            {q.type === "Rating (1-5)" && (
                                <div className="flex gap-2">
                                    {[1, 2, 3, 4, 5].map(n => (
                                        <button key={n} type="button" onClick={() => setAnswers(p => ({ ...p, [q.id ?? step]: n }))}
                                            className={`h-10 w-10 rounded-lg border-2 font-semibold text-sm transition-all ${answers[q.id ?? step] === n ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary/50"}`}>
                                            {n}
                                        </button>
                                    ))}
                                </div>
                            )}
                            {q.type === "Yes/No" && (
                                <div className="flex gap-3">
                                    {["Yes", "No"].map(v => (
                                        <button key={v} type="button" onClick={() => setAnswers(p => ({ ...p, [q.id ?? step]: v }))}
                                            className={`flex-1 rounded-xl border-2 py-2.5 text-sm font-semibold transition-all ${answers[q.id ?? step] === v ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"}`}>
                                            {v}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                )}

                <div className="flex gap-3">
                    {step > 0 && (
                        <Button variant="outline" onClick={() => setStep(p => p - 1)} className="gap-1.5">
                            <ArrowLeft className="h-4 w-4" />Back
                        </Button>
                    )}
                    {step < questions.length - 1 ? (
                        <Button onClick={() => setStep(p => p + 1)} className="flex-1 gap-1.5" disabled={answers[q?.id ?? step] == null}>
                            Next <ArrowRight className="h-4 w-4" />
                        </Button>
                    ) : (
                        <Button onClick={handleSubmit} className="flex-1" disabled={submitting}>
                            {submitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Submitting…</> : "Submit Responses"}
                        </Button>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}

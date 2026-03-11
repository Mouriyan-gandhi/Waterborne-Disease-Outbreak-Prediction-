"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, Loader2, Stethoscope, Plus, X } from "lucide-react";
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

const SYMPTOMS_LIST = ["Diarrhea", "Vomiting", "Fever", "Abdominal pain", "Nausea", "Dehydration", "Jaundice", "Rash"];

export default function ReportCasePage({ params }) {
    // works for both asha and hospital roles — detect from URL
    const router = useRouter();
    const role = typeof window !== "undefined" && window.location.pathname.includes("hospital") ? "hospital" : "asha";
    const [form, setForm] = useState({ patientName: "", age: "", gender: "", disease: "", symptoms: [], severity: "MEDIUM", pincode: "", notes: "" });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

    function toggleSymptom(s) {
        setForm(p => ({
            ...p,
            symptoms: p.symptoms.includes(s) ? p.symptoms.filter(x => x !== s) : [...p.symptoms, s]
        }));
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true); setError("");
        try {
            const token = await getToken();
            const res = await fetch("/api/cases", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ ...form, area: form.pincode }),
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
        <DashboardLayout role={role} userName="">
            <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
                    <CheckCircle2 className="h-8 w-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Case Reported!</h2>
                <p className="text-muted-foreground mb-6">The case has been submitted for AI analysis and alert generation.</p>
                <div className="flex gap-3">
                    <Button onClick={() => { setSuccess(false); setForm({ patientName: "", age: "", gender: "", disease: "", symptoms: [], severity: "MEDIUM", pincode: "", notes: "" }); }}>Report Another</Button>
                    <Button variant="outline" onClick={() => router.back()}>Back</Button>
                </div>
            </div>
        </DashboardLayout>
    );

    return (
        <DashboardLayout role={role} userName="">
            <div className="p-6 max-w-2xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2"><Stethoscope className="h-6 w-6 text-primary" />Report a Case</h1>
                    <p className="text-muted-foreground">Submit disease case for AI analysis and community alerts</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1 col-span-2 md:col-span-1">
                            <Label>Patient Name <span className="text-muted-foreground text-xs">(optional)</span></Label>
                            <Input value={form.patientName} onChange={set("patientName")} placeholder="Anonymous if unknown" />
                        </div>
                        <div className="space-y-1">
                            <Label>Age</Label>
                            <Input type="number" value={form.age} onChange={set("age")} min={0} max={120} required />
                        </div>
                        <div className="space-y-1">
                            <Label>Gender</Label>
                            <select value={form.gender} onChange={set("gender")} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm">
                                <option value="">Select…</option>
                                <option>Male</option><option>Female</option><option>Other</option>
                            </select>
                        </div>
                        <div className="space-y-1 col-span-2 md:col-span-1">
                            <Label>Disease / Diagnosis</Label>
                            <Input value={form.disease} onChange={set("disease")} placeholder="e.g. Cholera, Typhoid…" required />
                        </div>
                        <div className="space-y-1">
                            <Label>Severity</Label>
                            <select value={form.severity} onChange={set("severity")} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm">
                                <option value="MILD">Mild</option>
                                <option value="MEDIUM">Moderate</option>
                                <option value="SEVERE">Severe</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Symptoms</Label>
                        <div className="flex flex-wrap gap-2">
                            {SYMPTOMS_LIST.map(s => (
                                <button key={s} type="button" onClick={() => toggleSymptom(s)}
                                    className={`rounded-full border px-3 py-1 text-sm transition-all ${form.symptoms.includes(s) ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary/50"}`}>
                                    {s}
                                </button>
                            ))}
                        </div>
                        {form.symptoms.length > 0 && (
                            <p className="text-xs text-muted-foreground">Selected: {form.symptoms.join(", ")}</p>
                        )}
                    </div>

                    <div className="space-y-1">
                        <Label>Location Pincode</Label>
                        <Input value={form.pincode} onChange={set("pincode")} placeholder="781001" required />
                    </div>

                    <div className="space-y-1">
                        <Label>Additional Notes</Label>
                        <Textarea value={form.notes} onChange={set("notes")} rows={3} placeholder="Any additional information…" />
                    </div>

                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Submitting…</> : "Report Case"}
                    </Button>
                </form>
            </div>
        </DashboardLayout>
    );
}

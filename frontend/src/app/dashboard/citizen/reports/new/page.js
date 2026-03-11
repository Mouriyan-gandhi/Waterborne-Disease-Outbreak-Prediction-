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
import { CheckCircle2, Loader2, FileText, MapPin } from "lucide-react";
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

const REPORT_TYPES = ["Water Quality Issue", "Symptom Report", "Drainage Problem", "Other"];

export default function ReportProblemPage() {
    const router = useRouter();
    const [form, setForm] = useState({ type: "", description: "", pincode: "", area: "" });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(null);
    const [error, setError] = useState("");
    const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true); setError("");
        try {
            const token = await getToken();
            const res = await fetch("/api/citizen-reports", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ ...form, reportType: form.type }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setSuccess(data.reportId ?? data.id ?? "RPT-" + Date.now());
        } catch (err) {
            setError(err.message ?? "Submission failed. Try again.");
        } finally {
            setLoading(false);
        }
    }

    if (success) return (
        <DashboardLayout role="citizen" userName="Citizen">
            <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mb-4">
                    <CheckCircle2 className="h-8 w-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Report Submitted!</h2>
                <p className="text-muted-foreground mb-1">Your report has been received and will be reviewed.</p>
                <p className="text-sm font-mono bg-muted px-3 py-1 rounded-lg mb-6">Reference: {success}</p>
                <div className="flex gap-3">
                    <Button onClick={() => { setSuccess(null); setForm({ type: "", description: "", pincode: "", area: "" }); }}>
                        Submit Another
                    </Button>
                    <Button variant="outline" onClick={() => router.push("/dashboard/citizen")}>
                        Back to Dashboard
                    </Button>
                </div>
            </div>
        </DashboardLayout>
    );

    return (
        <DashboardLayout role="citizen" userName="Citizen">
            <div className="p-6 max-w-xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2"><FileText className="h-6 w-6 text-primary" />Report a Problem</h1>
                    <p className="text-muted-foreground">Help us keep your community safe by reporting issues</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}

                    <div className="space-y-2">
                        <Label>Report Type</Label>
                        <div className="grid grid-cols-2 gap-2">
                            {REPORT_TYPES.map(t => (
                                <button key={t} type="button" onClick={() => setForm(p => ({ ...p, type: t }))}
                                    className={`rounded-xl border-2 px-3 py-2.5 text-sm text-left transition-all ${form.type === t ? "border-primary bg-primary/10 font-semibold" : "border-border hover:border-primary/40"}`}>
                                    {t}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-1">
                        <Label>Description</Label>
                        <Textarea value={form.description} onChange={set("description")} rows={4}
                            placeholder="Describe the issue in detail — e.g. 'The tap water in our locality smells foul and has a yellowish tint since yesterday.'" required />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                            <Label className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />Pincode</Label>
                            <Input value={form.pincode} onChange={set("pincode")} placeholder="781001" maxLength={6} />
                        </div>
                        <div className="space-y-1">
                            <Label>Area / Locality</Label>
                            <Input value={form.area} onChange={set("area")} placeholder="e.g. Koramangala" />
                        </div>
                    </div>

                    <div className="space-y-1">
                        <Label>Attach Photo (optional)</Label>
                        <Input type="file" accept="image/*" className="cursor-pointer" />
                        <p className="text-xs text-muted-foreground">Max 5MB. JPEG or PNG.</p>
                    </div>

                    <Button type="submit" className="w-full" disabled={loading || !form.type}>
                        {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Submitting…</> : "Submit Report"}
                    </Button>
                </form>
            </div>
        </DashboardLayout>
    );
}

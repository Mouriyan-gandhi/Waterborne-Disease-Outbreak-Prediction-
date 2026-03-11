"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle2, Loader2, UserPlus } from "lucide-react";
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

export default function AddPatientPage() {
    const router = useRouter();
    const [form, setForm] = useState({ name: "", age: "", gender: "", contact: "", address: "", pincode: "", medicalHistory: "" });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState("");
    const set = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

    async function handleSubmit(e) {
        e.preventDefault();
        setLoading(true); setError("");
        try {
            const token = await getToken();
            const res = await fetch("/api/patients", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setSuccess(true);
        } catch (err) {
            setError(err.message ?? "Failed to add patient.");
        } finally {
            setLoading(false);
        }
    }

    if (success) return (
        <DashboardLayout role="hospital" userName="">
            <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                    <CheckCircle2 className="h-8 w-8 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Patient Added!</h2>
                <p className="text-muted-foreground mb-6">Patient record has been created successfully.</p>
                <div className="flex gap-3">
                    <Button onClick={() => { setSuccess(false); setForm({ name: "", age: "", gender: "", contact: "", address: "", pincode: "", medicalHistory: "" }); }}>Add Another</Button>
                    <Button variant="outline" onClick={() => router.push("/dashboard/hospital")}>Back to Dashboard</Button>
                </div>
            </div>
        </DashboardLayout>
    );

    return (
        <DashboardLayout role="hospital" userName="">
            <div className="p-6 max-w-xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2"><UserPlus className="h-6 w-6 text-primary" />Add Patient</h1>
                    <p className="text-muted-foreground">Create a new patient record</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}

                    <div className="space-y-1">
                        <Label>Full Name</Label>
                        <Input value={form.name} onChange={set("name")} placeholder="Patient full name" required />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                            <Label>Age</Label>
                            <Input type="number" value={form.age} onChange={set("age")} min={0} max={150} required />
                        </div>
                        <div className="space-y-1">
                            <Label>Gender</Label>
                            <select value={form.gender} onChange={set("gender")} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm">
                                <option value="">Select…</option>
                                <option>Male</option><option>Female</option><option>Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="space-y-1">
                        <Label>Contact Phone</Label>
                        <Input type="tel" value={form.contact} onChange={set("contact")} placeholder="+91 98765 43210" />
                    </div>

                    <div className="space-y-1">
                        <Label>Address</Label>
                        <Textarea value={form.address} onChange={set("address")} rows={2} />
                    </div>

                    <div className="space-y-1">
                        <Label>Pincode</Label>
                        <Input value={form.pincode} onChange={set("pincode")} placeholder="560034" />
                    </div>

                    <div className="space-y-1">
                        <Label>Medical History</Label>
                        <Textarea value={form.medicalHistory} onChange={set("medicalHistory")} rows={3}
                            placeholder="Previous conditions, allergies, ongoing medications…" />
                    </div>

                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Saving…</> : "Add Patient"}
                    </Button>
                </form>
            </div>
        </DashboardLayout>
    );
}

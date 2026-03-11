"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Activity, User, Stethoscope, Building2, Loader2 } from "lucide-react";

const ROLES = [
    { id: "citizen", label: "Citizen", icon: User, desc: "Report issues & participate in surveys" },
    { id: "asha", label: "ASHA Worker", icon: Stethoscope, desc: "Manage community health & reporting" },
    { id: "hospital", label: "Hospital", icon: Building2, desc: "Manage patients & report disease cases" },
];

export default function SignupPage() {
    const router = useRouter();
    const [role, setRole] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [form, setForm] = useState({ name: "", hospitalName: "", email: "", phone: "", password: "", confirm: "", address: "", pincode: "", age: "", gender: "" });
    const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }));

    async function handleSubmit(e) {
        e.preventDefault();
        if (form.password !== form.confirm) { setError("Passwords do not match"); return; }
        setLoading(true); setError("");
        try {
            const body = {
                email: form.email, password: form.password, role,
                name: role === "hospital" ? form.hospitalName : form.name,
                phone: form.phone, area: form.pincode,
            };
            const res = await fetch("/api/auth/signup", {
                method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            const searchParams = new URLSearchParams(window.location.search);
            const redirectParams = searchParams.get("redirect");

            if (redirectParams) {
                router.push(`/login?registered=1&redirect=${encodeURIComponent(redirectParams)}`);
            } else {
                router.push("/login?registered=1");
            }
        } catch (err) {
            setError(err.message ?? "Signup failed. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/20 py-12 px-4">
            <div className="w-full max-w-xl">
                <div className="mb-8 text-center">
                    <div className="inline-flex items-center gap-2 mb-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                            <Activity className="h-5 w-5" />
                        </div>
                        <span className="text-2xl font-bold">Astrax Health</span>
                    </div>
                    <p className="text-muted-foreground">Create your account</p>
                </div>

                <Card className="border-0 shadow-2xl">
                    <CardHeader>
                        <CardTitle>Select Your Role</CardTitle>
                        <CardDescription>Choose the role that best describes you</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        {/* Role Selection */}
                        <div className="grid grid-cols-3 gap-3">
                            {ROLES.map(r => {
                                const Icon = r.icon;
                                return (
                                    <button key={r.id} type="button" onClick={() => setRole(r.id)}
                                        className={`flex flex-col items-center gap-2 rounded-xl border-2 p-4 text-center transition-all ${role === r.id ? "border-primary bg-primary/10" : "border-border hover:border-primary/50"}`}>
                                        <Icon className={`h-6 w-6 ${role === r.id ? "text-primary" : "text-muted-foreground"}`} />
                                        <span className="text-xs font-semibold">{r.label}</span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Form */}
                        {role && (
                            <form onSubmit={handleSubmit} className="space-y-4 animate-in fade-in slide-in-from-top-2">
                                {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}

                                {role === "hospital" && (
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <Label>Head Name</Label>
                                            <Input value={form.name} onChange={set("name")} placeholder="Dr. Sharma" required />
                                        </div>
                                        <div className="space-y-1">
                                            <Label>Hospital Name</Label>
                                            <Input value={form.hospitalName} onChange={set("hospitalName")} placeholder="City Hospital" required />
                                        </div>
                                    </div>
                                )}
                                {role !== "hospital" && (
                                    <div className="space-y-1">
                                        <Label>Full Name</Label>
                                        <Input value={form.name} onChange={set("name")} placeholder="Priya Sharma" required />
                                    </div>
                                )}

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <Label>Email</Label>
                                        <Input type="email" value={form.email} onChange={set("email")} required />
                                    </div>
                                    <div className="space-y-1">
                                        <Label>Phone</Label>
                                        <Input type="tel" value={form.phone} onChange={set("phone")} placeholder="+91 9876543210" />
                                    </div>
                                </div>

                                {role === "citizen" && (
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <Label>Age</Label>
                                            <Input type="number" value={form.age} onChange={set("age")} min={0} max={120} />
                                        </div>
                                        <div className="space-y-1">
                                            <Label>Gender</Label>
                                            <select value={form.gender} onChange={set("gender")} className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm">
                                                <option value="">Select…</option>
                                                <option>Male</option><option>Female</option><option>Other</option>
                                            </select>
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-1">
                                    <Label>Address</Label>
                                    <Textarea value={form.address} onChange={set("address")} rows={2} />
                                </div>

                                <div className="space-y-1">
                                    <Label>Pincode / Area</Label>
                                    <Input value={form.pincode} onChange={set("pincode")} placeholder="781001" required />
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1">
                                        <Label>Password</Label>
                                        <Input type="password" value={form.password} onChange={set("password")} required />
                                    </div>
                                    <div className="space-y-1">
                                        <Label>Confirm Password</Label>
                                        <Input type="password" value={form.confirm} onChange={set("confirm")} required />
                                    </div>
                                </div>

                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Creating account…</> : "Create Account"}
                                </Button>
                                <p className="text-center text-sm text-muted-foreground">
                                    Already have an account?{" "}
                                    <Link href="/login" className="font-medium text-primary hover:underline">Log in</Link>
                                </p>
                            </form>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

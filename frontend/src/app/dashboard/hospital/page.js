"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RiskBadge } from "@/components/RiskBadge";
import { Users, AlertTriangle, FileText, Plus, Search, RefreshCw, Edit, Trash2 } from "lucide-react";
import { initializeApp, getApps } from "firebase/app";
import { getAuth, onAuthStateChanged } from "firebase/auth";

const CFG = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
function getFirebase() {
    const app = getApps().find(a => a.name === "client") || initializeApp(CFG, "client");
    return { auth: getAuth(app) };
}
async function apiFetch(path, token) {
    const res = await fetch(path, { headers: { Authorization: `Bearer ${token}` } });
    return res.ok ? res.json() : null;
}

export default function HospitalDashboard() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [patients, setPatients] = useState([]);
    const [cases, setCases] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [search, setSearch] = useState("");

    useEffect(() => {
        const { auth } = getFirebase();
        const unsub = onAuthStateChanged(auth, async (u) => {
            if (!u) { router.push("/login"); return; }
            const claims = (await u.getIdTokenResult()).claims;
            if (claims.role !== "hospital") { router.push(`/dashboard/${claims.role ?? "citizen"}`); return; }
            setUser(u); setToken(await u.getIdToken());
        });
        return unsub;
    }, [router]);

    useEffect(() => {
        if (!token) return;
        Promise.all([
            apiFetch("/api/patients", token),
            apiFetch("/api/cases", token),
            apiFetch("/api/alerts", token),
        ]).then(([p, c, a]) => {
            setPatients(p?.patients ?? []);
            setCases(c?.cases ?? []);
            setAlerts(a?.alerts?.slice(0, 5) ?? []);
        });
    }, [token]);

    if (!user) return <div className="flex h-screen items-center justify-center"><RefreshCw className="h-6 w-6 animate-spin text-primary" /></div>;

    const recentCases = cases.filter(c => {
        const created = new Date(c.createdAt);
        return (Date.now() - created) < 30 * 24 * 60 * 60 * 1000;
    });

    const filtered = patients.filter(p => p.name?.toLowerCase().includes(search.toLowerCase()) || p.contact?.includes(search));

    return (
        <DashboardLayout role="hospital" userName={user.displayName ?? user.email}>
            <div className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">Hospital Dashboard</h1>
                        <p className="text-muted-foreground">Patient & case management</p>
                    </div>
                    <div className="flex gap-3">
                        <Link href="/dashboard/hospital/patients/new"><Button><Plus className="mr-2 h-4 w-4" />Add Patient</Button></Link>
                        <Link href="/dashboard/hospital/cases/new"><Button variant="outline">Report Case</Button></Link>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4">
                    {[
                        { label: "Total Patients", value: patients.length, icon: Users, color: "text-blue-500" },
                        { label: "Recent Cases (30d)", value: recentCases.length, icon: FileText, color: "text-orange-500" },
                        { label: "Active Alerts", value: alerts.length, icon: AlertTriangle, color: "text-red-500" },
                    ].map(({ label, value, icon: Icon, color }) => (
                        <Card key={label}>
                            <CardContent className="flex items-center gap-4 pt-6">
                                <Icon className={`h-8 w-8 ${color}`} />
                                <div>
                                    <p className="text-2xl font-bold">{value}</p>
                                    <p className="text-xs text-muted-foreground">{label}</p>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {/* Patient Table */}
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base flex items-center gap-2"><Users className="h-4 w-4" />Patient Records</CardTitle>
                            <div className="relative w-56">
                                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                                <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patients…" className="pl-8 h-8 text-sm" />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead><tr className="border-b text-left text-muted-foreground">
                                    <th className="pb-2 font-medium">Name</th>
                                    <th className="pb-2 font-medium">Age</th>
                                    <th className="pb-2 font-medium">Gender</th>
                                    <th className="pb-2 font-medium">Contact</th>
                                    <th className="pb-2 font-medium">Pincode</th>
                                    <th className="pb-2 font-medium">Actions</th>
                                </tr></thead>
                                <tbody>
                                    {filtered.slice(0, 10).map(p => (
                                        <tr key={p.id} className="border-b last:border-0 hover:bg-muted/50">
                                            <td className="py-2 font-medium">{p.name}</td>
                                            <td className="py-2 text-muted-foreground">{p.age}</td>
                                            <td className="py-2 text-muted-foreground">{p.gender}</td>
                                            <td className="py-2 text-muted-foreground">{p.contact}</td>
                                            <td className="py-2 text-muted-foreground">{p.pincode}</td>
                                            <td className="py-2">
                                                <div className="flex gap-1">
                                                    <Link href={`/dashboard/hospital/patients/${p.id}/edit`}>
                                                        <Button variant="ghost" size="icon" className="h-7 w-7"><Edit className="h-3.5 w-3.5" /></Button>
                                                    </Link>
                                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {filtered.length === 0 && (
                                        <tr><td colSpan={6} className="py-8 text-center text-muted-foreground">No patients found. <Link href="/dashboard/hospital/patients/new"><span className="text-primary cursor-pointer hover:underline">Add first patient →</span></Link></td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>

                {/* Recent Cases */}
                <Card>
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base">Recent Cases</CardTitle>
                            <Link href="/dashboard/hospital/cases"><Button variant="ghost" size="sm">View all</Button></Link>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {recentCases.slice(0, 5).map(c => (
                                <div key={c.id} className="flex items-center gap-3 rounded-lg p-3 border hover:bg-muted/50">
                                    <div className="flex-1">
                                        <p className="text-sm font-medium">{c.disease}</p>
                                        <p className="text-xs text-muted-foreground">{c.patientAge}y · {c.symptoms?.slice(0, 50)}</p>
                                    </div>
                                    <RiskBadge level={c.riskLevel} />
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${c.status === "active" ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>{c.status}</span>
                                </div>
                            ))}
                            {recentCases.length === 0 && <p className="text-sm text-muted-foreground">No recent cases in the last 30 days.</p>}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}

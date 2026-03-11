"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RiskBadge } from "@/components/RiskBadge";
import { Input } from "@/components/ui/input";
import { AlertTriangle, Users, ClipboardList, Plus, Newspaper, RefreshCw, MapPin, Bell, Search, MessageSquare } from "lucide-react";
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

export default function AshaDashboard() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [alerts, setAlerts] = useState([]);
    const [cases, setCases] = useState([]);
    const [community, setCommunity] = useState([]);
    const [surveys, setSurveys] = useState([]);
    const [search, setSearch] = useState("");

    useEffect(() => {
        const { auth } = getFirebase();
        const unsub = onAuthStateChanged(auth, async (u) => {
            if (!u) { router.push("/login"); return; }
            const claims = (await u.getIdTokenResult()).claims;
            if (claims.role !== "asha") { router.push(`/dashboard/${claims.role ?? "citizen"}`); return; }
            setUser(u); setToken(await u.getIdToken());
        });
        return unsub;
    }, [router]);

    useEffect(() => {
        if (!token) return;
        Promise.all([
            apiFetch("/api/alerts", token),
            apiFetch("/api/cases", token),
            apiFetch("/api/users/community", token),
            apiFetch("/api/surveys", token),
        ]).then(([a, c, com, s]) => {
            setAlerts(a?.alerts?.slice(0, 5) ?? []);
            setCases(c?.cases?.slice(0, 8) ?? []);
            setCommunity(com?.community ?? []);
            setSurveys(s?.surveys?.filter(sv => sv.isActive) ?? []);
        });
    }, [token]);

    if (!user) return <div className="flex h-screen items-center justify-center"><RefreshCw className="h-6 w-6 animate-spin text-primary" /></div>;

    const filtered = community.filter(m => m.name?.toLowerCase().includes(search.toLowerCase()) || m.phone?.includes(search));

    return (
        <DashboardLayout role="asha" userName={user.displayName ?? user.email}>
            <div className="p-6 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold">ASHA Dashboard</h1>
                        <p className="text-muted-foreground">Community health management</p>
                    </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { label: "Active Alerts", value: alerts.length, icon: AlertTriangle, color: "text-red-500" },
                        { label: "Active Cases", value: cases.filter(c => c.status === "active").length, icon: AlertTriangle, color: "text-orange-500" },
                        { label: "Community Members", value: community.length, icon: Users, color: "text-blue-500" },
                        { label: "Active Surveys", value: surveys.length, icon: ClipboardList, color: "text-green-500" },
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

                {/* Quick Actions */}
                <Card>
                    <CardHeader className="pb-3"><CardTitle className="text-base">Quick Actions</CardTitle></CardHeader>
                    <CardContent className="flex flex-wrap gap-3">
                        <Link href="/dashboard/asha/surveys/new"><Button><Plus className="mr-2 h-4 w-4" />Post Survey</Button></Link>
                        <Link href="/dashboard/asha/cases/new"><Button variant="outline"><Plus className="mr-2 h-4 w-4" />Report Case</Button></Link>
                        <Link href="/dashboard/asha/articles/new"><Button variant="outline"><Newspaper className="mr-2 h-4 w-4" />Post Article</Button></Link>
                        <Link href="/dashboard/asha/notify"><Button variant="outline"><Bell className="mr-2 h-4 w-4" />Send Email</Button></Link>
                        <Link href="/dashboard/asha/sms"><Button variant="outline"><MessageSquare className="mr-2 h-4 w-4" />Send SMS</Button></Link>
                    </CardContent>
                </Card>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Active Alerts */}
                    <Card>
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-orange-500" />Active Alerts</CardTitle>
                                <Link href="/dashboard/asha/alerts"><Button variant="ghost" size="sm">View all</Button></Link>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {alerts.map(a => (
                                <div key={a.id} className="flex items-center gap-3 rounded-lg p-2 hover:bg-muted">
                                    <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">{a.title}</p>
                                        <p className="text-xs text-muted-foreground">{a.area}</p>
                                    </div>
                                    <RiskBadge level={a.riskLevel} />
                                </div>
                            ))}
                            {alerts.length === 0 && <p className="text-sm text-muted-foreground">No active alerts.</p>}
                        </CardContent>
                    </Card>

                    {/* Recent Cases */}
                    <Card>
                        <CardHeader className="pb-3">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-base">Recent Cases</CardTitle>
                                <Link href="/dashboard/asha/cases"><Button variant="ghost" size="sm">View all</Button></Link>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-2">
                            {cases.slice(0, 5).map(c => (
                                <div key={c.id} className="flex items-center gap-3 rounded-lg p-2 hover:bg-muted">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium">{c.disease}</p>
                                        <p className="text-xs text-muted-foreground">{c.area} · {c.status}</p>
                                    </div>
                                    <RiskBadge level={c.riskLevel} />
                                </div>
                            ))}
                            {cases.length === 0 && <p className="text-sm text-muted-foreground">No cases reported.</p>}
                        </CardContent>
                    </Card>
                </div>

                {/* Community Members */}
                <Card>
                    <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                            <CardTitle className="text-base flex items-center gap-2"><Users className="h-4 w-4" />Community Members</CardTitle>
                            <div className="relative w-48">
                                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                                <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search members…" className="pl-8 h-8 text-sm" />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead><tr className="border-b text-left text-muted-foreground">
                                    <th className="pb-2 font-medium">Name</th>
                                    <th className="pb-2 font-medium">Phone</th>
                                    <th className="pb-2 font-medium">Area</th>
                                    <th className="pb-2 font-medium">Email</th>
                                </tr></thead>
                                <tbody>
                                    {filtered.slice(0, 8).map(m => (
                                        <tr key={m.uid} className="border-b last:border-0 hover:bg-muted/50">
                                            <td className="py-2 font-medium">{m.name}</td>
                                            <td className="py-2 text-muted-foreground">{m.phone ?? "—"}</td>
                                            <td className="py-2 text-muted-foreground">{m.area ?? "—"}</td>
                                            <td className="py-2 text-muted-foreground text-xs">{m.email}</td>
                                        </tr>
                                    ))}
                                    {filtered.length === 0 && <tr><td colSpan={4} className="py-4 text-center text-muted-foreground">No members found.</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}

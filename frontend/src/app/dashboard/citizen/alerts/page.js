"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { RiskBadge } from "@/components/RiskBadge";
import { AlertTriangle, MapPin, Clock, RefreshCw, Search, Share2 } from "lucide-react";
import Link from "next/link";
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

export default function AlertsPage() {
    const router = useRouter();
    const [token, setToken] = useState(null);
    const [role, setRole] = useState("citizen");
    const [userName, setUserName] = useState("");
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        const { auth } = getFirebase();
        const unsub = onAuthStateChanged(auth, async (u) => {
            if (!u) { router.push("/login"); return; }
            const claims = (await u.getIdTokenResult()).claims;
            setRole(claims.role ?? "citizen");
            setUserName(u.displayName ?? u.email ?? "");
            const tk = await u.getIdToken();
            setToken(tk);
            const res = await fetch("/api/alerts", { headers: { Authorization: `Bearer ${tk}` } });
            const data = res.ok ? await res.json() : {};
            setAlerts(data.alerts ?? []);
            setLoading(false);
        });
        return unsub;
    }, [router]);

    const filtered = alerts.filter(a =>
        a.title?.toLowerCase().includes(search.toLowerCase()) ||
        a.area?.toLowerCase().includes(search.toLowerCase())
    );

    if (loading) return <div className="flex h-screen items-center justify-center"><RefreshCw className="h-6 w-6 animate-spin text-primary" /></div>;

    return (
        <DashboardLayout role={role} userName={userName}>
            <div className="p-6 space-y-6">
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold flex items-center gap-2">
                            <AlertTriangle className="h-6 w-6 text-orange-500" />Active Alerts
                        </h1>
                        <p className="text-muted-foreground">{alerts.length} alert{alerts.length !== 1 ? "s" : ""} across all areas</p>
                    </div>
                    <div className="relative w-48">
                        <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search alerts…" className="pl-8 h-9" />
                    </div>
                </div>

                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filtered.map(a => (
                        <Card key={a.id} className="hover:shadow-md transition-shadow overflow-hidden">
                            <div className={`h-1 w-full ${a.riskLevel === "HIGH" ? "bg-red-500" : a.riskLevel === "MEDIUM" ? "bg-yellow-500" : "bg-green-500"}`} />
                            <CardHeader className="pb-2">
                                <div className="flex items-start justify-between gap-2">
                                    <CardTitle className="text-sm font-semibold leading-snug">{a.title}</CardTitle>
                                    <RiskBadge level={a.riskLevel} />
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <p className="text-sm text-muted-foreground line-clamp-2">{a.description}</p>
                                <div className="space-y-1.5">
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <MapPin className="h-3.5 w-3.5" />
                                        <span>{a.area}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                        <Clock className="h-3.5 w-3.5" />
                                        <span>{a.createdAt ? new Date(a.createdAt).toLocaleString() : "Unknown"}</span>
                                    </div>
                                </div>
                                {a.advice && (
                                    <div className="rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 p-2">
                                        <p className="text-xs font-medium text-amber-800 dark:text-amber-200">⚠️ Action: {a.advice}</p>
                                    </div>
                                )}
                                <div className="flex gap-2">
                                    <Link href={`/dashboard/${role}/alerts/${a.id}`} className="flex-1">
                                        <Button variant="outline" size="sm" className="w-full">View Details</Button>
                                    </Link>
                                    <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0"
                                        onClick={() => navigator.share?.({ title: a.title, text: a.description, url: window.location.href })}>
                                        <Share2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                {filtered.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <AlertTriangle className="h-12 w-12 text-muted-foreground/30 mb-4" />
                        <p className="text-lg font-semibold">{search ? "No alerts match your search" : "No Active Alerts"}</p>
                        <p className="text-muted-foreground text-sm">{search ? "Try a different keyword." : "Your community is safe right now. ✅"}</p>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

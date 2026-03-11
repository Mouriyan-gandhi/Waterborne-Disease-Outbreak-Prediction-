"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RiskBadge } from "@/components/RiskBadge";
import { AlertTriangle, ClipboardList, Newspaper, FileText, RefreshCw, MapPin } from "lucide-react";
import { initializeApp, getApps } from "firebase/app";
import { getAuth, onAuthStateChanged } from "firebase/auth";

const firebaseConfig = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

function getFirebase() {
    const app = getApps().find(a => a.name === "client") || initializeApp(firebaseConfig, "client");
    return { auth: getAuth(app) };
}

async function apiFetch(path, token) {
    const res = await fetch(path, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) return null;
    return res.json();
}

export default function CitizenDashboard() {
    const router = useRouter();
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [alerts, setAlerts] = useState([]);
    const [surveys, setSurveys] = useState([]);
    const [articles, setArticles] = useState([]);

    useEffect(() => {
        const { auth } = getFirebase();
        const unsub = onAuthStateChanged(auth, async (u) => {
            if (!u) { router.push("/login"); return; }
            const tk = await u.getIdToken();
            const claims = (await u.getIdTokenResult()).claims;
            if (claims.role !== "citizen") { router.push(`/dashboard/${claims.role}`); return; }
            setUser(u); setToken(tk);
        });
        return unsub;
    }, [router]);

    useEffect(() => {
        if (!token) return;
        Promise.all([
            apiFetch("/api/alerts", token),
            apiFetch("/api/surveys", token),
            apiFetch("/api/articles", token),
        ]).then(([alertsData, surveysData, articlesData]) => {
            setAlerts(alertsData?.alerts?.slice(0, 5) ?? []);
            setSurveys(surveysData?.surveys?.filter(s => s.isActive)?.slice(0, 3) ?? []);
            setArticles(articlesData?.articles?.slice(0, 4) ?? []);
        });
    }, [token]);

    if (!user) return <div className="flex h-screen items-center justify-center"><RefreshCw className="h-6 w-6 animate-spin text-primary" /></div>;

    return (
        <DashboardLayout role="citizen" userName={user.displayName ?? user.email}>
            <div className="p-6 space-y-6">
                {/* Welcome */}
                <div>
                    <h1 className="text-2xl font-bold">Good {hour() < 12 ? "morning" : "afternoon"}, {user.displayName?.split(" ")[0] ?? "there"}! 👋</h1>
                    <p className="text-muted-foreground">Here's what's happening in your community</p>
                </div>

                {/* Quick actions */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {[
                        { href: "/dashboard/citizen/reports/new", label: "Report a Problem", icon: FileText, color: "bg-red-50 text-red-700 dark:bg-red-900/20" },
                        { href: "/dashboard/citizen/surveys", label: "Take a Survey", icon: ClipboardList, color: "bg-blue-50 text-blue-700 dark:bg-blue-900/20" },
                        { href: "/dashboard/citizen/alerts", label: "View Alerts", icon: AlertTriangle, color: "bg-orange-50 text-orange-700 dark:bg-orange-900/20" },
                        { href: "/dashboard/citizen/articles", label: "Read Articles", icon: Newspaper, color: "bg-green-50 text-green-700 dark:bg-green-900/20" },
                    ].map(({ href, label, icon: Icon, color }) => (
                        <Link key={href} href={href}>
                            <Card className={`cursor-pointer hover:scale-105 transition-transform border-0 ${color}`}>
                                <CardContent className="flex flex-col items-center gap-2 py-6">
                                    <Icon className="h-6 w-6" />
                                    <span className="text-sm font-medium text-center">{label}</span>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Active Alerts */}
                    <Card>
                        <CardHeader className="flex-row items-center gap-2 pb-3">
                            <AlertTriangle className="h-4 w-4 text-orange-500" />
                            <CardTitle className="text-base">Active Alerts</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {alerts.length === 0 ? (
                                <p className="text-sm text-muted-foreground">No active alerts. Your area is safe. ✅</p>
                            ) : alerts.map(a => (
                                <Link key={a.id} href={`/dashboard/citizen/alerts/${a.id}`}>
                                    <div className="flex items-start gap-3 rounded-lg p-3 hover:bg-muted transition-colors cursor-pointer">
                                        <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium truncate">{a.title}</p>
                                            <p className="text-xs text-muted-foreground">{a.area}</p>
                                        </div>
                                        <RiskBadge level={a.riskLevel} />
                                    </div>
                                </Link>
                            ))}
                        </CardContent>
                    </Card>

                    {/* Available Surveys */}
                    <Card>
                        <CardHeader className="flex-row items-center gap-2 pb-3">
                            <ClipboardList className="h-4 w-4 text-blue-500" />
                            <CardTitle className="text-base">Active Surveys</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {surveys.length === 0 ? (
                                <p className="text-sm text-muted-foreground">No active surveys right now.</p>
                            ) : surveys.map(s => (
                                <div key={s.id} className="flex items-center gap-3 rounded-lg border p-3">
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">{s.title}</p>
                                        <p className="text-xs text-muted-foreground">{s.questions?.length ?? 0} questions</p>
                                    </div>
                                    <Link href={`/dashboard/citizen/surveys/${s.id}`}>
                                        <Button size="sm" variant="outline" className="shrink-0">Take Survey</Button>
                                    </Link>
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </div>

                {/* Health Articles */}
                <Card>
                    <CardHeader className="flex-row items-center justify-between pb-3">
                        <div className="flex items-center gap-2">
                            <Newspaper className="h-4 w-4 text-green-500" />
                            <CardTitle className="text-base">Health Articles</CardTitle>
                        </div>
                        <Link href="/dashboard/citizen/articles"><Button variant="ghost" size="sm">View all</Button></Link>
                    </CardHeader>
                    <CardContent>
                        <div className="grid sm:grid-cols-2 gap-4">
                            {articles.map(a => (
                                <Link key={a.id} href={`/dashboard/citizen/articles/${a.id}`}>
                                    <div className="rounded-xl border p-4 hover:border-primary/50 hover:bg-accent/30 transition-colors cursor-pointer">
                                        <Badge variant="outline" className="text-xs mb-2">{a.category ?? "Health"}</Badge>
                                        <p className="text-sm font-semibold leading-snug">{a.title}</p>
                                        <p className="text-xs text-muted-foreground mt-1">{new Date(a.publishedAt ?? a.createdAt).toLocaleDateString()}</p>
                                    </div>
                                </Link>
                            ))}
                            {articles.length === 0 && <p className="text-sm text-muted-foreground">No articles posted yet.</p>}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}

function hour() { return new Date().getHours(); }

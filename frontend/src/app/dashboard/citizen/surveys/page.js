"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ClipboardList, Clock, RefreshCw, ArrowRight } from "lucide-react";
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

export default function SurveysPage() {
    const router = useRouter();
    const [token, setToken] = useState(null);
    const [surveys, setSurveys] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const { auth } = getFirebase();
        const unsub = onAuthStateChanged(auth, async (u) => {
            if (!u) { router.push("/login"); return; }
            const tk = await u.getIdToken();
            setToken(tk);
            const res = await fetch("/api/surveys", { headers: { Authorization: `Bearer ${tk}` } });
            const data = res.ok ? await res.json() : {};
            setSurveys(data.surveys ?? []);
            setLoading(false);
        });
        return unsub;
    }, [router]);

    const active = surveys.filter(s => s.isActive);
    const inactive = surveys.filter(s => !s.isActive);

    if (loading) return <div className="flex h-screen items-center justify-center"><RefreshCw className="h-6 w-6 animate-spin text-primary" /></div>;

    return (
        <DashboardLayout role="citizen" userName="Citizen">
            <div className="p-6 space-y-6">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2"><ClipboardList className="h-6 w-6 text-primary" />Community Surveys</h1>
                    <p className="text-muted-foreground">Help improve community health by participating in surveys</p>
                </div>

                {active.length > 0 && (
                    <div>
                        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Active Surveys</h2>
                        <div className="grid md:grid-cols-2 gap-4">
                            {active.map(s => (
                                <Card key={s.id} className="hover:border-primary/50 hover:shadow-md transition-all">
                                    <CardHeader className="pb-2">
                                        <div className="flex items-start justify-between gap-2">
                                            <CardTitle className="text-base leading-snug">{s.title}</CardTitle>
                                            <Badge className="shrink-0 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300">Active</Badge>
                                        </div>
                                        <CardDescription className="line-clamp-2">{s.description}</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                                <Clock className="h-3.5 w-3.5" />
                                                <span>{s.questions?.length ?? 0} questions</span>
                                                {s.endDate && <span>· ends {new Date(s.endDate).toLocaleDateString()}</span>}
                                            </div>
                                            <Link href={`/dashboard/citizen/surveys/${s.id}`}>
                                                <Button size="sm" className="gap-1">Take Survey <ArrowRight className="h-3.5 w-3.5" /></Button>
                                            </Link>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {inactive.length > 0 && (
                    <div>
                        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Past Surveys</h2>
                        <div className="grid md:grid-cols-2 gap-4">
                            {inactive.map(s => (
                                <Card key={s.id} className="opacity-70">
                                    <CardHeader className="pb-2">
                                        <div className="flex items-start justify-between gap-2">
                                            <CardTitle className="text-base">{s.title}</CardTitle>
                                            <Badge variant="outline" className="shrink-0">Closed</Badge>
                                        </div>
                                        <CardDescription className="line-clamp-2">{s.description}</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <p className="text-xs text-muted-foreground">{s.questions?.length ?? 0} questions · {s.responseCount ?? 0} responses</p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {surveys.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <ClipboardList className="h-12 w-12 text-muted-foreground/30 mb-4" />
                        <p className="text-lg font-semibold">No surveys yet</p>
                        <p className="text-muted-foreground text-sm">Check back later — ASHA workers will post surveys here.</p>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

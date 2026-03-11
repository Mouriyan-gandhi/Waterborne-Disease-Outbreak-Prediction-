"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Newspaper, Search, RefreshCw, Calendar, User } from "lucide-react";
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

export default function ArticlesPage() {
    const router = useRouter();
    const [token, setToken] = useState(null);
    const [role, setRole] = useState("citizen");
    const [userName, setUserName] = useState("");
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [activeTag, setActiveTag] = useState("");

    useEffect(() => {
        const { auth } = getFirebase();
        const unsub = onAuthStateChanged(auth, async (u) => {
            if (!u) { router.push("/login"); return; }
            const claims = (await u.getIdTokenResult()).claims;
            setRole(claims.role ?? "citizen");
            setUserName(u.displayName ?? u.email ?? "");
            const tk = await u.getIdToken();
            setToken(tk);
            const res = await fetch("/api/articles", { headers: { Authorization: `Bearer ${tk}` } });
            const data = res.ok ? await res.json() : {};
            setArticles(data.articles ?? []);
            setLoading(false);
        });
        return unsub;
    }, [router]);

    const allTags = [...new Set(articles.flatMap(a => a.tags ?? []))];
    const filtered = articles.filter(a => {
        const matchSearch = !search || a.title?.toLowerCase().includes(search.toLowerCase());
        const matchTag = !activeTag || a.tags?.includes(activeTag);
        return matchSearch && matchTag;
    });

    if (loading) return <div className="flex h-screen items-center justify-center"><RefreshCw className="h-6 w-6 animate-spin text-primary" /></div>;

    return (
        <DashboardLayout role={role} userName={userName}>
            <div className="p-6 space-y-6">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div>
                        <h1 className="text-2xl font-bold flex items-center gap-2"><Newspaper className="h-6 w-6 text-primary" />Health Articles</h1>
                        <p className="text-muted-foreground">Educational content from ASHA workers</p>
                    </div>
                    <div className="relative w-56">
                        <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search articles…" className="pl-8 h-9" />
                    </div>
                </div>

                {allTags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                        <button onClick={() => setActiveTag("")}
                            className={`rounded-full border px-3 py-1 text-sm transition-all ${!activeTag ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary/50"}`}>
                            All
                        </button>
                        {allTags.map(t => (
                            <button key={t} onClick={() => setActiveTag(t === activeTag ? "" : t)}
                                className={`rounded-full border px-3 py-1 text-sm transition-all ${activeTag === t ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary/50"}`}>
                                {t}
                            </button>
                        ))}
                    </div>
                )}

                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filtered.map(a => (
                        <Link key={a.id} href={`/dashboard/${role}/articles/${a.id}`}>
                            <Card className="h-full cursor-pointer hover:border-primary/50 hover:shadow-md transition-all">
                                <CardContent className="p-5 flex flex-col h-full">
                                    <div className="flex flex-wrap gap-1.5 mb-3">
                                        {(a.tags ?? [a.category]).filter(Boolean).slice(0, 2).map(t => (
                                            <Badge key={t} variant="outline" className="text-xs">{t}</Badge>
                                        ))}
                                    </div>
                                    <h3 className="font-semibold leading-snug flex-1 mb-3">{a.title}</h3>
                                    <p className="text-sm text-muted-foreground line-clamp-3 mb-4">{a.content?.slice(0, 120)}…</p>
                                    <div className="flex items-center gap-4 text-xs text-muted-foreground mt-auto pt-3 border-t">
                                        <span className="flex items-center gap-1"><User className="h-3 w-3" />{a.authorName ?? "ASHA Worker"}</span>
                                        <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />
                                            {a.publishedAt ? new Date(a.publishedAt).toLocaleDateString() : new Date(a.createdAt).toLocaleDateString()}
                                        </span>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>

                {filtered.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <Newspaper className="h-12 w-12 text-muted-foreground/30 mb-4" />
                        <p className="text-lg font-semibold">No articles found</p>
                        <p className="text-muted-foreground text-sm">Try adjusting your search or tag filter.</p>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
}

"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, AlertTriangle, ClipboardList, FileText, CheckCheck, RefreshCw } from "lucide-react";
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

const TYPE_ICON = { alert: AlertTriangle, survey: ClipboardList, case: FileText, email: Bell };
const TYPE_COLOR = { alert: "text-red-500", survey: "text-blue-500", case: "text-orange-500", email: "text-primary" };

export default function NotificationsPage() {
    const router = useRouter();
    const [token, setToken] = useState(null);
    const [role, setRole] = useState("citizen");
    const [userName, setUserName] = useState("");
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const { auth } = getFirebase();
        const unsub = onAuthStateChanged(auth, async (u) => {
            if (!u) { router.push("/login"); return; }
            const claims = (await u.getIdTokenResult()).claims;
            setRole(claims.role ?? "citizen");
            setUserName(u.displayName ?? u.email ?? "");
            const tk = await u.getIdToken();
            setToken(tk);
            const res = await fetch("/api/notifications", { headers: { Authorization: `Bearer ${tk}` } });
            const data = res.ok ? await res.json() : {};
            setNotifications(data.notifications ?? []);
            setLoading(false);
        });
        return unsub;
    }, [router]);

    async function markAllRead() {
        if (!token) return;
        await fetch("/api/notifications/read", { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ all: true }) });
        setNotifications(p => p.map(n => ({ ...n, read: true })));
    }

    if (loading) return <div className="flex h-screen items-center justify-center"><RefreshCw className="h-6 w-6 animate-spin text-primary" /></div>;

    const unread = notifications.filter(n => !n.read).length;

    return (
        <DashboardLayout role={role} userName={userName}>
            <div className="p-6 space-y-6 max-w-2xl mx-auto">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold flex items-center gap-2"><Bell className="h-6 w-6 text-primary" />Notifications</h1>
                        <p className="text-muted-foreground">{unread} unread notification{unread !== 1 ? "s" : ""}</p>
                    </div>
                    {unread > 0 && (
                        <Button variant="outline" size="sm" onClick={markAllRead} className="gap-2">
                            <CheckCheck className="h-4 w-4" />Mark all read
                        </Button>
                    )}
                </div>

                <div className="space-y-2">
                    {notifications.map(n => {
                        const Icon = TYPE_ICON[n.type] ?? Bell;
                        const iconColor = TYPE_COLOR[n.type] ?? "text-primary";
                        return (
                            <div key={n.id} className={`flex items-start gap-4 rounded-xl border p-4 transition-all hover:shadow-sm ${!n.read ? "bg-primary/5 border-primary/20" : "bg-card"}`}>
                                <div className={`mt-0.5 rounded-full p-2 ${!n.read ? "bg-primary/10" : "bg-muted"}`}>
                                    <Icon className={`h-4 w-4 ${iconColor}`} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className={`text-sm font-medium ${!n.read ? "text-foreground" : "text-muted-foreground"}`}>{n.title}</p>
                                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.message}</p>
                                    <p className="text-xs text-muted-foreground/60 mt-1">
                                        {n.sentAt ? new Date(n.sentAt).toLocaleString() : ""}
                                    </p>
                                </div>
                                {!n.read && <div className="mt-2 h-2 w-2 rounded-full bg-primary shrink-0" />}
                            </div>
                        );
                    })}
                    {notifications.length === 0 && (
                        <div className="flex flex-col items-center justify-center py-20 text-center">
                            <Bell className="h-12 w-12 text-muted-foreground/30 mb-4" />
                            <p className="text-lg font-semibold">All caught up!</p>
                            <p className="text-muted-foreground text-sm">No notifications yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
}

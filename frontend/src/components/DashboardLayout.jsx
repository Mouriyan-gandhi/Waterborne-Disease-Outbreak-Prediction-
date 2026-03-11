"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ChatBot } from "@/components/ChatBot";
import {
    Activity, Bell, Home, Users, FileText, ClipboardList, Newspaper,
    Settings, LogOut, Menu, X, AlertTriangle, Stethoscope, Building2
} from "lucide-react";

const NAV = {
    citizen: [
        { href: "/dashboard/citizen", label: "Dashboard", icon: Home },
        { href: "/dashboard/citizen/alerts", label: "Alerts", icon: AlertTriangle },
        { href: "/dashboard/citizen/surveys", label: "Surveys", icon: ClipboardList },
        { href: "/dashboard/citizen/articles", label: "Articles", icon: Newspaper },
        { href: "/dashboard/citizen/reports", label: "My Reports", icon: FileText },
        { href: "/dashboard/citizen/profile", label: "Profile", icon: Settings },
    ],
    asha: [
        { href: "/dashboard/asha", label: "Dashboard", icon: Home },
        { href: "/dashboard/asha/community", label: "Community", icon: Users },
        { href: "/dashboard/asha/cases", label: "Cases", icon: Stethoscope },
        { href: "/dashboard/asha/surveys", label: "Surveys", icon: ClipboardList },
        { href: "/dashboard/asha/articles", label: "Articles", icon: Newspaper },
        { href: "/dashboard/asha/notify", label: "Send Email", icon: Bell },
        { href: "/dashboard/asha/profile", label: "Profile", icon: Settings },
    ],
    hospital: [
        { href: "/dashboard/hospital", label: "Dashboard", icon: Home },
        { href: "/dashboard/hospital/patients", label: "Patients", icon: Users },
        { href: "/dashboard/hospital/cases", label: "Cases", icon: Stethoscope },
        { href: "/dashboard/hospital/profile", label: "Profile", icon: Settings },
    ],
};

export function DashboardLayout({ children, role, userName }) {
    const pathname = usePathname();
    const router = useRouter();
    const [open, setOpen] = useState(false);
    const navItems = NAV[role] ?? NAV.citizen;
    const RoleIcon = role === "hospital" ? Building2 : role === "asha" ? Stethoscope : Users;

    async function logout() {
        const { getAuth, signOut } = await import("firebase/auth");
        const { initializeApp, getApps } = await import("firebase/app");
        const cfg = {
            apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
            authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
            projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        };
        const app = getApps().length ? getApps()[0] : initializeApp(cfg, "client");
        await signOut(getAuth(app));
        router.push("/login");
    }

    const Sidebar = () => (
        <div className="sidebar flex h-full w-64 flex-col">
            {/* Logo */}
            <div className="flex items-center gap-3 border-b border-sidebar-border px-6 py-5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <Activity className="h-5 w-5" />
                </div>
                <div>
                    <p className="font-bold text-sm text-sidebar-foreground">Astrax Health</p>
                    <p className="text-xs text-primary capitalize">{role}</p>
                </div>
            </div>

            {/* Nav */}
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
                {navItems.map(({ href, label, icon: Icon }) => {
                    const active = pathname === href;
                    return (
                        <Link key={href} href={href} onClick={() => setOpen(false)}
                            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${active ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"}`}>
                            <Icon className="h-4 w-4 shrink-0" />
                            {label}
                        </Link>
                    );
                })}
            </nav>

            {/* User */}
            <div className="border-t border-sidebar-border p-4">
                <div className="flex items-center gap-3 mb-3">
                    <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                            {userName?.slice(0, 2).toUpperCase() ?? "U"}
                        </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-sidebar-foreground truncate">{userName ?? "User"}</p>
                        <p className="text-xs text-sidebar-foreground/50 capitalize">{role}</p>
                    </div>
                </div>
                <Button variant="ghost" size="sm" onClick={logout} className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50">
                    <LogOut className="mr-2 h-4 w-4" /> Sign Out
                </Button>
            </div>
        </div>
    );

    return (
        <div className="flex h-screen overflow-hidden bg-background">
            {/* Desktop sidebar */}
            <aside className="hidden md:flex flex-col w-64 shrink-0 border-r border-sidebar-border">
                <Sidebar />
            </aside>

            {/* Mobile sidebar */}
            {open && (
                <div className="fixed inset-0 z-50 flex md:hidden">
                    <div className="flex w-64 flex-col"><Sidebar /></div>
                    <div className="flex-1 bg-black/50" onClick={() => setOpen(false)} />
                </div>
            )}

            {/* Main */}
            <div className="flex flex-1 flex-col overflow-hidden">
                {/* Top bar */}
                <header className="flex h-14 items-center gap-3 border-b px-4 bg-card">
                    <button className="md:hidden" onClick={() => setOpen(true)}>
                        <Menu className="h-5 w-5" />
                    </button>
                    <div className="flex-1" />
                    <Link href={`/dashboard/${role}/notifications`}>
                        <button className="relative rounded-lg p-2 hover:bg-muted">
                            <Bell className="h-5 w-5" />
                            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary" />
                        </button>
                    </Link>
                    <Avatar className="h-8 w-8 cursor-pointer">
                        <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                            {userName?.slice(0, 2).toUpperCase() ?? "U"}
                        </AvatarFallback>
                    </Avatar>
                </header>

                {/* Page content */}
                <main className="flex-1 overflow-y-auto">
                    {children}
                </main>
            </div>

            <ChatBot />
        </div>
    );
}

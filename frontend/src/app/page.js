import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Activity, Shield, AlertTriangle, Users, Cpu, ArrowRight, DropletIcon, Heart, TrendingUp } from "lucide-react";

const RISK_DATA = [
  { location: "Guwahati, 781001", risk: "HIGH", date: "10 Mar 2026", factor: "Water Contamination" },
  { location: "Koramangala, 560034", risk: "MEDIUM", date: "10 Mar 2026", factor: "Rainfall Spike" },
  { location: "Dispur, 781005", risk: "LOW", date: "9 Mar 2026", factor: "Sensor Normal" },
];

const ARTICLES = [
  { id: 1, title: "How to detect water-borne diseases early", date: "9 Mar 2026", tag: "Prevention" },
  { id: 2, title: "IoT sensors help predict cholera outbreaks", date: "8 Mar 2026", tag: "Technology" },
  { id: 3, title: "Community reporting saves lives in rural India", date: "7 Mar 2026", tag: "Community" },
];

const RISK_COLORS = { HIGH: "risk-high", MEDIUM: "risk-medium", LOW: "risk-low" };

export const metadata = {
  title: "Astrax Health – Smart Community Health Surveillance",
};

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Activity className="h-4 w-4" />
            </div>
            <span className="font-bold text-lg">Astrax Health</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <a href="#about" className="text-muted-foreground hover:text-foreground transition-colors">About</a>
            <a href="#predictions" className="text-muted-foreground hover:text-foreground transition-colors">Predictions</a>
            <a href="#news" className="text-muted-foreground hover:text-foreground transition-colors">News</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/login"><Button variant="ghost" size="sm">Login</Button></Link>
            <Link href="/signup"><Button size="sm">Sign Up</Button></Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-accent/20 py-20 md:py-32">
          <div className="absolute inset-0 bg-grid-pattern opacity-5" />
          <div className="relative mx-auto max-w-7xl px-6 text-center">
            <Badge variant="outline" className="mb-6 gap-2 px-4 py-1.5 text-sm">
              <Shield className="h-3.5 w-3.5 text-primary" />
              AI-Powered Community Health Protection
            </Badge>
            <h1 className="mb-6 text-4xl font-extrabold tracking-tight md:text-6xl lg:text-7xl">
              Smart Community<br />
              <span className="bg-gradient-to-r from-primary to-emerald-400 bg-clip-text text-transparent">Health Surveillance</span>
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground md:text-xl">
              AI-powered early warning system using IoT water sensors and community reporting to detect and prevent water-borne diseases before they spread.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/signup">
                <Button size="lg" className="gap-2 px-8">Get Started <ArrowRight className="h-4 w-4" /></Button>
              </Link>
              <a href="#about">
                <Button size="lg" variant="outline" className="px-8">Learn More</Button>
              </a>
            </div>

            {/* Feature pills */}
            <div className="mt-16 flex flex-wrap justify-center gap-3">
              {[
                { icon: Cpu, text: "Real-time IoT Sensors" },
                { icon: TrendingUp, text: "AI Risk Predictions" },
                { icon: Users, text: "Community Reporting" },
                { icon: AlertTriangle, text: "Instant Alerts" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 rounded-full border bg-card px-4 py-2 text-sm shadow-sm">
                  <Icon className="h-4 w-4 text-primary" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Latest Predictions */}
        <section id="predictions" className="py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-10 text-center">
              <h2 className="text-3xl font-bold">Latest AI Predictions</h2>
              <p className="mt-2 text-muted-foreground">Real-time risk assessments for your area</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {RISK_DATA.map(({ location, risk, date, factor }) => (
                <Card key={location} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className={`h-1.5 w-full ${risk === "HIGH" ? "bg-red-500" : risk === "MEDIUM" ? "bg-yellow-500" : "bg-green-500"}`} />
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <p className="font-semibold">{location}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{date}</p>
                      </div>
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${RISK_COLORS[risk]}`}>{risk}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <DropletIcon className="h-4 w-4 text-primary" />
                      <span className="text-sm">{factor}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* News & Articles */}
        <section id="news" className="bg-muted/30 py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-10 text-center">
              <h2 className="text-3xl font-bold">Health Advisories</h2>
              <p className="mt-2 text-muted-foreground">Stay informed with the latest health news</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {ARTICLES.map(a => (
                <Link key={a.id} href="/login">
                  <Card className="h-full cursor-pointer hover:border-primary/50 hover:shadow-md transition-all">
                    <CardContent className="p-6 flex flex-col">
                      <Badge variant="outline" className="w-fit mb-3">{a.tag}</Badge>
                      <p className="font-semibold flex-1 leading-snug">{a.title}</p>
                      <p className="text-xs text-muted-foreground mt-4">{a.date}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* About */}
        <section id="about" className="py-20">
          <div className="mx-auto max-w-4xl px-6 text-center">
            <Heart className="h-10 w-10 text-primary mx-auto mb-4" />
            <h2 className="text-3xl font-bold mb-4">About Sanjeevani</h2>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8">
              Astrax Health (Project Sanjeevani) is a community-driven smart health surveillance platform that combines IoT water quality sensors, AI-powered disease prediction, and real-time community reporting. Our mission is to detect and prevent water-borne disease outbreaks in India before they affect thousands of lives.
            </p>
            <div className="grid grid-cols-3 gap-8 mt-12">
              {[
                { val: "50+", label: "IoT Sensors" },
                { val: "10K+", label: "Citizens Protected" },
                { val: "98%", label: "Prediction Accuracy" },
              ].map(({ val, label }) => (
                <div key={label}>
                  <p className="text-4xl font-extrabold text-primary">{val}</p>
                  <p className="text-muted-foreground mt-1">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-primary py-20 text-primary-foreground">
          <div className="mx-auto max-w-4xl px-6 text-center">
            <h2 className="text-3xl font-bold mb-4">Protect your community today</h2>
            <p className="text-primary-foreground/80 mb-8">Join citizens, ASHA workers, and hospitals on the platform</p>
            <Link href="/signup">
              <Button size="lg" variant="secondary" className="gap-2 px-8">
                Get Started Free <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t py-8 bg-card">
        <div className="mx-auto max-w-7xl px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" />
            <span className="font-medium">Astrax Health</span>
            <span>· Smart Community Health Surveillance</span>
          </div>
          <div className="flex gap-6">
            <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-foreground transition-colors">Terms of Use</a>
            <a href="mailto:support@astrax.health" className="hover:text-foreground transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

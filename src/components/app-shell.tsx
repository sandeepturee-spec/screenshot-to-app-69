import { Link, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  MessageCircle,
  Mic,
  ListTodo,
  BriefcaseBusiness,
  BookOpen,
  Settings,
  ShieldCheck,
  ArrowUpRight,
} from "lucide-react";
import type { ReactNode } from "react";
import portrait from "@/assets/badal_portrait.jpg.asset.json";
const navigation = [
  { to: "/", label: "डैशबोर्ड", en: "Dashboard", icon: LayoutDashboard },
  { to: "/chat", label: "रिया से बातचीत", en: "AI Chat", icon: MessageCircle },
  { to: "/voice", label: "वॉइस असिस्टेंट", en: "Voice Assistant", icon: Mic },
  { to: "/tasks", label: "मेरे काम", en: "Personal Manager", icon: ListTodo },
  { to: "/brand", label: "BK ब्रांड मैनेजर", en: "Brand Manager", icon: BriefcaseBusiness },
  { to: "/learn", label: "लर्निंग सेंटर", en: "Learning Center", icon: BookOpen },
  { to: "/settings", label: "सेटिंग्स", en: "Settings", icon: Settings },
] as const;
export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const current = navigation.find((n) => (n.to === "/" ? path === "/" : path.startsWith(n.to)));
  return (
    <div className="app-frame">
      <div className="photo-backdrop" aria-hidden="true">
        <img src={portrait.url} alt="" />
      </div>
      <aside className="side-nav">
        <Link to="/" className="flex items-center gap-3">
          <span className="brand-mark">R</span>
          <span>
            <strong className="text-lg">
              BK RIYA<span className="text-primary">.</span>
            </strong>
            <span className="mt-1 block text-[9px] text-muted-foreground">
              YOUR PERSONAL AI COMPANION
            </span>
          </span>
        </Link>
        <div className="ambient-line mt-7" />
        <p className="eyebrow mb-4 mt-8">आपकी दुनिया</p>
        <nav>
          {navigation.map((n) => (
            <Link key={n.to} to={n.to} className={`nav-item ${n === current ? "active" : ""}`}>
              <n.icon />
              <span>{n.label}</span>
            </Link>
          ))}
        </nav>
        <div className="mt-auto">
          <div className="flex items-center gap-2 py-5 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-success" /> आपका निजी AI स्पेस
          </div>
          <Link to="/settings" className="flex items-center gap-3 border-t border-border pt-5">
            <span className="grid size-10 place-items-center rounded-full bg-accent text-sm text-accent-foreground">
              MB
            </span>
            <span className="flex-1">
              <strong className="text-xs">Mr Badal</strong>
              <span className="block text-[10px] text-muted-foreground">BK Group</span>
            </span>
            <Settings className="size-4 text-muted-foreground" />
          </Link>
        </div>
      </aside>
      <div className="main-area">
        <header className="topbar">
          <div>
            <Link to="/" className="text-lg font-bold md:hidden">
              BK RIYA<span className="text-primary">.</span>
            </Link>
            <div className="hidden items-center gap-2 text-xs text-muted-foreground md:flex">
              आपकी दुनिया <span className="text-border">/</span>
              <span className="text-foreground">{current?.en ?? "BK RIYA"}</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-[10px] text-muted-foreground">
              <span className="status-dot" /> AI साथी
            </span>
            <Link
              to="/auth"
              title="निजी खाता"
              className="grid size-8 place-items-center rounded-full bg-secondary text-xs"
            >
              MB
              <ArrowUpRight className="sr-only" />
            </Link>
          </div>
        </header>
        <main className="page-body">{children}</main>
      </div>
      <nav className="mobile-nav">
        {[navigation[0], navigation[1], navigation[2], navigation[3], navigation[6]].map((n) => (
          <Link key={n.to} to={n.to} className={n === current ? "active" : ""}>
            <n.icon />
            <span>{n.to === "/chat" ? "बातचीत" : n.to === "/voice" ? "आवाज़" : n.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}

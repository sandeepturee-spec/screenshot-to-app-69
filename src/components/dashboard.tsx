import { Link } from "@tanstack/react-router";
import {
  Mic,
  MessageCircle,
  ArrowUpRight,
  ArrowRight,
  ListTodo,
  BriefcaseBusiness,
  BookOpen,
  Target,
  ShieldCheck,
  Plus,
  CheckCircle2,
  Clock3,
  HeartHandshake,
} from "lucide-react";
import { RiyaOrb } from "./riya-orb";
import { Button } from "./ui/button";
import { useWorkspace } from "@/lib/workspace";
const cards = [
  {
    title: "मेरे काम",
    sub: "छोटे कदम, बड़े सपने",
    to: "/tasks",
    icon: ListTodo,
    color: "text-primary",
  },
  {
    title: "BK ब्रांड मैनेजर",
    sub: "आपके बिज़नेस का अगला कदम",
    to: "/brand",
    icon: BriefcaseBusiness,
    color: "text-cyan",
  },
  {
    title: "लर्निंग सेंटर",
    sub: "हर दिन कुछ नया सीखें",
    to: "/learn",
    icon: BookOpen,
    color: "text-amber",
  },
  {
    title: "आज के लक्ष्य",
    sub: "खुद का बेहतर संस्करण",
    to: "/tasks",
    icon: Target,
    color: "text-success",
  },
] as const;
export function Dashboard() {
  const { items, user } = useWorkspace();
  const tasks = items.filter((i) => i.kind === "task");
  const done = tasks.filter((i) => i.status === "Completed");
  const percent = tasks.length ? Math.round((done.length / tasks.length) * 100) : 0;
  return (
    <>
      <div className="mb-5 flex items-start justify-between">
        <div>
          <p className="mb-2 flex items-center gap-2 text-[10px] text-primary">
            <HeartHandshake className="size-3.5" /> आपका अपना AI साथी
          </p>
          <h1 className="text-2xl md:text-3xl">
            Hello, Mr Badal <span className="text-primary">✦</span>
          </h1>
          <p className="mt-2 text-xs text-muted-foreground">
            एक नया दिन। नए सपने। और मैं आपके साथ।
          </p>
        </div>
        <span className="hidden pt-2 text-[11px] text-muted-foreground sm:block">
          BK Group · Personal workspace
        </span>
      </div>
      <div className="dashboard-columns">
        <div className="min-w-0">
          <section className="dashboard-welcome mb-8 text-center">
            <RiyaOrb />
            <div className="mx-auto mb-5 mt-3 flex w-fit items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3 py-1.5 text-[9px] text-accent-foreground">
              <span className="size-1.5 rounded-full bg-primary" /> BK RIYA · आपकी AI साथी
            </div>
            <h2 className="text-xl md:text-2xl">मैं रिया हूँ। आज क्या करें?</h2>
            <p className="mx-auto mt-3 max-w-md text-xs leading-6 text-muted-foreground">
              Hello Mr Badal, Main BK Riya hoon.
              <br />
              Aaj main aapki kya madad kar sakti hoon?
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Button asChild variant="neon" size="lg" className="h-12 px-5">
                <Link to="/voice">
                  <Mic /> मुझसे बात करें
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 px-5">
                <Link to="/chat">
                  <MessageCircle /> चैट शुरू करें
                </Link>
              </Button>
            </div>
            <p className="mt-4 flex items-center justify-center gap-1.5 text-[9px] text-muted-foreground">
              <ShieldCheck className="size-3" /> आपका साथ, आपके नियंत्रण में
            </p>
          </section>
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm">आपके लिए, सब एक जगह</h2>
              <span className="text-[10px] text-muted-foreground">YOUR EVERYDAY SPACE</span>
            </div>
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {cards.map((c) => (
                <Link to={c.to} key={c.title} className="feature-card">
                  <div className="flex items-center justify-between">
                    <span className={`feature-icon ${c.color}`}>
                      <c.icon className="size-5" />
                    </span>
                    <ArrowUpRight className="size-3.5 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-xs">{c.title}</h3>
                    <p className="mt-2 text-[10px] leading-4 text-muted-foreground">{c.sub}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
          <section className="mt-8">
            <div className="flex items-center justify-between">
              <h2 className="text-sm">आज की प्राथमिकताएँ</h2>
              <Link to="/tasks" className="flex items-center gap-1 text-[10px] text-primary">
                सभी देखें <ArrowRight className="size-3" />
              </Link>
            </div>
            {tasks.length ? (
              tasks.slice(0, 3).map((t) => (
                <div className="line-item flex items-center gap-3" key={t.id}>
                  {t.status === "Completed" ? (
                    <CheckCircle2 className="size-4 text-success" />
                  ) : (
                    <span className="size-4 rounded border border-border" />
                  )}
                  <span className="flex-1 text-xs">{t.title}</span>
                  <span className="text-[10px] text-muted-foreground">{t.status}</span>
                </div>
              ))
            ) : (
              <Link
                to="/tasks"
                className="line-item flex items-center gap-3 text-xs text-muted-foreground"
              >
                <Plus className="size-4 text-primary" /> अपना पहला काम जोड़ें{" "}
                <ArrowUpRight className="ml-auto size-4" />
              </Link>
            )}
          </section>
        </div>
        <aside className="dashboard-rail">
          <p className="eyebrow mb-5">आज का फोकस</p>
          <div className="flex items-center gap-2">
            <Target className="size-4 text-primary" />
            <h2 className="text-sm">थोड़ा बेहतर, हर दिन</h2>
          </div>
          <p className="mb-7 mt-3 text-[11px] leading-6 text-muted-foreground">
            “बड़ी शुरुआत ज़रूरी नहीं,
            <br />
            लेकिन शुरुआत ज़रूरी है।”
          </p>
          <div className="mb-3 flex items-end justify-between">
            <span className="text-xs text-muted-foreground">आपकी प्रगति</span>
            <strong className="text-xl">
              {percent}
              <span className="text-xs text-muted-foreground">%</span>
            </strong>
          </div>
          <progress value={percent} max={100} className="h-1.5 w-full accent-primary" />
          <p className="mt-3 text-[10px] text-muted-foreground">
            {done.length} / {tasks.length} काम पूरे
          </p>
          <div className="my-7 border-t border-border" />
          <h2 className="mb-4 text-xs">एक कदम आगे</h2>
          {[
            {
              icon: MessageCircle,
              title: "मन की बात करें",
              text: "मैं सुनने के लिए यहाँ हूँ",
              to: "/chat",
            },
            {
              icon: BookOpen,
              title: "आज कुछ नया सीखें",
              text: "सरल हिंदी में, अपनी गति से",
              to: "/learn",
            },
            {
              icon: BriefcaseBusiness,
              title: "एक बिज़नेस आइडिया",
              text: "BK Brand को आगे बढ़ाएँ",
              to: "/brand",
            },
          ].map((c) => (
            <Link key={c.title} to={c.to} className="mb-6 flex items-start gap-3">
              <c.icon className="mt-1 size-4 text-muted-foreground" />
              <div>
                <h3 className="text-[11px]">{c.title}</h3>
                <p className="mt-1.5 text-[10px] text-muted-foreground">{c.text}</p>
              </div>
            </Link>
          ))}
          <div className="mt-8 border-t border-border pt-5">
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <Clock3 className="size-3" /> अपनी गति से, अपने तरीके से
            </div>
            <p className="mt-4 text-[10px] leading-5 text-muted-foreground">
              {user
                ? "आपके निजी काम सुरक्षित खाते में हैं।"
                : "काम और पसंद बचाने के लिए अपना निजी खाता जोड़ें।"}
            </p>
            <Link
              to="/auth"
              className="mt-3 inline-flex items-center gap-1 text-[10px] text-primary"
            >
              {user ? "मेरा खाता" : "खाता जोड़ें"} <ArrowUpRight className="size-3" />
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}

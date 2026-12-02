import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import {
  BookOpen,
  ArrowRight,
  Code2,
  Languages,
  Brain,
  Smartphone,
  BriefcaseBusiness,
  TrendingUp,
  MessagesSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/section-heading";
import { createThread } from "@/lib/chat-storage";
import { pageHead } from "@/lib/page-head";
export const Route = createFileRoute("/learn")({
  head: () =>
    pageHead(
      "लर्निंग सेंटर",
      "अंग्रेज़ी, AI, प्रोग्रामिंग और बिज़नेस — रिया के साथ एक अध्याय एक बार सरल हिंदी में सीखें।",
    ),
  component: Learning,
});
const modules = [
  {
    name: "English",
    hi: "अंग्रेज़ी",
    icon: Languages,
    chapters: ["अपना परिचय", "रोज़मर्रा की बातचीत", "काल और वाक्य"],
  },
  {
    name: "Artificial Intelligence",
    hi: "आर्टिफिशियल इंटेलिजेंस",
    icon: Brain,
    chapters: ["AI क्या है?", "मॉडल कैसे सीखते हैं?", "अच्छे प्रॉम्प्ट"],
  },
  {
    name: "Programming",
    hi: "प्रोग्रामिंग",
    icon: Code2,
    chapters: ["वेरिएबल और डेटा", "शर्तें और लूप", "फ़ंक्शन"],
  },
  {
    name: "App Development",
    hi: "ऐप डेवलपमेंट",
    icon: Smartphone,
    chapters: ["ऐप की योजना", "स्क्रीन और नेविगेशन", "डेटा और सुरक्षा"],
  },
  {
    name: "Business",
    hi: "बिज़नेस",
    icon: BriefcaseBusiness,
    chapters: ["ग्राहक की समस्या", "प्रोडक्ट और मूल्य", "मार्केटिंग योजना"],
  },
  {
    name: "Trading Education",
    hi: "ट्रेडिंग शिक्षा",
    icon: TrendingUp,
    chapters: ["मार्केट की बुनियाद", "जोखिम प्रबंधन", "पेपर ट्रेडिंग"],
  },
  {
    name: "Communication Skills",
    hi: "कम्युनिकेशन",
    icon: MessagesSquare,
    chapters: ["ध्यान से सुनना", "स्पष्ट बोलना", "आत्मविश्वास"],
  },
];
function Learning() {
  const [selected, setSelected] = useState<number | null>(null);
  const navigate = useNavigate();
  const module = selected === null ? undefined : modules[selected];
  async function lesson(name: string, chapter: string) {
    const t = createThread(`${name} · ${chapter}`);
    await navigate({
      to: "/chat/$threadId",
      params: { threadId: t.id },
      search: {
        prompt: `मुझे ${name} का केवल एक अध्याय “${chapter}” सरल हिंदी में सिखाओ। छोटे उदाहरण और अंत में एक अभ्यास दो। अगला अध्याय अभी शुरू मत करना।`,
      },
    });
  }
  return (
    <>
      <SectionHeading title="हर दिन, थोड़ा नया।" subtitle="रिया के साथ अपनी गति से सीखें।" />
      {module ? (
        <>
          <Button variant="ghost" className="mb-6" onClick={() => setSelected(null)}>
            ← सभी विषय
          </Button>
          <h2 className="mb-5 text-xl">{module.hi}</h2>
          {module.chapters.map((chapter, i) => (
            <div className="line-item flex items-center gap-4" key={chapter}>
              <span className="grid size-10 place-items-center rounded-md bg-accent text-sm text-accent-foreground">
                0{i + 1}
              </span>
              <h3 className="flex-1 text-sm">{chapter}</h3>
              <Button variant="outline" onClick={() => void lesson(module.name, chapter)}>
                <BookOpen /> सीखें
              </Button>
            </div>
          ))}
        </>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {modules.map((m, i) => (
            <div className="feature-card" key={m.name}>
              <span className={`feature-icon ${i % 2 ? "text-cyan" : "text-primary"}`}>
                <m.icon className="size-5" />
              </span>
              <h2 className="text-base">{m.hi}</h2>
              <p className="text-xs text-muted-foreground">{m.chapters.length} शुरुआती अध्याय</p>
              <Button
                variant="ghost"
                className="justify-between px-0"
                onClick={() => setSelected(i)}
              >
                विषय खोलें <ArrowRight />
              </Button>
            </div>
          ))}
        </div>
      )}
      <p className="mt-8 text-[11px] text-muted-foreground">
        ट्रेडिंग अध्याय केवल शिक्षा के लिए हैं। निवेश सलाह या मुनाफ़े की गारंटी नहीं।
      </p>
    </>
  );
}

import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Download, Smartphone, Mic, Volume2, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/page-head";
import { speakOnDevice } from "@/lib/device-speech";

export const Route = createFileRoute("/install")({
  head: () =>
    pageHead(
      "Android पर इंस्टॉल करें",
      "Vivo Y19 5G पर BK RIYA को Chrome से इंस्टॉल करें; ऑफलाइन सीमा और माइक्रोफ़ोन अनुमति की जानकारी।",
    ),
  component: InstallPage,
});

type InstallPrompt = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
};
function InstallPage() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    const capture = (event: Event) => {
      event.preventDefault();
      if ("prompt" in event && "userChoice" in event) setPrompt(event as InstallPrompt);
    };
    const complete = () => {
      setInstalled(true);
      setPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", complete);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", complete);
      window.speechSynthesis?.cancel();
    };
  }, []);
  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-8 flex items-center gap-4">
        <img
          src="/icons/riya-192.png"
          alt="BK RIYA ऐप आइकन"
          width="72"
          height="72"
          className="shrink-0 rounded-lg"
        />
        <div>
          <h1 className="text-2xl">BK RIYA</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            <Smartphone className="mr-1 inline size-4" /> Vivo Y19 5G · Android Chrome
          </p>
        </div>
      </div>
      {installed ? (
        <p role="status" className="mb-6 text-success">
          BK RIYA होम स्क्रीन से खुला है।
        </p>
      ) : (
        <Button
          variant="neon"
          className="mb-6"
          onClick={async () => {
            if (!prompt) {
              setMessage("Chrome का ⋮ मेनू खोलें और “Install app” या “Add to Home screen” चुनें।");
              return;
            }
            await prompt.prompt();
            const choice = await prompt.userChoice;
            setPrompt(null);
            setMessage(
              choice.outcome === "accepted"
                ? "इंस्टॉलेशन स्वीकार हुआ; Chrome पूरा होने पर आइकन जोड़ेगा।"
                : "इंस्टॉलेशन रद्द किया गया।",
            );
          }}
        >
          <Download /> फ़ोन पर इंस्टॉल करें
        </Button>
      )}
      {message && (
        <p role="status" className="mb-6 text-sm text-muted-foreground">
          {message}
        </p>
      )}
      <section className="border-t border-border py-6">
        <h2 className="mb-4 text-lg">Chrome से इंस्टॉलेशन</h2>
        <ol className="list-decimal space-y-4 pl-5 text-sm leading-7 text-muted-foreground">
          <li>
            Chrome अपडेट करें और{" "}
            <a
              className="break-all text-primary underline"
              href="https://screenshot-to-app-69.lovable.app/install"
            >
              screenshot-to-app-69.lovable.app
            </a>{" "}
            खोलें।
          </li>
          <li>
            ऊपर ⋮ मेनू → “Install app” या “Add to Home screen” → “Install” चुनें। नाम BK RIYA रखें।
          </li>
          <li>
            होम स्क्रीन का BK RIYA आइकन दबाएँ। शुरुआत में Chrome आइकन और BK RIYA नाम वाली स्क्रीन
            दिखा सकता है।
          </li>
          <li>
            अपने निजी खाते में लॉगिन करें। इंस्टॉल किए ऐप और Chrome में इतिहास का साझा होना फ़ोन पर
            निर्भर है; Chrome का डेटा न मिटाएँ।
          </li>
          <li>
            इंटरनेट रहते मुख्य स्क्रीन एक बार खोलें, फिर ऐप दोबारा खोलें। उसके बाद इंटरनेट बंद करके
            मुख्य स्क्रीन जाँचें।
          </li>
        </ol>
      </section>
      <section className="border-t border-border py-6">
        <h2 className="mb-3 text-lg">ऑफलाइन में क्या रहेगा?</h2>
        <p className="text-sm leading-7 text-muted-foreground">
          पहले खुले मुख्य पन्ने, इंस्टॉलेशन गाइड और लर्निंग सेंटर उपलब्ध रह सकते हैं। अन्य पन्नों पर
          ऑफलाइन संदेश मिलेगा। नई AI बातचीत, वॉइस कॉल, लॉगिन और निजी कामों को पढ़ना या बदलना इंटरनेट
          माँगते हैं। निजी खाते के जवाब ऑफलाइन कॉपी में नहीं रखे जाते।
        </p>
      </section>
      <section className="border-t border-border py-6">
        <h2 className="mb-3 text-lg">माइक्रोफ़ोन और आवाज़</h2>
        <p className="text-sm leading-7 text-muted-foreground">
          “बातचीत शुरू करें” दबाने पर माइक्रोफ़ोन की अनुमति दें। अनुमति बंद हो तो Vivo की Settings →
          Apps → Chrome → Permissions → Microphone और Chrome की Site settings → Microphone जाँचें।
          मीडिया आवाज़ बढ़ाएँ और ब्लूटूथ ईयरफ़ोन का चुनाव जाँचें।
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link to="/voice">
              <Mic /> रिया से बात करें
            </Link>
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              if (speaking) {
                window.speechSynthesis?.cancel();
                setSpeaking(false);
                return;
              }
              setSpeaking(true);
              speakOnDevice(
                "नमस्ते! मैं BK Riya हूँ। यह आपके फ़ोन की आवाज़ की जाँच है।",
                () => {
                  setSpeaking(false);
                  setMessage("फ़ोन की आवाज़ नहीं चली। मीडिया आवाज़ और Chrome की अनुमति जाँचें।");
                },
                () => setSpeaking(false),
              );
            }}
          >
            {speaking ? <Square /> : <Volume2 />}{" "}
            {speaking ? "आवाज़ रोकें" : "फ़ोन की आवाज़ जाँचें"}
          </Button>
        </div>
        <p className="mt-4 text-xs leading-6 text-muted-foreground">
          यह फ़ोन की text-to-speech जाँच है, रिया की Live कॉल नहीं। हिंदी आवाज़ उपलब्धता फ़ोन पर
          निर्भर है। कॉल में आवाज़ न चले तो “रिया की आवाज़ सुनें” दबाएँ। नेटवर्क न जुड़े तो VPN बंद
          करके मोबाइल डेटा या दूसरे Wi-Fi पर स्पष्ट रूप से फिर कोशिश करें।
        </p>
      </section>
      <p className="border-t border-border py-6 text-xs leading-6 text-muted-foreground">
        यह इंस्टॉल होने वाला वेब ऐप है, APK नहीं। ऑफलाइन सुविधा केवल प्रकाशित ऐप में है; संपादन वाली
        झलक में नहीं। Chrome के अनुसार शुरुआती स्क्रीन और इंस्टॉल मेनू अलग दिख सकते हैं।
      </p>
    </div>
  );
}

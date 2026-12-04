export function speakOnDevice(text: string, onError: () => void, onEnd: () => void) {
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    onError();
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = /[\u0900-\u097f]/.test(text) ? "hi-IN" : "en-IN";
  const voice = pickSweetVoice(window.speechSynthesis.getVoices(), utterance.lang);
  if (voice) utterance.voice = voice;
  utterance.rate = 0.92;
  utterance.pitch = 1.12;
  utterance.onerror = onError;
  utterance.onend = onEnd;
  window.speechSynthesis.speak(utterance);
}

const femaleHint =
  /female|woman|swara|lekha|kalpana|heera|neerja|aditi|veena|google हिन्दी|google hindi/i;
export function pickSweetVoice<V extends { lang: string; name?: string; localService?: boolean }>(
  voices: V[],
  lang: string,
): V | undefined {
  const same = voices.filter((v) => v.lang.replace("_", "-") === lang);
  const score = (v: V) =>
    (femaleHint.test(v.name ?? "") ? 4 : 0) +
    (/natural|neural|online|google/i.test(v.name ?? "") ? 2 : 0) +
    (/male/i.test(v.name ?? "") && !/female/i.test(v.name ?? "") ? -5 : 0);
  return [...same].sort((a, b) => score(b) - score(a))[0];
}

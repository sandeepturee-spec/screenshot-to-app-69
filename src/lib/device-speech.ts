export function speakOnDevice(text: string, onError: () => void, onEnd: () => void) {
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    onError();
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = /[\u0900-\u097f]/.test(text) ? "hi-IN" : "en-IN";
  const voice = window.speechSynthesis
    .getVoices()
    .find((candidate) => candidate.lang === utterance.lang);
  if (voice) utterance.voice = voice;
  utterance.onerror = onError;
  utterance.onend = onEnd;
  window.speechSynthesis.speak(utterance);
}

export const aiPaymentMessage =
  "AI के लिए क्रेडिट उपलब्ध नहीं हैं या भुगतान-संबंधी रोक लगी है। खाते के मालिक को क्रेडिट और लंबित AI अनुरोध जाँचने होंगे। आपका संदेश सुरक्षित है; यह माइक्रोफ़ोन की समस्या नहीं है।";

export function voiceErrorMessage(message: string | undefined) {
  if (message && /payment|payment_required|credits|pending generations|402/i.test(message))
    return aiPaymentMessage;
  return message ?? "वॉइस अनुरोध पूरा नहीं हुआ। फिर कोशिश करें।";
}

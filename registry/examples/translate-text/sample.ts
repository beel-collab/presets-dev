// Stands in for your server. It knows two sample messages.
export async function translate({ text, to, signal }: { text: string; to: string; signal: AbortSignal }) {
  await new Promise((done) => setTimeout(done, 900));
  signal.throwIfAborted();
  const found = translations[text]?.[to];
  if (!found) throw new Error("This sample has no such translation.");
  return found;
}

// Sample content from here on: messages from customers of a platform for software teams.
export const question = "Olá! Desde sexta que não conseguimos publicar, porque o último teste nunca acaba. Há alguma forma de o saltarmos?\n\nE um colega pergunta se pode ver os registos sem ser administrador.";
export const questionInEnglish = "Hi! We cannot deploy since Friday, because the last test never ends. Is there a way to skip it?\n\nAnd a colleague asks if you can see the logs without being an admin.";
export const thanks = "Je sais maintenant où est la clé d’API, merci beaucoup. Le nouveau tableau de bord est très facile à lire !";

const translations: Record<string, Record<string, string>> = {
  [question]: {
    en: questionInEnglish,
    de: "Hallo! Seit Freitag können wir nichts veröffentlichen, weil der letzte Test nie fertig wird. Können wir ihn überspringen?\n\nUnd ein Kollege fragt, ob man die Logs auch ohne Admin-Rechte sehen kann.",
    es: "¡Hola! Desde el viernes no podemos publicar, porque la última prueba no termina nunca. ¿Hay alguna forma de saltarla?\n\nY un compañero pregunta si puede ver los registros sin ser administrador.",
    ar: "مرحبًا! منذ يوم الجمعة لا نستطيع النشر، لأن الاختبار الأخير لا ينتهي أبدًا. هل يمكننا تخطيه؟\n\nويسأل أحد الزملاء إن كان بإمكانه رؤية السجلات من دون أن يكون مديرًا.",
  },
  [thanks]: {
    en: "I know where the API key is now, thank you. The new dashboard is so easy to read!",
    de: "Ich weiß jetzt, wo der API-Schlüssel ist, vielen Dank. Das neue Dashboard ist so übersichtlich!",
    es: "Ya sé dónde está la clave de API, muchas gracias. ¡El nuevo panel es muy fácil de leer!",
    ar: "عرفت الآن مكان مفتاح API، شكرًا لك. لوحة المعلومات الجديدة سهلة القراءة جدًا!",
  },
};

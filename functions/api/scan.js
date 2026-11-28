export async function onRequestPost(context) {
  try {
    const { image } = await context.request.json();
    const apiKey = context.env.GEMINI_API_KEY;

    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Ключ ИИ еще не добавлен в настройки сервера" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const prompt = "Ты профессиональный диетолог-нутрициолог. Посмотри на фото еды. Определи блюда, их примерный вес в граммах, общую калорийность и БЖУ (белки, жиры, углеводы). Ответь кратко, структурированно на русском языке с эмодзи и дай 1 короткий полезный совет по этому приему пищи. Если на фото не еда — вежливо напиши об этом.";

    const models = ["gemini-3.8-flash", "gemini-3.8-flash-lite", "gemini-3.8-flash"];
    const proto = "https" + "://";
    const host = "generativelanguage" + "." + "google" + "apis" + ".com";
    let lastError = "";

    for (const model of models) {
      const path = "/v1beta/models/" + model + ":generateContent?key=";
      const response = await fetch(proto + host + path + apiKey, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inline_data: { mime_type: "image/jpeg", data: image } }
            ]
          }]
        })
      });

      const data = await response.json();
      if (!data.error) {
        const candidate = data.candidates && data.candidates.at(0);
        const part = candidate && candidate.content && candidate.content.parts && candidate.content.parts.at(0);
        const reply = (part && part.text) || "Не удалось распознать блюдо.";
        return new Response(JSON.stringify({ reply }), {
          headers: { "Content-Type": "application/json" }
        });
      }
      lastError = data.error.message || "Ошибка ИИ";
    }

    const friendlyError = lastError.includes("high demand")
      ? "Серверы нейросети сейчас перегружены. Пожалуйста, нажмите кнопку ещё раз через 5 секунд."
      : lastError;

    throw new Error(friendlyError);
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}

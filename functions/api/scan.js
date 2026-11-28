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

   const proto = "https" + "://";
    const host = "generativelanguage" + "." + "google" + "apis" + ".com";
    const path = "/v1beta/models/gemini-3.8-flash:generateContent?key=";
    const url = proto + host + path + apiKey;

    const response = await fetch(url, {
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
    if (data.error) {
      throw new Error(data.error.message || "Ошибка Gemini API");
    }

    const candidate = data.candidates && data.candidates.at(0);
    const part = candidate && candidate.content && candidate.content.parts && candidate.content.parts.at(0);
    const reply = (part && part.text) || "Не удалось распознать блюдо.";

    return new Response(JSON.stringify({ reply }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}

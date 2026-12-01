export async function onRequestPost(context) {
  try {
    const apiKey = context.env.GEMINI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Ключ GEMINI_API_KEY не найден в настройках" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const body = await context.request.json();
    const image = body.image;

    const prompt = "Вы профессиональный диетолог-нутрициолог. Посмотрите на фото еды. Определите блюда, их примерный вес в граммах, калорийность и БЖУ (белки, жиры, углеводы). Ответ дайте кратко, структурированно и на русском языке.";

    const url = "https://generativelanguage.googleapis.com/v1beta/mode1s/gemini-2.5-flash:generateContent?key=" + apiKey;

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
      return new Response(JSON.stringify({ error: "Ошибка Gemini: " + data.error.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const answer = data.candidates?.[0]?.content?.parts?.[0]?.text || "Не удалось распознать блюдо.";

    return new Response(JSON.stringify({ answer: answer }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: "Ошибка сервера: " + error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}

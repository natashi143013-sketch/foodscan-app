export async function onRequestPost(context) {
  try {
    const { image } = await context.request.json();
    const apiKey = context.env.GROQ_API_KEY;

    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Ключ GROQ_API_KEY еще не добавлен в настройки сервера" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const prompt = "Вы профессиональный диетолог-нутрициолог. Посмотрите на фото еды. Определите блюда, их примерный вес в граммах, общую калорийность и БЖУ (белки, жиры, углеводы). Ответ краткий, структурированный, на русском языке.";

    const host = ["api", "groq", "com"].join(".");
    const path = ["openai", "v1", "chat", "completions"].join("/");
    const endpoint = https://${host}/${path};

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": Bearer ${apiKey}
      },
      body: JSON.stringify({
        model: "qwen/qwen3.8-27b",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              { type: "image_url", image_url: { url: data:image/jpeg;base64,${image} } }
            ]
          }
        ],
        temperature: 0.3,
        max_tokens: 800
      })
    });

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error.message || "Ошибка нейросети Groq");
    }

    const rawAnswer = data.choices?.[0]?.message?.content || "Не удалось распознать блюдо.";
    const answer = rawAnswer.replace(/<think>[\s\S]*?<\/think>/g, "").trim();

    return new Response(JSON.stringify({ answer }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: Ошибка: ${error.message} }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}

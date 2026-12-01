export async function onRequestPost(context) {
  try {
    const apiKey = context.env.GROQ_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "Нет ключа GROQ_API_KEY" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const body = await context.request.json();
    const image = body.image;

    const response = await fetch("https://" + "api.groq.com" + "/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + apiKey
      },
      body: JSON.stringify({
        model: "meta-llama/llama-4-maverick-17b-128e-instruct",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Ты диетолог. Определи блюда на фото, их примерный вес в граммах, калорийность и БЖУ (белки, жиры, углеводы). Ответь кратко и структурированно на русском языке."
              },
              {
                type: "image_url",
                image_url: {
                  url: "data:image/jpeg;base64," + image
                }
              }
            ]
          }
        ],
        temperature: 0.3,
        max_tokens: 600
      })
    });

    const rawText = await response.text();
    if (!response.ok) {
      return new Response(JSON.stringify({ error: "Groq (" + response.status + "): " + rawText }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const data = JSON.parse(rawText);
    const reply = data.choices?.[0]?.message?.content || "Не удалось распознать блюдо.";

    return new Response(JSON.stringify({ reply: reply }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: "Ошибка сервера: " + error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}

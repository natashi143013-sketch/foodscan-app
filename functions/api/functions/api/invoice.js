export async function onRequestPost(context) {
  try {
    const botToken = context.env.BOT_TOKEN;
    if (!botToken) {
      return new Response(JSON.stringify({ error: "BOT_TOKEN не настроен на сервере" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const tgUrl = "https" + "://api." + "telegram" + ".org/bot" + botToken + "/createInvoiceLink";
    const res = await fetch(tgUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "ФудСкан ИИ — Безлимит на 30 дней",
        description: "Неограниченный подсчет калорий и БЖУ по фото блюд",
        payload: "pro_30_days",
        currency: "XTR",
        prices: [{ label: "Безлимитный доступ (30 дней)", amount: 150 }]
      })
    });

    const data = await res.json();
    if (!data.ok) {
      throw new Error(data.description || "Ошибка создания счета Telegram Stars");
    }

    return new Response(JSON.stringify({ invoiceLink: data.result }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}

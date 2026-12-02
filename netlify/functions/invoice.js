export default async (req, context) => {
  try {
    const botToken = process.env.BOT_TOKEN;
    if (!botToken) {
      return new Response(JSON.stringify({ error: "Не задан BOT_TOKEN в Netlify" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    const body = await req.json();
    const plan = body.plan;

    let title = "Пакет 30 фото";
    let description = "Распознавание 30 блюд по фото с расчетом калорий и БЖУ";
    let amount = 75;
    let payload = "pack_30";

    if (plan === "unlimited") {
      title = "Безлимит на 30 дней";
      description = "Неограниченный подсчет калорий по фото на 1 месяц";
      amount = 220;
      payload = "unlim_30";
    }

    const tgResponse = await fetch("https://api.telegram.org/bot" + botToken + "/createInvoiceLink", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: title,
        description: description,
        payload: payload,
        provider_token: "",
        currency: "XTR",
        prices: [{ label: title, amount: amount }]
      })
    });

    const data = await tgResponse.json();
    if (!data.ok) {
      return new Response(JSON.stringify({ error: data.description || "Ошибка создания счета" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

    return new Response(JSON.stringify({ invoiceLink: data.result }), {
      headers: { "Content-Type": "application/json" }
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: "Ошибка сервера: " + error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
};

export const config = {
  path: "/api/invoice"
};

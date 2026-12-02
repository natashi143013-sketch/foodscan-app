export default async (req, context) => {
  try {
    const botToken = process.env.BOT_TOKEN;
    const update = await req.json();

    if (update.pre_checkout_query && botToken) {
      await fetch("https://api.telegram.org/bot" + botToken + "/answerPreCheckoutQuery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          pre_checkout_query_id: update.pre_checkout_query.id,
          ok: true
        })
      });
    }

    return new Response("OK", { status: 200 });
  } catch (e) {
    return new Response("OK", { status: 200 });
  }
};

export const config = {
  path: "/api/webhook"
};

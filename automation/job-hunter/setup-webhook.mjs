/**
 * Registers the Telegram Bot Webhook URL pointing to your Vercel portfolio deployment.
 * Usage:
 *   TELEGRAM_BOT_TOKEN=... TELEGRAM_WEBHOOK_SECRET=... node automation/job-hunter/setup-webhook.mjs
 */

const token = process.env.TELEGRAM_BOT_TOKEN;
const secret = process.env.TELEGRAM_WEBHOOK_SECRET || "";
const siteUrl = (process.env.SITE_URL || "https://frontend-portfolio-weld.vercel.app").replace(/\/$/, "");
const webhookUrl = `${siteUrl}/api/jobs/telegram-webhook`;

if (!token) {
  console.error("Error: TELEGRAM_BOT_TOKEN is required.");
  process.exit(1);
}

const body = {
  url: webhookUrl,
  allowed_updates: ["message", "callback_query"],
  ...(secret ? { secret_token: secret } : {}),
};

const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

const data = await res.json();
console.log("Telegram setWebhook response:", data);
if (!data.ok) process.exit(1);

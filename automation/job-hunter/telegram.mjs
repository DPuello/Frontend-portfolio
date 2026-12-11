/**
 * Telegram Bot notification & 1-tap mobile confirmation client.
 */

import fs from "node:fs/promises";

function getTelegramCreds() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    throw new Error("Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID environment variables");
  }
  return { token, chatId };
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export function buildOfferMessage(job, pick, rankLabel = "🏆 MEJOR OFERTA DEL DÍA") {
  const reasons = (pick.whyItFits || [])
    .map((r) => `• ${escapeHtml(r)}`)
    .join("\n");

  const channelNote =
    job.channel === "email"
      ? `⚡ <b>Auto-aplicación directa</b> (Email + CV ${pick.language.toUpperCase()})`
      : job.channel === "greenhouse_api"
        ? `⚡ <b>Auto-aplicación directa</b> (Greenhouse API + CV ${pick.language.toUpperCase()})`
        : `📦 <b>Pack 1-toque</b> (Portal externo con carta IA + CV ${pick.language.toUpperCase()})`;

  const preview = escapeHtml((pick.coverLetter || "").slice(0, 320)) + "...";

  return [
    `${rankLabel}`,
    ``,
    `💼 <b>${escapeHtml(job.title)}</b>`,
    `🏢 ${escapeHtml(job.company)} · 🌍 ${escapeHtml(job.location)}`,
    `💰 <b>${escapeHtml(pick.salarySummary)}</b>`,
    `🎯 Match IA: <b>${pick.aiScore}/100</b> · ${channelNote}`,
    ``,
    `🧠 <b>Por qué te posiciona bien en la era IA:</b>`,
    reasons,
    ``,
    `✉️ <b>Vista previa del pitch (${pick.language.toUpperCase()}):</b>`,
    `<i>${preview}</i>`,
    ``,
    `¿Quieres que me postule ahora mismo?`,
  ].join("\n");
}

export function buildOfferKeyboard(job, index = 0, total = 1) {
  const rows = [
    [
      {
        text: "✅ Sí, postularme ahora",
        callback_data: `apply:${index}`,
      },
    ],
    [
      ...(index + 1 < total
        ? [{ text: `⏭️ Ver opción #${index + 2}`, callback_data: `next:${index + 1}` }]
        : []),
      { text: "❌ Descartar", callback_data: `skip:${index}` },
    ],
  ];

  if (job.applyUrl) {
    rows.push([{ text: "🔗 Abrir oferta original", url: job.applyUrl }]);
  }

  return { inline_keyboard: rows };
}

export async function sendTelegramMessage(text, replyMarkup = null) {
  const { token, chatId } = getTelegramCreds();
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      disable_web_page_preview: true,
      ...(replyMarkup ? { reply_markup: replyMarkup } : {}),
    }),
  });
  const data = await res.json();
  if (!data.ok) {
    throw new Error(`Telegram sendMessage failed: ${data.description || res.status}`);
  }
  return data.result;
}

export async function sendTelegramDocument(filePath, caption = "") {
  const { token, chatId } = getTelegramCreds();
  const bytes = await fs.readFile(filePath);
  const fileName = filePath.split(/[\\/]/).pop() || "resume.pdf";

  const form = new FormData();
  form.append("chat_id", String(chatId));
  if (caption) form.append("caption", caption);
  form.append("document", new Blob([bytes], { type: "application/pdf" }), fileName);

  const res = await fetch(`https://api.telegram.org/bot${token}/sendDocument`, {
    method: "POST",
    body: form,
  });
  const data = await res.json();
  if (!data.ok) {
    throw new Error(`Telegram sendDocument failed: ${data.description || res.status}`);
  }
  return data.result;
}

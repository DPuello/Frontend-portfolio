/**
 * Cloud 1-Tap Action Runner.
 * Invoked by .github/workflows/auto-apply.yml (dispatched by Vercel 1-tap confirm endpoint or Telegram)
 * to apply to the chosen offer, send option #2 by email, or skip.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { executeApplication } from "./apply.mjs";
import { sendDailyOfferEmail, sendNotificationEmail } from "./notify-email.mjs";
import { buildOfferKeyboard, buildOfferMessage, sendTelegramMessage } from "./telegram.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..", "..");
const STATE_DIR = path.join(__dirname, "state");

async function readJson(filePath, fallback) {
  try {
    return JSON.parse(await fs.readFile(filePath, "utf8"));
  } catch {
    return fallback;
  }
}

async function writeJson(filePath, data) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

async function main() {
  const action = process.env.ACTION || process.argv[2] || "apply";
  const index = parseInt(process.env.CANDIDATE_INDEX || process.argv[3] || "0", 10) || 0;

  const profile = await readJson(path.join(__dirname, "profile.json"), null);
  const pending = await readJson(path.join(STATE_DIR, "pending.json"), null);
  const appsPath = path.join(STATE_DIR, "applications.json");
  const applications = await readJson(appsPath, []);

  if (!profile || !pending || !Array.isArray(pending.items) || !pending.items[index]) {
    if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      await sendNotificationEmail({
        subject: "⚠️ Radar Laboral IA: Oferta ya no disponible",
        html: "<p>No hay una oferta pendiente válida para esa acción. Espera el reporte de mañana o ejecuta una búsqueda manual.</p>",
      });
    }
    return;
  }

  const target = pending.items[index];

  if (action === "skip") {
    applications.push({
      jobId: target.job.id,
      company: target.job.company,
      title: target.job.title,
      status: "skipped",
      at: new Date().toISOString(),
    });
    await writeJson(appsPath, applications);
    if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
      await sendTelegramMessage(`⏭️ Oferta descartada: <b>${target.job.title}</b> en <b>${target.job.company}</b>.`);
    }
    return;
  }

  if (action === "next") {
    if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      await sendDailyOfferEmail({
        job: target.job,
        pick: target.pick,
        index,
        total: pending.items.length,
        rankTitle: `🥈 Opción #${index + 1} del día`,
      });
    }
    if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
      const msg = buildOfferMessage(target.job, target.pick, `🥈 OPCIÓN #${index + 1} DEL DÍA`);
      const keyboard = buildOfferKeyboard(target.job, index, pending.items.length);
      await sendTelegramMessage(msg, keyboard);
    }
    return;
  }

  if (action === "apply") {
    const result = await executeApplication({
      job: target.job,
      pick: target.pick,
      profile,
      rootDir: ROOT_DIR,
      notifyEmail: true,
      notifyTelegram: true,
    });

    applications.push({
      jobId: target.job.id,
      company: target.job.company,
      title: target.job.title,
      url: target.job.applyUrl,
      channel: result.channel,
      status: result.submitted ? "submitted_automatically" : "prepared_mobile_pack",
      detail: result.detail || result.reason || "",
      at: new Date().toISOString(),
    });
    await writeJson(appsPath, applications);
  }
}

main().catch((err) => {
  console.error("Auto-apply runner failed:", err);
  process.exit(1);
});

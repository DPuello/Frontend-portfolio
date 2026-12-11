/**
 * Daily Cloud Job Hunter Runner.
 * Runs in GitHub Actions (even when PC is off), fetches remote offers,
 * filters by >= 8M COP/mo & AI-era growth fit, ranks with Gemini/OpenAI,
 * saves top 3 candidates in state/pending.json, and notifies Juan Daniel's phone
 * via 1-Tap Email (primary) + optional Telegram.
 */

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchAllJobs } from "./sources.mjs";
import { rankCandidates } from "./scorer.mjs";
import { analyzeTopCandidates } from "./ai.mjs";
import { buildDailyOfferEmailHtml, sendDailyOfferEmail, sendNotificationEmail } from "./notify-email.mjs";
import { buildOfferKeyboard, buildOfferMessage, sendTelegramMessage } from "./telegram.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STATE_DIR = path.join(__dirname, "state");

async function readJson(filePath, fallback) {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function writeJson(filePath, data) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const profile = await readJson(path.join(__dirname, "profile.json"), null);
  if (!profile) throw new Error("Missing profile.json");

  const historyPath = path.join(STATE_DIR, "history.json");
  const pendingPath = path.join(STATE_DIR, "pending.json");
  const history = await readJson(historyPath, { seenIds: [], lastRunAt: null });
  const seenSet = new Set(history.seenIds || []);

  console.log("Fetching remote jobs across Remotive, Himalayas, Jobicy, Arbeitnow, RemoteOK, Greenhouse...");
  const { jobs, diagnostics } = await fetchAllJobs(profile);
  console.log("Source diagnostics:", JSON.stringify(diagnostics));
  console.log(`Total unique jobs fetched: ${jobs.length}`);

  const candidates = rankCandidates(jobs, profile, seenSet);
  console.log(`Eligible high-growth remote candidates (>= 8M COP/mo): ${candidates.length}`);

  if (!candidates.length) {
    console.log("No new matching jobs found today.");
    if (!dryRun) {
      if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
        await sendNotificationEmail({
          subject: "🔎 Radar Laboral IA: Sin vacantes nuevas hoy (>= 8M COP/mes)",
          html: "<p>Hoy no aparecieron vacantes nuevas que superen tu filtro salarial y de crecimiento IA. Mañana a las 8:00 AM volvemos a escanear.</p>",
        });
      }
      if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
        await sendTelegramMessage(
          "🔎 <b>Radar Diario IA:</b> Hoy no aparecieron vacantes nuevas que superen tu filtro (>= 8M COP/mes). Seguimos vigilando mañana.",
        );
      }
      history.lastRunAt = new Date().toISOString();
      await writeJson(historyPath, history);
    }
    return;
  }

  const analysis = await analyzeTopCandidates(candidates, profile);
  console.log(`AI ranking completed via mode="${analysis.mode}" with ${analysis.picks.length} picks.`);

  const pendingItems = analysis.picks
    .map((pick) => {
      const job = candidates.find((c) => c.id === pick.jobId);
      return job ? { job, pick } : null;
    })
    .filter(Boolean);

  if (!pendingItems.length) {
    throw new Error("Failed to resolve any pending items from picks");
  }

  const pendingPayload = {
    createdAt: new Date().toISOString(),
    mode: analysis.mode,
    currentIndex: 0,
    items: pendingItems,
  };

  if (!dryRun) {
    await writeJson(pendingPath, pendingPayload);

    const nextSeen = [...seenSet, ...pendingItems.map((item) => item.job.id)].slice(-1000);
    await writeJson(historyPath, {
      seenIds: nextSeen,
      lastRunAt: new Date().toISOString(),
      lastDiagnostics: diagnostics,
    });
  }

  const top = pendingItems[0];

  if (dryRun) {
    const htmlPreview = buildDailyOfferEmailHtml({
      job: top.job,
      pick: top.pick,
      index: 0,
      total: pendingItems.length,
      signedLinks: { apply: "#apply", next: "#next", skip: "#skip" },
    });
    console.log("\n--- DRY RUN TOP OFFER ---");
    console.log(`${top.job.title} @ ${top.job.company} (${top.job.location}) | Score: ${top.pick.aiScore}`);
    console.log(`Salary: ${top.pick.salarySummary}`);
    console.log(`Channel: ${top.job.channel} | URL: ${top.job.applyUrl}`);
    console.log("Email HTML bytes:", htmlPreview.length);
    return;
  }

  if (process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    const emailRes = await sendDailyOfferEmail({
      job: top.job,
      pick: top.pick,
      index: 0,
      total: pendingItems.length,
    });
    console.log(`Sent daily 1-tap offer email to ${emailRes.recipient} (${emailRes.messageId}).`);
  }

  if (process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    const msg = buildOfferMessage(top.job, top.pick, "🏆 MEJOR OFERTA DEL DÍA");
    const keyboard = buildOfferKeyboard(top.job, 0, pendingItems.length);
    await sendTelegramMessage(msg, keyboard);
    console.log(`Sent daily offer #1 (${top.job.id}) to Telegram.`);
  }
}

main().catch((err) => {
  console.error("Daily job hunter failed:", err);
  process.exit(1);
});

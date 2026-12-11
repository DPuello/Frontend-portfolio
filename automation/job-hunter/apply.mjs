/**
 * Multi-channel Auto-Apply Executor.
 * Supports:
 *   1. Direct Email / SMTP (Nodemailer) with tailored cover letter + EN/ES PDF CV attachment.
 *   2. Greenhouse Public Job Board API (when no anti-bot/CAPTCHA gate blocks submission).
 *   3. Respectful Instant Mobile Pack via Email (or Telegram if configured) for login/CAPTCHA-gated portals.
 */

import path from "node:path";
import fs from "node:fs/promises";
import nodemailer from "nodemailer";
import { sendNotificationEmail } from "./notify-email.mjs";
import { sendTelegramDocument, sendTelegramMessage } from "./telegram.mjs";

function getResumePath(rootDir, language = "en") {
  const safeLang = language === "es" ? "es" : "en";
  return path.join(rootDir, "public", "portfolio", `juan-daniel-castaneda-${safeLang}.pdf`);
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function applyViaEmail(job, pick, profile, resumePath) {
  const host = process.env.EMAIL_HOST;
  const port = parseInt(process.env.EMAIL_PORT || "587", 10);
  const secure = process.env.EMAIL_SECURE === "true";
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!host || !user || !pass) {
    throw new Error("SMTP credentials (EMAIL_HOST, EMAIL_USER, EMAIL_PASS) are not configured");
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });

  const info = await transporter.sendMail({
    from: `"${profile.name}" <${user}>`,
    replyTo: profile.email,
    to: job.applyEmail,
    subject: pick.subject,
    text: pick.coverLetter,
    attachments: [
      {
        filename: `Juan-Daniel-Castaneda-CV-${pick.language.toUpperCase()}.pdf`,
        path: resumePath,
        contentType: "application/pdf",
      },
    ],
  });

  return {
    submitted: true,
    channel: "email",
    detail: `Email enviado a ${job.applyEmail} (messageId: ${info.messageId})`,
  };
}

async function applyViaGreenhouse(job, pick, profile, resumePath) {
  const boardToken = job.boardToken;
  const externalJobId = job.externalJobId;
  if (!boardToken || !externalJobId) {
    return { submitted: false, reason: "missing_greenhouse_ids" };
  }

  const schemaRes = await fetch(
    `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(boardToken)}/jobs/${encodeURIComponent(externalJobId)}?questions=true`,
  );
  if (!schemaRes.ok) {
    return { submitted: false, reason: `greenhouse_schema_${schemaRes.status}` };
  }
  const schema = await schemaRes.json();
  const questions = Array.isArray(schema?.questions) ? schema.questions : [];
  const requiredCustom = questions.filter(
    (q) =>
      q.required &&
      !["first_name", "last_name", "email", "phone", "resume", "cover_letter"].includes(
        q.fields?.[0]?.name,
      ),
  );

  if (requiredCustom.length > 0) {
    return {
      submitted: false,
      reason: `El formulario requiere preguntas personalizadas (${requiredCustom.map((q) => q.label).join("; ")})`,
    };
  }

  const resumeBytes = await fs.readFile(resumePath);
  const form = new FormData();
  form.append("first_name", profile.firstName);
  form.append("last_name", profile.lastName);
  form.append("email", profile.email);
  if (profile.phone) form.append("phone", profile.phone);
  form.append("cover_letter", pick.coverLetter);
  form.append(
    "resume",
    new Blob([resumeBytes], { type: "application/pdf" }),
    `Juan-Daniel-Castaneda-CV-${pick.language.toUpperCase()}.pdf`,
  );

  const postRes = await fetch(
    `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(boardToken)}/jobs/${encodeURIComponent(externalJobId)}`,
    {
      method: "POST",
      body: form,
    },
  );

  if (!postRes.ok) {
    const errBody = await postRes.text();
    return { submitted: false, reason: `greenhouse_post_${postRes.status}: ${errBody.slice(0, 180)}` };
  }

  return {
    submitted: true,
    channel: "greenhouse_api",
    detail: `Postulación enviada vía Greenhouse API a ${job.company}`,
  };
}

export async function executeApplication({
  job,
  pick,
  profile,
  rootDir,
  notifyEmail = true,
  notifyTelegram = true,
}) {
  const resumePath = getResumePath(rootDir, pick.language);
  let result = { submitted: false, channel: job.channel, detail: "" };

  if (job.channel === "email" && job.applyEmail) {
    try {
      result = await applyViaEmail(job, pick, profile, resumePath);
    } catch (err) {
      result = { submitted: false, channel: "email", reason: err.message };
    }
  } else if (job.channel === "greenhouse_api") {
    result = await applyViaGreenhouse(job, pick, profile, resumePath);
  } else {
    result = {
      submitted: false,
      channel: "external",
      reason: "Portal externo requiere formulario web, sesión o verificación humana",
    };
  }

  // Send receipt or 1-tap mobile pack via Email (primary channel)
  if (notifyEmail && process.env.EMAIL_HOST && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    const cvFileName = `Juan-Daniel-Castaneda-CV-${pick.language.toUpperCase()}.pdf`;
    if (result.submitted) {
      await sendNotificationEmail({
        subject: `✅ Postulación enviada: ${job.title} en ${job.company}`,
        html: `
          <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:20px;border:1px solid #e2e8f0;border-radius:10px;">
            <h2 style="color:#047857;margin-top:0;">✅ ¡Postulación enviada automáticamente!</h2>
            <p><strong>Vacante:</strong> ${escapeHtml(job.title)} en <strong>${escapeHtml(job.company)}</strong></p>
            <p><strong>Detalle:</strong> ${escapeHtml(result.detail)}</p>
            <p><strong>CV adjunto:</strong> ${escapeHtml(cvFileName)}</p>
          </div>
        `,
      });
    } else {
      const pitchHtml = escapeHtml(pick.coverLetter || "").replace(/\n/g, "<br>");
      await sendNotificationEmail({
        subject: `📦 Pack listo para enviar (20s): ${job.title} en ${job.company}`,
        html: `
          <div style="font-family:sans-serif;max-width:580px;margin:0 auto;padding:20px;border:1px solid #e2e8f0;border-radius:10px;">
            <h2 style="color:#0f172a;margin-top:0;">📦 Tu pack listo para postulación rápida</h2>
            <p><strong>Vacante:</strong> ${escapeHtml(job.title)} en <strong>${escapeHtml(job.company)}</strong></p>
            <p style="color:#64748b;font-size:13px;">Motivo: ${escapeHtml(result.reason || "Formulario externo")}</p>
            <p><a href="${escapeHtml(job.applyUrl)}" style="display:inline-block;background:#10b981;color:#fff;font-weight:700;padding:12px 18px;border-radius:8px;text-decoration:none;">🔗 Abrir formulario directo</a></p>
            <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:14px;margin-top:14px;">
              <div style="font-size:12px;font-weight:700;color:#475569;margin-bottom:6px;">CARTA LISTA PARA PEGAR (${pick.language.toUpperCase()}):</div>
              <div style="font-size:13px;line-height:1.5;color:#1e293b;">${pitchHtml}</div>
            </div>
            <p style="font-size:12px;color:#64748b;margin-top:12px;">📎 Tu hoja de vida (${escapeHtml(cvFileName)}) va adjunta en este mismo correo para subirla desde tu teléfono.</p>
          </div>
        `,
        attachments: [
          {
            filename: cvFileName,
            path: resumePath,
            contentType: "application/pdf",
          },
        ],
      });
    }
  }

  // Optional Telegram notification if configured
  if (notifyTelegram && process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID) {
    if (result.submitted) {
      await sendTelegramMessage(
        [
          `✅ <b>¡Postulación enviada automáticamente!</b>`,
          `💼 <b>${job.title}</b> en <b>${job.company}</b>`,
          `📨 ${result.detail}`,
        ].join("\n"),
      );
    } else {
      await sendTelegramMessage(
        `📦 <b>Pack listo:</b> ${job.title} en ${job.company} — ${job.applyUrl}`,
      );
      await sendTelegramDocument(resumePath, `CV (${pick.language.toUpperCase()})`);
    }
  }

  return result;
}

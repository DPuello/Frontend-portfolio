/**
 * Mobile-first 1-Tap Email Notification & Receipt sender via Nodemailer.
 * Uses existing portfolio SMTP credentials (EMAIL_HOST, EMAIL_PORT, EMAIL_SECURE,
 * EMAIL_USER, EMAIL_PASS, EMAIL_RECIPIENT) — zero new phone apps or Telegram needed.
 */

import nodemailer from "nodemailer";
import { buildSignedActionUrl } from "./signing.mjs";

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getSmtpConfig() {
  const host = process.env.EMAIL_HOST;
  const port = parseInt(process.env.EMAIL_PORT || "587", 10);
  const secure = process.env.EMAIL_SECURE === "true";
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  const recipient = process.env.EMAIL_RECIPIENT || user;

  if (!host || !user || !pass || !recipient) {
    throw new Error("Missing SMTP env vars (EMAIL_HOST, EMAIL_USER, EMAIL_PASS, EMAIL_RECIPIENT)");
  }

  return { host, port, secure, auth: { user, pass }, recipient };
}

function createTransporter(cfg) {
  return nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: cfg.auth,
  });
}

export function buildDailyOfferEmailHtml({
  job,
  pick,
  index = 0,
  total = 1,
  siteUrl,
  rankTitle = "🏆 Mejor oferta remota del día",
  signedLinks = null,
}) {
  const baseUrl = siteUrl || process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://frontend-portfolio-weld.vercel.app";

  const links = signedLinks || {
    apply: buildSignedActionUrl({ baseUrl, action: "apply", index, jobId: job.id }),
    next: index + 1 < total ? buildSignedActionUrl({ baseUrl, action: "next", index: index + 1, jobId: job.id }) : null,
    skip: buildSignedActionUrl({ baseUrl, action: "skip", index, jobId: job.id }),
  };

  const channelBadge =
    job.channel === "email"
      ? `⚡ Auto-aplicación directa por email (${escapeHtml(job.applyEmail || "")}) + CV ${pick.language.toUpperCase()}`
      : job.channel === "greenhouse_api"
        ? `⚡ Auto-aplicación directa vía Greenhouse API + CV ${pick.language.toUpperCase()}`
        : `📦 Pack 1-toque (carta IA + CV ${pick.language.toUpperCase()} listo para enviar en 20s)`;

  const reasonsHtml = (pick.whyItFits || [])
    .map((r) => `<li style="margin:0 0 8px;color:#334155;line-height:1.45;">${escapeHtml(r)}</li>`)
    .join("");

  const pitchHtml = escapeHtml(pick.coverLetter || "").replace(/\n/g, "<br>");

  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:16px;background:#0f172a;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
    <div style="background:#121820;padding:20px 24px;border-bottom:4px solid #f59e0b;">
      <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;color:#a1eccd;text-transform:uppercase;margin-bottom:6px;">
        ${escapeHtml(rankTitle)} · Radar IA 24/7
      </div>
      <h1 style="margin:0 0 6px;font-size:21px;line-height:1.25;color:#ffffff;">${escapeHtml(job.title)}</h1>
      <div style="font-size:14px;color:#cbd5e1;">
        <strong style="color:#ffd197;">${escapeHtml(job.company)}</strong> · ${escapeHtml(job.location)}
      </div>
    </div>

    <div style="padding:20px 24px;">
      <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:16px;">
        <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;padding:10px 14px;flex:1;min-width:180px;">
          <div style="font-size:11px;color:#047857;font-weight:700;text-transform:uppercase;">Compensación estimada</div>
          <div style="font-size:15px;font-weight:700;color:#065f46;margin-top:2px;">${escapeHtml(pick.salarySummary)}</div>
        </div>
        <div style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:8px;padding:10px 14px;min-width:110px;">
          <div style="font-size:11px;color:#4338ca;font-weight:700;text-transform:uppercase;">Match IA</div>
          <div style="font-size:18px;font-weight:800;color:#312e81;margin-top:2px;">${pick.aiScore}/100</div>
        </div>
      </div>

      <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:10px 14px;font-size:13px;color:#92400e;margin-bottom:18px;">
        ${channelBadge}
      </div>

      <h2 style="margin:0 0 8px;font-size:14px;color:#0f172a;text-transform:uppercase;letter-spacing:0.6px;">Por qué te posiciona bien en la era IA</h2>
      <ul style="margin:0 0 18px;padding-left:18px;font-size:14px;">
        ${reasonsHtml}
      </ul>

      <div style="margin:0 0 20px;">
        <a href="${escapeHtml(links.apply)}" style="display:block;text-align:center;background:#10b981;color:#ffffff;font-weight:800;font-size:16px;padding:15px 18px;border-radius:10px;text-decoration:none;margin-bottom:10px;">
          ✅ Sí, postularme ahora (1 toque)
        </a>
        <div style="text-align:center;">
          ${
            links.next
              ? `<a href="${escapeHtml(links.next)}" style="display:inline-block;background:#f1f5f9;color:#0f172a;font-weight:700;font-size:13px;padding:11px 14px;border-radius:8px;text-decoration:none;margin:4px;border:1px solid #cbd5e1;">⏭️ Ver opción #${index + 2}</a>`
              : ""
          }
          <a href="${escapeHtml(links.skip)}" style="display:inline-block;background:#fef2f2;color:#b91c1c;font-weight:700;font-size:13px;padding:11px 14px;border-radius:8px;text-decoration:none;margin:4px;border:1px solid #fecaca;">
            ❌ Descartar
          </a>
          ${
            job.applyUrl
              ? `<a href="${escapeHtml(job.applyUrl)}" style="display:inline-block;background:#ffffff;color:#1e293b;font-weight:700;font-size:13px;padding:11px 14px;border-radius:8px;text-decoration:none;margin:4px;border:1px solid #cbd5e1;">🔗 Ver vacante</a>`
              : ""
          }
        </div>
      </div>

      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:14px;">
        <div style="font-size:11px;font-weight:700;color:#475569;text-transform:uppercase;margin-bottom:6px;">
          Carta personalizada que se enviará (${pick.language.toUpperCase()})
        </div>
        <div style="font-size:13px;line-height:1.5;color:#334155;">${pitchHtml}</div>
      </div>
    </div>

    <div style="background:#f1f5f9;padding:12px 24px;font-size:12px;color:#64748b;text-align:center;">
      Ejecutado automáticamente en la nube · Tus enlaces de 1 toque expiran en 72h.
    </div>
  </div>
</body>
</html>`;
}

export async function sendDailyOfferEmail({ job, pick, index = 0, total = 1, rankTitle }) {
  const cfg = getSmtpConfig();
  const transporter = createTransporter(cfg);
  const html = buildDailyOfferEmailHtml({ job, pick, index, total, rankTitle });
  const subject = `🏆 Oferta del día (${pick.aiScore}/100): ${job.title} en ${job.company}`;

  const info = await transporter.sendMail({
    from: `"Radar Laboral IA" <${cfg.auth.user}>`,
    to: cfg.recipient,
    subject,
    html,
  });

  return { messageId: info.messageId, recipient: cfg.recipient };
}

export async function sendNotificationEmail({ subject, html, attachments = [] }) {
  const cfg = getSmtpConfig();
  const transporter = createTransporter(cfg);
  const info = await transporter.sendMail({
    from: `"Radar Laboral IA" <${cfg.auth.user}>`,
    to: cfg.recipient,
    subject,
    html,
    attachments,
  });
  return { messageId: info.messageId, recipient: cfg.recipient };
}

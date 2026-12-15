import crypto from "node:crypto";

import { NextRequest, NextResponse } from "next/server";

function getSecret(): string | null {
  return process.env.JOB_ACTION_SECRET || process.env.EMAIL_TEST_SECRET || null;
}

function verifySignature({
  action,
  index,
  jobId,
  exp,
  sig,
}: {
  action: string;
  index: string;
  jobId: string;
  exp: string;
  sig: string;
}): { ok: boolean; reason?: string } {
  const secret = getSecret();

  if (!secret) {
    return { ok: false, reason: "server_secret_not_configured" };
  }

  const expNum = Number(exp);

  if (!Number.isFinite(expNum) || expNum < Math.floor(Date.now() / 1000)) {
    return { ok: false, reason: "expired" };
  }

  const payload = `${action}:${index}:${jobId}:${expNum}`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  const encoder = new TextEncoder();
  const a = encoder.encode(sig);
  const b = encoder.encode(expected);

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, reason: "invalid_signature" };
  }

  return { ok: true };
}

async function dispatchWorkflow(
  workflowFile: string,
  inputs: Record<string, string> = {},
) {
  const token = process.env.GITHUB_DISPATCH_TOKEN;
  const repo = process.env.GITHUB_REPO || "DPuello/Frontend-portfolio";
  const ref = process.env.GITHUB_BRANCH || "main";

  if (!token) {
    throw new Error("Missing GITHUB_DISPATCH_TOKEN environment variable");
  }

  const res = await fetch(
    `https://api.github.com/repos/${repo}/actions/workflows/${workflowFile}/dispatches`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ref, inputs }),
    },
  );

  if (!res.ok) {
    const errText = await res.text();

    throw new Error(`GitHub dispatch failed (${res.status}): ${errText}`);
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderMobilePage({
  title,
  badge,
  message,
  accent,
}: {
  title: string;
  badge: string;
  message: string;
  accent: string;
}) {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
  <style>
    body { margin:0; min-height:100vh; display:grid; place-items:center; padding:20px; background:#121820; color:#f6f1ea; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif; }
    .card { width:min(100%, 440px); background:#1b2330; border:1px solid #353c4f; border-top:4px solid ${accent}; border-radius:14px; padding:26px 22px; box-sizing:border-box; }
    .badge { display:inline-block; font-size:11px; font-weight:700; letter-spacing:1px; text-transform:uppercase; color:${accent}; margin-bottom:10px; }
    h1 { margin:0 0 10px; font-size:22px; line-height:1.25; }
    p { margin:0 0 18px; color:#c7cbd7; font-size:15px; line-height:1.5; }
    a { display:inline-block; padding:12px 16px; border-radius:8px; background:#ffd197; color:#121820; font-weight:700; font-size:14px; text-decoration:none; }
  </style>
</head>
<body>
  <main class="card">
    <span class="badge">${escapeHtml(badge)}</span>
    <h1>${escapeHtml(title)}</h1>
    <p>${escapeHtml(message)}</p>
    <a href="/">Volver al portafolio</a>
  </main>
</body>
</html>`;
}

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const action = sp.get("action") || "";
  const index = sp.get("index") || "0";
  const jobId = sp.get("jobId") || "";
  const exp = sp.get("exp") || "0";
  const sig = sp.get("sig") || "";

  if (!["apply", "next", "skip", "scan"].includes(action)) {
    return new NextResponse(
      renderMobilePage({
        badge: "Error",
        title: "Acción inválida",
        message: "El enlace de confirmación no contiene una acción válida.",
        accent: "#f87171",
      }),
      { status: 400, headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  }

  const verified = verifySignature({ action, index, jobId, exp, sig });

  if (!verified.ok) {
    return new NextResponse(
      renderMobilePage({
        badge: "Enlace inválido",
        title:
          verified.reason === "expired"
            ? "Este enlace expiró"
            : "Firma de seguridad inválida",
        message:
          "Por seguridad, los enlaces de 1 toque expiran a las 72 horas. Usa el correo más reciente o abre tu panel /radar.",
        accent: "#f59e0b",
      }),
      { status: 401, headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  }

  try {
    if (action === "scan") {
      await dispatchWorkflow("daily-job-hunter.yml");

      return new NextResponse(
        renderMobilePage({
          badge: "Radar IA 24/7",
          title: "Búsqueda iniciada en la nube",
          message:
            "En ~30 segundos recibirás en tu correo la mejor oferta remota disponible hoy (>= 8M COP/mes).",
          accent: "#a1eccd",
        }),
        { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } },
      );
    }

    await dispatchWorkflow("auto-apply.yml", {
      action,
      candidate_index: String(parseInt(index, 10) || 0),
    });

    if (action === "apply") {
      return new NextResponse(
        renderMobilePage({
          badge: "Confirmación de 1 toque",
          title: "⚡ Postulación automática en marcha",
          message:
            "GitHub Actions está enviando tu carta personalizada y tu CV PDF en la nube. Recibirás el comprobante en tu correo en unos segundos.",
          accent: "#10b981",
        }),
        { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } },
      );
    }

    if (action === "next") {
      return new NextResponse(
        renderMobilePage({
          badge: "Siguiente opción",
          title: "🔎 Enviando opción siguiente a tu correo",
          message:
            "Revisa tu bandeja de entrada en ~15 segundos para ver la siguiente mejor oferta con su botón de 1 toque.",
          accent: "#60a5fa",
        }),
        { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } },
      );
    }

    return new NextResponse(
      renderMobilePage({
        badge: "Descartada",
        title: "⏭️ Oferta descartada",
        message:
          "Registramos tu decisión para no volver a mostrarte esta vacante.",
        accent: "#f59e0b",
      }),
      { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  } catch (error) {
    return new NextResponse(
      renderMobilePage({
        badge: "Configuración pendiente",
        title: "No se pudo disparar el runner en la nube",
        message:
          error instanceof Error
            ? error.message
            : "Error desconocido al conectar con GitHub Actions.",
        accent: "#f87171",
      }),
      { status: 500, headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  }
}

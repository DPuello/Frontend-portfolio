import { NextRequest, NextResponse } from "next/server";

type TelegramCallbackQuery = {
  id: string;
  from?: { id?: number | string };
  data?: string;
  message?: { chat?: { id?: number | string }; message_id?: number };
};

type TelegramUpdate = {
  callback_query?: TelegramCallbackQuery;
  message?: {
    chat?: { id?: number | string };
    from?: { id?: number | string };
    text?: string;
  };
};

async function answerCallback(
  botToken: string,
  callbackQueryId: string,
  text: string,
) {
  await fetch(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      callback_query_id: callbackQueryId,
      text,
      show_alert: false,
    }),
  });
}

async function sendReply(botToken: string, chatId: string, text: string) {
  await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
    }),
  });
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

export async function POST(request: NextRequest) {
  try {
    const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
    const incomingSecret = request.headers.get(
      "x-telegram-bot-api-secret-token",
    );

    if (expectedSecret && incomingSecret !== expectedSecret) {
      return NextResponse.json(
        { ok: false, error: "Unauthorized webhook secret" },
        { status: 401 },
      );
    }

    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const allowedChatId = process.env.TELEGRAM_CHAT_ID;

    if (!botToken || !allowedChatId) {
      return NextResponse.json(
        { ok: false, error: "Telegram server env vars not configured" },
        { status: 500 },
      );
    }

    const update = (await request.json()) as TelegramUpdate;

    // 1. Handle 1-tap inline button callback from phone
    if (update.callback_query) {
      const cq = update.callback_query;
      const senderId = String(cq.from?.id || "");

      if (senderId !== String(allowedChatId)) {
        await answerCallback(botToken, cq.id, "Acceso no autorizado");

        return NextResponse.json({ ok: false }, { status: 403 });
      }

      const [action = "", indexStr = "0"] = String(cq.data || "").split(":");

      if (!["apply", "next", "skip"].includes(action)) {
        await answerCallback(botToken, cq.id, "Acción desconocida");

        return NextResponse.json({ ok: true });
      }

      await dispatchWorkflow("auto-apply.yml", {
        action,
        candidate_index: String(parseInt(indexStr, 10) || 0),
      });

      const ackText =
        action === "apply"
          ? "⚡ Postulación automática iniciada en la nube..."
          : action === "next"
            ? "🔎 Cargando siguiente mejor opción..."
            : "⏭️ Oferta descartada.";

      await answerCallback(botToken, cq.id, ackText);

      return NextResponse.json({ ok: true, dispatched: action });
    }

    // 2. Handle manual phone command (/buscar or /scan)
    if (update.message?.text) {
      const senderId = String(update.message.from?.id || "");

      if (senderId !== String(allowedChatId)) {
        return NextResponse.json({ ok: false }, { status: 403 });
      }

      const cmd = update.message.text.trim().toLowerCase();

      if (cmd.startsWith("/buscar") || cmd.startsWith("/scan")) {
        await dispatchWorkflow("daily-job-hunter.yml");
        await sendReply(
          botToken,
          allowedChatId,
          "🚀 <b>Radar IA iniciado en la nube.</b> En ~30 segundos recibirás la mejor oferta disponible hoy.",
        );
      } else if (cmd.startsWith("/start") || cmd.startsWith("/help")) {
        await sendReply(
          botToken,
          allowedChatId,
          "🤖 <b>Radar Laboral IA activo 24/7.</b>\n\n• Recibirás cada día a las 8:00 AM la mejor oferta remota (>= 8M COP/mes).\n• Toca <b>✅ Sí, postularme ahora</b> para aplicar con 1 toque incluso con tu PC apagado.\n• Envía /buscar para lanzar una búsqueda inmediata.",
        );
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "telegram-job-hunter-webhook",
    status: "ready",
  });
}

import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Radar Laboral IA · Juan Daniel Castañeda",
  robots: { index: false, follow: false },
};

type PendingItem = {
  job: {
    id: string;
    title: string;
    company: string;
    location: string;
    channel: string;
    applyUrl?: string;
    applyEmail?: string | null;
  };
  pick: {
    aiScore: number;
    language: string;
    salarySummary: string;
    whyItFits: string[];
    coverLetter: string;
  };
};

type PendingPayload = {
  createdAt?: string;
  mode?: string;
  items?: PendingItem[];
};

type ApplicationLog = {
  jobId: string;
  company: string;
  title: string;
  status: string;
  at: string;
};

function signUrl(action: string, index: number, jobId: string): string {
  const secret = process.env.JOB_ACTION_SECRET || process.env.EMAIL_TEST_SECRET;

  if (!secret) return "#missing-secret";

  const exp = Math.floor(Date.now() / 1000) + 60 * 60 * 24;
  const payload = `${action}:${index}:${jobId}:${exp}`;
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");

  const params = new URLSearchParams({
    action,
    index: String(index),
    jobId,
    exp: String(exp),
    sig,
  });

  return `/api/jobs/confirm?${params.toString()}`;
}

async function readJsonFromGitHubOrLocal<T>(
  repoRelativePath: string,
  fallback: T,
): Promise<T> {
  const token = process.env.GITHUB_DISPATCH_TOKEN;
  const repo = process.env.GITHUB_REPO || "DPuello/Frontend-portfolio";
  const branch = process.env.GITHUB_BRANCH || "main";

  if (token) {
    try {
      const res = await fetch(
        `https://api.github.com/repos/${repo}/contents/${repoRelativePath}?ref=${branch}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/vnd.github.raw+json",
          },
          cache: "no-store",
        },
      );

      if (res.ok) {
        return (await res.json()) as T;
      }
    } catch {
      // Fallback to local filesystem
    }
  }

  try {
    const raw = await fs.readFile(
      path.join(process.cwd(), repoRelativePath),
      "utf8",
    );

    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default async function RadarPage({
  searchParams,
}: {
  searchParams: Promise<{ key?: string }>;
}) {
  const sp = await searchParams;
  const accessSecret =
    process.env.JOB_ACTION_SECRET || process.env.EMAIL_TEST_SECRET;
  const providedKey = sp.key || "";

  if (accessSecret && providedKey !== accessSecret) {
    return (
      <main
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
          background: "#121820",
          color: "#f6f1ea",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div
          style={{
            maxWidth: 420,
            padding: 24,
            background: "#1b2330",
            border: "1px solid #353c4f",
            borderRadius: 12,
          }}
        >
          <p
            style={{
              color: "#ffd197",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: 1,
            }}
          >
            RADAR LABORAL PRIVADO
          </p>
          <h1 style={{ fontSize: 22, margin: "8px 0" }}>Acceso protegido</h1>
          <p style={{ color: "#c7cbd7", fontSize: 14, lineHeight: 1.5 }}>
            Abre este panel usando el enlace con tu clave (`?key=...`) o desde
            los botones de 1 toque en tu correo diario.
          </p>
        </div>
      </main>
    );
  }

  const pending = await readJsonFromGitHubOrLocal<PendingPayload>(
    "automation/job-hunter/state/pending.json",
    { items: [] },
  );
  const history = await readJsonFromGitHubOrLocal<ApplicationLog[]>(
    "automation/job-hunter/state/applications.json",
    [],
  );

  const items = Array.isArray(pending.items) ? pending.items : [];
  const scanUrl = signUrl("scan", 0, "manual");

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "24px 16px 48px",
        background: "#121820",
        color: "#f6f1ea",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <div style={{ maxWidth: 680, margin: "0 auto" }}>
        <header
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            paddingBottom: 16,
            borderBottom: "1px solid #353c4f",
            marginBottom: 20,
          }}
        >
          <div>
            <p
              style={{
                margin: 0,
                color: "#a1eccd",
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: 1.2,
              }}
            >
              RADAR IA 24/7 · &gt;= 8M COP/MES
            </p>
            <h1 style={{ margin: "4px 0 0", fontSize: 24 }}>
              Ofertas recomendadas hoy
            </h1>
          </div>
          <a
            href={scanUrl}
            style={{
              padding: "11px 16px",
              borderRadius: 8,
              background: "#ffd197",
              color: "#121820",
              fontWeight: 700,
              fontSize: 14,
              textDecoration: "none",
            }}
          >
            🔄 Buscar ofertas ahora
          </a>
        </header>

        {items.length === 0 ? (
          <div
            style={{
              padding: 20,
              background: "#1b2330",
              border: "1px solid #353c4f",
              borderRadius: 12,
              marginBottom: 24,
            }}
          >
            <p style={{ margin: 0, color: "#c7cbd7" }}>
              No hay ofertas pendientes en este momento. Toca{" "}
              <strong>🔄 Buscar ofertas ahora</strong> para correr el radar en
              la nube y recibir la mejor vacante en tu correo.
            </p>
          </div>
        ) : (
          items.map((item, idx) => (
            <article
              key={item.job.id}
              style={{
                background: "#1b2330",
                border: "1px solid #353c4f",
                borderTop: `3px solid ${idx === 0 ? "#10b981" : "#60a5fa"}`,
                borderRadius: 12,
                padding: 18,
                marginBottom: 16,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  gap: 12,
                  alignItems: "baseline",
                }}
              >
                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    color: idx === 0 ? "#a1eccd" : "#93c5fd",
                  }}
                >
                  OPCIÓN #{idx + 1} · MATCH {item.pick.aiScore}/100
                </span>
                <span style={{ fontSize: 12, color: "#a7afc1" }}>
                  {item.job.location}
                </span>
              </div>
              <h2 style={{ margin: "6px 0 4px", fontSize: 20 }}>
                {item.job.title}
              </h2>
              <p
                style={{
                  margin: "0 0 10px",
                  color: "#ffd197",
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                {item.job.company} · {item.pick.salarySummary}
              </p>
              <ul
                style={{
                  margin: "0 0 14px",
                  paddingLeft: 18,
                  color: "#c7cbd7",
                  fontSize: 14,
                  lineHeight: 1.45,
                }}
              >
                {(item.pick.whyItFits || []).map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
                <a
                  href={signUrl("apply", idx, item.job.id)}
                  style={{
                    flex: "1 1 200px",
                    textAlign: "center",
                    padding: "13px 16px",
                    borderRadius: 8,
                    background: "#10b981",
                    color: "#ffffff",
                    fontWeight: 700,
                    fontSize: 15,
                    textDecoration: "none",
                  }}
                >
                  ✅ Postularme (1 toque)
                </a>
                <a
                  href={signUrl("skip", idx, item.job.id)}
                  style={{
                    padding: "13px 16px",
                    borderRadius: 8,
                    background: "#263042",
                    color: "#f87171",
                    fontWeight: 700,
                    fontSize: 14,
                    textDecoration: "none",
                  }}
                >
                  ❌ Descartar
                </a>
                {item.job.applyUrl && (
                  <a
                    href={item.job.applyUrl}
                    rel="noreferrer"
                    style={{
                      padding: "13px 16px",
                      borderRadius: 8,
                      border: "1px solid #475569",
                      color: "#e2e8f0",
                      fontWeight: 600,
                      fontSize: 14,
                      textDecoration: "none",
                    }}
                    target="_blank"
                  >
                    🔗 Oferta
                  </a>
                )}
              </div>
            </article>
          ))
        )}

        <section style={{ marginTop: 28 }}>
          <h2 style={{ fontSize: 16, color: "#ffd197", marginBottom: 10 }}>
            Historial reciente ({history.length})
          </h2>
          {history.length === 0 ? (
            <p style={{ color: "#a7afc1", fontSize: 13 }}>
              Aún no hay postulaciones registradas.
            </p>
          ) : (
            <ul
              style={{
                listStyle: "none",
                padding: 0,
                margin: 0,
                display: "grid",
                gap: 8,
              }}
            >
              {history
                .slice(-10)
                .reverse()
                .map((entry) => (
                  <li
                    key={`${entry.jobId}-${entry.at}`}
                    style={{
                      padding: "10px 14px",
                      background: "#171f2b",
                      border: "1px solid #353c4f",
                      borderRadius: 8,
                      fontSize: 13,
                      display: "flex",
                      justifyContent: "space-between",
                      gap: 12,
                    }}
                  >
                    <span>
                      <strong>{entry.title}</strong> · {entry.company}
                    </span>
                    <span style={{ color: "#a1eccd" }}>{entry.status}</span>
                  </li>
                ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

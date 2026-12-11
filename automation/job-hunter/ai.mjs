/**
 * AI Ranker & Personalized Application Pitch Generator.
 * Supports Gemini API (GEMINI_API_KEY) and OpenAI API (OPENAI_API_KEY)
 * via native fetch, with a deterministic template fallback.
 */

function detectJobLanguage(job) {
  const sample = `${job.title} ${job.description.slice(0, 600)}`;
  const spanishSignals = (sample.match(/\b(requisitos|experiencia|remoto|desarrollador|empresa|conocimientos|salarios?|bogot[aá]|colombia)\b/gi) || []).length;
  return spanishSignals >= 2 ? "es" : "en";
}

function buildFallbackAnalysis(candidates, profile) {
  const ranked = candidates.slice(0, 3).map((job, idx) => {
    const lang = detectJobLanguage(job);
    const copText = job.monthlyCopEstimate
      ? `~${(job.monthlyCopEstimate / 1_000_000).toFixed(1)}M COP/mes (~$${job.monthlyUsd} USD/mes)`
      : job.salaryRaw || "Salario competitivo remoto USD (a confirmar en entrevista)";

    const pitch =
      lang === "es"
        ? `Hola equipo de ${job.company},\n\nMe interesa postularme como ${job.title}. Soy Ingeniero en Multimedia con +4 años construyendo productos web y móviles en producción con React, Next.js, TypeScript y React Native.\n\nRecientemente arquiteté desde cero la app móvil de Axxus (selector visual en Skia, AWS Cognito, Expo Router), contribuí en la modernización offline-first de SIGAPP (SQLite cifrado + NFC), lideré la migración a Web Components en Rab2b usando Figma MCP y Claude Code en equipo remoto internacional, y construí la interfaz conversacional de CintIA.\n\nAdjunto mi hoja de vida y mi portafolio (${profile.links.portfolio}). Quedo atento para conversar.\n\nUn saludo,\n${profile.name}`
        : `Hi ${job.company} team,\n\nI'm excited to apply for the ${job.title} role. I'm a Multimedia Engineer with 4+ years of production experience shipping end-to-end web and mobile products with React, Next.js, TypeScript, and React Native.\n\nMost recently, I architected the Axxus mobile app from 0-to-1 (React Native Skia selector, AWS Cognito, Expo Router), contributed to SIGAPP's offline-first modernization (encrypted SQLite + NFC), led a Web Components migration at Rab2b with Figma MCP and Claude Code in an international remote team, and built the conversational UI for CintIA.\n\nI've attached my resume and you can explore live case studies at ${profile.links.portfolio}.\n\nBest regards,\n${profile.name}`;

    return {
      jobId: job.id,
      rank: idx + 1,
      language: lang,
      aiScore: job.score,
      salarySummary: copText,
      whyItFits: [
        `Alineado con roles de crecimiento IA (${job.matchedSignals?.slice(0, 4).join(", ") || "Product/Frontend/Mobile"}).`,
        `Modalidad remota compatible (${job.location}) y stack principal React/TypeScript/Mobile.`,
        job.channel === "email"
          ? `Aplicación directa por email (${job.applyEmail}) con envío automático de CV.`
          : job.channel === "greenhouse_api"
            ? "Postulación directa vía API pública de Greenhouse."
            : "Portal externo: listo con pitch y CV adjunto para envío rápido desde tu teléfono.",
      ],
      subject: `${job.title} Application — ${profile.name} (Product / Frontend & Mobile)`,
      coverLetter: pitch,
    };
  });

  return { mode: "deterministic", picks: ranked };
}

async function callGemini(prompt, apiKey, model = process.env.GEMINI_MODEL || "gemini-2.5-flash") {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.3,
        responseMimeType: "application/json",
      },
    }),
  });
  if (!res.ok) {
    throw new Error(`Gemini API HTTP ${res.status}: ${await res.text()}`);
  }
  const json = await res.json();
  const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  return JSON.parse(rawText);
}

async function callOpenAI(prompt, apiKey, model = process.env.OPENAI_MODEL || "gpt-4o-mini") {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: "You are an expert technical career strategist. Return valid JSON only.",
        },
        { role: "user", content: prompt },
      ],
    }),
  });
  if (!res.ok) {
    throw new Error(`OpenAI API HTTP ${res.status}: ${await res.text()}`);
  }
  const json = await res.json();
  return JSON.parse(json?.choices?.[0]?.message?.content || "{}");
}

export async function analyzeTopCandidates(candidates, profile) {
  if (!candidates.length) {
    return { mode: "empty", picks: [] };
  }

  const shortlist = candidates.slice(0, 10).map((j) => ({
    id: j.id,
    title: j.title,
    company: j.company,
    location: j.location,
    salaryRaw: j.salaryRaw,
    monthlyUsd: j.monthlyUsd,
    channel: j.channel,
    deterministicScore: j.score,
    tags: j.tags,
    descriptionSnippet: j.description.slice(0, 1200),
  }));

  const prompt = `Analyze these remote job openings for candidate ${profile.name}.
Candidate verified profile:
- Role: ${profile.headline} (4+ years experience, Bogotá UTC-5, Native Spanish + Professional English).
- Minimum salary requirement: >= ${profile.compensation.minMonthlyCop.toLocaleString()} COP/month (~$${profile.compensation.minMonthlyUsd}+ USD/month).
- Strengths: 0-to-1 Product Ownership (Axxus React Native + Skia + AWS Cognito), Offline-first Mobile (SIGAPP SQLite + NFC), Web Architecture & AI Workflows (Rab2b Web Components + Figma MCP + Claude Code, remote international team), Conversational AI UI (CintIA), Next.js/React/TypeScript e-learning (egroup), Node.js/MongoDB, Python/Flask, XR/3D.
- Strategic goal: Prioritize high-growth AI-era roles (Product Engineer, AI Interface Engineer, Frontend/Mobile Architect, AI-augmented teams) and avoid commodity/declining roles.

Shortlisted jobs JSON:
${JSON.stringify(shortlist)}

Return strictly JSON with this shape:
{
  "picks": [
    {
      "jobId": "<exact id from shortlist>",
      "rank": 1,
      "language": "en" | "es",
      "aiScore": 0-100,
      "salarySummary": "<clear estimate in USD and COP/month>",
      "whyItFits": ["<reason 1 in Spanish>", "<reason 2 in Spanish>", "<reason 3 in Spanish>"],
      "subject": "<professional application email subject in job language>",
      "coverLetter": "<concise 140-180 word tailored cover letter in job language referencing only verified projects from candidate profile>"
    }
  ]
}
Include up to 3 top picks ordered best-first.`;

  const geminiKey = process.env.GEMINI_API_KEY;
  const openaiKey = process.env.OPENAI_API_KEY;

  try {
    let parsed = null;
    let mode = "deterministic";
    if (geminiKey) {
      parsed = await callGemini(prompt, geminiKey);
      mode = "gemini";
    } else if (openaiKey) {
      parsed = await callOpenAI(prompt, openaiKey);
      mode = "openai";
    }

    if (parsed && Array.isArray(parsed.picks) && parsed.picks.length) {
      const validIds = new Set(candidates.map((c) => c.id));
      const cleanPicks = parsed.picks.filter((p) => p && validIds.has(p.jobId));
      if (cleanPicks.length) {
        return { mode, picks: cleanPicks.slice(0, 3) };
      }
    }
  } catch (err) {
    console.warn(`AI ranking fallback triggered: ${err.message}`);
  }

  return buildFallbackAnalysis(candidates, profile);
}

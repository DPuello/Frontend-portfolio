import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  isEligibleLocation,
  parseMonthlyUsdEstimate,
  rankCandidates,
  scoreJob,
} from "./scorer.mjs";
import { buildOfferKeyboard, buildOfferMessage } from "./telegram.mjs";
import { executeApplication } from "./apply.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const profile = JSON.parse(
  fs.readFileSync(path.join(__dirname, "profile.json"), "utf8"),
);

test("parseMonthlyUsdEstimate parses COP, annual USD, monthly USD, and hourly USD", () => {
  assert.equal(parseMonthlyUsdEstimate("8.000.000 COP", 4000), 2000);
  assert.equal(parseMonthlyUsdEstimate("10M COP", 4000), 2500);
  assert.equal(parseMonthlyUsdEstimate("$60,000 - $72,000 / year"), 6000);
  assert.equal(parseMonthlyUsdEstimate("USD 4500/month"), 4500);
  assert.equal(parseMonthlyUsdEstimate("$35/hr"), 5600);
});

test("isEligibleLocation accepts LATAM/Worldwide and rejects US-only or on-site", () => {
  assert.equal(isEligibleLocation("Worldwide"), true);
  assert.equal(isEligibleLocation("Remote - LATAM / Colombia"), true);
  assert.equal(isEligibleLocation("United States Only", "Must reside in US"), false);
  assert.equal(isEligibleLocation("San Francisco, CA", "On-site 5 days"), false);
});

test("scoreJob prioritizes AI-era Product/React Native roles >= 8M COP and rejects low-pay or commodity roles", () => {
  const greatJob = {
    id: "test:1",
    title: "AI Product Engineer (React Native & Next.js)",
    company: "FutureAI",
    location: "Remote - LATAM",
    salaryRaw: "$4,500 / month",
    tags: ["react", "next.js", "typescript", "ai"],
    channel: "email",
    applyEmail: "jobs@futureai.example",
    description:
      "Build conversational AI UIs, React Native + Expo mobile apps, and Figma MCP workflows with TypeScript.",
  };

  const lowPayJob = {
    ...greatJob,
    id: "test:2",
    salaryRaw: "$1,000 / month",
  };

  const commodityJob = {
    id: "test:3",
    title: "Frontend WordPress Developer",
    company: "OldAgency",
    location: "Worldwide",
    salaryRaw: "$3,000 / month",
    tags: ["wordpress"],
    channel: "external",
    description: "WordPress only site maintenance and PSD to HTML slicing.",
  };

  const greatEval = scoreJob(greatJob, profile);
  assert.equal(greatEval.eligible, true);
  assert.ok(greatEval.score >= 75, `Expected high score, got ${greatEval.score}`);
  assert.equal(greatEval.monthlyUsd, 4500);

  const lowEval = scoreJob(lowPayJob, profile);
  assert.equal(lowEval.eligible, false);
  assert.match(lowEval.reason, /below_salary_floor/);

  const commodityEval = scoreJob(commodityJob, profile);
  assert.equal(commodityEval.eligible, false);
  assert.equal(commodityEval.reason, "declining_commodity_role");
});

test("rankCandidates excludes already seen jobs and sorts highest score first", () => {
  const jobs = [
    {
      id: "a",
      title: "Frontend Engineer (React)",
      company: "CoA",
      location: "Worldwide",
      salaryRaw: "$3,000/mo",
      tags: ["react"],
      channel: "external",
      description: "React SPA maintenance",
    },
    {
      id: "b",
      title: "AI Product Engineer (Next.js + React Native)",
      company: "CoB",
      location: "LATAM Remote",
      salaryRaw: "$5,000/mo",
      tags: ["react native", "next.js", "typescript", "ai"],
      channel: "email",
      applyEmail: "hi@cob.example",
      description: "Build LLM conversational UI and Expo mobile product.",
    },
  ];

  const ranked = rankCandidates(jobs, profile, new Set(["a"]));
  assert.equal(ranked.length, 1);
  assert.equal(ranked[0].id, "b");
});

test("Telegram message and 1-tap inline keyboard build cleanly", () => {
  const job = {
    id: "t:1",
    title: "Product Engineer",
    company: "Acme AI",
    location: "LATAM",
    channel: "email",
    applyEmail: "jobs@acme.test",
    applyUrl: "https://acme.test/jobs/1",
  };
  const pick = {
    aiScore: 92,
    language: "en",
    salarySummary: "$4,500 USD/mo (~18.9M COP/mes)",
    whyItFits: ["Strong React Native + AI UI match"],
    coverLetter: "Hi Acme AI team...",
  };

  const msg = buildOfferMessage(job, pick);
  const kb = buildOfferKeyboard(job, 0, 3);

  assert.match(msg, /Acme AI/);
  assert.match(msg, /Auto-aplicación directa/);
  assert.equal(kb.inline_keyboard[0][0].callback_data, "apply:0");
  assert.equal(kb.inline_keyboard[1][0].callback_data, "next:1");
});

test("executeApplication safely falls back to mobile pack for external portals without throwing", async () => {
  const rootDir = path.resolve(__dirname, "..", "..");
  const result = await executeApplication({
    job: {
      id: "ext:1",
      title: "Senior Product Engineer",
      company: "RemoteCo",
      channel: "external",
      applyUrl: "https://remoteco.example/apply",
    },
    pick: {
      language: "en",
      subject: "Application",
      coverLetter: "Hello team",
    },
    profile,
    rootDir,
    notifyTelegram: false,
  });

  assert.equal(result.submitted, false);
  assert.equal(result.channel, "external");
});

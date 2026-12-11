/**
 * Deterministic eligibility filter + WEF AI-era job growth scorer.
 * Rejects US-only/on-site/below-8M-COP roles and scores jobs by:
 *   1. Compensation floor (>= 8M COP/mo ~ $2,100+ USD/mo)
 *   2. Remote LATAM / Colombia / Worldwide eligibility
 *   3. WEF 2025-2027 AI-growth role alignment vs declining commodity roles
 *   4. Technical stack & product-ownership overlap with Juan Daniel's profile
 */

const EXCLUDE_LOCATION_PATTERNS = [
  /\bus[- ]?only\b/i,
  /\bunited states only\b/i,
  /\bmust reside in (the )?(us|usa|uk|canada|eu|europe|germany)\b/i,
  /\bus citizens?(hip)?\b/i,
  /\bsecurity clearance\b/i,
  /\bw-?2 only\b/i,
  /\bon-?site\b/i,
  /\bhybrid only\b/i,
];

const INCLUDE_LOCATION_PATTERNS = [
  /worldwide/i,
  /anywhere/i,
  /global/i,
  /latam/i,
  /latin america/i,
  /south america/i,
  /colombia/i,
  /americas/i,
  /utc-?5/i,
  /est\b/i,
  /remote/i,
];

export function parseMonthlyUsdEstimate(salaryText = "", usdToCop = 4200) {
  const raw = String(salaryText || "").replace(/,/g, "");
  if (!raw.trim()) return null;

  // Match COP amounts like 8.000.000 COP, 8,000,000 COP, 8.5M COP, or 8M COP
  const copMatch = raw.match(/(\d+(?:\.\d{3})+|\d+(?:\.\d+)?)\s*(m|millones)?\s*cop/i);
  if (copMatch) {
    const numStr = copMatch[1];
    const hasMillionSuffix = Boolean(copMatch[2]);
    let val = /\.\d{3}/.test(numStr)
      ? parseFloat(numStr.replace(/\./g, ""))
      : parseFloat(numStr);
    if (hasMillionSuffix && val < 1000) val *= 1_000_000;
    return Math.round(val / usdToCop);
  }

  // Match USD/EUR numbers
  const nums = [...raw.matchAll(/\$?\s*(\d{2,6})(?:\s*k)?/gi)]
    .map((m) => {
      let n = parseFloat(m[1]);
      if (/k/i.test(m[0]) && n < 1000) n *= 1000;
      return n;
    })
    .filter((n) => n >= 15 && n <= 600000);

  if (!nums.length) return null;
  const maxVal = Math.max(...nums);

  if (/\/\s*(hr|hour)|hourly/i.test(raw) || maxVal < 250) {
    return Math.round(maxVal * 160);
  }
  if (/\/\s*(mo|month)|monthly/i.test(raw) || (maxVal >= 500 && maxVal <= 15000)) {
    return Math.round(maxVal);
  }
  // Assume annual salary
  return Math.round(maxVal / 12);
}

export function isEligibleLocation(location = "", description = "") {
  const loc = String(location || "");
  const combined = `${loc} ${description.slice(0, 600)}`;

  // Explicit LATAM/Colombia/Worldwide overrides narrow phrasing if stated
  const explicitLatam = /\b(colombia|latam|latin america|worldwide|anywhere)\b/i.test(loc);
  if (!explicitLatam && EXCLUDE_LOCATION_PATTERNS.some((rx) => rx.test(combined))) {
    return false;
  }

  if (!loc.trim()) return true;
  if (INCLUDE_LOCATION_PATTERNS.some((rx) => rx.test(loc))) return true;
  // Reject explicit single-country non-LATAM locations (e.g., "Germany", "UK", "San Francisco, CA")
  return false;
}

export function scoreJob(job, profile) {
  const text = `${job.title} ${job.tags.join(" ")} ${job.description}`.toLowerCase();
  const titleLower = job.title.toLowerCase();

  if (!isEligibleLocation(job.location, job.description)) {
    return { eligible: false, reason: "location_restricted", score: 0 };
  }

  // Must be software/product/mobile/AI engineering relevant
  const relevantRoleRx =
    /(frontend|front-end|product engineer|react|next\.?js|react native|mobile|typescript|full[- ]?stack|ai engineer|design engineer|ui engineer|software engineer)/i;
  if (!relevantRoleRx.test(`${job.title} ${job.tags.join(" ")}`)) {
    return { eligible: false, reason: "role_mismatch", score: 0 };
  }

  // Reject declining commodity roles
  if ((profile.decliningCommoditySignals || []).some((sig) => text.includes(sig))) {
    return { eligible: false, reason: "declining_commodity_role", score: 0 };
  }

  // Salary floor check (>= 8M COP/mo ~ $2,100 USD/mo)
  const salarySource = job.salaryRaw || (job.description.match(/(\$\s?\d{2,3}[,.]?\d{3}|\d+\s?k\b|\d+\s?(?:m|millones)\s?cop)/i)?.[0] || "");
  const monthlyUsd = parseMonthlyUsdEstimate(salarySource, profile.compensation.usdToCopReference);
  if (monthlyUsd !== null && monthlyUsd < profile.compensation.minMonthlyUsd) {
    return {
      eligible: false,
      reason: `below_salary_floor (${monthlyUsd} USD/mo)`,
      score: 0,
      monthlyUsd,
    };
  }

  let score = 35; // baseline for matching remote engineering role
  const matchedSignals = [];

  // 1. Core stack match
  const stackWeights = [
    ["react native", 14],
    ["next.js", 12],
    ["nextjs", 12],
    ["typescript", 10],
    ["react", 9],
    ["expo", 9],
    ["skia", 8],
    ["node.js", 5],
    ["python", 4],
    ["aws", 5],
    ["tailwind", 4],
    ["web components", 6],
  ];
  for (const [kw, pts] of stackWeights) {
    if (text.includes(kw)) {
      score += pts;
      matchedSignals.push(kw);
    }
  }

  // 2. WEF AI-era growth premium (roles resistant to AI displacement)
  let aiHits = 0;
  for (const sig of profile.aiGrowthSignals || []) {
    if (text.includes(sig)) {
      aiHits += 1;
      matchedSignals.push(`AI:${sig}`);
    }
  }
  score += Math.min(aiHits * 6, 24);

  // 3. Title seniority & product ownership bonus
  if (/product engineer|ai|lead|architect|founding|senior|mobile/i.test(titleLower)) {
    score += 10;
  }

  // 4. LATAM / Colombia / Direct-apply bonus
  if (/latam|latin america|colombia|worldwide|anywhere/i.test(job.location)) {
    score += 8;
  }
  if (monthlyUsd !== null && monthlyUsd >= profile.compensation.targetMonthlyUsd) {
    score += 10;
  }
  if (job.channel === "email" || job.channel === "greenhouse_api") {
    score += 6;
  }

  const finalScore = Math.min(Math.round(score), 100);
  const copEstimate = monthlyUsd
    ? Math.round((monthlyUsd * profile.compensation.usdToCopReference) / 100_000) * 100_000
    : null;

  return {
    eligible: true,
    score: finalScore,
    monthlyUsd,
    monthlyCopEstimate: copEstimate,
    matchedSignals: [...new Set(matchedSignals)].slice(0, 8),
  };
}

export function rankCandidates(jobs, profile, seenIds = new Set()) {
  const scored = [];
  for (const job of jobs) {
    if (seenIds.has(job.id)) continue;
    const evaluation = scoreJob(job, profile);
    if (!evaluation.eligible) continue;
    scored.push({
      ...job,
      ...evaluation,
    });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored;
}

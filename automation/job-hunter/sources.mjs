/**
 * Multi-source remote job ingestion for high-growth tech & AI product roles.
 * Each source normalizes into a common schema and fails softly so one outage
 * never breaks the daily cloud pipeline.
 */

const USER_AGENT = "JuanDaniel-JobScout/1.0 (+https://frontend-portfolio-weld.vercel.app)";

function stripHtml(input = "") {
  return String(input)
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function extractEmails(text = "") {
  const matches = String(text).match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
  return [...new Set(matches.filter((m) => !m.endsWith(".png") && !m.endsWith(".jpg")))];
}

async function fetchJson(url, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: "application/json",
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} for ${url}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchRemotive() {
  const data = await fetchJson("https://remotive.com/api/remote-jobs?category=software-dev&limit=60");
  const jobs = Array.isArray(data?.jobs) ? data.jobs : [];
  return jobs.map((j) => {
    const cleanDesc = stripHtml(j.description);
    return {
      id: `remotive:${j.id}`,
      source: "remotive",
      title: j.title || "",
      company: j.company_name || "",
      location: j.candidate_required_location || "Worldwide",
      salaryRaw: j.salary || "",
      url: j.url || "",
      applyUrl: j.url || "",
      applyEmail: extractEmails(cleanDesc)[0] || null,
      channel: extractEmails(cleanDesc)[0] ? "email" : "external",
      tags: Array.isArray(j.tags) ? j.tags : [],
      publishedAt: j.publication_date || "",
      description: cleanDesc.slice(0, 3500),
    };
  });
}

export async function fetchHimalayas() {
  const data = await fetchJson("https://himalayas.app/jobs/api?limit=50");
  const jobs = Array.isArray(data?.jobs) ? data.jobs : [];
  return jobs.map((j) => {
    const cleanDesc = stripHtml(j.description || j.excerpt || "");
    const salaryParts = [j.minSalary, j.maxSalary].filter(Boolean);
    const salaryRaw = salaryParts.length
      ? `${j.currency || "USD"} ${salaryParts.join("-")}`
      : "";
    const locs = Array.isArray(j.locationRestrictions) && j.locationRestrictions.length
      ? j.locationRestrictions.join(", ")
      : "Worldwide";
    return {
      id: `himalayas:${j.guid || j.slug || j.title}`,
      source: "himalayas",
      title: j.title || "",
      company: j.companyName || "",
      location: locs,
      salaryRaw,
      url: j.guid || (j.slug ? `https://himalayas.app/jobs/${j.slug}` : ""),
      applyUrl: j.applicationLink || j.guid || "",
      applyEmail: extractEmails(cleanDesc)[0] || null,
      channel: extractEmails(cleanDesc)[0] ? "email" : "external",
      tags: Array.isArray(j.categories) ? j.categories : [],
      publishedAt: j.pubDate ? new Date(j.pubDate * 1000).toISOString() : "",
      description: cleanDesc.slice(0, 3500),
    };
  });
}

export async function fetchJobicy() {
  const endpoints = [
    "https://jobicy.com/api/v2/remote-jobs?count=50&industry=engineering",
    "https://jobicy.com/api/jobs?count=50&industry=engineering",
  ];
  let data = null;
  for (const url of endpoints) {
    try {
      data = await fetchJson(url);
      if (Array.isArray(data?.jobs)) break;
    } catch {
      // try fallback URL
    }
  }
  const jobs = Array.isArray(data?.jobs) ? data.jobs : [];
  return jobs.map((j) => {
    const cleanDesc = stripHtml(j.jobDescription || j.jobExcerpt || "");
    const salaryParts = [j.annualSalaryMin, j.annualSalaryMax].filter(Boolean);
    const salaryRaw = salaryParts.length
      ? `${j.salaryCurrency || "USD"} ${salaryParts.join("-")} / year`
      : "";
    return {
      id: `jobicy:${j.id || j.url}`,
      source: "jobicy",
      title: j.jobTitle || "",
      company: j.companyName || "",
      location: j.jobGeo || "Anywhere",
      salaryRaw,
      url: j.url || "",
      applyUrl: j.url || "",
      applyEmail: extractEmails(cleanDesc)[0] || null,
      channel: extractEmails(cleanDesc)[0] ? "email" : "external",
      tags: Array.isArray(j.jobIndustry) ? j.jobIndustry : [j.jobType].filter(Boolean),
      publishedAt: j.pubDate || "",
      description: cleanDesc.slice(0, 3500),
    };
  });
}

export async function fetchArbeitnow() {
  const data = await fetchJson("https://www.arbeitnow.com/api/job-board-api");
  const jobs = Array.isArray(data?.data) ? data.data : [];
  return jobs
    .filter((j) => Boolean(j.remote))
    .map((j) => {
      const cleanDesc = stripHtml(j.description);
      return {
        id: `arbeitnow:${j.slug}`,
        source: "arbeitnow",
        title: j.title || "",
        company: j.company_name || "",
        location: j.location || "Remote",
        salaryRaw: "",
        url: j.url || "",
        applyUrl: j.url || "",
        applyEmail: extractEmails(cleanDesc)[0] || null,
        channel: extractEmails(cleanDesc)[0] ? "email" : "external",
        tags: Array.isArray(j.tags) ? j.tags : [],
        publishedAt: j.created_at ? new Date(j.created_at * 1000).toISOString() : "",
        description: cleanDesc.slice(0, 3500),
      };
    });
}

export async function fetchRemoteOK() {
  const data = await fetchJson("https://remoteok.com/api");
  const rows = Array.isArray(data) ? data.filter((r) => r && r.id && r.position) : [];
  return rows.slice(0, 60).map((j) => {
    const cleanDesc = stripHtml(j.description || "");
    const salaryParts = [j.salary_min, j.salary_max].filter(Boolean);
    const salaryRaw = salaryParts.length ? `USD ${salaryParts.join("-")} / year` : "";
    return {
      id: `remoteok:${j.id}`,
      source: "remoteok",
      title: j.position || "",
      company: j.company || "",
      location: j.location || "Worldwide",
      salaryRaw,
      url: j.url || "",
      applyUrl: j.apply_url || j.url || "",
      applyEmail: extractEmails(cleanDesc)[0] || null,
      channel: extractEmails(cleanDesc)[0] ? "email" : "external",
      tags: Array.isArray(j.tags) ? j.tags : [],
      publishedAt: j.date || "",
      description: cleanDesc.slice(0, 3500),
    };
  });
}

export async function fetchGreenhouseBoards(boardTokens = []) {
  const results = [];
  for (const token of boardTokens) {
    try {
      const data = await fetchJson(
        `https://boards-api.greenhouse.io/v1/boards/${encodeURIComponent(token)}/jobs?content=true`,
        10000,
      );
      const jobs = Array.isArray(data?.jobs) ? data.jobs : [];
      for (const j of jobs) {
        const loc = j.location?.name || "";
        if (!/remote|latam|anywhere|global|worldwide|colombia|americas/i.test(loc)) {
          continue;
        }
        const cleanDesc = stripHtml(j.content || "");
        results.push({
          id: `greenhouse:${token}:${j.id}`,
          source: `greenhouse:${token}`,
          boardToken: token,
          externalJobId: String(j.id),
          title: j.title || "",
          company: token.charAt(0).toUpperCase() + token.slice(1),
          location: loc,
          salaryRaw: "",
          url: j.absolute_url || "",
          applyUrl: j.absolute_url || "",
          applyEmail: extractEmails(cleanDesc)[0] || null,
          channel: "greenhouse_api",
          tags: [],
          publishedAt: j.updated_at || "",
          description: cleanDesc.slice(0, 3500),
        });
      }
    } catch {
      // Skip unavailable or private board cleanly
    }
  }
  return results;
}

export async function fetchAllJobs(profile) {
  const tasks = [
    { name: "remotive", fn: fetchRemotive },
    { name: "himalayas", fn: fetchHimalayas },
    { name: "jobicy", fn: fetchJobicy },
    { name: "arbeitnow", fn: fetchArbeitnow },
    { name: "remoteok", fn: fetchRemoteOK },
    { name: "greenhouse", fn: () => fetchGreenhouseBoards(profile.greenhouseBoards || []) },
  ];

  const settled = await Promise.allSettled(tasks.map((t) => t.fn()));
  const all = [];
  const diagnostics = {};

  settled.forEach((res, idx) => {
    const name = tasks[idx].name;
    if (res.status === "fulfilled") {
      diagnostics[name] = { ok: true, count: res.value.length };
      all.push(...res.value);
    } else {
      diagnostics[name] = { ok: false, error: res.reason?.message || "fetch failed" };
    }
  });

  // Deduplicate by normalized company + title
  const seen = new Set();
  const deduped = [];
  for (const job of all) {
    const key = `${job.company}::${job.title}`.toLowerCase().replace(/[^a-z0-9:]/g, "");
    if (!key || seen.has(key)) continue;
    seen.add(key);
    deduped.push(job);
  }

  return { jobs: deduped, diagnostics };
}

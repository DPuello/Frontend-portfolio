/**
 * HMAC-SHA256 signing & verification for 1-tap email confirmation links.
 * Uses JOB_ACTION_SECRET (or falls back to EMAIL_TEST_SECRET so existing .env setups work).
 */

import crypto from "node:crypto";

export function getSigningSecret() {
  const secret = process.env.JOB_ACTION_SECRET || process.env.EMAIL_TEST_SECRET;
  if (!secret) {
    throw new Error("Missing JOB_ACTION_SECRET or EMAIL_TEST_SECRET for signing 1-tap links");
  }
  return secret;
}

export function buildActionPayload({ action, index, jobId, exp }) {
  return `${action}:${index}:${jobId}:${exp}`;
}

export function signJobAction({ action, index, jobId, ttlSeconds = 60 * 60 * 72 }) {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = buildActionPayload({ action, index, jobId, exp });
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");
  return { exp, sig };
}

export function verifyJobAction({ action, index, jobId, exp, sig }) {
  const expNum = Number(exp);
  if (!Number.isFinite(expNum) || expNum < Math.floor(Date.now() / 1000)) {
    return { ok: false, reason: "expired" };
  }
  const payload = buildActionPayload({ action, index, jobId, exp: expNum });
  const expected = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payload)
    .digest("hex");

  const a = Buffer.from(String(sig || ""), "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, reason: "invalid_signature" };
  }
  return { ok: true };
}

export function buildSignedActionUrl({ baseUrl, action, index, jobId }) {
  const cleanBase = String(baseUrl || "https://frontend-portfolio-weld.vercel.app").replace(/\/$/, "");
  const { exp, sig } = signJobAction({ action, index, jobId });
  const params = new URLSearchParams({
    action,
    index: String(index),
    jobId,
    exp: String(exp),
    sig,
  });
  return `${cleanBase}/api/jobs/confirm?${params.toString()}`;
}

// Cloudflare Turnstile server-side check. Returns true only when Cloudflare
// says the token is good. Every other outcome (missing input, network error,
// timeout, non-200, odd body) is false: the check fails closed.

export const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TIMEOUT_MS = 5000;

// `expectedHostname` (optional fifth argument): when it is given and
// Cloudflare's answer names the hostname the token was issued for, the two must
// match, so a token solved on some other site cannot be spent here.
export async function verifyTurnstile(token, ip, secret, fetchImpl, expectedHostname) {
  if (typeof token !== "string" || token.length < 1 || token.length > 2048) return false;
  if (typeof secret !== "string" || secret.length < 1) return false;
  if (typeof fetchImpl !== "function") return false;
  try {
    const form = new URLSearchParams();
    form.set("secret", secret);
    form.set("response", token);
    if (typeof ip === "string" && ip.length > 0 && ip.length <= 64) form.set("remoteip", ip);
    const init = {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: form.toString(),
    };
    if (typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function") {
      init.signal = AbortSignal.timeout(TIMEOUT_MS);
    }
    const res = await fetchImpl(SITEVERIFY_URL, init);
    if (!res || res.ok !== true) return false;
    const data = await res.json();
    if (data === null || typeof data !== "object" || data.success !== true) return false;
    if (data.hostname !== undefined && data.hostname !== null && data.hostname !== "") {
      if (typeof data.hostname !== "string") return false;
      if (typeof expectedHostname === "string" && expectedHostname !== "") {
        if (data.hostname.trim().toLowerCase() !== expectedHostname.trim().toLowerCase()) return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}

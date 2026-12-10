// Fanvue API client.
//
// STATUS: written against Fanvue's DOCUMENTED capabilities (OAuth 2.0,
// 100 req/60s, post/schedule/pin, read+reply to chats, mass messages,
// webhooks, insights, tracking links) as described in
// fanvue-5-character-plan.md. NEVER OBSERVED against the live API —
// that's gap-register.md gap #3, still open. Treat every endpoint path
// and payload shape below as a best-effort draft, not a verified contract.
// Before trusting this with a real account: hit each method against a real
// Fanvue dev-app connection and fix whatever doesn't match their actual
// response shape. Their full reference sits behind the developer portal,
// which isn't something I have access to from here.

const FANVUE_API_BASE = "https://api.fanvue.com"; // UNVERIFIED — confirm in the dev portal

type FanvueTokens = {
  accessToken: string;
  refreshToken: string;
};

async function fanvueFetch(path: string, tokens: FanvueTokens, init: RequestInit = {}) {
  const res = await fetch(`${FANVUE_API_BASE}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${tokens.accessToken}`,
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });
  if (!res.ok) {
    // UNVERIFIED: real error shape may differ. Confirm and adjust.
    throw new Error(`Fanvue API ${path} returned ${res.status}: ${await res.text()}`);
  }
  return res.json();
}

export async function schedulePost(
  tokens: FanvueTokens,
  args: { mediaKey: string; caption: string; scheduledFor: Date; isPPV: boolean; priceCents?: number }
) {
  return fanvueFetch("/v1/posts", tokens, {
    method: "POST",
    body: JSON.stringify({
      media: args.mediaKey,
      caption: args.caption,
      scheduled_at: args.scheduledFor.toISOString(),
      ppv: args.isPPV,
      price_cents: args.priceCents,
    }),
  });
}

export async function listUnreadChats(tokens: FanvueTokens) {
  return fanvueFetch("/v1/chats?status=unread", tokens);
}

export async function sendChatReply(tokens: FanvueTokens, chatId: string, content: string) {
  return fanvueFetch(`/v1/chats/${chatId}/messages`, tokens, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export async function getInsights(tokens: FanvueTokens, since: Date) {
  return fanvueFetch(`/v1/insights?since=${since.toISOString()}`, tokens);
}

/**
 * Webhook signature check. UNVERIFIED — Fanvue's actual signing scheme
 * (header name, HMAC algorithm) needs confirming against their docs before
 * this can be trusted; treat any inbound webhook as untrusted until this
 * function is filled in for real.
 */
export function verifyWebhookSignature(_rawBody: string, _signatureHeader: string | null): boolean {
  // TODO: implement against Fanvue's real signing scheme before going live.
  return false;
}

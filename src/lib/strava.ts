import { prisma } from "@/lib/prisma";

type StravaAccount = {
  userId: string;
  providerAccountId: string;
  access_token: string | null;
  refresh_token: string | null;
  expires_at: number | null;
};

export function stravaActivityId(userId: string, activityId: number | string): string {
  return `strava:${userId}:${activityId}`;
}

export function stravaTokenNeedsRefresh(expiresAt: number | null, now = Date.now()): boolean {
  return !expiresAt || expiresAt * 1000 <= now + 60_000;
}

export async function getValidStravaToken(account: StravaAccount): Promise<string | null> {
  if (!stravaTokenNeedsRefresh(account.expires_at)) return account.access_token;
  if (!account.refresh_token || !process.env.STRAVA_CLIENT_ID || !process.env.STRAVA_CLIENT_SECRET) return null;

  const response = await fetch("https://www.strava.com/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.STRAVA_CLIENT_ID,
      client_secret: process.env.STRAVA_CLIENT_SECRET,
      grant_type: "refresh_token",
      refresh_token: account.refresh_token,
    }),
  });
  if (!response.ok) return null;
  const tokens = await response.json();
  if (typeof tokens.access_token !== "string" || typeof tokens.refresh_token !== "string" || !Number.isFinite(tokens.expires_at)) return null;
  const updated = await prisma.account.updateMany({
    where: { userId: account.userId, provider: "strava", providerAccountId: account.providerAccountId, refresh_token: account.refresh_token },
    data: { access_token: tokens.access_token, refresh_token: tokens.refresh_token, expires_at: tokens.expires_at },
  });
  if (updated.count) return tokens.access_token;
  const latest = await prisma.account.findFirst({ where: { userId: account.userId, provider: "strava", providerAccountId: account.providerAccountId } });
  return latest && !stravaTokenNeedsRefresh(latest.expires_at) ? latest.access_token : null;
}

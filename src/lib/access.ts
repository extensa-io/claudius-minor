import { createHash, timingSafeEqual } from "node:crypto";

export const ACCESS_CODE_HEADER = "x-access-code";

type AccessEnvironment = {
  NODE_ENV?: string | undefined;
  APP_ACCESS_CODE?: string | undefined;
  APP_ACCESS_BYPASS_CODE?: string | undefined;
  APP_ACCESS_BYPASS_EXPIRES_ON?: string | undefined;
};

function bypassIsActive(expiresOn: string | undefined, now: Date): boolean {
  if (!expiresOn || !/^\d{4}-\d{2}-\d{2}$/.test(expiresOn)) return false;
  const expiration = new Date(`${expiresOn}T00:00:00.000Z`);
  if (!Number.isFinite(expiration.getTime())) return false;
  // Reject dates that JavaScript normalizes, such as February 30.
  if (expiration.toISOString().slice(0, 10) !== expiresOn) return false;
  return now.toISOString().slice(0, 10) <= expiresOn;
}

export function accessError(
  request: Request,
  source: AccessEnvironment = process.env,
  now: Date = new Date(),
): Response | null {
  const expected = source.APP_ACCESS_CODE;
  const bypass = source.APP_ACCESS_BYPASS_CODE;
  const regularConfigured = Boolean(expected?.trim());
  const bypassConfigured =
    Boolean(bypass?.trim()) &&
    bypassIsActive(source.APP_ACCESS_BYPASS_EXPIRES_ON, now);

  if (!regularConfigured && !bypassConfigured) {
    return Response.json(
      { error: "Demo access is not configured." },
      { status: 503 },
    );
  }

  const supplied = request.headers.get(ACCESS_CODE_HEADER) ?? "";
  // Compare fixed-length hashes so code length does not affect the comparison.
  const hash = (value: string) => createHash("sha256").update(value).digest();
  const matches = (value: string | undefined) =>
    value !== undefined && timingSafeEqual(hash(supplied), hash(value));
  const regularAccepted = regularConfigured && matches(expected);
  const bypassAccepted = bypassConfigured && matches(bypass);
  if (regularAccepted || bypassAccepted) return null;

  return Response.json(
    { error: "Enter a valid access code." },
    { status: 401 },
  );
}

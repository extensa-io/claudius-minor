import { afterEach, describe, expect, it, vi } from "vitest";
import { accessError } from "@/lib/access";

const code = "a-long-private-presenter-code";
const request = (value?: string) =>
  new Request("http://localhost/api/users", {
    headers: value === undefined ? {} : { "x-access-code": value },
  });

afterEach(() => vi.unstubAllEnvs());

describe("presenter access", () => {
  it("fails closed without a configured code or active bypass", () => {
    expect(accessError(request(), { NODE_ENV: "production" })?.status).toBe(
      503,
    );
    expect(
      accessError(request(), { NODE_ENV: "production", APP_ACCESS_CODE: "" })
        ?.status,
    ).toBe(503);
    expect(
      accessError(request(), { NODE_ENV: "production", APP_ACCESS_CODE: "   " })
        ?.status,
    ).toBe(503);
  });

  it("accepts any nonblank code length while requiring an exact match", () => {
    for (const value of ["x", "short"]) {
      expect(
        accessError(request(value), {
          NODE_ENV: "production",
          APP_ACCESS_CODE: value,
        }),
      ).toBeNull();
      expect(
        accessError(request("wrong"), { APP_ACCESS_CODE: value })?.status,
      ).toBe(401);
    }
  });

  it("does not implicitly bypass access in development", () => {
    expect(
      accessError(request("local"), { NODE_ENV: "development" })?.status,
    ).toBe(503);
  });

  it("accepts the exact bypass code before and throughout its expiration day in UTC", () => {
    const source = {
      APP_ACCESS_CODE: code,
      APP_ACCESS_BYPASS_CODE: "local",
      APP_ACCESS_BYPASS_EXPIRES_ON: "2026-12-03",
    };
    for (const timestamp of [
      "2026-12-02T23:59:59.999Z",
      "2026-12-03T00:00:00.000Z",
      "2026-12-03T23:59:59.999Z",
      "2026-12-04T01:00:00+02:00",
    ]) {
      expect(
        accessError(request("local"), source, new Date(timestamp)),
      ).toBeNull();
    }
    const expired = new Date("2026-12-04T00:00:00.000Z");
    expect(accessError(request("local"), source, expired)?.status).toBe(401);
    expect(accessError(request(code), source, expired)).toBeNull();
  });

  it("allows an explicitly configured bypass without a primary code in any environment", () => {
    for (const NODE_ENV of ["development", "production"]) {
      const source = {
        NODE_ENV,
        APP_ACCESS_BYPASS_CODE: "local",
        APP_ACCESS_BYPASS_EXPIRES_ON: "2026-12-03",
      };
      const now = new Date("2026-12-03T12:00:00Z");
      expect(accessError(request("local"), source, now)).toBeNull();
      for (const supplied of [undefined, "wrong", "LOCAL", "localx"]) {
        expect(accessError(request(supplied), source, now)?.status).toBe(401);
      }
      expect(
        accessError(request("local"), source, new Date("2026-12-04T00:00:00Z"))
          ?.status,
      ).toBe(503);
    }
  });

  it("disables the bypass for missing, malformed, or impossible expiration dates", () => {
    for (const expiration of [
      undefined,
      "",
      " ",
      "2026-2-03",
      "03-12-2026",
      "2026-12-03T23:59:59Z",
      " 2026-12-03",
      "2026-02-29",
      "2026-02-30",
      "2026-04-31",
      "2026-13-01",
      "2026-12-00",
    ]) {
      const source = {
        APP_ACCESS_CODE: code,
        APP_ACCESS_BYPASS_CODE: "local",
        APP_ACCESS_BYPASS_EXPIRES_ON: expiration,
      };
      const now = new Date("2026-01-01T00:00:00Z");
      expect(accessError(request("local"), source, now)?.status).toBe(401);
      expect(accessError(request(code), source, now)).toBeNull();
      expect(
        accessError(
          request("local"),
          { ...source, APP_ACCESS_CODE: undefined },
          now,
        )?.status,
      ).toBe(503);
    }
  });

  it("accepts real leap days and rejects blank or missing bypass codes", () => {
    const source = {
      APP_ACCESS_BYPASS_CODE: "local",
      APP_ACCESS_BYPASS_EXPIRES_ON: "2028-02-29",
    };
    const now = new Date("2028-02-29T23:59:59.999Z");
    expect(accessError(request("local"), source, now)).toBeNull();
    for (const bypass of [undefined, "", "   "]) {
      expect(
        accessError(
          request("local"),
          { ...source, APP_ACCESS_BYPASS_CODE: bypass },
          now,
        )?.status,
      ).toBe(503);
    }
  });

  it("does not accept the bypass code from cookies or URLs", () => {
    const response = accessError(
      new Request("http://localhost/api/users?accessCode=local", {
        headers: { cookie: "accessCode=local" },
      }),
      {
        APP_ACCESS_BYPASS_CODE: "local",
        APP_ACCESS_BYPASS_EXPIRES_ON: "2026-12-03",
      },
      new Date("2026-12-03T12:00:00Z"),
    );
    expect(response?.status).toBe(401);
  });

  it("requires the exact code in a header, not a cookie or URL", () => {
    const source = { APP_ACCESS_CODE: code };
    expect(accessError(request(), source)?.status).toBe(401);
    expect(accessError(request("wrong"), source)?.status).toBe(401);
    expect(accessError(request(code.toUpperCase()), source)?.status).toBe(401);
    expect(
      accessError(
        new Request(`http://localhost/api/users?accessCode=${code}`, {
          headers: { cookie: `accessCode=${code}` },
        }),
        source,
      )?.status,
    ).toBe(401);
    expect(accessError(request(code), source)).toBeNull();
  });

  it("guards every API handler before database or inference work", async () => {
    vi.stubEnv("APP_ACCESS_CODE", code);
    const handlers = [
      (await import("@/app/api/users/route")).GET,
      (await import("@/app/api/users/switch/route")).POST,
      (await import("@/app/api/chat/route")).POST,
      (await import("@/app/api/reset/route")).POST,
      (await import("@/app/api/conversations/route")).GET,
      (await import("@/app/api/conversations/[id]/route")).GET,
      (await import("@/app/api/memories/route")).GET,
      (await import("@/app/api/memories/[id]/route")).DELETE,
    ];
    for (const handler of handlers) {
      const response = await handler(request(), {
        params: Promise.resolve({ id: "invalid" }),
      });
      expect(response.status).toBe(401);
    }
  });
});

import { describe, expect, it } from "vitest";
import { parseEnv } from "@/lib/env";

describe("environment schema", () => {
  it("allows local scaffolding without credentials and defaults the AWS region", () => {
    expect(parseEnv({} as NodeJS.ProcessEnv).AWS_REGION).toBe("us-east-1");
    expect(parseEnv({} as NodeJS.ProcessEnv).CHAT_MODEL).toBeUndefined();
    expect(
      parseEnv({
        CHAT_MODEL: "",
        AWS_ACCESS_KEY_ID: "",
      } as unknown as NodeJS.ProcessEnv).CHAT_MODEL,
    ).toBeUndefined();
    expect(parseEnv({} as NodeJS.ProcessEnv).EXTRACTION_MODEL).toBeUndefined();
    expect(
      parseEnv({ AWS_REGION: "us-west-2" } as unknown as NodeJS.ProcessEnv)
        .AWS_REGION,
    ).toBe("us-west-2");
  });
});

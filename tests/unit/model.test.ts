import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ construct: vi.fn() }));
vi.mock("@/lib/env", () => ({
  env: { AWS_REGION: "us-east-1" },
  requiredEnv: (name: string) => `test-${name}`,
}));
vi.mock("@langchain/aws", () => ({
  ChatBedrockConverse: class {
    constructor(options: unknown) {
      mocks.construct(options);
    }
  },
}));

import { buildChatModel } from "@/lib/model";

describe("Bedrock model factory", () => {
  it("uses the server's AWS credentials and inference profile with a token ceiling", () => {
    buildChatModel("us.anthropic.test-profile", 1024);
    expect(mocks.construct).toHaveBeenCalledWith({
      model: "us.anthropic.test-profile",
      region: "us-east-1",
      credentials: {
        accessKeyId: "test-AWS_ACCESS_KEY_ID",
        secretAccessKey: "test-AWS_SECRET_ACCESS_KEY",
      },
      maxTokens: 1024,
      streamUsage: true,
    });
  });
});

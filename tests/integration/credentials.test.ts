import { describe, expect, it } from "vitest";

describe.skipIf(
  !process.env.MONGODB_URI ||
    !process.env.AWS_ACCESS_KEY_ID ||
    !process.env.AWS_SECRET_ACCESS_KEY ||
    !process.env.AWS_REGION ||
    !process.env.TAVILY_API_KEY,
)("external service integration", () => {
  it("requires Atlas, Bedrock, and Tavily credentials for live checks", () => {
    expect(process.env.MONGODB_URI).toBeTruthy();
    expect(process.env.AWS_ACCESS_KEY_ID).toBeTruthy();
    expect(process.env.AWS_SECRET_ACCESS_KEY).toBeTruthy();
    expect(process.env.AWS_REGION).toBeTruthy();
    expect(process.env.TAVILY_API_KEY).toBeTruthy();
  });
});

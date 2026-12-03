import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  build: vi.fn(),
  structured: vi.fn(),
  invoke: vi.fn(),
}));
vi.mock("@/lib/env", () => ({ requiredEnv: () => "test-extraction-profile" }));
vi.mock("@/lib/model", () => ({ buildChatModel: mocks.build }));

const extractionEnabled = false;

beforeEach(() => {
  vi.clearAllMocks();
  mocks.build.mockReturnValue({ withStructuredOutput: mocks.structured });
  mocks.structured.mockReturnValue({ invoke: mocks.invoke });
  mocks.invoke.mockResolvedValue({
    memories: [
      {
        content: "Prefers TypeScript",
        category: "preference",
        confidence: 0.9,
        importance: 0.7,
      },
    ],
  });
});

describe("checkpoint extraction capability", () => {
  it("calls Bedrock only from the extraction checkpoint onward", async () => {
    const { extractMemories } = await import("@/lib/extraction");
    const result = await extractMemories("Human: I prefer TypeScript.");
    if (extractionEnabled) {
      expect(mocks.build).toHaveBeenCalledWith("test-extraction-profile", 2048);
      expect(mocks.structured).toHaveBeenCalledWith(expect.anything(), {
        method: "functionCalling",
        name: "extract_memories",
      });
      expect(result.memories[0].content).toBe("Prefers TypeScript");
    } else {
      expect(mocks.build).not.toHaveBeenCalled();
      expect(result.memories).toEqual([]);
    }
  });

  it("rejects malformed output rather than persisting model-generated data", async () => {
    const { extractMemories } = await import("@/lib/extraction");
    mocks.invoke.mockResolvedValue({
      memories: [{ content: "Missing fields" }],
    });
    if (extractionEnabled)
      await expect(extractMemories("Human: a fact")).rejects.toThrow();
    else
      expect(await extractMemories("Human: a fact")).toEqual({ memories: [] });
  });
});

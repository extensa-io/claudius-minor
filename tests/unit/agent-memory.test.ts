import { AIMessage, HumanMessage } from "@langchain/core/messages";
import { MemorySaver } from "@langchain/langgraph";
import { ObjectId } from "mongodb";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  memories: vi.fn(),
  find: vi.fn(),
  aggregate: vi.fn(),
  invoke: vi.fn(),
}));
vi.mock("@/lib/env", () => ({ requiredEnv: () => "test-chat-profile" }));
vi.mock("@/lib/model", () => ({
  buildChatModel: () => ({
    invoke: mocks.invoke,
    bindTools: () => ({ invoke: mocks.invoke }),
  }),
}));
vi.mock("@/lib/checkpointer", () => ({
  getCheckpointer: async () => new MemorySaver(),
}));
vi.mock("@/lib/db", () => ({ collections: { memories: mocks.memories } }));

const recallEnabled = false;
const owner = new ObjectId();
const memory = {
  _id: new ObjectId(),
  userId: owner,
  content: "Learning pottery",
  category: "fact",
  importance: 0.8,
  status: "active",
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.memories.mockResolvedValue({
    find: mocks.find,
    aggregate: mocks.aggregate,
  });
  mocks.find.mockReturnValue({
    sort: () => ({
      limit: () => ({ toArray: async () => [memory] }),
    }),
  });
  mocks.aggregate.mockReturnValue({ toArray: async () => [memory] });
  mocks.invoke.mockResolvedValue(
    new AIMessage("Try a beginner pottery class."),
  );
});

async function chat() {
  const { getChatGraph } = await import("@/lib/agent");
  const graph = await getChatGraph();
  return graph.invoke(
    { messages: [new HumanMessage("Suggest a weekend activity.")] },
    {
      configurable: {
        thread_id: new ObjectId().toString(),
        userId: owner.toString(),
      },
    },
  );
}

describe("checkpoint personal-memory recall", () => {
  it("loads owner-filtered profile and vector context only from Step 3 onward", async () => {
    const result = await chat();
    if (recallEnabled) {
      expect(mocks.find).toHaveBeenCalledWith({
        userId: owner,
        status: "active",
      });
      const pipeline = mocks.aggregate.mock.calls[0][0];
      expect(pipeline[0].$vectorSearch.filter).toEqual({
        userId: { $eq: owner },
        status: { $eq: "active" },
      });
      expect(result.usedMemories).toHaveLength(1);
      expect(result.memoryContext).toContain("Learning pottery");
      expect(mocks.invoke.mock.calls[0][0][0].content).toContain(
        "Learning pottery",
      );
    } else {
      expect(mocks.memories).not.toHaveBeenCalled();
      expect(result.memoryContext).toBe("");
      expect(result.usedMemories).toEqual([]);
    }
  });

  it("continues chatting when memory retrieval fails", async () => {
    mocks.memories.mockRejectedValueOnce(new Error("Atlas unavailable"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const result = await chat();
      expect(result.messages.at(-1)?.content).toBe(
        "Try a beginner pottery class.",
      );
      expect(result.memoryContext).toBe("");
      expect(result.usedMemories).toEqual([]);
      if (recallEnabled) expect(log).toHaveBeenCalled();
    } finally {
      log.mockRestore();
    }
  });
});

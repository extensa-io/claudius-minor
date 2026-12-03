import { ObjectId } from "mongodb";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  memories: vi.fn(),
  find: vi.fn(),
  insert: vi.fn(),
  classify: vi.fn(),
}));
vi.mock("@/lib/db", () => ({ collections: { memories: mocks.memories } }));
vi.mock("@/lib/memory-relation", () => ({
  classifyMemoryRelation: mocks.classify,
}));

const persistenceEnabled = false;
const maintenanceEnabled = false;
const owner = new ObjectId();
const thread = new ObjectId();
const candidate = {
  content: "Learning pottery",
  category: "fact" as const,
  confidence: 0.9,
  importance: 0.8,
};

beforeEach(() => {
  vi.clearAllMocks();
  mocks.memories.mockResolvedValue({
    aggregate: () => ({ toArray: async () => [] }),
    find: mocks.find,
    insertOne: mocks.insert,
  });
  mocks.find.mockReturnValue({
    sort: () => ({ limit: () => ({ toArray: async () => [] }) }),
  });
  mocks.insert.mockResolvedValue({ insertedId: new ObjectId() });
  mocks.classify.mockResolvedValue(undefined);
});

describe("checkpoint memory persistence", () => {
  it("stores owner and source metadata only from Step 3 onward", async () => {
    const { persistCandidate } = await import("@/lib/persistence");
    await persistCandidate(candidate, owner, thread);
    if (persistenceEnabled) {
      expect(mocks.insert).toHaveBeenCalledExactlyOnceWith({
        userId: owner,
        content: candidate.content,
        category: candidate.category,
        importance: candidate.importance,
        sourceConversationId: thread,
        createdAt: expect.any(Date),
        status: "active",
      });
    } else {
      expect(mocks.memories).not.toHaveBeenCalled();
      expect(mocks.insert).not.toHaveBeenCalled();
    }
  });

  it("keeps Step 3 insert-only and reserves duplicate decisions for final", async () => {
    mocks.find.mockReturnValue({
      sort: () => ({
        limit: () => ({
          toArray: async () => [
            {
              _id: new ObjectId(),
              userId: owner,
              content: candidate.content,
              category: candidate.category,
            },
          ],
        }),
      }),
    });
    const { persistCandidate } = await import("@/lib/persistence");
    await persistCandidate(candidate, owner, thread);
    if (maintenanceEnabled) {
      expect(mocks.find).toHaveBeenCalledWith({
        userId: owner,
        status: "active",
      });
      expect(mocks.insert).not.toHaveBeenCalled();
    } else if (persistenceEnabled) {
      expect(mocks.find).not.toHaveBeenCalled();
      expect(mocks.insert).toHaveBeenCalledOnce();
    } else {
      expect(mocks.memories).not.toHaveBeenCalled();
    }
    expect(mocks.classify).not.toHaveBeenCalled();
  });
});

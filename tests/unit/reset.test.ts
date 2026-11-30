import { ObjectId } from "mongodb";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  resolveCurrentUser: vi.fn(),
  find: vi.fn(),
  deleteConversations: vi.fn(),
  deleteMemories: vi.fn(),
  deleteThread: vi.fn(),
  acquireOperation: vi.fn(),
  release: vi.fn(),
  operationResponse: vi.fn(),
}));
vi.mock("@/lib/user", () => ({
  resolveCurrentUser: mocks.resolveCurrentUser,
  UserError: class extends Error {},
}));
vi.mock("@/lib/operations", () => ({
  acquireOperation: mocks.acquireOperation,
  OperationError: class extends Error {},
  operationResponse: mocks.operationResponse,
}));
vi.mock("@/lib/conversation-store", () => ({
  getConversationStore: async () => ({
    find: mocks.find,
    deleteMany: mocks.deleteConversations,
  }),
}));
vi.mock("@/lib/db", () => ({
  collections: {
    memories: async () => ({ deleteMany: mocks.deleteMemories }),
  },
}));
vi.mock("@/lib/checkpointer", () => ({
  getCheckpointer: async () => ({ deleteThread: mocks.deleteThread }),
}));

import { UserError } from "@/lib/user";
import { OperationError } from "@/lib/operations";
import { POST } from "@/app/api/reset/route";

const userId = new ObjectId();
const conversationId = new ObjectId();
const code = "a-private-presenter-access-code";
function request(authorized = true) {
  return new Request("http://localhost/api/reset", {
    method: "POST",
    headers: authorized ? { "x-access-code": code } : {},
  });
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("APP_ACCESS_CODE", code);
  mocks.resolveCurrentUser.mockResolvedValue({ _id: userId });
  mocks.acquireOperation.mockResolvedValue(mocks.release);
  mocks.release.mockResolvedValue(undefined);
  mocks.find.mockReturnValue({
    toArray: async () => [{ _id: conversationId, userId }],
  });
  mocks.deleteConversations.mockResolvedValue({ deletedCount: 1 });
  mocks.deleteMemories.mockResolvedValue({ deletedCount: 2 });
});

describe("reset persona", () => {
  it("rejects unauthenticated requests before accessing data", async () => {
    expect((await POST(request(false))).status).toBe(401);
    expect(mocks.resolveCurrentUser).not.toHaveBeenCalled();
    expect(mocks.acquireOperation).not.toHaveBeenCalled();
  });

  it("accepts a bodyless POST and deletes only the cookie-resolved persona's data", async () => {
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      conversationsDeleted: 1,
      memoriesDeleted: 2,
    });
    expect(mocks.find).toHaveBeenCalledWith({ userId });
    expect(mocks.deleteThread).toHaveBeenCalledExactlyOnceWith(
      conversationId.toString(),
    );
    expect(mocks.deleteConversations).toHaveBeenCalledWith({
      userId,
      _id: { $in: [conversationId] },
    });
    expect(mocks.deleteMemories).toHaveBeenCalledWith({ userId });
    expect(mocks.acquireOperation).toHaveBeenCalledWith(userId);
    expect(mocks.release).toHaveBeenCalledExactlyOnceWith();
  });

  it("ignores a user ID supplied in the request body", async () => {
    const otherUserId = new ObjectId();
    const response = await POST(
      new Request("http://localhost/api/reset", {
        method: "POST",
        headers: {
          "x-access-code": code,
          "content-type": "application/json",
        },
        body: JSON.stringify({ userId: otherUserId.toString() }),
      }),
    );
    expect(response.status).toBe(200);
    expect(mocks.find).toHaveBeenCalledExactlyOnceWith({ userId });
    expect(mocks.deleteMemories).toHaveBeenCalledExactlyOnceWith({ userId });
  });

  it("does not delete data when the operation lock is busy", async () => {
    const error = new OperationError("An operation is already active.", 409);
    mocks.acquireOperation.mockRejectedValue(error);
    mocks.operationResponse.mockReturnValue(
      Response.json({ error: error.message }, { status: 409 }),
    );
    expect((await POST(request())).status).toBe(409);
    expect(mocks.operationResponse).toHaveBeenCalledWith(error);
    expect(mocks.find).not.toHaveBeenCalled();
    expect(mocks.deleteThread).not.toHaveBeenCalled();
    expect(mocks.deleteConversations).not.toHaveBeenCalled();
    expect(mocks.deleteMemories).not.toHaveBeenCalled();
    expect(mocks.release).not.toHaveBeenCalled();
  });

  it("requires a selected persona", async () => {
    mocks.resolveCurrentUser.mockRejectedValue(
      new UserError("Choose a persona"),
    );
    expect((await POST(request())).status).toBe(400);
    expect(mocks.find).not.toHaveBeenCalled();
  });

  it("keeps ownership records if checkpoint deletion fails so reset can be retried", async () => {
    mocks.deleteThread.mockRejectedValue(new Error("Unavailable"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await POST(request())).status).toBe(503);
    expect(mocks.deleteConversations).not.toHaveBeenCalled();
    expect(mocks.deleteMemories).not.toHaveBeenCalled();
    expect(mocks.release).toHaveBeenCalledExactlyOnceWith();
    log.mockRestore();
  });
});

import { ObjectId } from "mongodb";
import { collections } from "@/lib/db";
import type { Candidate } from "@/lib/schemas";

export async function persistCandidate(
  candidate: Candidate,
  userId: ObjectId,
  conversationId: ObjectId,
): Promise<void> {
  const memories = await collections.memories();
  // Final adds duplicate and replacement decisions before persistence.
  await memories.insertOne({
    userId,
    content: candidate.content,
    category: candidate.category,
    importance: candidate.importance,
    sourceConversationId: conversationId,
    createdAt: new Date(),
    status: "active",
  });
}

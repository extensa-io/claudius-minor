import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import {
  Annotation,
  END,
  MemorySaver,
  MessagesAnnotation,
  START,
  StateGraph,
} from "@langchain/langgraph";
import { buildChatModel } from "@/lib/model";
import { boundedContext } from "@/lib/context";
import { requiredEnv } from "@/lib/env";
import { memoryNote, SYSTEM_PROMPT } from "@/lib/prompt";
import { type RetrievedMemory } from "@/lib/memory";

const State = Annotation.Root({
  ...MessagesAnnotation.spec,
  memoryContext: Annotation<string>({
    reducer: (_previous, next) => next,
    default: () => "",
  }),
  usedMemories: Annotation<RetrievedMemory[]>({
    reducer: (_previous, next) => next,
    default: () => [],
  }),
});

async function loadContext() {
  // TODO step 3: retrieve owner-filtered profile and relevant memories.
  return { memoryContext: "", usedMemories: [] };
}

async function agent(state: typeof State.State) {
  // TODO step 1: bind web search and route tool results back to the agent.
  const runnable = buildChatModel(requiredEnv("CHAT_MODEL"), 1024);

  const system = [
    SYSTEM_PROMPT.replace("{{date}}", new Date().toISOString().slice(0, 10)),
    state.memoryContext,
  ]
    .filter(Boolean)
    .join("\n\n");
  const response = await runnable.invoke([
    new SystemMessage(system),
    ...boundedContext(state.messages),
  ]);
  return { messages: [response] };
}

const builder = new StateGraph(State)
  .addNode("load_context", loadContext)
  .addNode("agent", agent)
  .addEdge(START, "load_context")
  .addEdge("load_context", "agent")
  .addEdge("agent", END);

let graphPromise: Promise<ReturnType<typeof builder.compile>> | undefined;
export async function getChatGraph() {
  // TODO step 2: persist thread state with MongoDBSaver.
  graphPromise ??= Promise.resolve(
    builder.compile({ checkpointer: new MemorySaver() }),
  );
  return graphPromise;
}

export { HumanMessage };
export type AgentState = typeof State.State;
export function renderMemoryNote(
  profile: RetrievedMemory[],
  relevant: RetrievedMemory[],
) {
  return memoryNote(profile, relevant);
}

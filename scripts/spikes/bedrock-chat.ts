import { buildChatModel } from "../../src/lib/model";
import { requiredEnv } from "../../src/lib/env";

async function main() {
  const model = buildChatModel(requiredEnv("CHAT_MODEL"), 128);
  for await (const chunk of await model.stream("Say hello in three words."))
    process.stdout.write(chunk.content.toString());
  process.stdout.write("\n");
}

main().catch((error: unknown) => {
  console.error(
    "Bedrock chat spike failed:",
    error instanceof Error ? error.message : "unknown error",
  );
  process.exitCode = 1;
});

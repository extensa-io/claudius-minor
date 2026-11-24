import { extractMemories } from "../../src/lib/extraction";

async function main() {
  const result = await extractMemories(
    "Human: Remember that I prefer concise TypeScript examples. " +
      "Assistant: I will keep that in mind.",
  );
  if (!result.memories.length)
    throw new Error("Bedrock returned no memory for the supplied preference.");
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error: unknown) => {
  console.error(
    "Bedrock structured-output spike failed:",
    error instanceof Error ? error.message : "unknown error",
  );
  process.exitCode = 1;
});

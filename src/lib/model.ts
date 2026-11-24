import { ChatBedrockConverse } from "@langchain/aws";
import { env, requiredEnv } from "@/lib/env";

const DEFAULT_MAX_TOKENS = 4096;

export function buildChatModel(
  modelId: string,
  maxTokens = DEFAULT_MAX_TOKENS,
) {
  return new ChatBedrockConverse({
    model: modelId,
    region: env.AWS_REGION,
    credentials: {
      accessKeyId: requiredEnv("AWS_ACCESS_KEY_ID"),
      secretAccessKey: requiredEnv("AWS_SECRET_ACCESS_KEY"),
    },
    maxTokens,
    streamUsage: true,
  });
}

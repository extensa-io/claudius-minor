import { z } from "zod";

const EnvSchema = z.object({
  MONGODB_URI: z.string().url().optional(),
  AWS_ACCESS_KEY_ID: z.string().min(1).optional(),
  AWS_SECRET_ACCESS_KEY: z.string().min(1).optional(),
  AWS_REGION: z.string().min(1).default("us-east-1"),
  CHAT_MODEL: z.string().min(1).optional(),
  EXTRACTION_MODEL: z.string().min(1).optional(),
  TAVILY_API_KEY: z.string().min(1).optional(),
});

export type Env = z.infer<typeof EnvSchema>;

export function parseEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const values = Object.fromEntries(
    Object.entries(source).map(([key, value]) => [
      key,
      value?.trim() === "" ? undefined : value,
    ]),
  );
  const parsed = EnvSchema.safeParse(values);
  if (!parsed.success) {
    const names = parsed.error.issues
      .map((issue) => issue.path.join("."))
      .join(", ");
    throw new Error(
      `Invalid environment configuration. Check these variables: ${names}`,
    );
  }
  return parsed.data;
}

export const env = parseEnv();

export function requiredEnv<
  K extends
    | "MONGODB_URI"
    | "AWS_ACCESS_KEY_ID"
    | "AWS_SECRET_ACCESS_KEY"
    | "CHAT_MODEL"
    | "EXTRACTION_MODEL"
    | "TAVILY_API_KEY",
>(name: K): NonNullable<Env[K]> {
  const value = env[name];
  if (!value) throw new Error(`Missing required environment variable ${name}.`);
  return value as NonNullable<Env[K]>;
}

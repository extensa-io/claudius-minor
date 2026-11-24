# Run the verification spikes

Add credentials to `.env` only. `CHAT_MODEL` and `EXTRACTION_MODEL` should be Bedrock model IDs available in the configured AWS region. The example uses Claude Sonnet for chat and Claude Haiku for extraction.

The Bedrock scripts need AWS credentials and the model IDs. The Atlas scripts need `MONGODB_URI`. Atlas Automated Embedding does not require separate AWS credentials.

Run `pnpm spike:bedrock-chat`, `pnpm spike:bedrock-tools`, `pnpm spike:bedrock-structured`, `pnpm spike:atlas-index`, `pnpm spike:atlas-lag`, and `pnpm spike:atlas-calibration` as credentials become available. An Atlas test collection named `spike_memories` is used. Review and remove its records and vector index after running the spikes.

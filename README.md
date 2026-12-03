# Claudius Minor

Claudius Minor is a small chat agent with Claude models, durable conversations, web search, and long-term personal memory. It runs on Vercel and uses MongoDB Atlas for the application backend, graph checkpoints, memory records, and vector retrieval. Atlas Automated Embedding powers semantic memory search with Voyage `voyage-4` without adding embedding code or an embedding SDK to the app.

The core idea is this: MongoDB as your agent's entire backend, from vector store to memory management system.

- [Open Claudius Minor](https://claudius-minor.vercel.app/)
- [AWS re:Invent 2026 slides](https://claudius-minor.vercel.app/slides)
- [AWS re:Invent 2026 session resources](https://landing.mdb.link/riv-2026)
- [Build Agents with MongoDB Skill Badge](https://mdb.link/riv-2026-badge)

## Architecture

```mermaid
flowchart LR
  Browser[Next.js chat and persona switcher] --> API[Next.js route handlers on Vercel]
  API --> Graph[LangGraph agent]
  Graph --> Model[AWS Bedrock Claude models]
  Graph --> Tavily[Tavily web search]
  Graph --> Atlas[(MongoDB Atlas)]
  Atlas --> Checkpoints[MongoDBSaver checkpoints]
  Atlas --> Memories[Memories with Atlas Automated Embedding]
  Memories --> Recall[Profile and relevant recall]
  API --> Extraction[Background memory extraction]
  Extraction --> Model
  Extraction --> Atlas
```

## Prerequisites

- Node.js 22 or newer and pnpm
- A MongoDB Atlas cluster with Atlas Vector Search and Automated Embedding
- AWS credentials with permission to invoke Claude models through Amazon Bedrock
- A Tavily API key

## Run locally

1. Install packages with `pnpm install`.
2. Copy `.env.example` to `.env` and add MongoDB, AWS, and Tavily credentials. Set `CHAT_MODEL` and `EXTRACTION_MODEL` to Bedrock Claude model IDs available in your AWS region.
3. Allow Atlas network access from your development machine.
4. Create collections, indexes, vector index, and personas with `pnpm db:setup`.
5. Optionally verify model access with `pnpm spike:bedrock-chat` and `pnpm spike:bedrock-tools`.
6. Start the app with `pnpm dev` and open `http://localhost:3000`.

Use the persona switcher to choose Angela, Betty, or Caroline. The cookie is an instructional user switcher, not authentication.

## Deploy

Deploy the Next.js app to Vercel and configure the variables from `.env.example` in the Vercel project settings. Configure MongoDB Atlas network access for the deployment's outbound connections. Use the Vercel-provided outbound IP feature or an appropriate Atlas network access rule for your plan and deployment setup.

## Presenter access

Set `APP_ACCESS_CODE` as a runtime **SECRET** on the Vercel project before deploying. Generate a high-entropy code with `openssl rand -hex 24`. Any nonblank length is accepted, but a long random code is recommended for a publicly hosted app. Access requires an exact code match in every environment; local development has no automatic bypass.

For temporary alternative access, set `APP_ACCESS_BYPASS_CODE` and `APP_ACCESS_BYPASS_EXPIRES_ON`. The date must be a real calendar date in `YYYY-MM-DD` format. For example, a bypass code of `local` with an expiration of `2026-12-03` works through 23:59:59.999 UTC on December 3 and stops at midnight UTC on December 4. Both settings are required. Missing, blank, malformed, or expired bypass settings disable the bypass. The normal access code remains valid independently of the bypass expiration. An active bypass can also work without a normal code; without either usable credential, all API requests fail closed.

The bypass works in both development and production. Treat its code as a runtime **SECRET**, not as a public switch. Restart the local server or redeploy after changing these settings.

Enter the code on the homepage to open the demo. The browser keeps it only in React memory and sends it in the `x-access-code` header on every API request, including streaming chat. It never stores the code in a cookie, URL, local storage, or session storage. Reloading the page or clicking **Lock demo** requires entering it again. The existing persona cookie still selects Angela, Betty, or Caroline; it does not grant API access.

Use **Reset persona** to delete every conversation, checkpoint transcript, and memory for the selected persona. Read the warning, then click **Delete persona data**; no typing is required. Other personas stay untouched; reset each one separately for a clean demo. The server rejects reset while another chat, extraction, reset, or memory deletion runs. Extraction finishes inside the chat stream before the server releases its shared lock. The reset is irreversible.

Keep both codes private and enter them off-screen before presenting. Anyone who knows a currently valid code can use the shared personas and consume inference and search credits. The backend limits the shared demo to one active mutation, 10 accepted chat attempts per minute, and 200 per UTC day. MongoDB stores the lock and counters across instances and restarts. These request limits are not a monetary spending cap. Rotate the deployment secret and redeploy if it leaks. In-flight requests can still finish after locking or rotating the code.

### Demo safeguards

Set `DEMO_CHAT_ENABLED=false` on the deployment and redeploy to stop new chat requests. Reset and reads remain available. Stop the Vercel project deployment for an immediate emergency shutdown. Configure AWS budgets, Bedrock quotas, and provider controls separately where supported; billing alerts alone do not stop requests.

Each chat input allows 4,000 characters. Inference uses at most 24 recent messages and 24,000 serialized content characters, keeping complete turns rather than orphan tool results. Chat output allows 1,024 tokens per invocation, extraction 2,048, and relation comparison 1,024. Extraction allows at most five candidates per turn. Chat has a 120-second graph deadline and bounded inference retries and timeouts. Full transcripts remain in checkpoints.

The exclusive operation lock deliberately does not expire. A paused worker must not resume writing after another worker resets its data. If a process crashes while holding it, stop all app instances, then run `CONFIRM_DEMO_STOPPED=yes pnpm demo:unlock` using the deployment's MongoDB credentials before restarting. Never clear the lock while workers are running. Run `pnpm db:setup` to add the usage-counter TTL index; the lock and counters otherwise work without setup.

Run `pnpm verify:live` with `APP_URL`, `APP_ACCESS_CODE`, and the matching `MONGODB_URI` to check deployment memory extraction, vector indexing, fresh-conversation recall, and supersession lineage. It creates marked synthetic project memories and removes only its own conversations and memories afterward. It uses real Bedrock inference credits and must run when no presenter chat is active.

For scripted API checks, include `x-access-code` in each request. Do not commit a populated code or use a `NEXT_PUBLIC_` variable.

## Clear demo data

Run this from the current main worktree to clear conversations, memories, checkpoints, checkpoint writes, and usage counters in `claudius-minor-app` on the configured cluster:

```bash
pnpm db:reset
```

The hosted and local apps can stay running. Reset acquires the same exclusive operation lock as chat and extraction; if an operation is active, it refuses without deleting anything. Wait for completion and retry. It never removes another worker's lock. A stale crash lock still requires the documented `demo:unlock` recovery.

Personas, collections, and indexes are preserved. No `pnpm db:setup` is needed afterward. Refresh open app tabs after reset; vector-search visibility may briefly lag behind deletions. The deletion is irreversible and may be partial if the database fails during cleanup. The command uses the app's `DATABASE_NAME` constant, not the database suffix in the connection URI. This script is included in `main` and every rebuilt checkpoint.

## AWS re:Invent 2026 slides

The 25-minute AWS re:Invent 2026 presentation lives under `public/presentation/` and is hosted alongside the app in the same Vercel deployment. No separate slide hosting service is needed. The visual theme follows [memory-deck](https://github.com/mongodb-developer/memory-deck): dark navy, Inter body text, green condensed headings, rounded panels, curved-grid section backgrounds, and the MongoDB branded footer. Fonts and artwork stay bundled locally. The 22-slide deck follows three live changes: web search, durable conversations, and personal memory. A flow diagram explains extraction and retrieval before their combined implementation. Memory maintenance remains a brief concept explanation, not another live demo. The deck previews the skill badge and session resources immediately after the personal introduction, repeats the badge QR code at the end, and closes with a Thank You slide. The runbook targets a 20-minute finish with five minutes reserved for recovery. Personal memory gets four minutes, including its flow explanation, one restart, extraction, and fresh-thread recall.

### Open the slides

- **Locally:** run `pnpm dev`, then open [localhost:3000/slides](http://localhost:3000/slides).
- **Hosted:** open [claudius-minor.vercel.app/slides](https://claudius-minor.vercel.app/slides).
- `/slides` redirects to `/presentation/index.html`, the standalone Reveal.js deck. Its scripts, fonts, and images are bundled locally; viewing it does not require database or inference credentials.

### Present

- Use the visible **← / →** buttons, arrow keys, or Space to navigate.
- Click **Speaker notes (S)** or press `S` to open attendee-friendly explanations, the upcoming slide, and a timer in a separate window. The public notes expand on the concepts and link to resources; they contain no presenter instructions. Allow browser popups.
- Press `F` for fullscreen. Click **Hide controls (P)** or press `P` to toggle presenter controls.
- Project only the audience slide window, not the speaker-notes window or credentials.
- Counters and URL hashes start at 1, including the title. Append `#/5` to the standalone deck URL to open **What we’re building today**.

### Offline and PDF

To serve just the deck without Next.js, run `python3 -m http.server 3101 --directory public/presentation` and open `http://localhost:3101`. All presentation assets work without an internet connection once available locally.

To export a PDF, open `/presentation/index.html?print-pdf` in Chromium and print to PDF with background graphics enabled and no margins. Speaker notes and presenter controls are excluded.

See [PRESENTATION-GUIDE.md](.assets/PRESENTATION-GUIDE.md) for deck maintenance, offline serving, PDF export, visual conventions, and badge concept coverage.

## Livestream guide

See [LIVESTREAM-GUIDE.md](.assets/LIVESTREAM-GUIDE.md) for the event runbook: isolated local setup, service preflight, prepared checkpoint commands, demos, timing, and recovery. The walkthrough shows a diff, loads the next tag, and demonstrates its behavior; it requires no live typing or deployment between steps.

The linear walkthrough has three numbered lesson tags and two bookends: `start`, `step-1`, `step-2`, `step-3`, and `final`. Step 1 adds search tools. Step 2 adds durable conversation headers and checkpoints. Step 3 adds extraction, owner-scoped inserts, and profile/vector recall together. The live build ends with a fact recalled in a fresh conversation and kept separate from another persona. The final bookend adds memory maintenance and matches the reference `main` tree.

All snapshots share the Bedrock factory, patched Next.js version, dependencies, branded deck, dated access bypass, button-only reset, and operation safeguards. The local app changes capabilities only at the three lesson transitions. Vercel serves the completed fallback and slides independently. Switching tags never deploys the app or resets Atlas data.

The old fourth and fifth lesson tags are retired. After publishing the regenerated sequence, synchronize another clone with `git fetch origin --prune --prune-tags --force`. Do not fetch an older remote sequence over the local rebuild before publication. Stop the live dev server and review local edits before switching; do not discard work to force a checkout. The introduction contrasts learned model knowledge with current evidence; a wrong answer is possible, not guaranteed. Rehearse and verify sources before the event.

## Known limitations

- Atlas Automated Embedding is asynchronous. A recently written memory may not appear in vector search immediately.
- Two similar memories extracted in the same batch cannot find one another through vector search before the index processes them.
- The cookie persona switcher demonstrates isolation but does not provide authentication.
- Vercel-to-Atlas connectivity depends on the configured Vercel outbound networking and Atlas access rules.
- Semantic similarity selects related memories; a structured model comparison decides whether facts duplicate, replace, or coexist. This adds inference cost to memory writes.

## Claudius article series

[Read the Claudius introduction](https://dev.to/mongodb/im-building-my-own-claude-based-chatbot-powered-by-mongodb-42j8)

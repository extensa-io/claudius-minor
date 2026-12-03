# Claudius Minor at AWS re:Invent 2026

This runbook covers three live changes: web-search tools, durable conversations, and personal memory. Extraction and recall remain distinct operations, but share one implementation checkpoint and demonstration. The live build ends at `step-3`. Explain maintenance briefly without another diff, restart, or request.

For deck controls, visuals, PDF export, and badge coverage, see [PRESENTATION-GUIDE.md](PRESENTATION-GUIDE.md).

## Day-of readiness

Before using the schedule on stage:

- Confirm the hosted deck has **22 slides**, three numbered implementation steps, the MongoDB footer, and **BUILD AGENTS WITH MONGODB** on both badge slides. A 23-slide deck is the previous version and does not match this schedule.
- Confirm the published sequence is `start → step-1 → step-2 → step-3 → final`. A local rebuild does not publish branches or tags. **Do not fetch the old remote tags over the rebuilt local sequence.**
- Prepare the live worktree before presenting. Rebuilding tags does not move its detached HEAD or update its dependencies and `.env`.
- Verify the access code or inclusive UTC bypass expiration, Bedrock credentials, Atlas network access, and one complete rehearsal from the venue network. Keep the PDF backup available.

To reuse the existing live worktree, stop its server and inspect `git status --short`. Preserve any wanted edits first. If its only tracked edit is generated `next-env.d.ts`, preserve that file with:

```bash
git stash push -m "Preserve generated types before presentation" -- next-env.d.ts
```

Once the local tags are verified and edits are safely preserved, from the live worktree:

```bash
git switch --detach start
pnpm install --frozen-lockfile
pnpm dev
```

Verify that the app displays `start · No tools · transient chat`. Keep `.env` private and confirm it uses Bedrock settings. Do not remove or force-switch the worktree simply to prepare it.

## Environments and resources

| Environment | Purpose |
|---|---|
| [Hosted slides](https://claudius-minor.vercel.app/slides) | Presentation independent of local app restarts |
| Local walkthrough worktree | Switch between prepared source snapshots |
| [Completed hosted app](https://claudius-minor.vercel.app/) | Showcase and labeled fallback |
| Demo Atlas cluster | Disposable synthetic data; separate cluster for isolation |

The project slide opens the completed hosted app. The starting-demo slide opens localhost. Bedrock supplies inference even when Next.js runs locally; models do not run on the laptop.

Resources: https://landing.mdb.link/riv-2026. Badge: https://mdb.link/riv-2026-badge.

## Checkpoints and version boundaries

| Tag | Capability added |
|---|---|
| `start` | Streamed chat without tools; headers and MemorySaver messages remain in process memory |
| `step-1` | Web-search binding, tool execution, and the result loop |
| `step-2` | MongoDB conversation headers and MongoDBSaver checkpoints |
| `step-3` | Extraction, owner-scoped inserts, and profile/vector recall together |
| `final` | Completed app with duplicate/replacement decisions, for preflight and follow-up |

The linear history is `start → step-1 → step-2 → step-3 → final`. All snapshots share the Bedrock factory, dependencies, branded deck, dated access bypass, button-only reset, and operation safeguards. `final` matches the reference `main` tree. Step 3 uses insert-only persistence; final adds recent-write checks and structured memory-relation comparison. Lineage writes are not atomic.

The old fourth and fifth lesson tags are retired. After publishing the revised branch and tags, synchronize another clone with:

```bash
git fetch origin --prune --prune-tags --force
```

Do not fetch an older remote sequence over a local rebuild before publication. Existing worktrees remain on their old commits until deliberately switched. Stop the server and inspect local edits first. Tag switches never deploy or reset Atlas data.

## Prepare the local worktree

### Preserve an existing worktree

Stop its server and return to the original repository:

```bash
cd /Users/nestor.daza/Massive/Repos/claudius-minor
git -C ../claudius-minor-live status --short
```

Use your own path on another machine. Save wanted edits and privately back up `.env`; Git does not preserve ignored credentials. Do not force a checkout or remove a worktree with unreviewed changes.

To replace a worktree deliberately, back up ignored files and use:

```bash
git worktree remove ../claudius-minor-live
```

If Git refuses, inspect the remaining files rather than using `--force`. If the folder was already deleted, recover from an existing directory with `git worktree prune`. A terminal that reports `ENOENT` or `uv_cwd` needs a fresh `cd`, even when the same path has been recreated.

### Create a fresh worktree

After publication, from the original repo and only if the live folder is absent:

```bash
git fetch origin --prune --prune-tags --force
git worktree add ../claudius-minor-live start
cd ../claudius-minor-live
pnpm install --frozen-lockfile
```

Choose another path if a worktree already exists. Detached HEAD is intentional. Use Node 22 or newer. Recreating a folder or switching tags does not reset Atlas data.

Restore `.env` privately into this worktree, not the original repository. Required settings:

- `MONGODB_URI`: the disposable demo cluster.
- `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`: Bedrock credentials and region.
- `CHAT_MODEL`, `EXTRACTION_MODEL`: available Bedrock inference profiles.
- `TAVILY_API_KEY`: search credentials.
- `APP_ACCESS_CODE`: the private normal access code; alternatively configure both dated bypass settings.

All checkpoints support `APP_ACCESS_BYPASS_CODE` and inclusive UTC `APP_ACCESS_BYPASS_EXPIRES_ON`. Enter a valid code off-screen after refreshing. Never display or commit credentials.

The accessor and MongoDBSaver explicitly select `claudius-minor-app`. Changing the URI's database suffix does not isolate apps on the same cluster. A separate cluster provides isolation. Shared apps compete for the same mutation lock and see the same disposable records. Allow Atlas connections from the presenter network.

### Service preflight

Before the event:

```bash
pnpm spike:bedrock-chat
pnpm spike:bedrock-tools
pnpm spike:bedrock-structured
pnpm db:setup
```

Setup creates collections/indexes, waits for vector-index readiness, and seeds Angela, Betty, and Caroline. Verify each snapshot with `pnpm check` during preflight, not on stage.

Run the full credential-backed suite at the final bookend, then return to start:

```bash
git switch --detach final
pnpm check
pnpm test:integration
git switch --detach start
pnpm dev
```

The full suite expects final's memory maintenance, so do not run it against intentional stubs or insert-only Step 3. Integration tests live under `tests/integration`, use real services, and consume inference/search credits. Skips and unit tests do not prove provider behavior. Rehearse extraction and fresh-thread recall at Step 3 with real services. Measure indexing visibility rather than inventing a latency or treating profile retrieval as proof of Vector Search.

## 25-minute schedule

The deck has 22 slides, numbered from 1. Target a 20-minute finish and reserve five minutes for latency and recovery. Tools and durable state each receive two minutes. The complete personal-memory segment receives four minutes, including its flow explanation and one checkpoint switch.

| Elapsed time | Slides and activity |
|---|---|
| 00:00–01:00 | 1–4, title, introduction, and brief badge/resources invitation |
| 01:00–01:30 | 5, the app we are building |
| 01:30–04:30 | 6–9, agent components, action loop, when to use an agent, and planning |
| 04:30–05:30 | 10, starting app: one current-information question, no tools |
| 05:30–06:00 | 11, model, application, and data stack |
| 06:00–08:00 | 12, Step 1: diff, switch, and live search |
| 08:00–09:00 | 13–14, MongoDB/Voyage and memory scopes |
| 09:00–11:00 | 15, Step 2: durable state, restart, and restore a thread |
| 11:00–11:45 | 16, conversation → extract/store → retrieve → answer |
| 11:45–15:00 | 17, Step 3: combined diff, one switch, extraction and fresh-thread recall |
| 15:00–15:30 | 18, maintenance concept; no new request or switch |
| 15:30–16:30 | 19, connect evidence already shown to user-visible proof |
| 16:30–17:30 | 20, recap the badge concepts |
| 17:30–19:30 | 21, hold the badge QR long enough to scan |
| 19:30–20:00 | 22, thank-you |
| 20:00–25:00 | Recovery buffer; no planned new material |

Keep a timer visible. For Steps 1–2, budget about 30 seconds each for diff and switch. For Step 3, budget one minute for the combined diff and 30 seconds for its single switch. Rehearse on the actual machine. A stalled call is not a reason to repeat requests or sacrifice the closing scan. Do not add open-ended Q&A to this cut.

### Badge coverage

| Concept | Slides |
|---|---|
| Reasoning, tools, memory; adaptive versus fixed workflow | 6–8, 20 |
| Plan tasks, data, and tools | 9, 20 |
| Callable functions; APIs, document queries, vector retrieval | 7, 9, 12–13, 16–17 |
| LLM selects; code executes; cyclical tool-result loop | 6–7, 12, 20 |
| Cross-thread personalization without retraining | 14, 16–17, 19–20 |
| Ordered session turns and stable thread identity | 14–15, 20 |

Teach concepts, not assessment wording or an answer key. Combining extraction and recall does not remove either concept. Maintenance remains a brief explanation rather than another live lesson.

## Configure diffs once

In the live worktree:

```bash
git config --local diff.tool vscode
git config --local difftool.vscode.cmd 'code --wait --diff "$LOCAL" "$REMOTE"'
git config --local difftool.prompt false
```

If `code` is missing, use VS Code's **Shell Command: Install 'code' command in PATH**, then open a new terminal. On macOS, the explicit executable path also works:

```bash
git config --local difftool.vscode.cmd '"/Applications/Visual Studio Code.app/Contents/Resources/app/bin/code" --wait --diff "$LOCAL" "$REMOTE"'
```

Diffs display the previous snapshot on the left and the next on the right. Close each tab to advance. Increase the font size. Difftool displays code but does not switch the running app. Dependency files remain identical across snapshots, so no install is needed between steps.

Before each switch, finish the active chat/extraction, stop the dev server with Control+C, and inspect any tracked edits. Never force a switch or discard unknown work. The untracked `.env` remains in place.

## Starting app

On `start`, select Angela and ask one rehearsed current-event question. Show streamed text and the empty memory panel. There is no search tool or live evidence. The answer may be stale, wrong, or appropriately uncertain; do not promise a hallucination.

Choose a recent settled fact, verify it privately with a trusted source/date, and reuse that exact question for Step 1. Avoid volatile counts, future events, or ambiguous questions. If the model knows the fact by chance, it still cannot verify it live. Do not present invented links as evidence.

Headers and MemorySaver messages remain in process memory through Step 1. Browser refresh preserves the server; restart clears both. Verify this in preflight, then observe the clearing after the already-planned Step 1 switch rather than adding a restart. Users, access controls, locks, and counters still use MongoDB.

## Step 1, tools

```bash
git difftool --tool=vscode start step-1 -- src/lib/agent.ts src/lib/prompt.ts
```

Explain schema, binding, ToolNode execution, conditional routing, and the result loop. Searches are bounded to four results per turn. Close the diff tabs, stop the server, then:

```bash
git switch --detach step-1 && pnpm dev
```

Start a fresh conversation and repeat the current-event question. Show search activity and source links. Check the answer against trusted evidence; tool execution does not prove accuracy. Rehearse an explicit search request because tool selection is not guaranteed.

## Step 2, durable conversations

```bash
git difftool --tool=vscode step-1 step-2 -- src/lib/agent.ts src/lib/conversation-store.ts
```

Explain MongoDB headers, MongoDBSaver, stable `thread_id`, and ownership verification. Close the tabs and stop the server:

```bash
git switch --detach step-2 && pnpm dev
```

Create a conversation in this snapshot, send a message, restart, and reopen it. Earlier transient messages do not migrate automatically. The server verifies ownership before returning checkpoint-derived history.

## Step 3, personal memory

On slide 16, explain the flow for about 45 seconds. Extraction reads only new human/assistant text; tool calls and results cannot become personal facts. Retrieval selects owner-filtered context for a later answer.

On slide 17, show the combined diff for about one minute:

```bash
git difftool --tool=vscode step-2 step-3 -- src/lib/extraction.ts src/lib/persistence.ts src/lib/agent.ts
```

Explain watermark, structured validation, owner-scoped inserts, and profile/vector retrieval. Both paths filter by owner and active status. Close the tabs, stop the server after active operations finish, and switch once:

```bash
git switch --detach step-3 && pnpm dev
```

Tell Angela: `I am learning pottery.` Wait for extraction and show the fact. Start a fresh conversation and ask: `Suggest a weekend activity based on my interests.` Inspect the memories-used indicator. Fresh-thread recall is the payoff, not merely a durable transcript. Switch to Betty and confirm Angela's facts are absent in the memory panel without another chat request.

Use synthetic data. A profile query can find a fact before its vector is searchable; do not claim vector recall from that alone. Extraction may make mistakes. Recall failures must not break chat. The persona cookie is a learning-app switcher, not authentication.

## Maintenance and close

Stay on `step-3`. Spend 30 seconds on slide 18:

> New facts are inserted, duplicates are skipped, and changed facts supersede older records. The completed app includes that maintenance logic.

Step 3 remains insert-only. Do not claim it already performs maintenance, switch to final on air, or submit a changed-fact request. Final supplies recent-write checks and structured relation comparison; similarity alone does not prove contradiction, and lineage updates are not atomic.

On slide 19, connect the evidence already shown to persistence, fresh-thread personalization, and isolation. Do not repeat the demonstrations. The hosted completed app is a labeled fallback, not another checkpoint.

On slide 21, hold https://mdb.link/riv-2026-badge and the supplied QR. The course is https://learn.mongodb.com/courses/ai-agents-with-mongodb. Attendance alone does not earn the badge. Finish with Thank You.

## Clear demo data

From current `main`:

```bash
pnpm db:reset
```

This irreversibly deletes conversations, memories, checkpoints, checkpoint writes, and usage counters in `claudius-minor-app`. Users, collections, and indexes remain. No setup or index rebuild is needed. The command uses `DATABASE_NAME`, not the URI suffix.

Apps can remain online, but reset refuses while another mutation holds the shared lock. Wait and retry; never clear another worker's lock. For a stale crash lock, stop all app instances before the documented `demo:unlock` recovery. Back up wanted data, refresh app tabs afterward, and acknowledge possible partial cleanup on database failure. Vector deletion visibility can lag. Switching tags performs no reset.

## Preflight and recovery

- Rehearse three switches and the complete talk. Target a 20-minute finish.
- Verify extraction and fresh-thread recall at Step 3 with real services.
- Keep maintenance conceptual and capped at 30 seconds.
- Confirm cluster/database selection and avoid concurrent hosted mutations.
- Open hosted slides, localhost, the editor, and the hosted fallback.
- Test keyboard/buttons, speaker-view popups, QR readability, and the PDF backup.
- Project only audience slides. Keep notes and credentials off-screen.
- Rehearse transitions with the venue's AV team.

If a provider fails, retry once only within the remaining time, then explain the failure and use a labeled fallback. Do not generate duplicates while waiting for indexing. A stored record proves persistence, not vector recall. If a switch fails, inspect changes and use only a rehearsed recovery; never force tags or discard unreviewed edits. No deployments occur between steps.

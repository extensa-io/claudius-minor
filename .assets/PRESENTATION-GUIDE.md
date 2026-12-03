# AWS re:Invent 2026 presentation guide

This document covers the deck's controls, implementation, visual design, and learning coverage. For environment setup, checkpoint commands, event timing, and recovery, use [LIVESTREAM-GUIDE.md](LIVESTREAM-GUIDE.md).

## Open and navigate

Open `/slides` on the local app or deployment. It redirects to `/presentation/index.html`, avoiding iframe focus issues. The hosted deck is https://claudius-minor.vercel.app/slides.

- Arrow buttons, arrow keys, and Space navigate.
- Home and End jump to the beginning and end; Escape opens the overview.
- **Speaker notes (S)** opens explanatory notes, upcoming slide, and timer. Allow popups.
- `F` toggles fullscreen; `P` toggles the visible controls.
- URL hashes and visible counters use 1-based numbering. `#/3` opens the opening badge announcement, `#/4` the session resources, `#/7` the agent diagram, `#/8` when to use an agent, `#/10` the demo introduction, `#/11` the stack, and `#/12` the tools checkpoint. `#/15` opens durable conversations; `#/16` opens the personal-memory flow before the combined implementation at `#/17`.

The 25-minute AWS re:Invent 2026 deck contains 22 slides and three live changes: search tools, durable conversations, and personal memory. The agent diagram follows the components slide, and the stack follows the starting-app demo. Slide 16 explains conversation → extract/store → retrieve → answer; slide 17 implements extraction and recall together as Step 3. Slide 18 explains maintenance briefly, and slide 19 connects persistence, personalization, and isolation. The live build ends at `step-3`; `final` contains the completed maintenance implementation. The runbook targets a 20-minute finish with five minutes of recovery buffer. Slide 3 duplicates the closing badge CTA to announce the opportunity after the personal introduction. Slide 4 links to https://landing.mdb.link/riv-2026. The supplied `.assets/qr-riv.png` replaces `resources-qr.png`, and `.assets/qr-badge.png` replaces `badge-qr.png`, without modifying either supplied image. The resource and badge links follow the event landing page, not the previous event's URLs. All three QR slides share a larger, bold URL style. Notes are public learning material, not a presenter script: keep them free of personal reminders, timing cues, rehearsal instructions, and assessment answers.

## Standalone serving and PDF

Scripts, fonts, slide images, and styles live under `public/presentation`; they do not depend on a CDN, service credentials, or the chat UI stylesheet.

```bash
python3 -m http.server 3101 --directory public/presentation
```

Open `http://localhost:3101`. Use an HTTP origin rather than `file://` for speaker-view browser security. The favicon references the app's `/icon.svg`, so it is available through the Next.js deployment, not a server restricted to the presentation folder alone.

For PDF export, open `/presentation/index.html?print-pdf` in Chromium, wait for fonts, then print with background graphics enabled and margins set to none. Notes and presenter controls are excluded.

## Source files and maintenance

| File | Responsibility |
|---|---|
| `public/presentation/index.html` | Slide content and attendee-friendly notes |
| `public/presentation/theme.css` | Fonts, colors, layout, and printing styles |
| `public/presentation/presentation.js` | Reveal.js configuration, controls, and per-slide branded footer |
| `public/presentation/grid.svg` | Local curved-grid artwork for titles, checkpoints, and closing |
| `public/presentation/vendor/` | Bundled Reveal.js runtime and plugins |
| `public/presentation/fonts/` | Font files and OFL licenses |
| `src/app/slides/page.tsx` | Redirect to the standalone deck |
| `tests/unit/presentation.test.ts` | Sequence, notes, coverage, CTA, and assets |

When adding or removing slides, update the tests, README count, badge map below, and runbook slide references. Keep visible numbering and URL hashes aligned. All non-divider content slides use a consistent heading and body grid; title, intro, demo, checkpoint, badge, and closing layouts are intentional exceptions.

Reveal.js is a development dependency because runtime assets are vendored. After upgrading it, copy `dist/reveal.js`, `dist/reveal.css`, `dist/plugin/notes.js`, `dist/plugin/highlight.js`, and `LICENSE` into the vendor folder, then verify controls and PDF export. Preserve vendor and font licenses. Keep assessment screenshots and intake contact information out of public assets.

## Visual design

Reference: [mongodb-developer/memory-deck](https://github.com/mongodb-developer/memory-deck), inspected at commit `ca5e51b`. The deck adopts its visual language while retaining Reveal.js and a 1080 × 607.5 canvas. The content, 22-slide sequence, three live changes, and event QR destinations stay specific to Claudius Minor.

- Inter body text, Special Gothic Condensed One headings, and Source Code Pro code. All fonts and OFL licenses are local.
- Navy `#001E2B` throughout, green `#00ED64` headings, white text, and blue/amber/purple accents.
- Rounded panels use `#022634` with subtle `#1C4252` borders. Code uses boxed panels and colored syntax.
- Standard content headings start at x54/y48. Three cards start at x54, x384, and x714.
- Title, checkpoint, and closing slides use a subtle curved-grid SVG background.
- Checkpoints pair a large green chapter number and white headline with a right-hand code panel.
- Badge CTAs pair the supplied badge artwork with a green right-hand panel containing the headline, supplied QR, and attendee link. The resources QR keeps a dark split layout.
- The requested MongoDB footer includes the leaf/wordmark, “BUILD ANYTHING. CHANGE EVERYTHING.”, and the slide count. The script clones it into each slide so it also appears on every PDF page.
- The enlarged thank-you stays free of the presenter name/link. The app's `/icon.svg` remains the favicon.

Keep branding limited to this requested footer and supplied badge artwork. Do not import the reference deck's simulated agent trace, example metrics, application claims, or presentation engine. The styling does not establish pixel-perfect correspondence with a different-content reference deck.

## Badge coverage

Primary attendee link: https://mdb.link/riv-2026-badge, as linked by https://landing.mdb.link/riv-2026. Course: https://learn.mongodb.com/courses/ai-agents-with-mongodb. Both badge slides use the supplied `.assets/qr-badge.png`; the resources slide uses `.assets/qr-riv.png`. Vision decoded them as `https://mdb.link/riv-2026-badge` and `https://mdb.link/riv-2026`. The corresponding slide links and displayed URLs match those payloads; the resource short link leads to the event landing page.

| Reference questions | Slides | Concepts |
|---|---|---|
| 1 | 6–7, 20 | Reasoning, tools, memory |
| 2 | 8, 20 | Adaptive multi-step tasks versus fixed validation |
| 3 | 9, 20 | Plan tasks, data, and tools |
| 4 | 7, 9, 12, 20 | Tools as callable external-interaction functions |
| 5 | 9, 13, 16–17, 20 | APIs, database queries, and vector retrieval |
| 6 | 6–7, 12, 20 | LLM selects actions; code executes |
| 7 | 7, 12, 20 | Cyclical graph and tool-result loop |
| 8 | 14, 16–17, 19–20 | Cross-thread personalization, not retraining |
| 9 | 14–15, 20 | Earlier discussion within a session |
| 10 | 14–15, 20 | Ordered session turns and thread-keyed checkpoints |

Teach concepts rather than reproducing assessment questions or an answer key. Attendance alone does not guarantee completion or a pass.

## Content accuracy

- Slide 5 draws from [the Claudius introduction](https://dev.to/mongodb/im-building-my-own-claude-based-chatbot-powered-by-mongodb-42j8). The article's planned phases are not proof of completed features.
- Slide 11 separates Claude Sonnet 4.6 chat and Claude Haiku 4.5 extraction on Amazon Bedrock from the Next.js app on Vercel. The shared ChatBedrockConverse factory uses AWS credentials and cross-region inference profile IDs. Voyage voyage-4 serves the separate embedding role.
- Slide 7 keeps the [graph](https://dev.to/mongodb/an-agent-is-a-graph-43h0) article in its notes, not as visible text. Minor does not inherit all of Claudius's collections or Bedrock model switching.
- `start` has no model-callable tools, tool execution node, or search instruction. Its agent routes directly to END. Step 1 adds `web_search`, model binding, and the tool-result loop. Memory queries remain automatic graph work, not model-callable tools.
- Slide 7 contains only the title “An agent is an LLM with tools and memory” and a native SVG diagram, following the supplied input/LLM/action/result reference. Tools and memory connect to the LLM, results loop back, and the LLM can end. This conceptual diagram shows target capabilities, not the exact LangGraph node layout or starting graph. Slides 10 and 12 contrast parametric knowledge with live evidence. Wrong answers are possible, not guaranteed; search results also require verification.
- Short-term memory describes thread scope, not storage lifetime. MongoDBSaver restores graph state using `thread_id`, not a custom messages-table query.
- `start` and Step 1 keep conversation headers and MemorySaver messages in process memory, with no MongoDB conversation writes or reads. Browser refresh keeps them; server restart clears both. Step 2 introduces MongoDB conversation headers and MongoDBSaver.
- Slide 18 explains insert, skip, and supersede without a numbered checkpoint. Step 3 uses insert-only persistence. Final contains recent-write checks and relation comparison; similarity is not proof of contradiction, and lineage updates are not atomic.
- Slide 19 proves persistence, fresh-thread personalization, and owner isolation, not live supersession. Reuse evidence instead of adding requests.
- The rebuilt bookends and three lessons share the deck, dependencies, access policy, and safeguards. Final matches the reference main tree. Present hosted slides independently of local app restarts.
- Slide 8 identifies three conditions for agent use: an unstructured complex task, verifiable feedback, and tolerance for cost and latency. Feedback and permissions still require trusted application code.
- Slides 16–17 keep extraction and retrieval conceptually distinct while demonstrating them in one checkpoint. Profile queries can work before vector indexing catches up. Persistence alone does not demonstrate semantic recall, and prompt context does not retrain the model. The implementation snippet illustrates actual function touchpoints, not a standalone program.

## Verify a deck change

Run `pnpm check`. In a browser, check affected slides at the intended capture resolution, title/body alignment, text overflow, keyboard and button navigation, notes popup, numbering, links, QR readability, and favicon. Export a PDF to inspect page count and layout.

Earlier Chromium checks covered rendering, navigation, notes, and PDF export; they do not prove every later edit or live-service behavior. Recheck affected layouts after changes. No rendering test establishes event timing or pixel-perfect correspondence with the reference PDF.

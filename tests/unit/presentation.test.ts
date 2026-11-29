import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve("public/presentation");
const html = readFileSync(resolve(root, "index.html"), "utf8");
const deckSlides = [
  ...html.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/g),
].map(([section]) => section);
// Keep the concept sequence separate from the opening resource CTAs.
const slides = deckSlides.filter((_slide, index) => index !== 2 && index !== 3);

describe("AWS re:Invent 2026 presentation", () => {
  it("keeps 24 slides, opening resource CTAs after the introduction, and notes on every slide", () => {
    expect(deckSlides).toHaveLength(24);
    expect(deckSlides[2]).toBe(deckSlides.at(-2));
    expect(deckSlides[3]).toContain("https://landing.mdb.link/riv-2026");
    expect(deckSlides[3]).toContain('href="https://mdb.link/riv-2026"');
    expect(deckSlides[3]).toContain('src="resources-qr.png"');
    expect(deckSlides[3]).toContain('class="dark badge-slide resources-slide"');
    expect(slides).toHaveLength(22);
    expect(slides[1]).toContain("HELLO, I’M<br>NÉSTOR");
    expect(slides[1]).toContain("Developer advocate at MongoDB");
    expect(slides[1]).toContain("https://www.extensa.io/");
    expect(slides[1]).not.toContain(
      'href="https://github.com/extensa-io/claudius-minor"',
    );
    expect(slides[2]).toContain("https://github.com/extensa-io/claudius-minor");
    expect(slides[1]).toContain("<svg");
    expect(slides[1]).not.toContain("<img");
    expect(slides[2]).toContain("WHAT WE’RE BUILDING TODAY");
    expect(slides[2]).toContain("Claudius Minor");
    expect(slides[2]).toContain('href="https://claudius-minor.vercel.app/"');
    expect(slides[2]).toContain(
      'href="https://github.com/extensa-io/claudius"',
    );
    expect(slides[2]).toContain(
      "dev.to/mongodb/im-building-my-own-claude-based-chatbot-powered-by-mongodb-42j8",
    );
    expect(slides[3]).toContain("CLAUDE MODELS ON AMAZON BEDROCK");
    expect(slides[3]).toContain("Claude Sonnet");
    expect(slides[3]).toContain("Claude Haiku");
    expect(slides[3]).toContain("Vercel");
    expect(slides[5]).toContain("Non-deterministic Workflow");
    expect(slides[5]).toContain("workflow-row deterministic");
    expect(slides[5]).toContain("workflow-row non-deterministic");
    expect(slides[7]).toContain("NO MESSAGES TABLE");
    expect(slides[7]).toContain(
      "https://dev.to/mongodb/no-messages-table-the-data-model-behind-my-own-claude-based-chatbot-54jp",
    );
    expect(slides[8]).toContain("AN AGENT IS A GRAPH");
    expect(slides[8]).toContain(
      "https://dev.to/mongodb/an-agent-is-a-graph-43h0",
    );
    expect(slides[9]).toContain("LET’S MEET<br>CLAUDIUS MINOR");
    expect(slides[9]).toContain('href="http://localhost:3000/"');
    expect(slides[9]).toContain("has no tools or web-search capability");
    expect(slides[9]).toContain("an incorrect answer is not guaranteed");
    expect(slides[10]).toContain("GIVE THE<br>AGENT<br>TOOLS");
    expect(slides[10]).toContain("bindTools");
    expect(slides[10]).toContain("ToolNode");
    expect(slides[10]).toContain("toolsCondition");
    expect(slides[11]).toContain("MONGODB MEMORY, POWERED BY VOYAGE AI");
    expect(slides[11]).toContain("Atlas Automated Embedding");
    expect(slides[11]).toContain("without an embedding SDK");
    expect(slides[12]).toContain('class="memory-comparison"');
    expect(slides[12]).toContain("Restore thread context");
    expect(slides[12]).toContain("Recall personal context");
    expect(slides[16]).toContain('class="memory-comparison"');
    expect(slides[16]).toContain("Load the user’s profile");
    expect(slides[16]).toContain("Retrieve by meaning");
    expect(slides[13]).toContain("@langchain/langgraph-checkpoint-mongodb");
    for (const [index, chapter] of [
      [10, "01"],
      [13, "02"],
      [14, "03"],
      [15, "04"],
      [17, "05"],
    ] as const) {
      expect(slides[index]).toContain(
        `<span class="chapter">${chapter}</span>`,
      );
    }
    for (const slide of deckSlides) expect(slide).toContain('class="notes"');
    for (const index of [2, 5, 7, 12, 16])
      expect(slides[index]).toMatch(/<h2>[^<]+<\/h2>/);
    const notes = [
      ...html.matchAll(/<aside class="notes">([\s\S]*?)<\/aside>/g),
    ].map(([, text]) => text);
    for (const note of notes) {
      expect(note).not.toMatch(
        /\d{2}:\d{2}|Badge Q|INCLUDING live coding|worktree|rehearsed|Keep this|End by|Introduce yourself|Protect the badge/,
      );
    }
    expect(slides.at(-2)).toContain("complete the course requirements");
    expect(slides.at(-1)).toContain("THANK YOU");
    expect(html).not.toContain("SCAN TO GET STARTED");
  });

  it("teaches every badge concept without publishing the assessment screenshots", () => {
    for (const concept of [
      "Reasoning",
      "Tools",
      "Memory",
      "fixed workflow",
      "TASKS, DATA, AND TOOLS",
      "callable function",
      "APIs, database queries",
      "Vector Search",
      "The LLM selects",
      "Application code",
      "cyclical graph",
      "across",
      "session ID",
      "ordered turns",
      "thread_id",
    ])
      expect(html).toContain(concept);
    expect(html).not.toContain("Screenshot");
    expect(html).not.toContain("BUILD ANYTHING. CHANGE EVERYTHING.");
  });

  it("uses the re:Invent attendee links and locally available assets", () => {
    const closing = slides.at(-2)!;
    expect(closing).toContain("https://mdb.link/riv-2026-badge");
    expect(closing).toContain(
      "https://learn.mongodb.com/courses/ai-agents-with-mongodb",
    );
    expect(closing).toContain('src="badge-qr.png"');
    expect(closing).toContain('src="skill-badge.png"');
    expect(closing).toContain(
      "EARN YOUR<br>BUILD AGENTS<br>WITH MONGODB<br>SKILL BADGE",
    );
    for (const [, asset] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
      if (!/^https?:\/\//.test(asset) && !asset.startsWith("/"))
        expect(existsSync(resolve(root, asset)), asset).toBe(true);
    }
    expect(html).not.toMatch(/https:\/\/.*(?:\.js|\.css|\.ttf)/);
    expect(html).toContain("AWS re:Invent 2026");
    expect(html).toContain("Amazon Bedrock + MongoDB Atlas");
    expect(html).toContain("ChatBedrockConverse");
    expect(html).not.toMatch(/hacktoberfest|digitalocean|gpt-oss|open-weight/i);
    expect(html).not.toContain('"category": "interest"');
  });
});

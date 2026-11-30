import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve("public/presentation");
const html = readFileSync(resolve(root, "index.html"), "utf8");
const slides = [...html.matchAll(/<section\b[^>]*>[\s\S]*?<\/section>/g)].map(
  ([section]) => section,
);

function visibleContent(slide: string) {
  return slide.replace(/<aside class="notes">[\s\S]*?<\/aside>/, "");
}

function heading(slide: string) {
  return slide
    .match(/<h[12]>([\s\S]*?)<\/h[12]>/)?.[1]
    ?.replace(/<br\s*\/?\s*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

describe("AWS re:Invent 2026 presentation", () => {
  it("keeps 23 slides with the agent diagram early and retrieval before recall code", () => {
    expect(slides).toHaveLength(23);
    expect(slides.map(heading)).toEqual([
      "BUILD YOUR OWN PERSONAL CHATBOT ASSISTANT",
      "HELLO, I’M NÉSTOR",
      "EARN YOUR BUILD AGENTS WITH MONGODB SKILL BADGE",
      "GET ALL THE SESSION RESOURCES",
      "WHAT WE’RE BUILDING TODAY",
      "THREE PARTS OF AN AI AGENT",
      "AN AGENT IS AN LLM WITH TOOLS AND MEMORY",
      "WHEN TO USE AN AGENT?",
      "PLAN THE TASKS, DATA, AND TOOLS",
      "LET’S MEET CLAUDIUS MINOR",
      "THE STACK: CLAUDE MODELS ON AMAZON BEDROCK",
      "GIVE THE AGENT TOOLS",
      "MONGODB MEMORY, POWERED BY VOYAGE AI",
      "SHORT-TERM AND LONG-TERM MEMORY",
      "DURABLE CHAT STATE",
      "WRITE USEFUL MEMORIES",
      "TWO PATHS TO PERSONAL CONTEXT",
      "RECALL PERSONAL CONTEXT",
      "MEMORIES NEED MAINTENANCE",
      "PROVE IT FROM THE USER’S POINT OF VIEW",
      "TAKE THESE CONCEPTS WITH YOU",
      "EARN YOUR BUILD AGENTS WITH MONGODB SKILL BADGE",
      "THANK YOU",
    ]);
    expect(slides[2]).toBe(slides.at(-2));
    expect(html).not.toContain("NO MESSAGES TABLE");
  });

  it("keeps attendee-friendly notes on every slide and the hosted/local app links", () => {
    for (const slide of slides) {
      const notes = slide.match(
        /<aside class="notes">([\s\S]*?)<\/aside>/,
      )?.[1];
      expect(notes).toBeTruthy();
      expect(notes).not.toMatch(
        /\d{2}:\d{2}|Badge Q|INCLUDING live coding|worktree|rehearsed|Keep this|End by|Introduce yourself|Protect the badge/,
      );
    }
    expect(slides[1]).toContain("Developer advocate at MongoDB");
    expect(slides[1]).toContain("https://www.extensa.io/");
    expect(slides[1]).toContain("<svg");
    expect(slides[1]).not.toContain("<img");
    expect(slides[4]).toContain('href="https://claudius-minor.vercel.app/"');
    expect(slides[4]).toContain(
      'href="https://github.com/extensa-io/claudius-minor"',
    );
    expect(slides[4]).toContain(
      'href="https://github.com/extensa-io/claudius"',
    );
    expect(slides[4]).toContain(
      "dev.to/mongodb/im-building-my-own-claude-based-chatbot-powered-by-mongodb-42j8",
    );
    expect(slides[9]).toContain('href="http://localhost:3000/"');
    expect(slides[9]).toContain("has no tools or web-search capability");
    expect(slides[9]).toContain("an incorrect answer is not guaranteed");
  });

  it("keeps slide 7 to a title and accessible agent diagram", () => {
    const visible = visibleContent(slides[6]!);
    expect(visible).toContain(
      "<h2>AN AGENT IS AN LLM WITH TOOLS AND MEMORY</h2>",
    );
    expect(visible).toContain('<svg class="agent-diagram"');
    expect(visible).toContain('role="img"');
    expect(visible).toContain(
      'aria-labelledby="agent-diagram-title agent-diagram-description"',
    );
    for (const label of [
      "Input",
      "LLM",
      "Tools",
      "Memory",
      "Action",
      "Result",
      "END",
    ])
      expect(visible).toMatch(new RegExp(`>${label}</text>`));
    expect(visible).toContain('marker-end="url(#agent-arrow)"');
    expect(visible).not.toMatch(/<p\b|<a\b|<pre\b|flow-caption|Load context/);
  });

  it("explains when to use an agent and bridges stored facts to prompt context", () => {
    const criteria = visibleContent(slides[7]!);
    expect(criteria).toContain("WHEN TO USE AN AGENT?");
    expect(criteria.match(/<li>/g)).toHaveLength(3);
    for (const criterion of [
      "Complex tasks that don’t have a structured workflow.",
      "Tasks with a verifiable feedback signal.",
      "Tasks with a high tolerance for cost and latency.",
    ])
      expect(criteria).toContain(criterion);
    const bridge = slides[16]!;
    expect(bridge).toContain("Load the user’s profile");
    expect(bridge).toContain("Retrieve by meaning");
    expect(bridge).toContain("owner-filtered query");
    expect(bridge).toContain("No wait for embeddings");
    expect(bridge).toContain(
      "Retrieved facts → prompt context → personalized answer",
    );
    expect(bridge).toContain("No model retraining");
  });

  it("limits the live walkthrough to four changes and keeps maintenance conceptual", () => {
    const chapters = [
      ...html.matchAll(/<span class="chapter">([^<]+)<\/span>/g),
    ].map(([, chapter]) => chapter);
    expect(chapters).toEqual(["01", "02", "03", "04"]);
    expect(slides[0]).toContain("Four implementation steps");
    for (const concept of ["bindTools", "ToolNode", "toolsCondition"])
      expect(slides[11]).toContain(concept);
    expect(slides[14]).toContain("@langchain/langgraph-checkpoint-mongodb");
    expect(slides[15]).toContain("Exclude tool calls and results");
    expect(slides[17]).toContain("$vectorSearch");
    expect(slides[17]).toContain('status: { $eq: "active" }');
    const maintenance = slides[18]!;
    expect(maintenance).toContain(
      'class="light columns three maintenance-slide"',
    );
    for (const action of ["Insert", "Skip", "Supersede"])
      expect(maintenance).toContain(`<h3>${action}</h3>`);
    expect(maintenance).not.toMatch(/class="chapter"|<pre>|<code>/);
    expect(maintenance).toContain("completed application");
    for (const proof of ["Persistence", "Personalization", "Isolation"])
      expect(slides[19]).toContain(proof);
    expect(slides[19]).not.toMatch(/lineage|supersession|Update a fact/);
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
    expect(slides[10]).toContain("Claude Sonnet");
    expect(slides[10]).toContain("Claude Haiku");
    expect(slides[10]).toContain("Vercel");
    expect(slides[12]).toContain("Atlas Automated Embedding");
    expect(slides[12]).toContain("without an embedding SDK");
    expect(html).not.toContain("Screenshot");
    expect(html).not.toContain("BUILD ANYTHING. CHANGE EVERYTHING.");
  });

  it("keeps the closing slide focused on a large thank-you", () => {
    const closing = visibleContent(slides.at(-1)!);
    expect(closing).toContain('class="dark demo-slide closing-slide"');
    expect(closing).toContain("<h2>THANK YOU</h2>");
    expect(closing).not.toMatch(/Néstor|extensa\.io|<a\b|demo-description/);
    const theme = readFileSync(resolve(root, "theme.css"), "utf8");
    expect(theme).toMatch(/\.closing-slide h2\{[^}]*font-size:200px/);
  });

  it("uses the re:Invent attendee links and locally available assets", () => {
    expect(slides[3]).toContain("https://landing.mdb.link/riv-2026");
    expect(slides[3]).toContain('href="https://mdb.link/riv-2026"');
    expect(slides[3]).toContain('src="resources-qr.png"');
    const closing = slides.at(-2)!;
    expect(closing).toContain("https://mdb.link/riv-2026-badge");
    expect(closing).toContain(
      "https://learn.mongodb.com/courses/ai-agents-with-mongodb",
    );
    expect(closing).toContain('src="badge-qr.png"');
    expect(closing).toContain('src="skill-badge.png"');
    expect(closing).toContain("complete the course requirements");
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

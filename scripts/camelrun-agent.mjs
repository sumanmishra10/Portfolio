// camelRun integration: Claude Managed Agents-compatible API (beta managed-agents-2026-04-01).
// Server-only: reads CAMELRUN_API_KEY from the environment. Run with: npm run camelrun
import Anthropic from "@anthropic-ai/sdk";

// camelRun serves the Managed Agents API at /anthropic; the SDK adds /v1 itself.
const BASE_URL = "https://run.camelai.com/anthropic";
const MODEL = "claude-sonnet-5-5";
const TURN_TIMEOUT_MS = 240000;

const apiKey = process.env.CAMELRUN_API_KEY;
if (!apiKey) {
  console.error("CAMELRUN_API_KEY is not set. Provide a camelRun tenant key (cr_live_...) in the environment.");
  process.exit(1);
}

const client = new Anthropic({ baseURL: BASE_URL, apiKey });

function textOf(event) {
  return event.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("");
}

async function runTurn(sessionId, userText) {
  // Open the stream before sending, so no event of the turn is missed.
  const stream = await client.beta.sessions.events.stream(sessionId, {
    event_deltas: ["agent.message"],
  });
  const timer = setTimeout(() => stream.controller.abort(), TURN_TIMEOUT_MS);
  try {
    await client.beta.sessions.events.send(sessionId, {
      events: [{ type: "user.message", content: [{ type: "text", text: userText }] }],
    });

    const messages = [];
    let idle = null;
    let error = null;
    for await (const ev of stream) {
      if (ev.type === "agent.message") {
        messages.push(textOf(ev));
      } else if (ev.type === "session.error") {
        error = ev.error;
      } else if (ev.type === "session.status_idle") {
        idle = ev;
        break;
      }
    }

    if (error) throw new Error(`session.error: ${error.type}: ${error.message}`);
    if (!idle) throw new Error("stream ended without session.status_idle");
    const stopType = idle.stop_reason?.type ?? null;
    if (stopType !== "end_turn") throw new Error(`turn ended with stop_reason ${stopType ?? "null"}`);
    const reply = messages.join("\n").trim();
    if (!reply) throw new Error("no agent.message in the turn");
    return reply;
  } finally {
    clearTimeout(timer);
    stream.controller.abort();
  }
}

async function main() {
  console.log(`camelRun base URL: ${BASE_URL}`);
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");

  const env = await client.beta.environments.create({
    name: `sumanportfolio-${stamp}`,
    config: { type: "cloud" },
  });
  console.log(`environment: ${env.id}`);

  const agent = await client.beta.agents.create({
    name: "Portfolio Helper",
    model: MODEL,
    tools: [{ type: "agent_toolset_20260401" }],
  });
  console.log(`agent: ${agent.id}`);

  const session = await client.beta.sessions.create({ agent: agent.id, environment_id: env.id });
  console.log(`session: ${session.id} (camelRun agent ${session.camelrun_agent_key ?? "n/a"})`);

  const first = await runTurn(session.id, "Reply with one short sentence that says you are ready.");
  console.log(`agent (turn 1): ${first}`);

  // Follow-up in the same session: the agent must still have its first turn.
  const second = await runTurn(session.id, "In one short sentence, repeat what you answered in my first message.");
  console.log(`agent (turn 2): ${second}`);

  console.log(`OK: session ${session.id} answered twice and went idle with end_turn each time.`);
}

main().catch((err) => {
  console.error(`FAILED: ${err?.message ?? err}`);
  process.exit(1);
});

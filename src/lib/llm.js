import { chat } from '@forge/llm';

// Small, fast, cheap model. Forge LLM usage is billed to the app developer,
// so keep prompts short. To see which models your app can use, call `list()`
// from '@forge/llm' and print the result in a function log.
const MODEL = 'claude-haiku-5-5';

const clip = (text, n) => (text.length > n ? text.slice(0, n) + '…' : text);

function parseJson(text) {
  if (!text) return null;
  // The model may wrap JSON in ``` fences or add a sentence: grab the {...} part.
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

async function askJson(system, user, maxTokens = 500) {
  // NOTE: temperature / top_p are deliberately omitted, because the newer
  // Claude models on Forge do not accept them.
  const response = await chat({
    model: MODEL,
    max_completion_tokens: maxTokens,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  });
  const content = response?.choices?.[0]?.message?.content;
  const text =
    typeof content === 'string'
      ? content
      : (content || []).map((part) => part.text || '').join('');
  const parsed = parseJson(text);
  if (!parsed) {
    // Visible in `forge logs` / `forge tunnel`, so we can see what went wrong.
    console.error(
      'LLM reply could not be parsed as JSON. finish_reason:',
      response?.choices?.[0]?.finish_reason,
      'reply:',
      text
    );
  }
  return parsed;
}

// Does this comment record a decision? -> {isDecision, decision, reason, confidence} | null
export async function detectDecision(commentText, issueSummary) {
  const system =
    'You read comments from a software team\'s Jira tickets and decide whether a comment ' +
    'records a DECISION the team has made: a choice between options, a scope cut, an agreed ' +
    'approach, or something explicitly ruled out. Questions, status updates, ideas not yet ' +
    'agreed, and chit-chat are NOT decisions. Reply with ONLY a JSON object: ' +
    '{"isDecision": boolean, "decision": string (one plain sentence, max 25 words), ' +
    '"reason": string (why, max 25 words, empty string if the comment gives no reason), ' +
    '"confidence": "high" | "medium" | "low"}. Never invent a reason that is not in the comment.';
  const user = `Ticket: ${issueSummary}\n\nComment:\n${clip(commentText, 2000)}`;
  return askJson(system, user, 300);
}

// Which saved decisions does this new ticket clearly contradict?
// -> [{decision, why}]
export async function findConflicts(issueSummary, issueDescription, decisions) {
  const list = decisions
    .map((d, i) => `D${i + 1} (${d.issueKey}): ${d.decision}${d.reason ? ` Reason: ${d.reason}` : ''}`)
    .join('\n');
  const system =
    'You compare a new Jira ticket against decisions the team made earlier. Report a decision ' +
    'ONLY if the ticket clearly asks for something that contradicts it. If you are unsure, ' +
    'report nothing. Reply with ONLY JSON: {"conflicts": [{"id": "D1", "why": "one short sentence"}]}. ' +
    'Use an empty array when there is no clear conflict.';
  const user =
    `Saved decisions:\n${list}\n\nNew ticket title: ${issueSummary}\n` +
    `New ticket description:\n${clip(issueDescription || '(none)', 1500)}`;
  const result = await askJson(system, user, 400);
  const found = [];
  for (const c of result?.conflicts || []) {
    const idx = Number(String(c.id || '').replace(/\D/g, '')) - 1;
    if (decisions[idx]) found.push({ decision: decisions[idx], why: c.why || '' });
  }
  return found;
}

// Handoff brief for whoever takes over a ticket. -> object | null
export async function writeHandoff({ issueKey, summary, description, status, comments, decisions }) {
  const thread = comments
    .map((c) => `${c.author} (${c.date}): ${clip(c.text, 600)}`)
    .join('\n---\n');
  const known = decisions.map((d) => `- ${d.decision}${d.reason ? ` (reason: ${d.reason})` : ''}`).join('\n');
  const system =
    'You write a short handoff brief for a person who is taking over a Jira ticket. Use ONLY ' +
    'facts present in the input. If something is not stated, write "Not stated". Reply with ONLY ' +
    'JSON: {"status": string (1-2 sentences: where the work stands), ' +
    '"decisions": string[] (decisions made, short), "openQuestions": string[], ' +
    '"watchOut": string[] (risks or traps mentioned), "whoToAsk": string[] (names from the ' +
    'comments and what they know)}. Each array has at most 4 items, each under 15 words; use [] ' +
    'if none. Keep the whole reply short and valid JSON.';
  const user =
    `Ticket ${issueKey}: ${summary}\nStatus: ${status}\nDescription:\n${clip(description || '(none)', 1500)}\n\n` +
    `Saved decisions:\n${known || '(none)'}\n\nComments (oldest first):\n${thread || '(none)'}`;
  return askJson(system, user, 1500);
}

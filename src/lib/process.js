import { adfToText } from './adf';
import { MARKER, getIssue, getComments, addComment } from './jira';
import { detectDecision, findConflicts, writeHandoff } from './llm';
import {
  hasSeen,
  markSeen,
  addPending,
  listAllDecisions,
  listDecisionsForIssue,
} from './store';

const MIN_COMMENT_LENGTH = 25; // ignore "ok", "thanks", "+1" without calling the LLM

// Check one comment. Returns { status, pending? }.
//   status: 'seen' | 'skipped' | 'none' | 'pending'
export async function processComment(issue, comment) {
  const issueKey = issue.key;
  if (await hasSeen(issueKey, comment.id)) return { status: 'seen' };

  const text = adfToText(comment.body).trim();
  if (text.startsWith(MARKER) || text.length < MIN_COMMENT_LENGTH) {
    await markSeen(issueKey, comment.id);
    return { status: 'skipped' };
  }

  const result = await detectDecision(text, issue.fields?.summary || '');
  await markSeen(issueKey, comment.id);

  if (result?.isDecision && result.decision && result.confidence !== 'low') {
    const pending = {
      issueKey,
      commentId: comment.id,
      decision: result.decision,
      reason: result.reason || '',
      confidence: result.confidence,
      author: comment.author?.displayName || 'Unknown',
      commentedAt: comment.created || '',
    };
    await addPending(pending);
    return { status: 'pending', pending };
  }
  return { status: 'none' };
}

// New ticket -> warn if it clearly conflicts with a saved decision.
export async function checkConflicts(issueKey) {
  const decisions = await listAllDecisions(40);
  if (decisions.length === 0) return { posted: false };

  const issue = await getIssue(issueKey);
  const conflicts = await findConflicts(
    issue.fields?.summary || '',
    adfToText(issue.fields?.description),
    decisions
  );
  if (conflicts.length === 0) return { posted: false };

  const lines = [];
  for (const c of conflicts) {
    lines.push(`⚠️ May conflict with a past decision from ${c.decision.issueKey}:`);
    lines.push(`Decision: ${c.decision.decision}`);
    if (c.decision.reason) lines.push(`Reason then: ${c.decision.reason}`);
    lines.push(`Why it looks like a conflict: ${c.why}`);
  }
  lines.push('If you still want to go ahead, add a comment explaining the new decision so it is saved too.');
  await addComment(issueKey, 'This ticket may conflict with a past decision', lines);
  return { posted: true, count: conflicts.length };
}

// Build and post the handoff brief for a ticket.
export async function runHandoff(issueKey) {
  const issue = await getIssue(issueKey);
  const raw = await getComments(issueKey, 30);
  const comments = raw
    .map((c) => ({
      author: c.author?.displayName || 'Unknown',
      date: (c.created || '').slice(0, 10),
      text: adfToText(c.body).trim(),
    }))
    .filter((c) => c.text && !c.text.startsWith(MARKER));
  const decisions = await listDecisionsForIssue(issueKey);

  const brief = await writeHandoff({
    issueKey,
    summary: issue.fields?.summary || '',
    description: adfToText(issue.fields?.description),
    status: issue.fields?.status?.name || 'Unknown',
    comments,
    decisions,
  });
  if (!brief) {
    console.error(`runHandoff ${issueKey}: no usable brief returned by the LLM`);
    return { ok: false };
  }

  const bullets = (items) => (items?.length ? items.map((i) => `• ${i}`) : ['• None']);
  await addComment(issueKey, `Handoff brief for ${issueKey}`, [
    `Where it stands: ${brief.status || 'Not stated'}`,
    'Decisions made:',
    ...bullets(brief.decisions),
    'Open questions:',
    ...bullets(brief.openQuestions),
    'Watch out for:',
    ...bullets(brief.watchOut),
    'Who to ask:',
    ...bullets(brief.whoToAsk),
  ]);
  return { ok: true };
}

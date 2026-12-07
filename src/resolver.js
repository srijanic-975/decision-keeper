// Backend for the issue panel. The panel (src/frontend/index.jsx) calls these
// functions by name with `invoke('name', payload)`.
import Resolver from '@forge/resolver';
import { getIssue, getComments } from './lib/jira';
import { processComment, runHandoff } from './lib/process';
import {
  hasSeen,
  getPending,
  removePending,
  saveDecision,
  listPending,
  listDecisionsForIssue,
} from './lib/store';

const resolver = new Resolver();
const issueKeyOf = (context) => context.extension.issue.key;

// Everything the panel needs to draw itself.
resolver.define('getState', async ({ context }) => {
  const issueKey = issueKeyOf(context);
  const [pending, decisions] = await Promise.all([
    listPending(issueKey),
    listDecisionsForIssue(issueKey),
  ]);
  return { issueKey, pending, decisions };
});

// User clicked "Save": move a pending item into saved decisions.
resolver.define('save', async ({ payload, context }) => {
  const issueKey = issueKeyOf(context);
  const pending = await getPending(issueKey, payload.commentId);
  if (!pending) return { decision: null };
  const decision = await saveDecision(pending);
  await removePending(issueKey, payload.commentId);
  return { decision };
});

// User clicked "Dismiss".
resolver.define('dismiss', async ({ payload, context }) => {
  await removePending(issueKeyOf(context), payload.commentId);
  return { ok: true };
});

// "Scan comments": check existing comments that were never checked (handy for
// tickets that already had comments before the app was installed).
// Resolver calls time out after about 25 seconds, so only a few comments are
// checked per click, in parallel.
resolver.define('scan', async ({ context }) => {
  const issueKey = issueKeyOf(context);
  const issue = await getIssue(issueKey);
  const comments = await getComments(issueKey, 30);

  const unseen = [];
  for (const c of comments) {
    if (!(await hasSeen(issueKey, c.id))) unseen.push(c);
    if (unseen.length === 8) break;
  }
  if (unseen.length === 0) {
    return { added: [], message: 'No new comments to check.' };
  }

  const results = await Promise.all(
    unseen.map((c) =>
      processComment(issue, c).catch((err) => {
        console.error('scan: comment failed', c.id, err);
        return { status: 'error' };
      })
    )
  );
  const added = results.filter((r) => r.status === 'pending').map((r) => r.pending);
  return {
    added,
    message: `Checked ${unseen.length} comment(s), found ${added.length} possible decision(s).${
      unseen.length === 8 ? ' Click again to check more.' : ''
    }`,
  };
});

// "Write handoff brief": posts a comment on the ticket.
resolver.define('handoff', async ({ context }) => {
  const result = await runHandoff(issueKeyOf(context));
  return {
    message: result.ok
      ? 'Handoff brief posted as a comment on this ticket. Refresh the page to see it.'
      : 'Could not generate a brief. Check the app logs.',
  };
});

export const handler = resolver.getDefinitions();

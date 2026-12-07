// Backend functions that run when Jira events happen (see "trigger" in manifest.yml).
// Triggers can arrive up to ~3 minutes after the action in Jira.
import { getIssue, getComment } from './lib/jira';
import { processComment, checkConflicts, runHandoff } from './lib/process';

// A comment was added: is it a decision? If so, store it as "pending"
// and the panel will ask the user to Save or Dismiss it.
export async function onComment(event) {
  const issueKey = event.issue?.key;
  const commentId = event.comment?.id;
  if (!issueKey || !commentId) return;
  try {
    // Fetch through the REST API so the body is always in ADF format
    // (comment events can carry either ADF or a plain string).
    const [issue, comment] = await Promise.all([
      getIssue(issueKey),
      getComment(issueKey, commentId),
    ]);
    const result = await processComment(issue, comment);
    console.log(`onComment ${issueKey}/${commentId}: ${result.status}`);
  } catch (err) {
    console.error('onComment failed', err);
  }
}

// A ticket was created: warn if it contradicts a saved decision.
export async function onIssueCreated(event) {
  const issueKey = event.issue?.key;
  if (!issueKey) return;
  try {
    const result = await checkConflicts(issueKey);
    console.log(`onIssueCreated ${issueKey}: ${JSON.stringify(result)}`);
  } catch (err) {
    console.error('onIssueCreated failed', err);
  }
}

// A ticket was updated: if the assignee changed, post a handoff brief.
// The "changelog" shape comes from Jira's updated-issue event; if briefs do
// not appear on reassignment, log `event` and check the field name here.
export async function onIssueUpdated(event) {
  const issueKey = event.issue?.key;
  if (!issueKey) return;
  const assigneeChange = (event.changelog?.items || []).find(
    (item) => item.field === 'assignee'
  );
  if (!assigneeChange || !assigneeChange.to) return; // not a reassignment, or unassigned
  try {
    const result = await runHandoff(issueKey);
    console.log(`onIssueUpdated ${issueKey}: handoff ${JSON.stringify(result)}`);
  } catch (err) {
    console.error('onIssueUpdated failed', err);
  }
}

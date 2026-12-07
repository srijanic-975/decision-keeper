import { kvs, WhereConditions } from '@forge/kvs';

// Key layout (Forge keys allow letters, digits, : . _ - # and spaces):
//   seen#ISSUE#COMMENT      comment already checked (saves LLM calls)
//   pending#ISSUE#COMMENT   possible decision waiting for Save / Dismiss
//   decision#ISSUE#COMMENT  saved decision
//
// Note: kvs.query() is eventually consistent (can lag a few seconds),
// kvs.get() is always up to date. The UI therefore updates itself locally
// after Save / Dismiss instead of re-querying immediately.

const key = (type, issueKey, commentId) => `${type}#${issueKey}#${commentId}`;

async function listByPrefix(prefix, limit) {
  const { results } = await kvs
    .query()
    .where('key', WhereConditions.beginsWith(prefix))
    .limit(limit)
    .getMany();
  return results.map((r) => r.value);
}

export async function hasSeen(issueKey, commentId) {
  return Boolean(await kvs.get(key('seen', issueKey, commentId)));
}

export async function markSeen(issueKey, commentId) {
  await kvs.set(key('seen', issueKey, commentId), true);
}

export async function addPending(item) {
  await kvs.set(key('pending', item.issueKey, item.commentId), item);
}

export async function getPending(issueKey, commentId) {
  return kvs.get(key('pending', issueKey, commentId));
}

export async function removePending(issueKey, commentId) {
  await kvs.delete(key('pending', issueKey, commentId));
}

export async function listPending(issueKey) {
  return listByPrefix(`pending#${issueKey}#`, 50);
}

export async function saveDecision(item) {
  const saved = { ...item, savedAt: new Date().toISOString() };
  await kvs.set(key('decision', item.issueKey, item.commentId), saved);
  return saved;
}

export async function listDecisionsForIssue(issueKey) {
  const items = await listByPrefix(`decision#${issueKey}#`, 50);
  return items.sort((a, b) => (b.savedAt || '').localeCompare(a.savedAt || ''));
}

export async function listAllDecisions(limit = 40) {
  return listByPrefix('decision#', limit);
}

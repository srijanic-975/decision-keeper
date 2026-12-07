import api, { route } from '@forge/api';
import { buildAdf } from './adf';

// Every comment this app posts starts with this marker, so the app can
// recognise (and ignore) its own comments and never loop.
export const MARKER = '[Decision Keeper]';

async function check(res, what) {
  if (!res.ok) {
    throw new Error(`${what} failed: ${res.status} ${await res.text()}`);
  }
  return res;
}

export async function getIssue(issueKey) {
  const res = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}?fields=summary,description,status,assignee`);
  await check(res, 'Get issue');
  return res.json();
}

export async function getComment(issueKey, commentId) {
  const res = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}/comment/${commentId}`);
  await check(res, 'Get comment');
  return res.json();
}

// Newest `max` comments, returned oldest-first.
export async function getComments(issueKey, max = 30) {
  const res = await api
    .asApp()
    .requestJira(
      route`/rest/api/3/issue/${issueKey}/comment?orderBy=-created&maxResults=${max}`
    );
  await check(res, 'Get comments');
  const data = await res.json();
  return (data.comments || []).reverse();
}

export async function addComment(issueKey, title, lines) {
  const body = buildAdf(`${MARKER} ${title}`, lines);
  const res = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ body }),
    });
  await check(res, 'Add comment');
}

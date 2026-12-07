# Decision Keeper

A Forge app for Jira that remembers **why** your team decided things.

- **Capture:** when someone comments on a ticket, Claude (via Forge LLMs) checks whether the comment records a decision. If so, the ticket panel asks "Save this decision?" and one click stores it.
- **Warn:** when a new ticket is created, the app compares it with saved decisions and posts a comment if it clearly contradicts one.
- **Hand off:** when a ticket is reassigned (or when you click a button), the app posts a short handoff brief: where it stands, decisions made, open questions, things to watch out for, who to ask.

## Status of this code (read this first)

This code was written without being able to run it. It follows the current Forge docs (Forge LLMs, key-value store, issue panel, product events), but **nothing has been deployed or tested yet**. Expect to fix a few small things on first run. Section "If something doesn't work" lists the most likely ones.

## Setup

You need Node.js 22.x (22.23.4 or later) or 24.x, and a free Atlassian developer site with Jira (create one at go.atlassian.com/cloud-dev, or use `forge install --demo-site` later).

1. Install the Forge CLI and log in. `forge login` asks for your Atlassian email and an API token (create one at id.atlassian.com/manage-profile/security/api-tokens, choosing "Create API token with scopes" and the Forge app):

   ```
   npm install -g @forge/cli
   forge login
   ```

2. Create a starter app (this gives you a valid app id, `package.json` and runtime):

   ```
   forge create
   ```

   Name it `decision-keeper`. Choose the **Jira** product, then the **jira-issue-panel** (UI Kit) template. Then `cd decision-keeper`.

3. Copy this project's files over the starter:
   - Replace the starter's `src/` folder with this project's `src/` folder.
   - Open the starter's `manifest.yml`, **keep its `app:` block**, and replace everything else with the contents of this project's `manifest.yml`.

4. Install the extra libraries:

   ```
   npm install @forge/api @forge/kvs @forge/llm
   ```

5. Check, deploy, install:

   ```
   forge lint
   forge deploy
   forge install
   ```

   For `forge install`, pick **Jira** and enter your site (like `yourname.atlassian.net`).

6. Whenever you change the manifest (modules or permissions), run `forge deploy` and then `forge install --upgrade`. For code-only changes, `forge deploy` is enough.

To watch what the app is doing, run `forge logs` in another terminal (or `forge tunnel` for live development).

## Try it (2 minutes)

1. Create a Jira project and a ticket, for example "Add offline mode to the mobile app".
2. Paste the comments from `demo-data/demo-comments.md` onto it.
3. Open the ticket and find the **Decision Keeper** panel (the panel button is under the ticket's apps/panels menu, depending on your Jira layout).
4. Click **Scan comments**. Possible decisions appear. Click **Save decision** on the real ones.
5. Create a new ticket using the "conflicting ticket" text from the demo file. Within a few minutes a comment appears: "This ticket may conflict with a past decision".
6. On the first ticket, click **Write handoff brief**, or change its assignee.

Note: Jira events can take up to 3 minutes to reach the app, so the automatic parts are not instant. "Scan comments" and "Write handoff brief" are instant, which makes them good for a live demo.

## If something doesn't work

| Symptom | Likely cause and fix |
| --- | --- |
| `forge lint` complains about the `llm` module | Run `forge lint --fix`. It repairs the manifest. |
| Model error in `forge logs` (unknown model) | In `src/lib/llm.js`, change `MODEL`. Use `list()` from `@forge/llm` to print the models available to your app. |
| LLM call fails with a billing/credits message | Forge LLM usage is billed to the developer. Check your Forge billing setup. Codegeist gives no LLM credits. |
| Panel doesn't show | `forge install --upgrade` after manifest changes, then hard-refresh the ticket. It only works in the new issue view. |
| Handoff brief doesn't post on reassignment | Log `event` in `onIssueUpdated` (`src/index.js`) and check the `changelog.items` field names. The "Write handoff brief" button works regardless. |
| Panel list lags after saving | The store's query is eventually consistent (a few seconds). Click Refresh. |
| Nothing happens on new comments | Triggers can take up to 3 minutes. Check `forge logs` for `onComment ...` lines. |

## Costs and limits

- Each checked comment is one short LLM call, and comments under 25 characters or from this app are skipped. Every checked comment is remembered, so it is never sent twice.
- "Scan comments" checks at most 8 comments per click (the panel backend times out at about 25 seconds). Click again to continue.

## Files

```
manifest.yml            modules, permissions, LLM access
src/index.js            event handlers (comment, created, updated)
src/resolver.js         backend for the panel buttons
src/frontend/index.jsx  the panel UI
src/lib/llm.js          the three Claude prompts
src/lib/process.js      decision detection, conflict check, handoff
src/lib/store.js        saving / reading decisions
src/lib/jira.js         Jira REST helpers
src/lib/adf.js          comment text <-> Jira's document format
demo-data/              realistic comments for your demo
```

## Not included yet

- A Rovo agent ("Why did we choose X?"). It would qualify for a bonus prize, but I did not write it because I could not check the Rovo agent manifest syntax. Add it only after the core app works.

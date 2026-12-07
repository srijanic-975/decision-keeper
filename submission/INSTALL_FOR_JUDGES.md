# Decision Keeper: install and test (for judges)

Decision Keeper is a Forge app for Jira. It finds decisions in ticket comments, warns when a new ticket contradicts one, and writes handoff briefs.

## 1. Install
Open the installation link: [PASTE YOUR FORGE INSTALLATION LINK HERE]
Choose a Jira site where you have admin rights and approve the permissions. (The app reads and writes Jira issues and comments, and uses Forge storage.)

## 2. Create test data (2 minutes)
1. Create a ticket titled "Add offline mode to the mobile app".
2. Add these comments:
   - "I spiked it for two days. Full offline sync needs a conflict-resolution layer, roughly 6 weeks for two engineers."
   - "We're launching in March, so that is too expensive. Let's skip offline mode for v1 and just cache the last-viewed screens. Revisit in v2."
   - "Thanks, that makes sense."
   - "Decision: we are staying with the old payment provider for v1. Migrating risks the launch date and their API is still in beta."

## 3. Try the features
1. **Capture:** open the ticket, find the **Decision Keeper** panel, click **Scan comments**. Two possible decisions appear. The other comments are ignored. Click **Save decision** on both.
2. **Warn:** create a new ticket "Build full offline sync for the mobile app" with a description asking for full offline editing before launch. Within about 3 minutes the app comments, warning that it may conflict with the saved decision.
3. **Hand off:** on the first ticket, click **Write handoff brief**. A comment appears with status, decisions, open questions, risks and who to ask.

## Notes
- Jira events can take up to 3 minutes to reach any Forge app. The panel buttons are instant.
- The app uses Forge LLMs (Claude hosted by Atlassian), so no data leaves the platform.
- The panel works in the new Jira issue view.
- Source code: [PASTE YOUR PUBLIC GITHUB LINK HERE]

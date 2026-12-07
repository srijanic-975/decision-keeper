# Demo video script (target 3:30, hard limit under 5:00)

Rules from the contest: public YouTube video, under 5 minutes. Judges also score presentation, so the story matters more than showing every feature.

## Before you record
- Use a clean Jira project with the demo tickets from `demo-data/demo-comments.md` already set up, but with the decisions NOT yet saved.
- Do one full practice run first. Note which steps take time (Jira events can take up to 3 minutes), and plan to use the instant buttons ("Scan comments", "Write handoff brief") on camera. Cut or speed up waiting time when editing.
- Record at 1080p, zoom the browser to 125%, close other tabs, mute notifications.
- Free tools: OBS Studio or the built-in screen recorder, and any simple editor.

## Script

**0:00 - 0:25 The problem (talk over the ticket screen)**
"Every team makes decisions in Jira comments. Skip offline mode for v1. Stay with the old payment provider. Three months later, nobody remembers why. The same argument starts again, or someone builds something that breaks the old decision. This is Decision Keeper."

**0:25 - 1:20 Capture**
- Show the ticket "Add offline mode to the mobile app" with its 8 comments. Scroll slowly.
- Open the Decision Keeper panel. Click **Scan comments**.
- Say: "Claude reads each comment and finds the two real decisions. It ignores questions, status updates and chit-chat. It never saves anything on its own."
- Point at one result: the decision, the reason, who said it, when.
- Click **Save decision** on both.

**1:20 - 2:20 Warn**
- Create the new ticket "Build full offline sync for the mobile app".
- Say: "Now someone who wasn't in that meeting creates this ticket."
- Show the app's comment on the ticket (use the one pre-generated during your practice run if waiting is too long, and say "this appears within a few minutes").
- Read it: the old decision, the reason, why it conflicts.
- Say: "Instead of a month of wasted work, the team sees the conflict on day one."

**2:20 - 3:10 Hand off**
- Go back to the first ticket. Click **Write handoff brief** (or reassign it).
- Show the comment: where it stands, decisions made, open questions, who to ask.
- Say: "A new owner gets caught up in 30 seconds instead of reading 40 comments."

**3:10 - 3:40 How it's built and close**
- Show one slide or the manifest: "A Forge app for Jira, using Forge LLMs with Claude, hosted by Atlassian, so data stays on the platform. A human confirms every decision, and the conflict check only fires when the contradiction is clear."
- End: "Decision Keeper: build with context, ship with confidence."

## Things judges look for (from the criteria)
- A complete, working path, not a mock-up. Use real tickets.
- One failure case. Add 15 seconds near the end: show a comment that is NOT a decision and the app correctly ignoring it, or a new ticket with no conflict and no warning.
- Clear, calm narration. Speak slowly. Add captions if your voice is unsure.

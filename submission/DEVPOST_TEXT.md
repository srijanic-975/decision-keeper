# Devpost submission text (copy each section into the form)

Anything in [BRACKETS] must be filled in by you after you have tested the app. Do not submit made-up numbers or claims you have not seen working.

**Category:** Apps for Software Teams
**Bonus prizes:** none (add "Marketplace published app" or "Rovo agent" only if you actually do them)

---

## Project name
Decision Keeper

## Tagline (one line)
Your team's memory for why things were decided, so nobody re-argues it or builds against it by accident.

## Inspiration
Teams make decisions inside Jira comment threads: "skip offline mode for v1", "stay with the old payment provider". Months later nobody remembers why. The same argument starts again, or someone builds something that quietly contradicts the old decision. A new person who inherits a ticket has to read 40 comments to find out what was already settled. [Add one sentence about your own experience, for example from a college project or internship. A real story is more memorable than a generic one.]

## What it does
Decision Keeper turns the reasoning buried in comments into lasting team memory, in three steps:

1. **Capture.** When someone comments on a ticket, Claude (through Forge LLMs) checks whether the comment records a decision. If it does, a panel on the ticket shows it with Save and Dismiss buttons. Nothing is stored until a human confirms.
2. **Warn.** When a new ticket is created, the app compares it with the saved decisions. If it clearly contradicts one, the app comments on the ticket with the original decision, the reason, and why it looks like a conflict.
3. **Hand off.** When a ticket is reassigned, or when someone clicks "Write handoff brief", the app posts a short brief: where the work stands, decisions made, open questions, risks, and who to ask.

## How we built it
- A **Forge** app for **Jira**, using UI Kit for the issue panel and Forge triggers for comment, issue-created and issue-updated events.
- **Forge LLMs** (Claude, hosted by Atlassian) for decision detection, conflict checking and handoff briefs. Data stays on Atlassian's platform.
- **Forge key-value storage** for saved decisions.
- Safety by design: a human confirms every decision before it is saved, the conflict check reports a decision only when the contradiction is clear, and the app ignores its own comments so it can never loop.
- Cost control: short comments are skipped, every comment is checked only once, and a small, fast model is used.

How the project meets the requirement: it is a Forge app that integrates with Jira (issue panel, event triggers, Jira REST API).

## Challenges we ran into
[Fill in with real problems you hit. Examples of the kind of thing to write, only if true for you: getting the model to ignore comments that are only opinions; Forge events arriving with a delay; the stored list updating a few seconds late, which we solved by updating the screen locally.]

## Accomplishments that we're proud of
[Fill in after testing. For example: "In our test project of N tickets, the app correctly found X of Y decisions." Only use numbers you measured.]

## What we learned
[Fill in. Honest, specific learnings read better than general ones.]

## What's next
- A Rovo agent so people can ask "Why did we choose this payment provider?" and get the answer with a link to the original comment.
- Confluence integration so decisions are also written to a shared Decision Log page.
- Team settings for what counts as a decision, and how sensitive conflict warnings should be.
- Publishing on the Atlassian Marketplace.

## Built with
Forge, Jira, UI Kit, Forge LLMs (Claude), Forge key-value store, JavaScript, React

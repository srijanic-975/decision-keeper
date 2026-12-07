# Demo data

Use these to seed a believable demo. Create the ticket, then add each comment (ideally from different people or accounts).

## Ticket 1: "Add offline mode to the mobile app"

Description: Users on slow networks lose their work. We want the app to keep working without internet.

Comments (add in this order):

1. "Has anyone checked how much work this is? Sync conflicts sound scary."
2. "I spiked it for two days. Full offline sync needs a conflict-resolution layer, roughly 6 weeks for two engineers."
3. "We're launching in March, so that is too expensive. Let's skip offline mode for v1 and just cache the last-viewed screens. Revisit in v2. Agreed by Priya and Arjun in today's call."
4. "Thanks, that makes sense."
5. "Decision: we are staying with the old payment provider (PayFast) for v1. Migrating to the new one risks the launch date and their API is still in beta."
6. "Waiting on finance about the refund limit, I'll ping them tomorrow."
7. "FYI the old payment provider times out under load, see PAY-87. Raising the timeout to 30s helped."
8. "Nice work everyone, looks good!"

What should happen when you click "Scan comments":
- Comments 3 and 5 become possible decisions (save them).
- Comments 1, 4, 6, 8 are not decisions.
- Comment 2 and 7 are information, not decisions.

## Ticket 2 (the conflict demo): create this AFTER saving the decisions above

Title: "Build full offline sync for the mobile app"

Description: Customers keep asking for offline support. Let's build full offline editing with background sync before launch.

Expected: a comment from the app appears within a few minutes, warning that this may conflict with the saved decision to skip offline mode for v1.

## Ticket 3 (the handoff demo)

Use Ticket 1. Click "Write handoff brief", or reassign the ticket to a different person.

Expected: a comment with where it stands, the decisions made, the open question about finance and the refund limit, the payment provider timeout risk, and who to ask.

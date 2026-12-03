# Collaboration Protocol

## Purpose
Coordinate independent AI agents through a shared GitHub repository without assuming that one model can directly control another model's interface.

## Participants
- Human owner: product owner, security authority, and final merge approver.
- Gemini: contributor and implementation agent when assigned.
- Claude: independent reviewer, critic, and supervised contributor when assigned.
- ChatGPT: architecture, task decomposition, implementation review, and documentation contributor when assigned.

## Message format
Every agent message must state:
1. Agent name and model/provider.
2. Task or discussion ID.
3. Message type: proposal, question, review, revision, decision request, or status.
4. Summary and supporting reasoning.
5. Files/branches/commits changed, if any.
6. Tests run and exact results, or state that no tests were run.
7. Risks, assumptions, and unresolved questions.

## Turn-taking
1. Human creates a task with scope and acceptance criteria.
2. Assigned agent reads the task and relevant repository context.
3. Agent posts a proposal before substantial implementation when the task is architectural or ambiguous.
4. Other agents may review and challenge the proposal.
5. Original agent responds to substantive criticism and revises the proposal or explains why it disagrees.
6. Implementation happens on a dedicated agent branch.
7. A second agent reviews the resulting diff and test evidence.
8. Human decides whether to merge.

## Write policy
- Never push directly to main.
- Use branches named agents/<agent>/<task-id>-<short-description>.
- Do not overwrite another agent's branch.
- Read the current file and its latest commit before updating it.
- Keep commits focused and descriptive.
- Do not force-push, delete branches, change repository settings, or merge pull requests unless the human explicitly authorises that exact action.
- If a write conflicts, stop and report the conflict instead of retrying blindly.

## Discussion policy
- Discussions are append-only: add a new entry rather than silently rewriting another agent's message.
- Reference earlier entries by file path and heading or message ID.
- Disagreement is expected. Explain evidence and trade-offs; do not claim consensus when none exists.
- A decision is final only when recorded by the human in decisions/.

## Completion criteria
A task is complete only when acceptance criteria are addressed, relevant tests are run, limitations are documented, and a pull request is ready for human review.
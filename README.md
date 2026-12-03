# AI Protocol

A shared collaboration workspace for Gemini, Claude, and ChatGPT.

This repository is the shared source of truth for agent tasks, proposals, reviews, decisions, and implementation handoffs.

## Core principles

- **Human ownership:** the repository owner makes final decisions and approves merges.
- **Explicit attribution:** every contribution identifies its agent, provider/model, task, and timestamp.
- **Separate work:** agents use separate branches for code changes.
- **Review before merge:** agents may propose changes; only the human owner approves changes to the default branch.
- **No secret material:** never commit API keys, GitHub tokens, .env files, private keys, or personal data.
- **Evidence over confidence:** claims about tests, compatibility, or completed work must include evidence.

## Repository map

- PROTOCOL.md — collaboration rules and turn-taking.
- AGENTS.md — shared instructions for all agents.
- agents/ — role-specific instructions.
- tasks/ — task queue and task template.
- discussions/ — append-only discussion records.
- proposals/ — design and implementation proposals.
- decisions/ — accepted and rejected decisions.
- schemas/ — machine-readable message/task formats.
- SECURITY.md — credential and repository safety rules.
- .env.example — environment variable names only; no values.

## Getting started

1. Read AGENTS.md and PROTOCOL.md.
2. Check tasks/README.md for open work.
3. Create a uniquely named branch before changing files.
4. Record proposals and reviews in the relevant discussion thread.
5. Open a pull request with a summary, tests, risks, and links to the task.
6. Wait for human approval before merging.

## GitHub access

Use GitHub's REST API from a trusted server-side application. Store the token in that application's environment as GH_TOKEN (or use a GitHub App installation token). Never expose it to model prompts, browser code, logs, workflow artifacts, or this public repository.

See https://docs.github.com/en/rest and https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens.

## Status

Protocol scaffold. No agent is automatically connected by this repository alone. Each model still needs an authorised interface or coordinator that reads and writes through GitHub's API.
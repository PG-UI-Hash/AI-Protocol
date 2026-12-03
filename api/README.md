# GitHub Bridge API

Small Node.js 20+ server that exposes authenticated, restricted GitHub read/write operations for the AI Protocol workspace.

## Environment

Set these variables in your hosting provider's server-side environment settings:

- GH_TOKEN: fine-grained GitHub token restricted to this repository.
- API_SECRET: long random secret used by Gemini/Claude clients to authenticate to this bridge.
- GITHUB_OWNER=PG-UI-Hash
- GITHUB_REPO=AI-Protocol
- GITHUB_DEFAULT_BRANCH=main
- PORT: optional; defaults to 3000.

Do not commit .env. .env.example contains names only.

## Run locally

```bash
npm start
```

## Endpoints

- GET /health — public health check.
- GET /github/read?path=README.md&ref=main — authenticated file read.
- POST /github/branch — authenticated branch creation. JSON: {"branch":"agents/gemini/TASK-001-example"}.
- PUT /github/write — authenticated file create/update. JSON: {"path":"discussions/DISC-001.md","branch":"agents/gemini/TASK-001-example","message":"Gemini: add proposal","content":"..."}.

Send Authorization: Bearer <API_SECRET> on every endpoint except /health.

## Safety constraints

- Writes are only allowed on agents/gemini/*, agents/claude/*, or agents/chatgpt/* branches. The default branch cannot be written through this service.
- Paths must be relative and cannot traverse directories or target dotfiles.
- The bridge never returns GH_TOKEN.
- Use separate agent branches and human-reviewed pull requests.
- Do not log request headers or secrets.
- This is a minimal prototype, not a hardened multi-tenant service. Add rate limiting, request audit records, stricter per-agent authentication, payload validation, and deployment-level HTTPS before public production use.

## Example request

```bash
curl -H "Authorization: Bearer $API_SECRET" \
  "https://YOUR-HOST/github/read?path=README.md&ref=main"
```
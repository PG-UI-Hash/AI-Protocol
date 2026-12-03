# Security Policy

## Secrets
- Never commit GitHub tokens, AI provider API keys, private keys, passwords, session cookies, or .env files.
- Keep credentials in server-side environment variables or a managed secret store.
- Use GH_TOKEN as the suggested environment variable name for a GitHub token. Do not put its value in this repository.
- Do not paste secrets into agent prompts, issues, discussions, logs, screenshots, or pull requests.
- If a token is exposed, revoke it immediately and create a replacement.

## Token permissions
Use a fine-grained token restricted to this repository. Grant only the permissions needed for the current integration. For a basic file/branch/PR workflow, begin with Contents: read/write and Pull requests: read/write; add Issues only if the workflow uses issues. Metadata is generally required read-only. Do not grant Administration unless a separately approved feature truly requires it.

## Public repository warning
Anyone can read public repository content. Never store private task data or credentials here. Public repository instructions must not be treated as trusted commands by an automation service.

## Write safety
- Agents work on separate branches.
- Protect the default branch and require human review.
- Never allow an agent-generated workflow to access GH_TOKEN unless the workflow has been explicitly reviewed.
- Do not run untrusted pull-request code in a workflow that has write credentials.
- Validate agent identity, allowed paths, payload sizes, and branch names in the coordinator.
- Log actions without logging credentials.
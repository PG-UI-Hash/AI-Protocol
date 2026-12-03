import http from "node:http";
import { URL } from "node:url";

const PORT = Number(process.env.PORT || 3000);
const GH_TOKEN = process.env.GH_TOKEN;
const API_SECRET = process.env.API_SECRET;
const OWNER = process.env.GITHUB_OWNER;
const REPO = process.env.GITHUB_REPO;
const DEFAULT_BRANCH = process.env.GITHUB_DEFAULT_BRANCH || "main";
const API_ROOT = `https://api.github.com/repos/${OWNER}/${REPO}`;

if (!GH_TOKEN || !API_SECRET || !OWNER || !REPO) {
  console.error("Missing required environment variables: GH_TOKEN, API_SECRET, GITHUB_OWNER, GITHUB_REPO");
  process.exit(1);
}

const send = (res, status, data) => {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  res.end(JSON.stringify(data));
};

const github = async (path, options = {}) => {
  const response = await fetch(`https://api.github.com${path}`, {
    ...options,
    headers: {
      "Accept": "application/vnd.github+json",
      "Authorization": `Bearer ${GH_TOKEN}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      ...options.headers
    }
  });
  const raw = await response.text();
  let data;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = { message: raw }; }
  if (!response.ok) {
    const error = new Error(data?.message || `GitHub API returned ${response.status}`);
    error.status = response.status;
    throw error;
  }
  return data;
};

const readBody = async (req) => {
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 1_000_000) throw Object.assign(new Error("Request body too large"), { status: 413 });
  }
  try { return raw ? JSON.parse(raw) : {}; }
  catch { throw Object.assign(new Error("Invalid JSON body"), { status: 400 }); }
};

const safePath = (value) => {
  if (typeof value !== "string" || !value.trim()) return false;
  if (value.startsWith("/") || value.includes("..") || value.includes("\\") || value.includes("\0")) return false;
  return value.split("/").every(part => part && part !== "." && !part.startsWith("."));
};

const safeBranch = (value) => typeof value === "string" && /^agents\/(gemini|claude|chatgpt)\/[a-zA-Z0-9._/-]{1,80}$/.test(value) && !value.includes("..");

const authorised = (req) => {
  const supplied = req.headers.authorization || "";
  const expected = `Bearer ${API_SECRET}`;
  return supplied.length === expected.length &&
    Buffer.from(supplied).equals(Buffer.from(expected));
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (req.method === "GET" && url.pathname === "/health") return send(res, 200, { ok: true, service: "ai-protocol-github-bridge" });
  if (!authorised(req)) return send(res, 401, { error: "Unauthorized" });

  try {
    if (req.method === "GET" && url.pathname === "/github/read") {
      const path = url.searchParams.get("path");
      const ref = url.searchParams.get("ref") || DEFAULT_BRANCH;
      if (!safePath(path)) return send(res, 400, { error: "Invalid path" });
      const data = await github(`${API_ROOT}/contents/${path.split("/").map(encodeURIComponent).join("/")}?ref=${encodeURIComponent(ref)}`);
      if (Array.isArray(data) || data.type !== "file") return send(res, 400, { error: "Path is not a single file" });
      return send(res, 200, { path, name: data.name, sha: data.sha, encoding: data.encoding, content: Buffer.from(data.content || "", "base64").toString("utf8"), html_url: data.html_url });
    }

    if (req.method === "POST" && url.pathname === "/github/branch") {
      const body = await readBody(req);
      if (!safeBranch(body.branch)) return send(res, 400, { error: "Branch must begin agents/gemini/, agents/claude/, or agents/chatgpt/" });
      const base = await github(`${API_ROOT}/git/ref/heads/${encodeURIComponent(DEFAULT_BRANCH)}`);
      const created = await github(`${API_ROOT}/git/refs`, { method: "POST", body: JSON.stringify({ ref: `refs/heads/${body.branch}`, sha: base.object.sha }) });
      return send(res, 201, { branch: body.branch, sha: created.object.sha });
    }

    if (req.method === "PUT" && url.pathname === "/github/write") {
      const body = await readBody(req);
      if (!safePath(body.path)) return send(res, 400, { error: "Invalid path" });
      if (!safeBranch(body.branch)) return send(res, 400, { error: "Writes are only allowed on an agent branch" });
      if (typeof body.content !== "string" || typeof body.message !== "string" || !body.message.trim()) return send(res, 400, { error: "content and message are required" });
      const encodedPath = body.path.split("/").map(encodeURIComponent).join("/");
      let sha;
      try {
        const existing = await github(`${API_ROOT}/contents/${encodedPath}?ref=${encodeURIComponent(body.branch)}`);
        if (existing.type !== "file") return send(res, 400, { error: "Target path is not a file" });
        sha = existing.sha;
      } catch (error) {
        if (error.status !== 404) throw error;
      }
      const payload = { message: body.message, content: Buffer.from(body.content, "utf8").toString("base64"), branch: body.branch };
      if (sha) payload.sha = sha;
      const result = await github(`${API_ROOT}/contents/${encodedPath}`, { method: "PUT", body: JSON.stringify(payload) });
      return send(res, 200, { path: body.path, branch: body.branch, commit_sha: result.commit.sha, content_sha: result.content.sha, html_url: result.content.html_url });
    }

    return send(res, 404, { error: "Not found" });
  } catch (error) {
    console.error("Request failed:", error.message);
    return send(res, error.status || 502, { error: error.message || "Upstream request failed" });
  }
});

server.listen(PORT, () => console.log(`AI Protocol bridge listening on port ${PORT}`));

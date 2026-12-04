import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import worker from "./index.js";
import { LINK_HEADER, prefersMarkdown } from "./negotiate.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const ORIGIN = "https://hamishmarshalldawson.com";

function createStaticAssetsBinding() {
  return {
    async fetch(request) {
      const url = new URL(request.url);
      let rel = decodeURIComponent(url.pathname).replace(/^\/+/, "");
      if (rel === "" || rel.endsWith("/")) rel += "index.html";
      const filePath = path.join(PUBLIC_DIR, rel);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        return new Response("Not Found", { status: 404 });
      }
      const data = fs.readFileSync(filePath);
      return new Response(request.method === "HEAD" ? null : data, {
        status: 200,
        headers: { "Content-Type": "application/octet-stream" },
      });
    },
  };
}

const env = { ASSETS: createStaticAssetsBinding() };

test("generated static files in public/ satisfy all agent-readiness schemas and integrity checks", () => {
  assert.equal(fs.existsSync(path.join(PUBLIC_DIR, ".nojekyll")), true);

  const robots = fs.readFileSync(path.join(PUBLIC_DIR, "robots.txt"), "utf8");
  assert.match(robots, /^Content-Signal:\s*search=yes,\s*ai-input=yes,\s*ai-train=no$/m);
  assert.match(robots, /^Sitemap:\s*https:\/\/hamishmarshalldawson\.com\/sitemap\.xml$/m);

  const sitemap = fs.readFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), "utf8");
  assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(sitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(sitemap, /<loc>https:\/\/hamishmarshalldawson\.com\/<\/loc>/);
  assert.match(sitemap, /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
  assert.equal(sitemap.includes("#"), false);

  const apiCatalog = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, ".well-known/api-catalog"), "utf8"));
  assert.ok(Array.isArray(apiCatalog.linkset) && apiCatalog.linkset.length === 1);
  assert.equal(apiCatalog.linkset[0].anchor, `${ORIGIN}/api`);
  assert.equal(apiCatalog.linkset[0]["service-desc"][0].href, `${ORIGIN}/api/openapi.json`);
  assert.equal(apiCatalog.linkset[0]["service-doc"][0].href, `${ORIGIN}/docs/api/`);
  assert.equal(apiCatalog.linkset[0].status[0].href, `${ORIGIN}/api/status.json`);

  const serverCard = JSON.parse(
    fs.readFileSync(path.join(PUBLIC_DIR, ".well-known/mcp/server-card.json"), "utf8")
  );
  assert.equal(serverCard.serverInfo.name, "hamishmarshalldawson-portfolio");
  assert.equal(serverCard.transport.type, "streamable-http");
  assert.equal(serverCard.transport.endpoint, `${ORIGIN}/mcp`);
  assert.ok(serverCard.capabilities?.tools);

  const skillsIndex = JSON.parse(
    fs.readFileSync(path.join(PUBLIC_DIR, ".well-known/agent-skills/index.json"), "utf8")
  );
  assert.equal(skillsIndex.$schema, "https://schemas.agentskills.io/discovery/0.2.0/schema.json");
  assert.ok(skillsIndex.skills.length >= 2);
  for (const skill of skillsIndex.skills) {
    assert.equal(skill.type, "skill-md");
    assert.ok(skill.url.startsWith(`${ORIGIN}/.well-known/agent-skills/`));
    const rel = skill.url.replace(`${ORIGIN}/`, "");
    const raw = fs.readFileSync(path.join(PUBLIC_DIR, rel));
    const expectedDigest = `sha256:${crypto.createHash("sha256").update(raw).digest("hex")}`;
    assert.equal(skill.digest, expectedDigest);
  }

  const aiCatalog = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, ".well-known/ai-catalog.json"), "utf8"));
  assert.equal(aiCatalog.specVersion, "1.0");
  assert.equal(aiCatalog.host.displayName, "Hamish Marshall Dawson");
  assert.ok(aiCatalog.entries.length >= 3);
  for (const entry of aiCatalog.entries) {
    assert.ok(entry.identifier.startsWith("urn:air:hamishmarshalldawson.com:"));
    assert.ok(entry.displayName);
    assert.ok(entry.type);
    assert.ok(entry.url && !entry.data);
    assert.ok(entry.representativeQueries.length >= 2 && entry.representativeQueries.length <= 5);
  }

  const openapi = JSON.parse(fs.readFileSync(path.join(PUBLIC_DIR, "api/openapi.json"), "utf8"));
  assert.equal(openapi.openapi, "3.1.0");
  assert.ok(openapi.paths["/api/portfolio.json"]);
  assert.ok(openapi.paths["/mcp"]);

  const portfolioRaw = fs.readFileSync(path.join(PUBLIC_DIR, "api/portfolio.json"), "utf8");
  assert.equal(portfolioRaw.includes("undefined/"), false);
  const portfolio = JSON.parse(portfolioRaw);
  assert.equal(portfolio.projects.length, 11);
});

test("www redirects to the bare domain, keeping path and query", async () => {
  const res = await worker.fetch(new Request("https://www.hamishmarshalldawson.com/docs/api/?x=1"), env);
  assert.equal(res.status, 301);
  assert.equal(res.headers.get("Location"), `${ORIGIN}/docs/api/?x=1`);
});

test("prefersMarkdown respects RFC 9110 Accept quality weights", () => {
  assert.equal(prefersMarkdown(null), false);
  assert.equal(prefersMarkdown("text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8"), false);
  assert.equal(prefersMarkdown("text/*"), false);
  assert.equal(prefersMarkdown("text/html, text/markdown;q=0.5"), false);
  assert.equal(prefersMarkdown("text/markdown"), true);
  assert.equal(prefersMarkdown("text/markdown, text/html;q=0.9"), true);
  assert.equal(prefersMarkdown("text/markdown;q=0"), false);
});

test("Worker negotiates HTML vs Markdown on / with RFC 8288 Link headers and x-markdown-tokens", async () => {
  const htmlRes = await worker.fetch(
    new Request(`${ORIGIN}/`, {
      headers: { Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8" },
    }),
    env
  );
  assert.equal(htmlRes.status, 200);
  assert.match(htmlRes.headers.get("Content-Type"), /^text\/html/);
  assert.equal(htmlRes.headers.get("Vary"), "Accept");
  assert.equal(htmlRes.headers.get("Link"), LINK_HEADER);
  assert.match(await htmlRes.text(), /<!DOCTYPE html>/i);

  const htmlLowMdRes = await worker.fetch(
    new Request(`${ORIGIN}/`, {
      headers: { Accept: "text/html, text/markdown;q=0.5" },
    }),
    env
  );
  assert.match(htmlLowMdRes.headers.get("Content-Type"), /^text\/html/);

  const mdRes = await worker.fetch(
    new Request(`${ORIGIN}/`, {
      headers: { Accept: "text/markdown" },
    }),
    env
  );
  assert.equal(mdRes.status, 200);
  assert.equal(mdRes.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.equal(mdRes.headers.get("Vary"), "Accept");
  assert.equal(mdRes.headers.get("Link"), LINK_HEADER);
  const tokens = Number(mdRes.headers.get("x-markdown-tokens"));
  assert.ok(Number.isInteger(tokens) && tokens > 100);
  const mdText = await mdRes.text();
  assert.match(mdText, /# Hamish Marshall Dawson/);

  const headMdRes = await worker.fetch(
    new Request(`${ORIGIN}/`, {
      method: "HEAD",
      headers: { Accept: "text/markdown" },
    }),
    env
  );
  assert.equal(headMdRes.status, 200);
  assert.equal(headMdRes.headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.equal(headMdRes.headers.get("x-markdown-tokens"), String(tokens));
  assert.equal(await headMdRes.text(), "");
});

test("Worker serves .well-known and API endpoints with exact Content-Type and CORS headers", async () => {
  const apiCatalogRes = await worker.fetch(new Request(`${ORIGIN}/.well-known/api-catalog`), env);
  assert.equal(apiCatalogRes.status, 200);
  assert.equal(apiCatalogRes.headers.get("Content-Type"), "application/linkset+json");
  assert.equal(apiCatalogRes.headers.get("Access-Control-Allow-Origin"), "*");

  for (const p of [
    "/.well-known/ai-catalog.json",
    "/.well-known/mcp/server-card.json",
    "/.well-known/agent-skills/index.json",
  ]) {
    const res = await worker.fetch(new Request(`${ORIGIN}${p}`), env);
    assert.equal(res.status, 200);
    assert.equal(res.headers.get("Content-Type"), "application/json; charset=utf-8");
    assert.equal(res.headers.get("Access-Control-Allow-Origin"), "*");
  }

  const skillRes = await worker.fetch(
    new Request(`${ORIGIN}/.well-known/agent-skills/portfolio-research/SKILL.md`),
    env
  );
  assert.equal(skillRes.status, 200);
  assert.equal(skillRes.headers.get("Content-Type"), "text/markdown; charset=utf-8");

  const openApiRes = await worker.fetch(new Request(`${ORIGIN}/api/openapi.json`), env);
  assert.equal(openApiRes.headers.get("Content-Type"), "application/openapi+json; charset=utf-8");

  const statusRes = await worker.fetch(new Request(`${ORIGIN}/api/status.json`), env);
  assert.equal(statusRes.headers.get("Content-Type"), "application/health+json; charset=utf-8");

  const docsRes = await worker.fetch(new Request(`${ORIGIN}/docs/api/`), env);
  assert.equal(docsRes.status, 200);
  assert.equal(docsRes.headers.get("Content-Type"), "text/html; charset=utf-8");
});

test("MCP endpoint handles OPTIONS, GET 405, initialize, notifications, ping, tools, resources, and errors", async () => {
  const optRes = await worker.fetch(new Request(`${ORIGIN}/mcp`, { method: "OPTIONS" }), env);
  assert.equal(optRes.status, 204);
  assert.equal(optRes.headers.get("Access-Control-Allow-Origin"), "*");

  const getRes = await worker.fetch(new Request(`${ORIGIN}/mcp`, { method: "GET" }), env);
  assert.equal(getRes.status, 405);
  assert.equal(getRes.headers.get("Allow"), "POST, OPTIONS");

  const post = (body) =>
    worker.fetch(
      new Request(`${ORIGIN}/mcp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: typeof body === "string" ? body : JSON.stringify(body),
      }),
      env
    );

  const initRes = await post({
    jsonrpc: "2.0",
    id: 1,
    method: "initialize",
    params: { protocolVersion: "2025-03-26", capabilities: {}, clientInfo: { name: "test", version: "1.0" } },
  });
  assert.equal(initRes.status, 200);
  const initJson = await initRes.json();
  assert.equal(initJson.result.serverInfo.name, "hamishmarshalldawson-portfolio");
  assert.equal(initJson.result.protocolVersion, "2025-03-26");

  const notifRes = await post({ jsonrpc: "2.0", method: "notifications/initialized" });
  assert.equal(notifRes.status, 202);

  const pingRes = await (await post({ jsonrpc: "2.0", id: 2, method: "ping" })).json();
  assert.deepEqual(pingRes.result, {});

  const listToolsRes = await (await post({ jsonrpc: "2.0", id: 3, method: "tools/list" })).json();
  assert.deepEqual(
    listToolsRes.result.tools.map((t) => t.name),
    ["get_profile", "list_projects", "get_project", "get_experience_and_education"]
  );

  const callProfile = await (
    await post({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "get_profile", arguments: {} } })
  ).json();
  assert.equal(callProfile.result.structuredContent.profile.name, "Hamish Marshall Dawson");

  const callList = await (
    await post({
      jsonrpc: "2.0",
      id: 5,
      method: "tools/call",
      params: { name: "list_projects", arguments: { category: "robotics", featuredOnly: true } },
    })
  ).json();
  assert.deepEqual(
    callList.result.structuredContent.projects.map((p) => p.id),
    ["bus"]
  );

  const callGetProject = await (
    await post({
      jsonrpc: "2.0",
      id: 6,
      method: "tools/call",
      params: { name: "get_project", arguments: { id: "localmind" } },
    })
  ).json();
  assert.equal(callGetProject.result.structuredContent.project.name, "LocalMind");

  const callExp = await (
    await post({
      jsonrpc: "2.0",
      id: 7,
      method: "tools/call",
      params: { name: "get_experience_and_education", arguments: { section: "education" } },
    })
  ).json();
  assert.equal(callExp.result.structuredContent.education[0].org, "Heriot-Watt University");

  const callUnknownProject = await (
    await post({
      jsonrpc: "2.0",
      id: 8,
      method: "tools/call",
      params: { name: "get_project", arguments: { id: "nonexistent" } },
    })
  ).json();
  assert.equal(callUnknownProject.result.isError, true);

  const resList = await (await post({ jsonrpc: "2.0", id: 9, method: "resources/list" })).json();
  assert.equal(resList.result.resources.length, 2);

  const resReadMd = await (
    await post({
      jsonrpc: "2.0",
      id: 10,
      method: "resources/read",
      params: { uri: "portfolio://hamishmarshalldawson.com/summary.md" },
    })
  ).json();
  assert.match(resReadMd.result.contents[0].text, /# Hamish Marshall Dawson/);

  const resReadJson = await (
    await post({
      jsonrpc: "2.0",
      id: 11,
      method: "resources/read",
      params: { uri: "portfolio://hamishmarshalldawson.com/data.json" },
    })
  ).json();
  assert.equal(JSON.parse(resReadJson.result.contents[0].text).profile.name, "Hamish Marshall Dawson");

  const unknownMethod = await (await post({ jsonrpc: "2.0", id: 12, method: "foo/bar" })).json();
  assert.equal(unknownMethod.error.code, -32601);

  const badJsonRes = await post("{not-valid-json");
  assert.equal(badJsonRes.status, 400);
  const badJson = await badJsonRes.json();
  assert.equal(badJson.error.code, -32700);
});

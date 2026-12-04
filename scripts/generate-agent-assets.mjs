import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// projectdata.js evaluates process.env.PUBLIC_URL at module load time.
// Setting it before dynamic import ensures relative paths start with "/".
process.env.PUBLIC_URL = "";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.join(ROOT, "public");
const ORIGIN = "https://hamishmarshalldawson.com";

const {
  profile,
  categories,
  vaultProjects,
  experience,
  hackathons,
  education,
  highlights,
  toolkit,
  personal,
  extracurricular,
} = await import("../src/components/projectdata.js");
const { SECTIONS, SECTION_ALIASES } = await import("../src/sections.js");

function getBuildDate() {
  const epoch = process.env.SOURCE_DATE_EPOCH;
  const date = epoch ? new Date(Number(epoch) * 1000) : new Date();
  return {
    iso: date.toISOString(),
    ymd: date.toISOString().slice(0, 10),
  };
}

function toAbsoluteUrl(value) {
  if (!value || typeof value !== "string") return value ?? null;
  if (/^https?:\/\//i.test(value)) return value;
  return `${ORIGIN}${value.startsWith("/") ? "" : "/"}${value}`;
}

function writeUtf8Lf(relPath, content) {
  const fullPath = path.join(PUBLIC_DIR, relPath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  const normalized = content.replace(/\r\n/g, "\n");
  fs.writeFileSync(fullPath, normalized, "utf8");
  return { relPath, fullPath, bytes: Buffer.from(normalized, "utf8") };
}

function writeJson(relPath, data) {
  return writeUtf8Lf(relPath, `${JSON.stringify(data, null, 2)}\n`);
}

function sha256Hex(buffer) {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const { iso: updatedAt, ymd: lastmod } = getBuildDate();

const normalizedProfile = {
  name: profile.name,
  role: profile.role,
  tag: profile.tag,
  degree: profile.degree,
  institution: profile.institution,
  location: profile.location,
  coords: profile.coords,
  research: profile.research,
  researchContext: profile.researchContext,
  researchNote: profile.researchNote,
  researchUrl: profile.researchUrl,
  status: profile.status,
  seeking: profile.seeking,
  tagline: `${profile.tagline} ${profile.taglineWhen}.`,
  bio: profile.bio,
  email: profile.email,
  githubUser: profile.githubUser,
  github: profile.github,
  linkedin: profile.linkedin,
  coreImage: toAbsoluteUrl(profile.coreImage),
  coreAlt: profile.coreAlt,
  cv: toAbsoluteUrl(profile.cv),
  url: `${ORIGIN}/`,
};

const normalizedProjects = vaultProjects.map((project) => ({
  id: project.id,
  name: project.name,
  ...(project.short ? { short: project.short } : {}),
  ...(project.repo ? { repo: project.repo } : {}),
  category: project.category,
  categories: project.categories,
  description: project.description,
  ...(project.url ? { url: toAbsoluteUrl(project.url) } : {}),
  ...(project.charity
    ? { charity: { name: project.charity.name, url: toAbsoluteUrl(project.charity.url) } }
    : {}),
  tags: project.tags,
  isFeatured: Boolean(project.featured),
  ...(project.featured
    ? {
        featured: {
          pitch: project.featured.pitch,
          facts: project.featured.facts,
          demo: project.featured.demo,
        },
      }
    : {}),
  ...(project.image ? { image: toAbsoluteUrl(project.image), alt: project.alt } : {}),
}));

const normalizedExperience = experience.map((item) => ({
  role: item.role,
  org: item.org,
  period: item.period,
  ...(item.starts ? { starts: item.starts } : {}),
  ...(item.ends ? { ends: item.ends } : {}),
  location: item.location,
  points: item.points,
}));

const normalizedEducation = education.map((item) => ({
  qualification: item.qualification,
  org: item.org,
  period: item.period,
  ...(item.starts ? { starts: item.starts } : {}),
  ...(item.ends ? { ends: item.ends } : {}),
  location: item.location,
  points: item.points,
}));

const normalizedHackathons = hackathons.map((item) => ({
  id: item.id,
  event: item.event,
  org: item.org,
  where: item.where,
  when: item.when,
  hours: item.hours,
  status: item.status,
  points: item.points,
  links: item.links.map((link) => ({
    label: link.label,
    url: link.internal ? `${ORIGIN}/${link.url.replace(/^\/+/, "")}` : link.url,
    internal: Boolean(link.internal),
  })),
}));

const normalizedExtracurricular = extracurricular.map((item) => ({
  role: item.role,
  org: item.org,
  period: item.period,
  ...(item.badge ? { badge: item.badge } : {}),
  description: item.description,
  ...(item.image ? { image: toAbsoluteUrl(item.image), alt: item.alt } : {}),
}));

const normalizedPersonal = personal.map((item) => ({
  title: item.title,
  meta: item.meta,
  description: item.description,
  ...(item.image ? { image: toAbsoluteUrl(item.image), alt: item.alt } : {}),
}));

const portfolioData = {
  schemaVersion: "1.0.0",
  origin: ORIGIN,
  updatedAt,
  profile: normalizedProfile,
  sections: SECTIONS.map((s) => ({
    ...s,
    url: `${ORIGIN}/#${s.id}`,
  })),
  sectionAliases: SECTION_ALIASES,
  categories,
  projects: normalizedProjects,
  experience: normalizedExperience,
  education: normalizedEducation,
  hackathons: normalizedHackathons,
  toolkit,
  highlights,
  extracurricular: normalizedExtracurricular,
  personal: normalizedPersonal,
};

const projectsData = {
  origin: ORIGIN,
  updatedAt,
  count: normalizedProjects.length,
  featuredCount: normalizedProjects.filter((p) => p.isFeatured).length,
  categories,
  projects: normalizedProjects,
};

const statusData = {
  status: "pass",
  service: "hamishmarshalldawson-portfolio-api",
  version: "1.0.0",
  origin: ORIGIN,
  updatedAt,
  endpoints: {
    portfolio: `${ORIGIN}/api/portfolio.json`,
    projects: `${ORIGIN}/api/projects.json`,
    openapi: `${ORIGIN}/api/openapi.json`,
    docs: `${ORIGIN}/docs/api/`,
    markdown: `${ORIGIN}/index.md`,
    mcp: `${ORIGIN}/mcp`,
  },
};

const openApiSpec = {
  openapi: "3.1.0",
  info: {
    title: "Hamish Marshall Dawson — Portfolio API",
    version: "1.0.0",
    summary: "Read-only structured portfolio, project, and MCP endpoints for hamishmarshalldawson.com.",
    description:
      "Public, read-only JSON and Markdown endpoints exposing Hamish Marshall Dawson's AI/ML and software engineering portfolio, work experience, research publications, education, hackathons, and projects.",
    contact: {
      name: profile.name,
      email: profile.email,
      url: `${ORIGIN}/#reach-out`,
    },
  },
  servers: [{ url: ORIGIN, description: "Production site" }],
  paths: {
    "/": {
      get: {
        operationId: "getHomeOrMarkdown",
        summary: "Portfolio homepage (HTML or Markdown via Accept content negotiation)",
        description:
          "Returns HTML for browsers by default, or Markdown (Content-Type: text/markdown) when the client sends Accept: text/markdown.",
        parameters: [
          {
            name: "Accept",
            in: "header",
            required: false,
            schema: { type: "string", enum: ["text/html", "text/markdown"] },
          },
        ],
        responses: {
          200: {
            description: "Portfolio document in negotiated representation",
            content: {
              "text/html": { schema: { type: "string" } },
              "text/markdown": { schema: { type: "string" } },
            },
          },
        },
      },
    },
    "/index.md": {
      get: {
        operationId: "getPortfolioMarkdown",
        summary: "Get full portfolio in Markdown",
        responses: {
          200: {
            description: "Full Markdown portfolio representation",
            content: {
              "text/markdown": { schema: { type: "string" } },
            },
          },
        },
      },
    },
    "/api/portfolio.json": {
      get: {
        operationId: "getPortfolio",
        summary: "Get complete structured portfolio",
        responses: {
          200: {
            description: "Complete portfolio dataset",
            content: {
              "application/json": { schema: { type: "object" } },
            },
          },
        },
      },
    },
    "/api/projects.json": {
      get: {
        operationId: "listProjects",
        summary: "List portfolio projects and categories",
        responses: {
          200: {
            description: "Projects array and category metadata",
            content: {
              "application/json": { schema: { type: "object" } },
            },
          },
        },
      },
    },
    "/api/status.json": {
      get: {
        operationId: "getApiStatus",
        summary: "Health and endpoint status",
        responses: {
          200: {
            description: "Service health status",
            content: {
              "application/health+json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", enum: ["pass"] },
                    service: { type: "string" },
                    version: { type: "string" },
                    origin: { type: "string", format: "uri" },
                    updatedAt: { type: "string", format: "date-time" },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/mcp": {
      post: {
        operationId: "mcpJsonRpc",
        summary: "Model Context Protocol (Streamable HTTP) JSON-RPC 2.0 endpoint",
        description:
          "Read-only MCP server supporting initialize, ping, tools/list, tools/call (get_profile, list_projects, get_project, get_experience_and_education), resources/list, and resources/read.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["jsonrpc", "method"],
                properties: {
                  jsonrpc: { type: "string", const: "2.0" },
                  id: { type: ["string", "number", "null"] },
                  method: { type: "string" },
                  params: { type: "object" },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "JSON-RPC 2.0 response",
            content: {
              "application/json": { schema: { type: "object" } },
            },
          },
          202: {
            description: "Accepted for JSON-RPC notifications",
          },
        },
      },
    },
  },
};

function buildPortfolioMarkdown() {
  const lines = [];
  lines.push(`# ${normalizedProfile.name} — ${normalizedProfile.role}`);
  lines.push("");
  lines.push(`> ${normalizedProfile.bio}`);
  lines.push("");
  lines.push("## Overview");
  lines.push("");
  lines.push(`- **Status:** ${normalizedProfile.status}`);
  lines.push(`- **Seeking:** ${normalizedProfile.seeking}`);
  lines.push(`- **Degree:** ${normalizedProfile.degree} (${normalizedProfile.institution})`);
  lines.push(`- **Location:** ${normalizedProfile.location} (${normalizedProfile.coords})`);
  lines.push(
    `- **Research:** ${normalizedProfile.research} (${normalizedProfile.researchContext}) — ${normalizedProfile.researchNote} ([DOI](${normalizedProfile.researchUrl}))`
  );
  lines.push(`- **Website:** ${ORIGIN}/`);
  lines.push(`- **CV (PDF):** ${normalizedProfile.cv}`);
  lines.push(`- **Email:** ${normalizedProfile.email}`);
  lines.push(`- **GitHub:** ${normalizedProfile.github}`);
  lines.push(`- **LinkedIn:** ${normalizedProfile.linkedin}`);
  lines.push("");

  lines.push("## Key Highlights");
  lines.push("");
  for (const h of highlights) {
    lines.push(`- **${h.key}:** ${h.value}`);
  }
  lines.push("");

  lines.push("## Work Experience");
  lines.push("");
  for (const job of normalizedExperience) {
    lines.push(`### ${job.role} — ${job.org}`);
    lines.push(`*${job.period} · ${job.location}*`);
    lines.push("");
    for (const pt of job.points) {
      lines.push(`- ${pt}`);
    }
    lines.push("");
  }

  lines.push("## Featured Projects");
  lines.push("");
  for (const project of normalizedProjects.filter((p) => p.isFeatured)) {
    lines.push(`### ${project.name}`);
    lines.push(`*${project.category}* | Categories: ${project.categories.join(", ")}`);
    if (project.url) lines.push(`URL: ${project.url}`);
    if (project.charity) lines.push(`Charity: [${project.charity.name}](${project.charity.url})`);
    lines.push("");
    lines.push(project.featured.pitch);
    lines.push("");
    for (const fact of project.featured.facts) {
      lines.push(`- ${fact}`);
    }
    lines.push("");
    lines.push(project.description);
    lines.push("");
    lines.push(`**Stack:** ${project.tags.join(", ")}`);
    lines.push("");
  }

  lines.push("## More from the Project Vault");
  lines.push("");
  for (const project of normalizedProjects.filter((p) => !p.isFeatured)) {
    lines.push(`### ${project.name}`);
    lines.push(`*${project.category}* | Categories: ${project.categories.join(", ")}`);
    if (project.url) lines.push(`URL: ${project.url}`);
    lines.push("");
    lines.push(project.description);
    lines.push("");
    lines.push(`**Stack:** ${project.tags.join(", ")}`);
    lines.push("");
  }

  lines.push("## Education");
  lines.push("");
  for (const edu of normalizedEducation) {
    lines.push(`### ${edu.qualification} — ${edu.org}`);
    lines.push(`*${edu.period} · ${edu.location}*`);
    lines.push("");
    for (const pt of edu.points) {
      lines.push(`- ${pt}`);
    }
    lines.push("");
  }

  lines.push("## Hackathons");
  lines.push("");
  for (const hack of normalizedHackathons) {
    lines.push(`### ${hack.event} (${hack.org})`);
    lines.push(`*${hack.when} · ${hack.where} · ${hack.hours} hours*`);
    lines.push("");
    for (const pt of hack.points) {
      lines.push(`- ${pt}`);
    }
    if (hack.links.length > 0) {
      lines.push("");
      lines.push(`Links: ${hack.links.map((l) => `[${l.label}](${l.url})`).join(" · ")}`);
    }
    lines.push("");
  }

  lines.push("## Technical Toolkit");
  lines.push("");
  for (const row of toolkit) {
    lines.push(`- **${row.key}:** ${row.items.join(", ")}`);
  }
  lines.push("");

  lines.push("## Leadership & Off-Duty");
  lines.push("");
  for (const role of normalizedExtracurricular) {
    lines.push(`- **${role.role}** (${role.org}, ${role.period}${role.badge ? ` · ${role.badge}` : ""}): ${role.description}`);
  }
  for (const item of normalizedPersonal) {
    lines.push(`- **${item.title.replace(/^\.\.\./, "")}** (${item.meta}): ${item.description}`);
  }
  lines.push("");

  lines.push("## Machine-Readable & Agent Endpoints");
  lines.push("");
  lines.push("| Resource | URL | Format |");
  lines.push("| --- | --- | --- |");
  lines.push(`| Portfolio JSON | ${ORIGIN}/api/portfolio.json | application/json |`);
  lines.push(`| Projects JSON | ${ORIGIN}/api/projects.json | application/json |`);
  lines.push(`| OpenAPI 3.1 Spec | ${ORIGIN}/api/openapi.json | application/openapi+json |`);
  lines.push(`| API Catalog (RFC 9727) | ${ORIGIN}/.well-known/api-catalog | application/linkset+json |`);
  lines.push(`| MCP Server Card | ${ORIGIN}/.well-known/mcp/server-card.json | application/json |`);
  lines.push(`| MCP Endpoint | ${ORIGIN}/mcp | Streamable HTTP (JSON-RPC 2.0) |`);
  lines.push(`| Agent Skills Index | ${ORIGIN}/.well-known/agent-skills/index.json | application/json |`);
  lines.push(`| ARD AI Catalog | ${ORIGIN}/.well-known/ai-catalog.json | application/json |`);
  lines.push(`| Sitemap | ${ORIGIN}/sitemap.xml | application/xml |`);
  lines.push(`| API Docs | ${ORIGIN}/docs/api/ | text/html |`);
  lines.push("");

  return lines.join("\n");
}

function buildDocsHtml() {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>API &amp; Agent Discovery Docs — ${escapeHtml(profile.name)}</title>
    <link rel="canonical" href="${ORIGIN}/docs/api/" />
    <link rel="api-catalog" href="/.well-known/api-catalog" type="application/linkset+json" />
    <link rel="service-desc" href="/api/openapi.json" type="application/openapi+json" />
    <link rel="alternate" href="/index.md" type="text/markdown" />
    <style>
      :root {
        --ink: #0f1115;
        --paper: #f6f5f0;
        --signal: #1f1fff;
        --rule: #d5d3ca;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        background: var(--paper);
        color: var(--ink);
        line-height: 1.55;
        padding: 2rem 1.25rem 4rem;
      }
      main { max-width: 54rem; margin: 0 auto; }
      header { border-bottom: 2px solid var(--ink); padding-bottom: 1rem; margin-bottom: 2rem; }
      .kicker { color: var(--signal); font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; font-size: 0.85rem; }
      h1 { margin: 0.25rem 0 0.5rem; font-size: 1.85rem; line-height: 1.2; }
      h2 { margin-top: 2.25rem; border-bottom: 1px solid var(--rule); padding-bottom: 0.35rem; font-size: 1.15rem; }
      a { color: var(--signal); }
      table { width: 100%; border-collapse: collapse; margin: 1rem 0; font-size: 0.9rem; }
      th, td { text-align: left; padding: 0.55rem 0.65rem; border: 1px solid var(--rule); vertical-align: top; }
      th { background: #eceae1; }
      pre {
        background: var(--ink);
        color: var(--paper);
        padding: 1rem;
        overflow-x: auto;
        font-size: 0.85rem;
        border-left: 4px solid var(--signal);
      }
      code { font-family: inherit; }
      .badge { display: inline-block; background: var(--signal); color: #fff; padding: 0.1rem 0.45rem; font-size: 0.78rem; }
    </style>
  </head>
  <body>
    <main>
      <header>
        <div class="kicker">Machine-Readable Portfolio Interface</div>
        <h1>${escapeHtml(profile.name)} — API &amp; Agent Docs</h1>
        <p>${escapeHtml(profile.bio)}</p>
        <p><a href="/">← Back to interactive portfolio</a> · <a href="/cv.pdf">Download CV (PDF)</a> · <a href="/index.md">Markdown profile</a></p>
      </header>

      <section aria-labelledby="endpoints-heading">
        <h2 id="endpoints-heading">Endpoints</h2>
        <table>
          <thead>
            <tr><th>Endpoint</th><th>Method</th><th>Content-Type</th><th>Description</th></tr>
          </thead>
          <tbody>
            <tr><td><code>/api/portfolio.json</code></td><td>GET</td><td>application/json</td><td>Full portfolio dataset (profile, experience, projects, education, hackathons, toolkit).</td></tr>
            <tr><td><code>/api/projects.json</code></td><td>GET</td><td>application/json</td><td>All ${normalizedProjects.length} projects and ${categories.length} category definitions.</td></tr>
            <tr><td><code>/api/status.json</code></td><td>GET</td><td>application/health+json</td><td>Service health and endpoint directory.</td></tr>
            <tr><td><code>/api/openapi.json</code></td><td>GET</td><td>application/openapi+json</td><td>OpenAPI 3.1.0 specification.</td></tr>
            <tr><td><code>/.well-known/api-catalog</code></td><td>GET</td><td>application/linkset+json</td><td>RFC 9727 API catalog linkset.</td></tr>
            <tr><td><code>/</code> (with <code>Accept: text/markdown</code>) or <code>/index.md</code></td><td>GET</td><td>text/markdown</td><td>Complete Markdown version of the portfolio (includes <code>x-markdown-tokens</code>).</td></tr>
            <tr><td><code>/mcp</code></td><td>POST</td><td>application/json</td><td>Streamable HTTP Model Context Protocol (MCP) JSON-RPC 2.0 server.</td></tr>
            <tr><td><code>/.well-known/mcp/server-card.json</code></td><td>GET</td><td>application/json</td><td>MCP Server Card (SEP-1649) metadata.</td></tr>
            <tr><td><code>/.well-known/agent-skills/index.json</code></td><td>GET</td><td>application/json</td><td>Agent Skills Discovery v0.2.0 index with SHA-256 digests.</td></tr>
            <tr><td><code>/.well-known/ai-catalog.json</code></td><td>GET</td><td>application/json</td><td>Agentic Resource Discovery (ARD) manifest.</td></tr>
          </tbody>
        </table>
      </section>

      <section aria-labelledby="mcp-heading">
        <h2 id="mcp-heading">MCP Server &amp; WebMCP Browser Tools</h2>
        <p>Remote agents can connect to <span class="badge">POST /mcp</span> (no authentication required, read-only). Browser-based agents visiting <a href="/">the homepage</a> also receive five imperative <code>document.modelContext</code> tools (<code>get_profile</code>, <code>list_projects</code>, <code>get_experience_and_education</code>, <code>navigate_section</code>, <code>open_project_dossier</code>) plus declarative WebMCP attributes on the contact form (<code>toolname="contact_hamish"</code>).</p>
        <pre><code># Initialize MCP session
curl -s -X POST ${ORIGIN}/mcp \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"curl","version":"1.0"}}}'

# List MCP tools
curl -s -X POST ${ORIGIN}/mcp \\
  -H 'Content-Type: application/json' \\
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}'

# Request Markdown representation of homepage
curl -s -H 'Accept: text/markdown' ${ORIGIN}/</code></pre>
      </section>
    </main>
  </body>
</html>
`;
}

// 1. .nojekyll so GitHub Pages serves .well-known/ without Jekyll interference
writeUtf8Lf(".nojekyll", "");

// 2. robots.txt with Content-Signal and Sitemap
writeUtf8Lf(
  "robots.txt",
  [
    "# https://www.robotstxt.org/robotstxt.html",
    "# Content Signals: https://contentsignals.org/",
    "User-agent: *",
    "Content-Signal: search=yes, ai-input=yes, ai-train=no",
    "Allow: /",
    "",
    `Sitemap: ${ORIGIN}/sitemap.xml`,
    "",
  ].join("\n")
);

// 3. sitemap.xml
const sitemapUrls = [
  { loc: `${ORIGIN}/`, changefreq: "monthly", priority: "1.0" },
  { loc: `${ORIGIN}/index.md`, changefreq: "monthly", priority: "0.8" },
  { loc: `${ORIGIN}/docs/api/`, changefreq: "monthly", priority: "0.7" },
  { loc: `${ORIGIN}/cv.pdf`, changefreq: "monthly", priority: "0.8" },
];
const sitemapXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapUrls.map(
    (entry) =>
      `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
  ),
  "</urlset>",
  "",
].join("\n");
writeUtf8Lf("sitemap.xml", sitemapXml);

// 4-7. Portfolio JSON API & OpenAPI
const portfolioWrite = writeJson("api/portfolio.json", portfolioData);
writeJson("api/projects.json", projectsData);
writeJson("api/status.json", statusData);
writeJson("api/openapi.json", openApiSpec);

// 8. API docs HTML
writeUtf8Lf("docs/api/index.html", buildDocsHtml());

// 9. index.md & llms.txt
const portfolioMd = buildPortfolioMarkdown();
writeUtf8Lf("index.md", portfolioMd);
writeUtf8Lf(
  "llms.txt",
  [
    `# ${profile.name}`,
    "",
    `> ${profile.bio}`,
    "",
    `Canonical website: ${ORIGIN}/`,
    `Full Markdown portfolio: ${ORIGIN}/index.md`,
    `Structured JSON API: ${ORIGIN}/api/portfolio.json`,
    `OpenAPI 3.1 spec: ${ORIGIN}/api/openapi.json`,
    `MCP Server Card: ${ORIGIN}/.well-known/mcp/server-card.json`,
    `MCP Endpoint: ${ORIGIN}/mcp`,
    `CV (PDF): ${ORIGIN}/cv.pdf`,
    "",
    "## Sections",
    ...SECTIONS.map((s) => `- [${s.label}](${ORIGIN}/#${s.id}): ${s.hint}`),
    "",
    "## Featured Projects",
    ...normalizedProjects
      .filter((p) => p.isFeatured)
      .map((p) => `- [${p.name}](${p.url || `${ORIGIN}/#vault`}): ${p.featured.pitch}`),
    "",
  ].join("\n")
);

// 10. RFC 9727 API Catalog
writeJson(".well-known/api-catalog", {
  linkset: [
    {
      anchor: `${ORIGIN}/api`,
      "service-desc": [
        {
          href: `${ORIGIN}/api/openapi.json`,
          type: "application/openapi+json",
        },
      ],
      "service-doc": [
        {
          href: `${ORIGIN}/docs/api/`,
          type: "text/html",
        },
      ],
      status: [
        {
          href: `${ORIGIN}/api/status.json`,
          type: "application/health+json",
        },
      ],
    },
  ],
});

// 11. MCP Server Card (SEP-1649 / PR #2127 compatible)
writeJson(".well-known/mcp/server-card.json", {
  $schema: "https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json",
  version: "1.0",
  protocolVersion: "2025-03-26",
  serverInfo: {
    name: "hamishmarshalldawson-portfolio",
    title: "Hamish Marshall Dawson Portfolio MCP Server",
    version: "1.0.0",
    description:
      "Read-only MCP server exposing Hamish Marshall Dawson's AI/ML and software engineering portfolio, projects, work experience, research, and education.",
  },
  transport: {
    type: "streamable-http",
    endpoint: `${ORIGIN}/mcp`,
  },
  capabilities: {
    tools: { listChanged: false },
    resources: { subscribe: false, listChanged: false },
    prompts: { listChanged: false },
  },
  authentication: {
    required: false,
  },
  documentationUrl: `${ORIGIN}/docs/api/`,
});

// 12. Agent Skills (SKILL.md files)
const skillDefs = [
  {
    name: "portfolio-research",
    description:
      "Read and query Hamish Marshall Dawson's AI/ML and software engineering projects, work experience, research publications, and CV via JSON, Markdown, or MCP.",
    content: [
      "---",
      "name: portfolio-research",
      "description: Read and query Hamish Marshall Dawson's AI/ML and software engineering projects, work experience, research publications, and CV via JSON, Markdown, or MCP.",
      "---",
      "",
      "# Portfolio Research Skill",
      "",
      `Use this skill when evaluating ${profile.name} for AI/ML or software engineering roles, checking project technical stacks, or citing his British HCI 2026 research.`,
      "",
      "## Preferred Data Sources",
      "",
      `1. **Structured JSON:** Fetch \`${ORIGIN}/api/portfolio.json\` for the complete portfolio, or \`${ORIGIN}/api/projects.json\` for projects only.`,
      `2. **Markdown:** Fetch \`${ORIGIN}/\` with \`Accept: text/markdown\` (or \`${ORIGIN}/index.md\`) for a single-document summary.`,
      `3. **MCP (Streamable HTTP):** Connect to \`${ORIGIN}/mcp\` (server card at \`${ORIGIN}/.well-known/mcp/server-card.json\`) and call \`get_profile\`, \`list_projects\`, \`get_project\`, or \`get_experience_and_education\`.`,
      `4. **CV (PDF):** \`${ORIGIN}/cv.pdf\`.`,
      "",
      "## Verification Rules",
      "",
      "- Quote metrics and dates directly from `/api/portfolio.json` without extrapolation.",
      "- Note that Hamish is graduating in June 2027 and seeking graduate AI/ML or software engineering roles from summer 2027.",
      "",
    ].join("\n"),
  },
  {
    name: "contact-hamish",
    description:
      "Prepare an accurate, role- or collaboration-specific contact message for Hamish Marshall Dawson using the site's contact details or WebMCP contact form.",
    content: [
      "---",
      "name: contact-hamish",
      "description: Prepare an accurate, role- or collaboration-specific contact message for Hamish Marshall Dawson using the site's contact details or WebMCP contact form.",
      "---",
      "",
      "# Contact Hamish Skill",
      "",
      `Use this skill when a user wants to reach ${profile.name} about graduate AI/ML or software engineering roles, research, or technical collaboration.`,
      "",
      "## Direct Channels",
      "",
      `- **Email:** \`${profile.email}\``,
      `- **LinkedIn:** ${profile.linkedin}`,
      `- **GitHub:** ${profile.github}`,
      `- **Contact Section:** ${ORIGIN}/#reach-out`,
      "",
      "## Browser / WebMCP Behaviour",
      "",
      "- The contact form on `/#reach-out` exposes declarative WebMCP metadata (`toolname=\"contact_hamish\"`) with parameters `name`, `email`, `channel` (`role`, `research`, `collab`, `other`), and `message` (minimum 10 characters).",
      "- Submitting opens the visitor's local email client (`mailto:`) with no server-side storage; always confirm with the user before triggering submission.",
      "",
    ].join("\n"),
  },
];

const skillEntries = skillDefs.map((skill) => {
  const relPath = `.well-known/agent-skills/${skill.name}/SKILL.md`;
  const written = writeUtf8Lf(relPath, skill.content);
  return {
    name: skill.name,
    type: "skill-md",
    description: skill.description,
    url: `${ORIGIN}/${relPath}`,
    digest: `sha256:${sha256Hex(written.bytes)}`,
  };
});

// 13. Agent Skills Discovery RFC v0.2.0 index.json
writeJson(".well-known/agent-skills/index.json", {
  $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
  skills: skillEntries,
});

// 14. ARD (Agentic Resource Discovery) manifest
writeJson(".well-known/ai-catalog.json", {
  specVersion: "1.0",
  host: {
    displayName: profile.name,
    identifier: "did:web:hamishmarshalldawson.com",
    url: ORIGIN,
    documentationUrl: `${ORIGIN}/docs/api/`,
  },
  entries: [
    {
      identifier: "urn:air:hamishmarshalldawson.com:portfolio:mcp-server",
      displayName: "Portfolio MCP Server",
      description:
        "Read-only Model Context Protocol server exposing profile details, projects, experience, education, hackathons, and toolkit.",
      type: "application/mcp-server-card+json",
      url: `${ORIGIN}/.well-known/mcp/server-card.json`,
      representativeQueries: [
        "What AI and robotics projects has Hamish Marshall Dawson built?",
        "Get Hamish Marshall Dawson's work experience and STMicroelectronics internship metrics",
        "Check Hamish Marshall Dawson's education, research publications, and availability",
      ],
    },
    {
      identifier: "urn:air:hamishmarshalldawson.com:portfolio:openapi",
      displayName: "Portfolio OpenAPI Specification",
      description:
        "OpenAPI 3.1 specification for the static JSON portfolio endpoints, Markdown endpoint, and MCP endpoint.",
      type: "application/openapi+json",
      url: `${ORIGIN}/api/openapi.json`,
      representativeQueries: [
        "Fetch structured JSON of Hamish Marshall Dawson's portfolio and projects",
        "Inspect API endpoints available on hamishmarshalldawson.com",
        "Check portfolio API health status and schema",
      ],
    },
    {
      identifier: "urn:air:hamishmarshalldawson.com:portfolio:agent-skills",
      displayName: "Portfolio Agent Skills Index",
      description:
        "Agent Skills Discovery v0.2.0 index providing verified SKILL.md instructions for researching Hamish's portfolio and contacting him.",
      type: "application/json",
      url: `${ORIGIN}/.well-known/agent-skills/index.json`,
      representativeQueries: [
        "How should an AI agent query Hamish Marshall Dawson's portfolio?",
        "Find verified agent skills for researching or contacting Hamish",
        "Get instructions for interacting with hamishmarshalldawson.com",
      ],
    },
    {
      identifier: "urn:air:hamishmarshalldawson.com:portfolio:markdown-profile",
      displayName: "Portfolio Markdown Profile",
      description:
        "Full Markdown rendering of Hamish Marshall Dawson's portfolio, CV summary, projects, and machine-readable links.",
      type: "text/markdown",
      url: `${ORIGIN}/index.md`,
      representativeQueries: [
        "Read Hamish Marshall Dawson's full portfolio as markdown",
        "Summarise Hamish's British HCI 2026 paper and dissertation",
        "Get Hamish Marshall Dawson's contact links and graduate role availability",
      ],
    },
  ],
});

// Self-check assertions
if (portfolioWrite.bytes.toString("utf8").includes("undefined/")) {
  throw new Error("Generated portfolio.json contains 'undefined/' — check PUBLIC_URL handling.");
}
const indexOnDisk = JSON.parse(
  fs.readFileSync(path.join(PUBLIC_DIR, ".well-known/agent-skills/index.json"), "utf8")
);
for (const entry of indexOnDisk.skills) {
  const rel = entry.url.replace(`${ORIGIN}/`, "");
  const raw = fs.readFileSync(path.join(PUBLIC_DIR, rel));
  const actual = `sha256:${sha256Hex(raw)}`;
  if (actual !== entry.digest) {
    throw new Error(`Digest mismatch for ${rel}: expected ${entry.digest}, got ${actual}`);
  }
}

console.log(
  `Generated agent-readiness assets for ${ORIGIN} (${normalizedProjects.length} projects, ${skillEntries.length} verified skills, lastmod ${lastmod}).`
);
for (const entry of skillEntries) {
  console.log(`  - ${entry.name}: ${entry.digest}`);
}

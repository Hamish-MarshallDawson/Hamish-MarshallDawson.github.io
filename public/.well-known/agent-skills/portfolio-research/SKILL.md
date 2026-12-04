---
name: portfolio-research
description: Read and query Hamish Marshall Dawson's AI/ML and software engineering projects, work experience, research publications, and CV via JSON, Markdown, or MCP.
---

# Portfolio Research Skill

Use this skill when evaluating Hamish Marshall Dawson for AI/ML or software engineering roles, checking project technical stacks, or citing his British HCI 2026 research.

## Preferred Data Sources

1. **Structured JSON:** Fetch `https://hamishmarshalldawson.com/api/portfolio.json` for the complete portfolio, or `https://hamishmarshalldawson.com/api/projects.json` for projects only.
2. **Markdown:** Fetch `https://hamishmarshalldawson.com/` with `Accept: text/markdown` (or `https://hamishmarshalldawson.com/index.md`) for a single-document summary.
3. **MCP (Streamable HTTP):** Connect to `https://hamishmarshalldawson.com/mcp` (server card at `https://hamishmarshalldawson.com/.well-known/mcp/server-card.json`) and call `get_profile`, `list_projects`, `get_project`, or `get_experience_and_education`.
4. **CV (PDF):** `https://hamishmarshalldawson.com/cv.pdf`.

## Verification Rules

- Quote metrics and dates directly from `/api/portfolio.json` without extrapolation.
- Note that Hamish is graduating in June 2027 and seeking graduate AI/ML or software engineering roles from summer 2027.

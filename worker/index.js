import { handleMcpRequest } from "./mcp.js";
import { LINK_HEADER, prefersMarkdown } from "./negotiate.js";

function estimateMarkdownTokens(markdownText) {
  return String(Math.ceil(markdownText.length / 4));
}

async function fetchStaticAsset(assetPath, request, env) {
  const targetUrl = new URL(assetPath, request.url);
  if (env?.ASSETS && typeof env.ASSETS.fetch === "function") {
    return env.ASSETS.fetch(new Request(targetUrl.toString(), { method: "GET" }));
  }
  const upstreamBase = env?.ORIGIN_URL || new URL(request.url).origin;
  const upstreamUrl = new URL(assetPath, upstreamBase);
  return fetch(upstreamUrl.toString(), {
    method: "GET",
    headers: { Accept: "*/*" },
  });
}

function cloneWithHeaders(response, headerOverrides, bodyOverride) {
  const headers = new Headers(response.headers);
  for (const [key, value] of Object.entries(headerOverrides)) {
    headers.set(key, value);
  }
  const body = bodyOverride !== undefined ? bodyOverride : response.body;
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function exactHeaderMap(pathname) {
  if (pathname === "/.well-known/api-catalog") {
    return {
      "Content-Type": "application/linkset+json",
      "Access-Control-Allow-Origin": "*",
      "X-Content-Type-Options": "nosniff",
    };
  }
  if (
    pathname === "/.well-known/ai-catalog.json" ||
    pathname === "/.well-known/mcp/server-card.json" ||
    pathname === "/.well-known/agent-skills/index.json"
  ) {
    return {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "X-Content-Type-Options": "nosniff",
    };
  }
  if (/^\/\.well-known\/agent-skills\/[^/]+\/SKILL\.md$/.test(pathname)) {
    return {
      "Content-Type": "text/markdown; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "X-Content-Type-Options": "nosniff",
    };
  }
  if (pathname === "/api/openapi.json") {
    return {
      "Content-Type": "application/openapi+json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "X-Content-Type-Options": "nosniff",
    };
  }
  if (pathname === "/api/status.json") {
    return {
      "Content-Type": "application/health+json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "X-Content-Type-Options": "nosniff",
    };
  }
  if (pathname === "/api/portfolio.json" || pathname === "/api/projects.json") {
    return {
      "Content-Type": "application/json; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
      "X-Content-Type-Options": "nosniff",
    };
  }
  if (pathname === "/llms.txt") {
    return {
      "Content-Type": "text/markdown; charset=utf-8",
      "Access-Control-Allow-Origin": "*",
    };
  }
  if (pathname === "/sitemap.xml") {
    return {
      "Content-Type": "application/xml; charset=utf-8",
    };
  }
  if (pathname === "/robots.txt") {
    return {
      "Content-Type": "text/plain; charset=utf-8",
    };
  }
  return null;
}

const worker = {
  async fetch(request, env = {}) {
    const url = new URL(request.url);
    const { pathname } = url;

    // www stays a working link but the bare domain is canonical, as on GitHub Pages.
    if (url.hostname.startsWith("www.")) {
      url.hostname = url.hostname.slice(4);
      return Response.redirect(url.toString(), 301);
    }

    if (pathname === "/mcp") {
      return handleMcpRequest(request, {
        getPortfolio: async () => {
          const res = await fetchStaticAsset("/api/portfolio.json", request, env);
          if (!res.ok) throw new Error(`Failed to load portfolio.json (${res.status})`);
          return res.json();
        },
        getMarkdown: async () => {
          const res = await fetchStaticAsset("/index.md", request, env);
          if (!res.ok) throw new Error(`Failed to load index.md (${res.status})`);
          return res.text();
        },
      });
    }

    const isHead = request.method === "HEAD";
    const isRead = request.method === "GET" || isHead;

    if (isRead && (pathname === "/" || pathname === "/index.html")) {
      if (prefersMarkdown(request.headers.get("Accept"))) {
        const mdResponse = await fetchStaticAsset("/index.md", request, env);
        if (!mdResponse.ok) return mdResponse;
        const markdownText = await mdResponse.text();
        return cloneWithHeaders(
          mdResponse,
          {
            "Content-Type": "text/markdown; charset=utf-8",
            Vary: "Accept",
            "x-markdown-tokens": estimateMarkdownTokens(markdownText),
            Link: LINK_HEADER,
            "Access-Control-Allow-Origin": "*",
          },
          isHead ? null : markdownText
        );
      }

      const htmlResponse = await fetchStaticAsset("/index.html", request, env);
      return cloneWithHeaders(
        htmlResponse,
        {
          "Content-Type": "text/html; charset=utf-8",
          Vary: "Accept",
          Link: LINK_HEADER,
        },
        isHead ? null : undefined
      );
    }

    if (isRead && pathname === "/index.md") {
      const mdResponse = await fetchStaticAsset("/index.md", request, env);
      if (!mdResponse.ok) return mdResponse;
      const markdownText = await mdResponse.text();
      return cloneWithHeaders(
        mdResponse,
        {
          "Content-Type": "text/markdown; charset=utf-8",
          "x-markdown-tokens": estimateMarkdownTokens(markdownText),
          "Access-Control-Allow-Origin": "*",
        },
        isHead ? null : markdownText
      );
    }

    if (isRead && (pathname === "/docs/api" || pathname === "/docs/api/")) {
      const docsResponse = await fetchStaticAsset("/docs/api/index.html", request, env);
      return cloneWithHeaders(
        docsResponse,
        {
          "Content-Type": "text/html; charset=utf-8",
        },
        isHead ? null : undefined
      );
    }

    const overrideHeaders = exactHeaderMap(pathname);
    if (isRead && overrideHeaders) {
      const assetResponse = await fetchStaticAsset(pathname, request, env);
      return cloneWithHeaders(assetResponse, overrideHeaders, isHead ? null : undefined);
    }

    if (env?.ASSETS && typeof env.ASSETS.fetch === "function") {
      return env.ASSETS.fetch(request);
    }

    const upstreamBase = env?.ORIGIN_URL || url.origin;
    const upstreamUrl = new URL(pathname + url.search, upstreamBase);
    return fetch(new Request(upstreamUrl.toString(), request));
  },
};

export default worker;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Session-Id, MCP-Protocol-Version",
};

const SUPPORTED_PROTOCOL_VERSIONS = ["2025-03-26", "2025-06-18", "2024-11-05"];
const DEFAULT_PROTOCOL_VERSION = "2025-03-26";

const SERVER_INFO = {
  name: "hamishmarshalldawson-portfolio",
  title: "Hamish Marshall Dawson Portfolio MCP Server",
  version: "1.0.0",
};

const TOOL_DEFINITIONS = [
  {
    name: "get_profile",
    description:
      "Get Hamish Marshall Dawson's profile, bio, graduation status, graduate role availability, British HCI 2026 research DOI, contact links, and highlights.",
    inputSchema: {
      type: "object",
      properties: {},
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: "list_projects",
    description:
      "List Hamish Marshall Dawson's portfolio projects, optionally filtered by category, featured status, or keyword.",
    inputSchema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          enum: ["all", "research", "robotics", "performance", "ml"],
          description: "Filter by project category.",
        },
        featuredOnly: {
          type: "boolean",
          description: "When true, return only featured projects.",
        },
        query: {
          type: "string",
          description: "Case-insensitive keyword filter across name, description, and tags.",
        },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: "get_project",
    description: "Get full details for a single project by its id (e.g. 'tensoroom', 'localmind', 'poseidon', 'hri').",
    inputSchema: {
      type: "object",
      properties: {
        id: {
          type: "string",
          description: "Project identifier.",
        },
      },
      required: ["id"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
  },
  {
    name: "get_experience_and_education",
    description:
      "Get Hamish Marshall Dawson's work experience, university education, hackathons, technical toolkit, leadership roles, or personal interests.",
    inputSchema: {
      type: "object",
      properties: {
        section: {
          type: "string",
          enum: ["all", "experience", "education", "hackathons", "toolkit", "extracurricular", "personal"],
          description: "Section to return. Defaults to 'all'.",
        },
      },
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true },
  },
];

const RESOURCE_DEFINITIONS = [
  {
    uri: "portfolio://hamishmarshalldawson.com/summary.md",
    name: "Portfolio Markdown Summary",
    description: "Complete Markdown summary of Hamish Marshall Dawson's portfolio.",
    mimeType: "text/markdown",
  },
  {
    uri: "portfolio://hamishmarshalldawson.com/data.json",
    name: "Portfolio Structured JSON",
    description: "Full JSON dataset generated from the portfolio source.",
    mimeType: "application/json",
  },
];

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

function rpcResult(id, result) {
  return { jsonrpc: "2.0", id, result };
}

function rpcError(id, code, message, data) {
  return {
    jsonrpc: "2.0",
    id: id ?? null,
    error: data === undefined ? { code, message } : { code, message, data },
  };
}

function toolSuccess(data) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
  };
}

function toolFailure(message, data) {
  return {
    isError: true,
    content: [{ type: "text", text: data ? `${message}\n${JSON.stringify(data)}` : message }],
  };
}

async function callTool(name, args = {}, portfolio) {
  if (args !== null && typeof args !== "object") {
    return toolFailure("Tool arguments must be an object.");
  }

  switch (name) {
    case "get_profile": {
      return toolSuccess({
        profile: portfolio.profile,
        highlights: portfolio.highlights,
      });
    }
    case "list_projects": {
      const category = args.category || "all";
      const featuredOnly = Boolean(args.featuredOnly);
      const query = typeof args.query === "string" ? args.query.trim().toLowerCase() : "";

      const validCategories = ["all", ...portfolio.categories.map((c) => c.id)];
      if (!validCategories.includes(category)) {
        return toolFailure(`Invalid category '${category}'.`, { validCategories });
      }

      const projects = portfolio.projects.filter((project) => {
        if (featuredOnly && !project.isFeatured) return false;
        if (category !== "all" && !project.categories.includes(category)) return false;
        if (query) {
          const haystack = [project.id, project.name, project.category, project.description, ...(project.tags || [])]
            .join(" ")
            .toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      });

      return toolSuccess({
        count: projects.length,
        categories: portfolio.categories,
        projects,
      });
    }
    case "get_project": {
      const id = typeof args.id === "string" ? args.id.trim() : "";
      if (!id) {
        return toolFailure("Missing required string argument 'id'.", {
          validIds: portfolio.projects.map((p) => p.id),
        });
      }
      const project = portfolio.projects.find((p) => p.id === id);
      if (!project) {
        return toolFailure(`Project '${id}' not found.`, {
          validIds: portfolio.projects.map((p) => p.id),
        });
      }
      return toolSuccess({ project });
    }
    case "get_experience_and_education": {
      const section = args.section || "all";
      const map = {
        experience: portfolio.experience,
        education: portfolio.education,
        hackathons: portfolio.hackathons,
        toolkit: portfolio.toolkit,
        extracurricular: portfolio.extracurricular,
        personal: portfolio.personal,
      };
      if (section === "all") {
        return toolSuccess(map);
      }
      if (!(section in map)) {
        return toolFailure(`Unknown section '${section}'.`, {
          validSections: ["all", ...Object.keys(map)],
        });
      }
      return toolSuccess({ [section]: map[section] });
    }
    default:
      return toolFailure(`Unknown tool '${name}'.`);
  }
}

async function dispatchMessage(msg, { getPortfolio, getMarkdown }) {
  if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") {
    return rpcError(msg?.id ?? null, -32600, "Invalid JSON-RPC 2.0 Request");
  }

  const isNotification = msg.id === undefined;
  if (msg.method === "notifications/initialized" || isNotification) {
    return null;
  }

  const { id, method, params = {} } = msg;

  switch (method) {
    case "initialize": {
      const requested = params?.protocolVersion;
      const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.includes(requested)
        ? requested
        : DEFAULT_PROTOCOL_VERSION;
      return rpcResult(id, {
        protocolVersion,
        capabilities: {
          tools: { listChanged: false },
          resources: { subscribe: false, listChanged: false },
          prompts: { listChanged: false },
        },
        serverInfo: SERVER_INFO,
        instructions:
          "Read-only MCP server for Hamish Marshall Dawson's portfolio. Use tools or resources to inspect profile, projects, experience, education, and hackathons.",
      });
    }
    case "ping": {
      return rpcResult(id, {});
    }
    case "tools/list": {
      return rpcResult(id, { tools: TOOL_DEFINITIONS });
    }
    case "tools/call": {
      const name = params?.name;
      if (typeof name !== "string" || !name) {
        return rpcError(id, -32602, "Invalid params: 'name' must be a non-empty string.");
      }
      const portfolio = await getPortfolio();
      const result = await callTool(name, params?.arguments ?? {}, portfolio);
      return rpcResult(id, result);
    }
    case "resources/list": {
      return rpcResult(id, { resources: RESOURCE_DEFINITIONS });
    }
    case "resources/read": {
      const uri = params?.uri;
      if (typeof uri !== "string" || !uri) {
        return rpcError(id, -32602, "Invalid params: 'uri' must be a non-empty string.");
      }
      if (uri === RESOURCE_DEFINITIONS[0].uri) {
        const markdown = await getMarkdown();
        return rpcResult(id, {
          contents: [{ uri, mimeType: "text/markdown", text: markdown }],
        });
      }
      if (uri === RESOURCE_DEFINITIONS[1].uri) {
        const portfolio = await getPortfolio();
        return rpcResult(id, {
          contents: [{ uri, mimeType: "application/json", text: JSON.stringify(portfolio, null, 2) }],
        });
      }
      return rpcError(id, -32002, `Resource not found: ${uri}`);
    }
    case "prompts/list": {
      return rpcResult(id, { prompts: [] });
    }
    default:
      return rpcError(id, -32601, `Method not found: ${method}`);
  }
}

export async function handleMcpRequest(request, { getPortfolio, getMarkdown }) {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (request.method === "GET") {
    return new Response(JSON.stringify({ error: "Method Not Allowed. Use POST /mcp with JSON-RPC 2.0." }), {
      status: 405,
      headers: {
        Allow: "POST, OPTIONS",
        "Content-Type": "application/json; charset=utf-8",
        ...CORS_HEADERS,
      },
    });
  }

  if (request.method !== "POST") {
    return new Response(null, {
      status: 405,
      headers: {
        Allow: "POST, OPTIONS",
        ...CORS_HEADERS,
      },
    });
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse(rpcError(null, -32700, "Parse error: invalid JSON body."), 400);
  }

  if (Array.isArray(payload)) {
    if (payload.length === 0) {
      return jsonResponse(rpcError(null, -32600, "Invalid Request: empty batch."), 400);
    }
    const responses = [];
    for (const item of payload) {
      const res = await dispatchMessage(item, { getPortfolio, getMarkdown });
      if (res !== null) responses.push(res);
    }
    if (responses.length === 0) {
      return new Response(null, { status: 202, headers: CORS_HEADERS });
    }
    return jsonResponse(responses, 200);
  }

  const response = await dispatchMessage(payload, { getPortfolio, getMarkdown });
  if (response === null) {
    return new Response(null, { status: 202, headers: CORS_HEADERS });
  }
  return jsonResponse(response, 200);
}

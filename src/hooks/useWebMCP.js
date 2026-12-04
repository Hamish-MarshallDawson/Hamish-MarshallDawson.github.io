import { useLayoutEffect, useRef } from "react";
import { SECTION_IDS } from "../sections";
import {
  categories,
  education,
  experience,
  extracurricular,
  hackathons,
  highlights,
  personal,
  profile,
  toolkit,
  vaultProjects,
} from "../components/projectdata";

const CATEGORY_IDS = categories.map((c) => c.id);
const ORIGIN = "https://hamishmarshalldawson.com";

function serializeProject(project) {
  return {
    id: project.id,
    name: project.name,
    ...(project.short ? { short: project.short } : {}),
    ...(project.repo ? { repo: project.repo } : {}),
    category: project.category,
    categories: project.categories,
    description: project.description,
    ...(project.url ? { url: project.url } : {}),
    ...(project.charity ? { charity: project.charity } : {}),
    tags: project.tags,
    isFeatured: Boolean(project.featured),
    ...(project.featured
      ? {
          pitch: project.featured.pitch,
          facts: project.featured.facts,
        }
      : {}),
  };
}

/**
 * Create the WebMCP tool definitions bound to navigation and dossier actions.
 */
export function createPortfolioTools({ navigate, openProject }) {
  return [
    {
      name: "get_profile",
      description:
        "Get Hamish Marshall Dawson's operator profile, biography, current degree/graduation status, graduate role availability, research DOI, contact links, and key highlights.",
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      execute: async () =>
        JSON.stringify({
          profile: {
            name: profile.name,
            role: profile.role,
            degree: profile.degree,
            institution: profile.institution,
            location: profile.location,
            status: profile.status,
            seeking: profile.seeking,
            bio: profile.bio,
            research: profile.research,
            researchContext: profile.researchContext,
            researchNote: profile.researchNote,
            researchUrl: profile.researchUrl,
            email: profile.email,
            github: profile.github,
            linkedin: profile.linkedin,
            cvUrl: `${ORIGIN}/cv.pdf`,
            website: `${ORIGIN}/`,
          },
          highlights,
        }),
    },
    {
      name: "list_projects",
      description:
        "List and filter projects in Hamish Marshall Dawson's portfolio vault by category, featured status, or keyword.",
      inputSchema: {
        type: "object",
        properties: {
          category: {
            type: "string",
            enum: ["all", ...CATEGORY_IDS],
            description: "Filter by vault category (all, research, robotics, performance, ml).",
          },
          featuredOnly: {
            type: "boolean",
            description: "When true, return only the 6 featured projects.",
          },
          query: {
            type: "string",
            description: "Case-insensitive substring matched against project name, description, and stack tags.",
          },
        },
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      execute: async (input = {}) => {
        const category = input?.category || "all";
        const featuredOnly = Boolean(input?.featuredOnly);
        const query = typeof input?.query === "string" ? input.query.trim().toLowerCase() : "";

        const results = vaultProjects.filter((project) => {
          if (featuredOnly && !project.featured) return false;
          if (category !== "all" && !project.categories.includes(category)) return false;
          if (query) {
            const haystack = [
              project.id,
              project.name,
              project.category,
              project.description,
              ...(project.tags || []),
            ]
              .join(" ")
              .toLowerCase();
            if (!haystack.includes(query)) return false;
          }
          return true;
        });

        return JSON.stringify({
          count: results.length,
          categories,
          projects: results.map(serializeProject),
        });
      },
    },
    {
      name: "get_experience_and_education",
      description:
        "Retrieve Hamish Marshall Dawson's work experience, university education, hackathons, technical toolkit, leadership roles, or personal hobbies.",
      inputSchema: {
        type: "object",
        properties: {
          section: {
            type: "string",
            enum: ["all", "experience", "education", "hackathons", "toolkit", "leadership", "personal"],
            description: "Which record set to return. Defaults to 'all'.",
          },
        },
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      execute: async (input = {}) => {
        const section = input?.section || "all";
        const sectionsMap = {
          experience,
          education,
          hackathons,
          toolkit,
          leadership: extracurricular,
          personal,
        };
        if (section === "all") return JSON.stringify(sectionsMap);
        if (!(section in sectionsMap)) {
          return JSON.stringify({ error: `Unknown section '${section}'.` });
        }
        return JSON.stringify({ [section]: sectionsMap[section] });
      },
    },
    {
      name: "navigate_section",
      description:
        "Scroll the portfolio page to a top-level section (core, work, vault, study, volunteer, reach-out) and optional vault category.",
      inputSchema: {
        type: "object",
        properties: {
          section: {
            type: "string",
            enum: SECTION_IDS,
            description: "Target section ID.",
          },
          category: {
            type: "string",
            enum: ["all", ...CATEGORY_IDS],
            description: "Optional vault category sub-route when section is 'vault'.",
          },
        },
        required: ["section"],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      execute: async (input = {}) => {
        const section = input?.section;
        if (!SECTION_IDS.includes(section)) {
          return JSON.stringify({
            error: `Invalid section '${section}'. Valid sections: ${SECTION_IDS.join(", ")}.`,
          });
        }
        const sub = section === "vault" && CATEGORY_IDS.includes(input?.category) ? input.category : undefined;
        navigate?.(section, sub);
        return JSON.stringify({ navigatedTo: sub ? `${section}/${sub}` : section });
      },
    },
    {
      name: "open_project_dossier",
      description:
        "Navigate to the Project Vault and open the full dossier modal for a specific project ID.",
      inputSchema: {
        type: "object",
        properties: {
          projectId: {
            type: "string",
            enum: vaultProjects.map((p) => p.id),
            description: "Project identifier (e.g. 'tensoroom', 'localmind', 'poseidon', 'hri').",
          },
        },
        required: ["projectId"],
        additionalProperties: false,
      },
      annotations: { readOnlyHint: true },
      execute: async (input = {}) => {
        const project = vaultProjects.find((p) => p.id === input?.projectId);
        if (!project) {
          return JSON.stringify({
            error: `Unknown projectId '${input?.projectId}'.`,
            validIds: vaultProjects.map((p) => p.id),
          });
        }
        navigate?.("vault");
        const opened = openProject ? openProject(project.id) : false;
        return JSON.stringify({
          opened: Boolean(opened),
          project: serializeProject(project),
        });
      },
    },
  ];
}

/**
 * Registers imperative WebMCP tools on document.modelContext (or navigator.modelContext)
 * in the same commit that first paints the page. A layout effect (not useEffect) means no
 * observer can see the declarative contact form registered while these 5 tools are still missing.
 */
export function useWebMCP({ navigate, openProject }) {
  const actionsRef = useRef({ navigate, openProject });
  actionsRef.current = { navigate, openProject };

  useLayoutEffect(() => {
    const modelContext =
      (typeof document !== "undefined" && document.modelContext) ||
      (typeof navigator !== "undefined" && navigator.modelContext);
    if (typeof modelContext?.registerTool !== "function") return undefined;

    const controller = new AbortController();
    const tools = createPortfolioTools({
      navigate: (...args) => actionsRef.current.navigate?.(...args),
      openProject: (...args) => actionsRef.current.openProject?.(...args),
    });

    for (const tool of tools) {
      Promise.resolve(modelContext.registerTool(tool, { signal: controller.signal })).catch(() => {});
    }

    return () => controller.abort();
  }, []);
}

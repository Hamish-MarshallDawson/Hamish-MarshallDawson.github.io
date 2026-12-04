// Kept out of index.js: Workers treats every named export of the entry module as a handler.
export const LINK_HEADER = [
  '</.well-known/api-catalog>; rel="api-catalog"; type="application/linkset+json"',
  '</api/openapi.json>; rel="service-desc"; type="application/openapi+json"',
  '</docs/api/>; rel="service-doc"; type="text/html"',
  '</index.md>; rel="alternate"; type="text/markdown"',
  '</llms.txt>; rel="describedby"; type="text/markdown"',
].join(", ");

/**
 * Parse HTTP Accept header per RFC 9110 and return true only when explicit
 * text/markdown has q > 0 and q >= text/html's q value. Wildcards (any/any or
 * text/any) do not trigger markdown so browsers always receive HTML.
 */
export function prefersMarkdown(acceptHeader) {
  if (!acceptHeader || typeof acceptHeader !== "string") return false;

  let qMarkdown = 0;
  let qHtml = 0;

  for (const part of acceptHeader.split(",")) {
    const segments = part.trim().split(";");
    const mediaType = segments[0]?.trim().toLowerCase();
    if (!mediaType) continue;

    let q = 1;
    for (let i = 1; i < segments.length; i += 1) {
      const [key, val] = segments[i].trim().split("=");
      if (key?.toLowerCase() === "q" && val !== undefined) {
        const parsed = Number(val);
        if (!Number.isNaN(parsed)) q = Math.max(0, Math.min(1, parsed));
      }
    }

    if (mediaType === "text/markdown") {
      qMarkdown = Math.max(qMarkdown, q);
    } else if (mediaType === "text/html") {
      qHtml = Math.max(qHtml, q);
    }
  }

  return qMarkdown > 0 && qMarkdown >= qHtml;
}

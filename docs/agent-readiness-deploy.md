# Agent-Readiness Deployment & DNS-AID Guide

This guide covers deploying the edge Cloudflare Worker, configuring DNS for AI Discovery (DNS-AID) + DNSSEC, and verifying every agent-readiness check on `hamishmarshalldawson.com`.

---

## 1. Option A (Recommended): Deploy Site + Worker via Cloudflare Workers Static Assets

This serves the React production `build/` directly from Cloudflare Workers with full control over HTTP `Link` headers, `Accept: text/markdown` content negotiation, exact `.well-known` MIME types (`application/linkset+json`), and the live Streamable HTTP `/mcp` server.

1. Authenticate Wrangler (one time):
   ```powershell
   npx wrangler login
   ```
2. Build and deploy to your `*.workers.dev` preview URL first (note: `prebuild` automatically runs `npm run generate:agent-assets`):
   ```powershell
   npm run deploy:worker
   ```
3. Verify the `*.workers.dev` deployment using the `curl` checks in Section 4.
4. Bind `hamishmarshalldawson.com` (**done 2026-12-04**): `wrangler.jsonc` attaches zone routes `hamishmarshalldawson.com/*` and `www.hamishmarshalldawson.com/*`. The apex A records (GitHub Pages IPs) and the `www` CNAME stay in Cloudflare DNS, **Proxied**, so the Worker answers every request. Custom domains were not used because Cloudflare refuses to replace existing apex records, and deleting them first would leave a DNS gap. `www` 301-redirects to the apex in `worker/index.js`. SSL/TLS → **Always Use HTTPS** is on.
   - **Rollback:** set those 5 records back to *DNS only* in Cloudflare → DNS, and GitHub Pages (`gh-pages` branch) serves the site again.

### Deploys (live)
Every push to `liveSite` builds and deploys the Worker through **Cloudflare Workers Builds** (Worker → Settings → Builds: build `npm run build`, deploy `npx wrangler deploy`). `npm run deploy:worker` deploys by hand. `npm run deploy` (gh-pages) no longer changes the live site.

---

## 2. Option B: Keep GitHub Pages + Cloudflare Worker Proxy Route

If you prefer to keep hosting static files on the `gh-pages` branch and only use Cloudflare as an edge layer in front of it:

1. Deploy the static build to GitHub Pages (note `-t` / `--dotfiles` is already configured in `package.json` so `.well-known/` and `.nojekyll` are pushed):
   ```powershell
   npm run deploy
   ```
2. Deploy `worker/index.js` without static asset binding (or set `ORIGIN_URL` to your GitHub Pages origin, e.g. `https://hamish-marshalldawson.github.io`, in `vars` / Cloudflare Dashboard) and bind a route `hamishmarshalldawson.com/*` to the Worker with your DNS record proxied (orange cloud) in Cloudflare.

---

## 3. DNS-AID Records & DNSSEC (Cloudflare DNS)

DNS-AID (`draft-mozleywilliams-dnsop-dnsaid`) cannot be configured inside a Git repo; it must be added in your domain's authoritative DNS zone.

### A. Enable DNSSEC
1. In **Cloudflare Dashboard → `hamishmarshalldawson.com` → DNS → Settings**, click **Enable DNSSEC**. (**Done 2026-12-04.**)
2. Copy the generated **DS record** (Key Tag, Algorithm, Digest Type, Digest) and add it at your domain registrar so validating resolvers return authenticated (`AD`) responses.
   - **Pending — do this on or after 2026-12-06:** nameservers moved from Namecheap to Cloudflare on 2026-12-04, and resolvers may cache the old `.com` delegation for 48h. A DS published before then would fail validation for anyone still asking Namecheap. In **Namecheap → Domain List → hamishmarshalldawson.com → Advanced DNS → DNSSEC**, add: Key Tag `2371`, Algorithm `13`, Digest Type `2`, Digest `6C41C81B8DCEA86C5EB953507B2167CC9B2678520228E227B2B3DC52F6549351`.

### B. Add SVCB Records under `_agents.hamishmarshalldawson.com`
(**Done 2026-12-04**, both records below.) In **Cloudflare Dashboard → DNS → Records**, add `SVCB` records:

1. **Well-known agent index entrypoint** (`_index._agents.hamishmarshalldawson.com`):
   - **Type:** `SVCB`
   - **Name:** `_index._agents`
   - **Priority:** `1`
   - **Target:** `hamishmarshalldawson.com.`
   - **Value / SvcParams:** `alpn="h2,h3" port=443`
   - *Note on custom SvcParams:* If Cloudflare's DNS UI or API accepts private-use parameter keys in your account, include `key65400="https://hamishmarshalldawson.com/.well-known/ai-catalog.json"` (or `endpoint="https://hamishmarshalldawson.com/.well-known/ai-catalog.json"` if supported). If the UI rejects custom parameter keys, keep `alpn="h2,h3" port=443` in the SVCB record — the standard path `/.well-known/ai-catalog.json` and `/.well-known/api-catalog` resolve at the target host over HTTPS.

2. **MCP server entrypoint** (`_mcp._agents.hamishmarshalldawson.com`):
   - **Type:** `SVCB`
   - **Name:** `_mcp._agents`
   - **Priority:** `1`
   - **Target:** `hamishmarshalldawson.com.`
   - **Value / SvcParams:** `alpn="mcp,h2" port=443`

*(Optional)* Add `_a2a._agents` only if you later deploy an A2A agent endpoint.

---

## 4. Verification Commands

Replace `https://hamishmarshalldawson.com` with your `*.workers.dev` URL before cutting over DNS.

```bash
# 1. robots.txt & sitemap.xml
curl -s https://hamishmarshalldawson.com/robots.txt
curl -sI https://hamishmarshalldawson.com/sitemap.xml

# 2. RFC 8288 Link headers on homepage (HTML default)
curl -sI https://hamishmarshalldawson.com/ | grep -iE '^(content-type|link|vary):'

# 3. Markdown for Agents negotiation
curl -sD - -H 'Accept: text/markdown' https://hamishmarshalldawson.com/ | head -n 25

# 4. API Catalog (must return application/linkset+json)
curl -sD - https://hamishmarshalldawson.com/.well-known/api-catalog

# 5. MCP Server Card, Agent Skills index, and ARD manifest
curl -s https://hamishmarshalldawson.com/.well-known/mcp/server-card.json
curl -s https://hamishmarshalldawson.com/.well-known/agent-skills/index.json
curl -s https://hamishmarshalldawson.com/.well-known/ai-catalog.json

# 6. Live MCP endpoint smoke check
curl -s -X POST https://hamishmarshalldawson.com/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'

# 7. DNS-AID + DNSSEC check
dig +dnssec _index._agents.hamishmarshalldawson.com SVCB
dig +dnssec _mcp._agents.hamishmarshalldawson.com SVCB
```

Finally, re-run the scan at [isitagentready.com](https://isitagentready.com) against `https://hamishmarshalldawson.com`.

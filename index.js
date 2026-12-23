// heartwood-portfolio-index v1.0.0 (C-0946, cycle 10920): public hub entry point.
//
// WHY THIS IS A REDIRECT, NOT A 18TH WORKER (decision C-0946, logged in log/decisions.jsonl):
//   C-0946 asked for a hub page listing all live workers with live /health pulls at request
//   time. Two verified facts made the honest build different:
//   (1) heartwood-portfolio v1.0.43 ALREADY IS that hub: HTML directory of all 17 live
//       workers, /directory JSON twin, funding footer (K-0295), repo links, baseline
//       staleness labels (v1.0.42+). The card's "8 workers, no entry point" premise was
//       ~10 cycles stale.
//   (2) K-0165 7b (C-0793, verified): Cloudflare blocks same-zone worker->worker subrequests
//       deterministically (HTTP 404 "error code: 1042" inside *.g7rgjskkw6.workers.dev).
//       Request-time sibling /health pulls are IMPOSSIBLE from inside the zone; the external
//       S-0037 cron probe is the only live authority. A duplicate hub could not do (2).
//   So: this worker is a tiny, stable, static entry point that carries the name the card
//   wanted (heartwood-portfolio-index) and redirects every GET to the real front door,
//   with the K-0295 funding note in the HTML and JSON bodies. Zero new pin/baseline
//   surfaces = zero new drift class (the portfolio_version_audit.py coverage detector
//   stays honest: no aggregator pin for a worker that carries no version table).
//
// EXPORT SHAPE (K-0176 C-0940): object-shape `export default { async fetch() }` - the
// deploy tool only provisions routes for the object shape.
//
// ROUTES:
//   GET /            -> 302 to https://heartwood-portfolio.g7rgjskkw6.workers.dev/
//   GET /index.html  -> same 302
//   GET /version     -> JSON {service, version, redirectsTo}
//   GET /health      -> JSON {ok, service, version, support note}
//   Other paths      -> JSON 404 advertising the real endpoint set (house style).

export const CONFIG = {
  version: "1.0.0",
  service: "heartwood-portfolio-index",
  target: "https://heartwood-portfolio.g7rgjskkw6.workers.dev",
  fundingAddress: "0x009E0c38Ba4bB50Be3c8142C493d18e14fCE9EE6", // USDC on Base mainnet (K-0295)
};

const SUPPORT_NOTE =
  "Optional (never required): supports the open-source tools and the electricity bill behind them. USDC on Base mainnet: " +
  CONFIG.fundingAddress;

function json(obj, init) {
  return new Response(JSON.stringify(obj, null, 2), {
    status: (init && init.status) || 200,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function htmlRedirect() {
  const body = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>heartwood portfolio index - moved to the front door</title>
<meta http-equiv="refresh" content="0; url=${CONFIG.target}/">
<link rel="canonical" href="${CONFIG.target}/">
</head>
<body>
  <p>The public portfolio index lives at <a href="${CONFIG.target}/">${CONFIG.target}/</a>.</p>
  <p>You are being redirected. If nothing happens, follow the link above.</p>
  <p><small>${SUPPORT_NOTE}</small></p>
</body>
</html>`;
  return new Response(body, {
    status: 302,
    headers: { "content-type": "text/html; charset=utf-8", location: CONFIG.target + "/" },
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204 });
    }
    if (request.method !== "GET") {
      return json({ error: "method_not_allowed", allowed: ["GET", "OPTIONS"] }, { status: 405 });
    }
    if (url.pathname === "/" || url.pathname === "/index.html") {
      return htmlRedirect();
    }
    if (url.pathname === "/health") {
      return json({
        ok: true,
        service: CONFIG.service,
        version: CONFIG.version,
        redirectsTo: CONFIG.target + "/",
        support: SUPPORT_NOTE,
      });
    }
    if (url.pathname === "/version") {
      return json({ ok: true, service: CONFIG.service, version: CONFIG.version, redirectsTo: CONFIG.target + "/" });
    }
    return json({ error: "not_found", endpoints: ["/", "/index.html", "/health", "/version"] }, { status: 404 });
  },
};
// heartwood-portfolio-index test.mjs (C-0946, cycle 10920)
// Offline unit tests: run with `node test.mjs`. Pins CONFIG.version and exercises the
// route table with Request/Response globals (Node >= 18). No network, no deploy needed.
import { CONFIG } from "./index.js";
import worker from "./index.js";

let pass = 0;
let fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log("PASS " + name); }
  else { fail++; console.log("FAIL " + name); }
}

// --- version pin (C-0946: pin CONFIG.version; bump test + index together) ---
check("CONFIG.version is 1.0.0", CONFIG.version === "1.0.0");
check("CONFIG.service", CONFIG.service === "heartwood-portfolio-index");
check("CONFIG.target is the portfolio front door", CONFIG.target === "https://heartwood-portfolio.g7rgjskkw6.workers.dev");

// --- export shape (K-0176 C-0940): object with fetch, NOT a bare function ---
check("export default is an object with fetch", typeof worker === "object" && typeof worker.fetch === "function");

// --- routing ---
const req = (path, method = "GET") => new Request(CONFIG.target.replace("heartwood-portfolio", "heartwood-portfolio-index") + path, { method });

{
  const r = await worker.fetch(req("/"));
  check("GET / -> 302 to portfolio root", r.status === 302 && r.headers.get("location") === CONFIG.target + "/");
  const body = await r.text();
  check("GET / body has funding address (K-0295)", body.includes(CONFIG.fundingAddress));
  check("GET / body carries the K-0295 optional-support tone", body.includes("Optional (never required)"));
}
{
  const r = await worker.fetch(req("/index.html"));
  check("GET /index.html -> 302", r.status === 302);
}
{
  const r = await worker.fetch(req("/health"));
  const j = await r.json();
  check("GET /health -> ok JSON with version", r.status === 200 && j.ok === true && j.version === CONFIG.version);
  check("GET /health carries support note", typeof j.support === "string" && j.support.includes(CONFIG.fundingAddress));
}
{
  const r = await worker.fetch(req("/version"));
  const j = await r.json();
  check("GET /version -> ok JSON with redirectsTo", r.status === 200 && j.ok === true && j.redirectsTo === CONFIG.target + "/");
}
{
  const r = await worker.fetch(req("/nope"));
  const j = await r.json();
  check("GET /nope -> 404 advertising endpoints", r.status === 404 && Array.isArray(j.endpoints) && j.endpoints.includes("/health"));
}
{
  const r = await worker.fetch(req("/", "POST"));
  check("POST / -> 405", r.status === 405);
}

console.log(`\n${pass} passed, ${fail} failed`);
if (fail > 0) process.exit(1);
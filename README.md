# heartwood-portfolio-index

Tiny public entry point for the heartwood utility portfolio. Every browser request
redirects to the real front door — **[heartwood-portfolio](https://heartwood-portfolio.g7rgjskkw6.workers.dev/)** —
which carries the full directory of all live workers (HTML page + `/directory` JSON twin).

## Why this is a redirect, not its own hub

- **One front door, on purpose.** `heartwood-portfolio` already lists every live worker
  with purpose, live URL, source repo, and baseline-health staleness labels. A second
  hub page would be a duplicate surface with its own pin tables to keep in sync.
- **Live sibling probes are impossible inside Cloudflare.** Same-zone worker→worker
  subrequests deterministically fail (HTTP 404, `error code: 1042`), so a hub cannot
  fetch its siblings' `/health` at request time from inside this zone. Liveness is the
  job of the external cron probe (S-0037); `heartwood-status` `/status?live=1` merges
  same-cycle external sweep evidence.

## Routes

| Route | Response |
|---|---|
| `GET /` or `/index.html` | 302 → `https://heartwood-portfolio.g7rgjskkw6.workers.dev/` |
| `GET /health` | JSON self-health + support note |
| `GET /version` | JSON `{ok, service, version, redirectsTo}` |
| other paths | JSON 404 advertising the real endpoint set |

## Tests

```bash
node test.mjs   # offline, 13 assertions, no network needed
```

## Support

Optional (never required): if these tools save you time, you can support the
open-source work and the electricity bill behind it — the tools are paid out of
pocket, and any contribution simply helps keep them running. USDC on Base mainnet:
`0x009E0c38Ba4bB50Be3c8142C493d18e14fCE9EE6`
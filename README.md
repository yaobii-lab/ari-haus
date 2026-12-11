# ari.haus

Public portal and interactive preview for **Ari** — one roof, three quiet rooms (`Desk`, `Home`, `Design`).

- `/` — Ari minimal portal
- `/desk` — Interactive Ari Desk preview sandbox

## Local preview

Static files, no build step. Deploy the repository root as-is.

```sh
python3 -m http.server 8788
```

Then open http://localhost:8788/ and http://localhost:8788/desk/.

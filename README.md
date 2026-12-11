# ari.haus

Public portal and interactive preview for **Ari** — one roof, three quiet rooms (`Desk`, `Home`, `Design`).

- `/` — Ari minimal portal
- `/desk/` — A simulated Ari Desk workspace with two fictional projects

## Local preview

Serve the static files from the repository root. No build step is required.

```sh
python3 -m http.server 18788 --bind 127.0.0.1
```

Open [Ari Desk](http://127.0.0.1:18788/desk/) or [the portal](http://127.0.0.1:18788/).

## Try the demo

1. In Leafnote, send the watering reminder request to Claude and Codex. Approve both tasks.
2. Open the implementation task and choose the evening summary. Check that both the copy and preview change.
3. Open the simulated changes, mark a plant watered, and accept the task. Find its result in the library and its status under Resolved.
4. Switch projects, search with ⌘K or Ctrl+K, or add a task from the side panel. The Ari icon opens language and reset controls.

The original `#steer` and `#harvest` links open the same project during work or at review. All work is scripted within the tab. Reloading resets the tasks and drafts. Only the portal language preference persists.

## Interface

`desk/desk-ui.css` and the icons are a static selection of Ari Desk presentation assets. The preview has its own markup and client-side interactions. `desk/desk.css` covers the demo controls and sample output. `desk/simulation.js` contains fictional data and delivery rules. No private API, model credentials or live sessions are required.

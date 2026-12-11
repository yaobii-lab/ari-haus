# ari.haus

Public portal and interactive preview for **Ari** — one roof, three quiet rooms (`Desk`, `Home`, `Design`).

- `/` — Ari minimal portal
- `/desk/` — A simulated Ari Desk workspace for two independent product projects

## Local preview

Serve the static files from the repository root. No build step is required.

```sh
python3 -m http.server 18788 --bind 127.0.0.1
```

Open [Ari Desk](http://127.0.0.1:18788/desk/) or [the portal](http://127.0.0.1:18788/).

## Try the demo

1. In Mira, try three openings for a personal styling app. Swap individual pieces in A, try the stylist’s note in B, and explore color palettes in C.
2. Combine A and B. Change the shoes and see the note update. The same feedback reaches the design and implementation threads. Review both results together or separately.
3. In [Ari Desk](http://127.0.0.1:18788/desk/#desk), try a brief, a decision queue and a per-project view of the same eight sample updates. Combine the last two, then resolve a decision and see its group disappear.
4. Choose a direction with the suggestions or type “Use B” in the main chat. Use the library to revisit results, ⌘K or Ctrl+K to search, and the Ari icon to restart.

Mira, its generated clothing images and the research notes are fictional demo material. The Desk project explores a proposed interface. Choices inside it only affect the embedded prototype.

The channel header lets you choose a model and reasoning effort. The main composer mirrors that choice. Quick tasks have their own agent and model settings. Each task keeps its own model and effort within its assigned agent. Choices use a static sample of Desk's presets and do not change scripted responses.

The original `#steer` and `#harvest` links open the same project during work or at review. Agent responses are scripted. The prototypes run locally. Freeform requests outside the script are saved as drafts or notes. Reloading clears tasks and drafts. Only the portal language preference persists.

Run `node --test tests/*.test.mjs` to check the project isolation, feedback, model settings and reset behavior.

## Interface

`desk/desk-ui.css` and the icons are a static selection of Ari Desk presentation assets. The preview has its own markup and client-side interactions. `desk/desk.css` covers the demo controls and sample output. `desk/simulation.js` contains fictional data and delivery rules. No private API, model credentials or live sessions are required.

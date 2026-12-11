# ari.haus

Public portal and interactive preview for **Ari** — one roof, three quiet rooms (`Desk`, `Home`, `Design`).

- `/` — Ari minimal portal
- `/desk/` — A simulated Ari Desk workspace with three connected channels for a fictional shop

## Local preview

Serve the static files from the repository root. No build step is required.

```sh
python3 -m http.server 18788 --bind 127.0.0.1
```

Open [Ari Desk](http://127.0.0.1:18788/desk/) or [the portal](http://127.0.0.1:18788/).

## Try the demo

The scenario adapts the [Orca homepage demo](https://orca.dev/) about a checkout bug that skips tax when a customer applies a promo code. Mori, the orders and the amounts are fictional. Rates are fixed test inputs.

1. In Mori Store, inspect order #1042. Try EU10, EU20 and no coupon, then approve the two tasks.
2. Ask Claude to include the Netherlands or a no-coupon control while Codex fixes the checkout. Together these expand four cases to nine.
3. Compare the receipt and the code change, inspect the test report and accept each result separately. The winter launch checklist follows their status. Adding coverage reopens testing without undoing acceptance of the code.
4. Open Everything for all channels, or use ⌘K or Ctrl+K to search. New tasks outside the scenario are local drafts. The Ari icon opens language and reset controls.

The channel header lets you choose a model and reasoning effort. The main composer mirrors that choice. Quick tasks have their own agent and model settings. Each task keeps its own model and effort within its assigned agent. Choices use a static sample of Desk's presets and do not change scripted responses.

The original `#steer` and `#harvest` links open the same project during work or at review. Agent responses are scripted. The receipt and test matrix run in the browser. Reloading clears tasks and drafts. Only the portal language preference persists.

Run `node --test tests/*.test.mjs` to check the example amounts, coverage options, model settings and reset behavior.

## Interface

`desk/desk-ui.css` and the icons are a static selection of Ari Desk presentation assets. The preview has its own markup and client-side interactions. `desk/desk.css` covers the demo controls and sample output. `desk/simulation.js` contains fictional data and delivery rules. No private API, model credentials or live sessions are required.

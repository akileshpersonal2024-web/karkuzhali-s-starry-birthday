<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- The site is one route (`src/routes/index.tsx`): a persistent 3D canvas (`src/components/world/`) with one HTML panel per page on top (`src/components/birthday/`); pages are steps in the `src/lib/journey.ts` store, not routes. Why: the camera flies between pages without reloading, and pages must stay locked in order.
- The lock lives in `src/lib/birthday.ts` (`canEnter`): nothing past page 0 renders until the countdown ends or the preview code is in the address. Why: the gift must stay a surprise.
- All editable words and photos live in `src/lib/` (`birthday.ts`, `messages.ts`, `photos.ts`); components hold no copy of their own beyond labels. Why: the owner edits text and photos by hand.
- Photos and music are plain files under `public/photos` and `public/audio`. Why: the owner adds photos by dropping files in.
- The 3D world is built on three.js with the `3d-game` skill. Before any change to the world, its rendering or its performance, small fixes included, read that skill when it is in your skill list. Why: flicker, freezes and lag in a three.js scene have causes that the obvious fix misses.
- Never use drei `<Sparkles>` in the world; use `Fireflies` in `src/components/world/Stations.tsx`. Why: its shader divides by zero at a speck's centre, which with the glow pass turns whole frames black at random.
- Blank-frame check (dev only): set `window.__probeFrame = true`, then read `window.__probeResult` (average brightness of the finished frame; 0 means blank). Why: screenshots cannot tell a blank frame from a slow one.

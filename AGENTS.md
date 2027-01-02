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

## Imported Midasbuy architecture
- Keep the original GitHub storefront under `src/features/midasbuy`, with TanStack file routes and narrowly scoped compatibility adapters, so source design and behavior remain recognizable without a second router.
- Use the platform-managed Cloud client and retain the imported data model separately; never copy old runtime credentials or reconnect app writes to the source backend.
- Preserve source palette and layout through Tailwind v4 tokens; typecheck the imported legacy code with its optional-property and index-access conventions to avoid wholesale rewrites.

## External hosting
- Vercel uses Nitro SSR and the shared Lovable Cloud; imported asset paths and privileged API requests proxy to the published Lovable app, because external hosting has no managed service key.
- Only publishable Cloud configuration belongs in deployment/public-cloud.json; never put private keys in deployment config.

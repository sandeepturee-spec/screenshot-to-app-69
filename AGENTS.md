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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.

<!-- LOVABLE:END -->

## App architecture

- Store long-term facts separately from browser-only conversations; all memory writes use authenticated, owner-scoped server functions with explicit per-save consent and separate sensitive consent, and chat/Live read approved facts server-side without memory-writing tools.
- Keep topic chat IDs in dedicated `/chat/$threadId` URLs and store each thread's UIMessage parts in browser storage; conversation history must not enter the account database.
- Keep AI calls behind authenticated server-only boundaries: the approved Gemini alternative uses a server-held provider key with no paid fallback; the retained Live relay uses the Gateway SDK, so no key enters browser code.
- Map payment failures through shared client-safe error text and preserve HTTP 402 for chat; never automatically retry failed Live startup because a retry may create a billable session.
- Use owner-scoped workspace records for tasks, notes, goals, brand plans and expenses; verify mutations and request deletion/completion confirmation before reporting success.
- Preserve the bundled Live relay/hook lifecycle and client delegation, including explicit Stop, microphone cleanup, heartbeats and final usage draining; voice transport must not be recreated on caption changes.
- Default voice uses foreground browser recognition, authenticated Gemini chat and device speech; stop on hidden pages and never start paid Live automatically, because free mode must not create billable Live sessions.
- Compose chat from installed AI Elements registry primitives; source registry installation is used because the shadcn CLI's dependency resolution fails in this environment.
- Use vite-plugin-pwa generateSW with one preview-guarded registration wrapper; cache only public screens and hashed assets, never auth, OAuth, private workspace or AI responses, to preserve security and fresh published updates.

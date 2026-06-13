<!-- intent-skills:start -->
## Skill Loading

Before substantial work:
- Skill check: run `npx @tanstack/intent@latest list`, or use skills already listed in context.
- Skill guidance: if one local skill clearly matches the task, run `npx @tanstack/intent@latest load <package>#<skill>` and follow the returned `SKILL.md`.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.
<!-- intent-skills:end -->

# Project Context: TanStack Start App

## Scaffolding Information
- **CLI Command:** `npx @tanstack/cli@latest create my-tanstack-app --agent`
- **Follow-up Intent Commands:** 
  - `npx @tanstack/intent@latest install`
  - `npx @tanstack/intent@latest list`

## Stack and Integrations
- **Framework:** React (TanStack Start)
- **Starter:** Blank Starter
- **Toolchain:** Vite
- **Styling:** Tailwind CSS v4
- **TypeScript:** Enabled
- **Testing:** Vitest

## Environment Variables
- No mandatory environment variables required for the blank starter.
- For custom configurations, use standard `.env` files supported by Vite.

## Deployment Notes
- The app can be built using `npm run build`.
- It uses TanStack Start, which supports various deployment adapters (Vercel, Netlify, Cloudflare, etc.).

## Key Architectural Decisions
- **File-based Routing:** Uses TanStack Router with `tsr.config.json`.
- **SSR:** Enabled by default in TanStack Start.
- **Tailwind v4:** Uses the new `@tailwindcss/vite` plugin.

## Known Gotchas
- Ensure `npm run generate-routes` is run when adding new routes if the dev server is not running.
- Tailwind v4 configuration is primarily via CSS imports.

## Next Steps
1. Define routes in `src/routes`.
2. Implement components in `src/components`.
3. Add server functions for data mutations or sensitive logic.
4. Expand AI capabilities in `src/routes/ai.tsx` and `src/ai/tools.ts`.

## AI Feature Implementation
- **Packages:** `@tanstack/ai`, `@tanstack/ai-react`, `@tanstack/ai-openai`.
- **Protocol:** Uses AG-UI-compatible Server-Sent Events (SSE) via `toServerSentEventsResponse`.
- **Tools:** Typed isomorphic tools defined with `toolDefinition`.
- **Safety:** Tool approval flow implemented for sensitive operations (`update_dns_record`).
- **Output:** Support for structured JSON output with Zod schema validation.
- **Observability:** Debug logging enabled on server; detailed runtime states (tool calls, results) visible in client UI.
- **Portability:** Supports switching between different LLM models/adapters.

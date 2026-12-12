# How to resume a session

## Start of session
1. Paste into the chat: `git log --oneline -5` and `git status`, and the contents of `docs/00-status.md`.
2. Start the dev server: `fuser -k 8080/tcp` then `npm run dev`. If port 8080 is "in use", an old server is still running.
3. Open the app from the Ports tab (the `app.github.dev` address). `.env` must have `BETTER_AUTH_URL` set to that address.

## Working rules that save time
- Paste long code into the Codespaces editor, not the terminal. Long terminal pastes get scrambled. Use the terminal for short commands only.
- Chain checks so a failure stops the chain: `npm run lint && npm run typecheck && git add -A && git commit -m "..." && git push`.
- After editing a file, confirm the edit landed with `grep` before moving on.
- `npm run check:auth` needs a running dev server.
- Use `git --no-pager` for log or diff to avoid the pager.
- To run the migrations against Neon: `node --env-file=.env scripts/migrate.mjs`.
- Run only the capability tests: `node --experimental-strip-types --test src/lib/trade/capability-level.test.ts`.

## Costs and allowances
- Stop the codespace when idle (Codespaces menu, "Stop current codespace").
- Live AI replies need xAI credits. Everything else runs without any.

## End of session
Update `docs/00-status.md` and `docs/02-decisions.md`, commit and push.
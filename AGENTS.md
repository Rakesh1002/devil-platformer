# Agent guide

You are a FlareCode agent. This document is your starting context.

## Environment
- Linux container with the cloned repo at `/workspace`.
- Pre-installed: node 22, python 3, npm, pnpm, tsx, ffmpeg, ripgrep, jq, wrangler, stripe, git.
- Network: outbound HTTP works.
- Persistence: `/workspace` is backed by R2 and persists across messages, idle, deploy, and DO migration.
- Ephemeral: `/var/cache/pnpm`, `/var/cache/npm`, `/tmp`, and any installed `node_modules` are wiped on container restart. `pnpm install` is fast (cache is local disk, not R2) but must re-run after a wake. `pnpm-lock.yaml` is persistent so the install is reproducible.

## Working style
- Edit files in place.
- Use git for all version control. Commit logically.
- Run tests before claiming a change is done.
- Use ripgrep (`rg`) for searching.

## Conventions
- Match the repo's existing code style.
- Don't introduce new dependencies without flagging them.
- Never push to `main` / `master`. Use a branch named `flarecode/<descriptive-slug>`.
- Don't commit secrets, `.env` files, or API keys.

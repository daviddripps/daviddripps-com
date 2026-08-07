# Devcontainer

Develops this repo with **project-scoped credentials**. Claude, Cloudflare, and
GitHub all authenticate *inside* the container against named Docker volumes, so
they can't reach — or be confused with — whatever those tools are logged into on
the host machine. That's the point: it makes deploying to the wrong Cloudflare
account structurally impossible, not merely unlikely.

## First run

`Dev Containers: Reopen in Container`. `postCreateCommand` runs
`pnpm install && pnpm exec playwright install chromium`.

Then log each tool in once — the volumes outlive rebuilds, so this is a one-time
cost per machine:

```bash
claude          # /login with the project's Claude account
gh auth login   # the GitHub identity this project should push as
gh auth setup-git
pnpm exec wrangler login --device   # david.dripps@gmail.com / Writing To Think
git config --global user.name  "David Dripps"
git config --global user.email "david@tinman.llc"
```

`--device` is required (wrangler 4.119+). It prints a verification URL and a
user code to paste into the host browser, then polls for approval. Plain
`wrangler login` instead waits on a callback at `localhost:8976` — a single host
port every dev container on the machine competes for, so whichever container
won the forward receives the code and this login hangs.

Verify the Cloudflare side landed on the right account before deploying:

```bash
pnpm exec wrangler whoami   # must show 37b95944d90f6c7fa4130bb35fab4348
```

## Daily use

```bash
npx emdash dev            # http://localhost:4321  (admin at /_emdash/admin)
pnpm screenshots <dir>    # headless Chromium, dev server must be running
pnpm deploy
ccstatusline              # TUI to reconfigure the Claude Code status line
```

## Status line

`ccstatusline` is installed globally but **not configured** — Claude Code's
`statusLine` setting is left alone. Run `ccstatusline` to pick widgets; it writes
the `statusLine` command into Claude Code's settings itself and saves your layout
to `~/.config/ccstatusline/settings.json`. That path is its own volume, so the
layout survives a rebuild — ccstatusline resolves it from `homedir()`, not from
`XDG_CONFIG_HOME`, so the mount is the only lever. The git cache under
`~/.cache/ccstatusline` is deliberately *not* persisted.

Because the install is unpinned, the version is whatever was current when the
image was built; `docker build --no-cache` (or a Dockerfile edit) picks up newer
releases.

## What lives where

| Volume                    | Mount                            | Holds                          |
| ------------------------- | -------------------------------- | ------------------------------ |
| `daviddripps-claude`      | `/home/node/.claude`             | Claude Code auth, config, memory |
| `daviddripps-gh`          | `/home/node/.config/gh`          | GitHub CLI token               |
| `daviddripps-wrangler`    | `/home/node/.config/.wrangler`   | Cloudflare OAuth token         |
| `daviddripps-ccstatusline` | `/home/node/.config/ccstatusline` | status line widget layout   |
| `daviddripps-git`         | `/home/node/.gitconfig.d`        | global gitconfig + credential helper |
| `daviddripps-pnpm-store`  | `/home/node/.local/share/pnpm/store` | pnpm content-addressed store |
| `daviddripps-playwright`  | `/home/node/.cache/ms-playwright` | Chromium build                |

The repo is the only bind mount. `data.db`, `uploads/`, and `.wrangler/` are
therefore shared with the host checkout — they're gitignored local dev state.

To start any identity over, delete its volume: `docker volume rm daviddripps-claude`.

## Isolation notes

Three env vars in `devcontainer.json` do the actual sealing:

- `CLAUDE_CONFIG_DIR` — without it Claude Code writes auth to `~/.claude.json`,
  which sits *outside* the mounted volume and would be lost on rebuild.
- `GIT_CONFIG_GLOBAL` — the Dev Containers extension copies the host's
  `~/.gitconfig` in and injects a credential helper that proxies git auth back
  to the host's GitHub login. Pointing git at a container-only config file
  ignores both.
- `SSH_AUTH_SOCK=""` — declines a forwarded host SSH agent.

For belt-and-braces, the host-side VS Code settings
`"dev.containers.copyGitConfig": false` and
`"dev.containers.gitCredentialHelperConfigLocation": "none"` stop that copy from
happening at all. They're user settings, so they can't be set from this repo.

## Verified

Built and exercised on `linux/arm64`: Node 22.23.1, pnpm 11.9.0 (via corepack),
gh 2.97.0, sqlite3 3.40.1, Claude Code 2.1.222, ccstatusline 2.2.27, wrangler
4.119.0. `ccstatusline` resolves on `PATH` for the non-root `node` user and
renders a status line from Claude Code's stdin JSON. `emdash dev`
serves on 4321; `scripts/screenshots.mjs` produced all 36 captures with headless
Chromium as the non-root `node` user (no `--no-sandbox` needed); `wrangler
whoami`, `gh auth status`, and `claude` all reported *unauthenticated*, i.e. no
host credentials leaked in.

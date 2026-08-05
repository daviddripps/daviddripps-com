FROM mcr.microsoft.com/devcontainers/typescript-node:22-bookworm

# Keep in sync with the `playwright` devDependency in package.json — the
# browser binary installed at postCreate must match these system libraries.
ARG PLAYWRIGHT_VERSION=1.62.1

# sqlite3 for poking at the local EmDash/D1 database; gh for the PR workflow.
RUN apt-get update \
	&& DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
		sqlite3 \
	&& install -m 0755 -d /etc/apt/keyrings \
	&& curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg \
		-o /etc/apt/keyrings/githubcli-archive-keyring.gpg \
	&& chmod go+r /etc/apt/keyrings/githubcli-archive-keyring.gpg \
	&& echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" \
		> /etc/apt/sources.list.d/github-cli.list \
	&& apt-get update \
	&& DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends gh \
	&& rm -rf /var/lib/apt/lists/*

# Chromium's shared-library dependencies, so `pnpm screenshots` works headlessly.
# Only the system packages live in the image; the browser binary itself is
# installed at postCreate (into a named volume) so it tracks package.json.
RUN npx -y playwright@${PLAYWRIGHT_VERSION} install-deps chromium \
	&& rm -rf /var/lib/apt/lists/*

# ccstatusline renders Claude Code's status line. Installed but not configured —
# run `ccstatusline` in the container to pick widgets.
RUN npm install -g \
		@anthropic-ai/claude-code \
		ccstatusline \
	&& corepack enable

# Create every path that devcontainer.json mounts a named volume onto. Docker
# seeds an empty volume from the image's directory (ownership included), so
# these must exist and belong to `node` or the mounts land root-owned.
RUN mkdir -p \
		/home/node/.claude \
		/home/node/.config/gh \
		/home/node/.config/.wrangler \
		/home/node/.config/ccstatusline \
		/home/node/.cache/ms-playwright \
		/home/node/.gitconfig.d \
		/home/node/.local/share/pnpm/store \
	# Seed an empty global gitconfig so `git config --global --list` doesn't
	# fault on a missing GIT_CONFIG_GLOBAL before the first write.
	&& touch /home/node/.gitconfig.d/config \
	&& chown -R node:node /home/node

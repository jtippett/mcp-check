# MCP.CHECK

An evidence-backed compatibility ledger for MCP functionality across major AI
harnesses. It is the “Can I use” view for MCP: scan the matrix, filter by
capability or support level, and open a harness drawer for implementation notes
and source links.

Live site: <https://jtippett.github.io/mcp-check/>

## What it covers

- MCP 2026 lifecycle and negotiation
- tools, structured output, resources, prompts, and server instructions
- roots, sampling, and elicitation
- live capability and resource updates
- annotations, OAuth, MCP Apps, and transports
- Codex, Claude Code, OpenCode, DeepSeek Harness, ChatGPT, Claude Desktop,
  Cursor, VS Code + Copilot, and Gemini CLI

Statuses distinguish documented support, partial support, gated behavior,
extensions, unsupported features, and findings that remain unverified. Each
claim includes a short qualifier; highlighted harnesses link to the inspected
source or first-party documentation.

## Run locally

Requires Node.js 22.13 or newer.

```bash
npm ci
npm run dev
```

The development server prints its local URL. The app is built with React,
vinext, Vite, and Tailwind CSS.

## Verify

```bash
npm test
npm run lint
```

`npm test` creates the production export and verifies the rendered MCP ledger.
To reproduce the GitHub Pages asset paths locally, run `npm run build:pages`.

## Deployment

Pushes to `main` build and publish the static export through GitHub Actions. The
workflow sets the repository path as the asset prefix, normalizes vinext's
exported asset directory, and uploads `dist/client` to GitHub Pages.

The current deployment assumes this remains a single route that uses query and
hash navigation. If path-based application routes are added, revisit the
project-site base-path configuration.

## Evidence policy

The ledger favors source inspection and first-party documentation. “Unverified”
is intentional: absence from documentation is not treated as proof that a
feature is unsupported. Dates and source snapshots are shown in the interface
so time-sensitive findings can be audited and updated.

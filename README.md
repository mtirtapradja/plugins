# Cursor plugins

Official Cursor plugins for popular developer tools, frameworks, and SaaS products. Each plugin is a standalone directory at the repository root with its own `.cursor-plugin/plugin.json` manifest.

## Plugins

| `name` | Plugin | Author | Category | `description` (from marketplace) |
|:-------|:-------|:-------|:---------|:-------------------------------------|
| `continual-learning` | [Continual Learning](continual-learning/) | Cursor | Developer Tools | Incremental transcript-driven memory updates for AGENTS.md using high-signal bullet points only. |
| `cursor-team-kit` | [Cursor Team Kit](cursor-team-kit/) | Cursor | Developer Tools | Internal team workflows used by Cursor developers for CI, code review, shipping, local automation, and verification. |
| `thermos` | [Thermos](thermos/) | Cursor | Developer Tools | Thermo-nuclear branch review: deep security/correctness audits, harsh code-quality rubrics, parallel subagents, thermos orchestration, and optional merge-ready PR flows. |
| `create-plugin` | [Create Plugin](create-plugin/) | Cursor | Developer Tools | Scaffold and validate new Cursor plugins. |
| `agent-compatibility` | [Agent Compatibility](agent-compatibility/) | Cursor | Developer Tools | CLI-backed repo compatibility scans plus Cursor agents that audit startup, validation, and docs against reality. |
| `cli-for-agent` | [CLI for Agents](cli-for-agent/) | Cursor | Developer Tools | Patterns for designing CLIs that coding agents can run reliably: flags, help with examples, pipelines, errors, idempotency, dry-run. |
| `pr-review-canvas` | [PR Review Canvas](pr-review-canvas/) | Cursor | Developer Tools | Render PR diffs as interactive Cursor Canvases organized for reviewer comprehension — groups changes by importance, separates boilerplate from core logic, and highlights tricky or unexpected code. |
| `docs-canvas` | [Docs Canvas](docs-canvas/) | Cursor | Developer Tools | Render documentation — architecture notes, API references, runbooks, and codebase walkthroughs — as a navigable Cursor Canvas with sections, table of contents, diagrams, and cross-references. |
| `cursor-sdk` | [Cursor SDK](cursor-sdk/) | Cursor | Developer Tools | Build apps, scripts, CI pipelines, and automations on top of the Cursor TypeScript SDK (@cursor/sdk) — runtime selection, auth, streaming, MCP, error handling, and ready-to-extend integration patterns. |
| `orchestrate` | [Orchestrate](orchestrate/) | Cursor | Developer Tools | Fan large tasks out across parallel Cursor cloud agents with planners, workers, verifiers, and structured handoffs. |
| `pstack` | [pstack](pstack/) | Lauren Tan | Developer Tools | if you want to go fast, go deep first. pstack helps you write less, but higher quality code. rigorous agent workflows you can parallelize with confidence. |

Author values match each plugin’s `plugin.json` `author.name` (Cursor lists `plugins@cursor.com` in the manifest).

## Antigravity compatibility

All 13 plugins in this repository are compatible with **Google Antigravity** (while retaining `.cursor-plugin/` manifests for Cursor compatibility):

- **Automatic discovery**: [`.agents/plugins.json`](.agents/plugins.json) registers all plugins at the repository root.
- **Native plugin manifests**: Every plugin includes a root `plugin.json`.
- **Rules**: Cursor `.mdc` rules are consolidated into `rules/AGENTS.md`.
- **Hooks**: `continual-learning` and `ralph-loop` include Antigravity-native root `hooks.json` files and Stop hook scripts conforming to Antigravity's camelCase `Stop` contract.
- **Skills**: Canvas, orchestration, memory, loop, and pstack skills include Antigravity-native paths and rendering instructions (HTML artifacts, `invoke_subagent`, `.agents/`).

### Use in Antigravity

- **Workspace-wide (automatic)**: Open this repository in Antigravity — `.agents/plugins.json` is discovered automatically.
- **Across all projects (global)**: Add this repository to `~/.gemini/config/plugins.json`:

  ```json
  {
    "inherits": [
      {
        "path": "/absolute/path/to/plugins/.agents/plugins.json"
      }
    ]
  }
  ```

- **Validate Antigravity compatibility**:

  ```bash
  node scripts/validate-antigravity-plugins.mjs
  ```

## Repository structure

This is a multi-plugin repository supporting both **Antigravity** and **Cursor**:

```
plugins/
├── .agents/
│   └── plugins.json           # Antigravity plugin registry (lists all plugins)
├── .cursor-plugin/
│   └── marketplace.json       # Cursor marketplace manifest
├── plugin-name/
│   ├── plugin.json            # Antigravity native plugin manifest
│   ├── hooks.json             # Optional: Antigravity lifecycle hooks (plugin root)
│   ├── .cursor-plugin/
│   │   └── plugin.json        # Cursor plugin manifest
│   ├── skills/                # Agent skills (SKILL.md with frontmatter)
│   ├── rules/                 # Rules (AGENTS.md for Antigravity, .mdc for Cursor)
│   ├── README.md
│   └── LICENSE
└── ...
```

## License

MIT

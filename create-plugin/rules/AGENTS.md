# Plugin Quality Gates

When creating or editing Antigravity (or dual Cursor/Antigravity) plugins:

1. Ensure `plugin.json` exists at the plugin root with a valid `name` (and `.cursor-plugin/plugin.json` if maintaining Cursor compatibility).
2. Keep paths relative and within the plugin directory (no absolute paths, no `..` traversal).
3. Match declared component paths to real files and folders (`skills/<name>/SKILL.md`, `rules/AGENTS.md`, `hooks.json`, `mcp_config.json`).
4. Include YAML frontmatter (`name` and `description`) in every `SKILL.md`.
5. Place Antigravity lifecycle hooks in `hooks.json` directly at the plugin root (not nested in `hooks/hooks.json`).
6. Keep plugin scope focused and document installation and usage in `README.md`.
7. Save new Antigravity plugins to `.agents/plugins/<plugin-name>/` (workspace) or `~/.gemini/config/plugins/<plugin-name>/` (global) unless the user explicitly requests a different location.

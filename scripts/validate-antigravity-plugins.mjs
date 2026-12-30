#!/usr/bin/env node

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

const VALID_HOOK_EVENTS = new Set([
  "SessionStart",
  "PreToolUse",
  "PostToolUse",
  "PreInvocation",
  "PostInvocation",
  "Stop",
]);

let errors = 0;

function fail(message) {
  console.error(`ERROR: ${message}`);
  errors++;
}

function loadJSON(filePath) {
  try {
    return JSON.parse(readFileSync(filePath, "utf-8"));
  } catch (err) {
    fail(`Invalid JSON in ${filePath}: ${err.message}`);
    return null;
  }
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const fm = match[1];
  const hasName = /^name:\s*\S+/m.test(fm);
  const hasDescription = /^description:\s*\S+/m.test(fm);
  return { hasName, hasDescription };
}

// 1. Validate .agents/plugins.json
const pluginsConfigPath = resolve(root, ".agents/plugins.json");
if (!existsSync(pluginsConfigPath)) {
  fail("Missing .agents/plugins.json at repository root");
  process.exit(1);
}

const pluginsConfig = loadJSON(pluginsConfigPath);
const pluginNames = pluginsConfig?.entries?.[0]?.include_only ?? [];
if (!Array.isArray(pluginNames) || pluginNames.length === 0) {
  fail(".agents/plugins.json must list plugins in entries[0].include_only");
  process.exit(1);
}

let skillCount = 0;
let ruleCount = 0;
let hookCount = 0;

for (const name of pluginNames) {
  const pluginDir = resolve(root, name);
  if (!existsSync(pluginDir) || !statSync(pluginDir).isDirectory()) {
    fail(`Plugin "${name}": directory does not exist`);
    continue;
  }

  // 2. Validate root plugin.json
  const manifestPath = resolve(pluginDir, "plugin.json");
  if (!existsSync(manifestPath)) {
    fail(`Plugin "${name}": missing root plugin.json`);
  } else {
    const manifest = loadJSON(manifestPath);
    if (manifest && manifest.name !== name) {
      fail(`Plugin "${name}": plugin.json name "${manifest.name}" does not match directory name`);
    }
  }

  // 3. Validate skills/*/SKILL.md
  const skillsDir = resolve(pluginDir, "skills");
  if (existsSync(skillsDir) && statSync(skillsDir).isDirectory()) {
    for (const entry of readdirSync(skillsDir)) {
      const skillDir = resolve(skillsDir, entry);
      if (!statSync(skillDir).isDirectory()) continue;
      const skillMdPath = resolve(skillDir, "SKILL.md");
      if (!existsSync(skillMdPath)) {
        fail(`Plugin "${name}": missing SKILL.md in skills/${entry}`);
        continue;
      }
      const fm = parseFrontmatter(readFileSync(skillMdPath, "utf-8"));
      if (!fm || !fm.hasName || !fm.hasDescription) {
        fail(`Plugin "${name}": skills/${entry}/SKILL.md missing required frontmatter (name, description)`);
      } else {
        skillCount++;
      }
    }
  }

  // 4. Validate rules/AGENTS.md when rules/ exists
  const rulesDir = resolve(pluginDir, "rules");
  if (existsSync(rulesDir) && statSync(rulesDir).isDirectory()) {
    const agentsMdPath = resolve(rulesDir, "AGENTS.md");
    if (!existsSync(agentsMdPath)) {
      fail(`Plugin "${name}": has rules/ directory but missing rules/AGENTS.md for Antigravity`);
    } else {
      ruleCount++;
    }
  }

  // 5. Validate root hooks.json when hooks/ exists
  const hooksDir = resolve(pluginDir, "hooks");
  if (existsSync(hooksDir) && statSync(hooksDir).isDirectory()) {
    const rootHooksPath = resolve(pluginDir, "hooks.json");
    if (!existsSync(rootHooksPath)) {
      fail(`Plugin "${name}": has hooks/ directory but missing root hooks.json for Antigravity`);
    } else {
      const hooksJson = loadJSON(rootHooksPath);
      if (hooksJson && typeof hooksJson === "object") {
        for (const [hookName, spec] of Object.entries(hooksJson)) {
          if (!spec || typeof spec !== "object") {
            fail(`Plugin "${name}": invalid hook spec "${hookName}" in hooks.json`);
            continue;
          }
          for (const key of Object.keys(spec)) {
            if (key === "enabled") continue;
            if (!VALID_HOOK_EVENTS.has(key)) {
              fail(`Plugin "${name}": unsupported Antigravity hook event "${key}" in hooks.json`);
            }
          }
          hookCount++;
        }
      }
    }
  }
}

if (errors > 0) {
  console.error(`\nAntigravity validation failed with ${errors} error(s).`);
  process.exit(1);
} else {
  console.log(
    `Validated ${pluginNames.length} Antigravity plugins (${skillCount} skills, ${ruleCount} rule bundles, ${hookCount} hooks) successfully.`
  );
  process.exit(0);
}

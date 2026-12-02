# @teaui/skill

An agent skill for building fullscreen terminal applications with [TeaUI](https://github.com/colinta/teaui), using React JSX and TypeScript.

The package includes the `teaui` skill and a getting-started React harness. No runtime dependencies or compilation are required; the harness is a reference example, not an automatically executed script.

## Install in Pi

```bash
pi install npm:@teaui/skill
```

Restart Pi or run `/reload` after installation. The skill is available as `/skill:teaui` and is also advertised for automatic selection when building a TeaUI app. If you already have a local `teaui` skill, keep only one enabled to avoid a duplicate-name warning.

## Other Agent Skills-compatible tools

```bash
npm install @teaui/skill
```

Copy `node_modules/@teaui/skill/skills/teaui/` into your tool's supported skills directory, or configure that directory as a skill source. Installing an npm package alone does not make every agent discover the skill.

## Contents

- `skills/teaui/SKILL.md` — setup, components, layout, styling, input, and application guidance.
- `skills/teaui/harness.tsx` — a React todo-app example with keyboard shortcuts and a debug log.

Before creating an app, read https://colinta.github.io/teaui/AGENTS.md for current application instructions. Use `teaui example <component> --react` to verify props and examples.

## Publishing

This package participates in the TeaUI workspace's version bumps and release publishing. For the first publication, authenticate with npm and publish from the repository root:

```bash
npm login --registry=https://registry.npmjs.org
pnpm --filter @teaui/skill publish --access public --registry=https://registry.npmjs.org --no-git-checks
```

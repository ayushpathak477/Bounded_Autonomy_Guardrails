# Review skills

Each folder in this directory can hold a `SKILL.md` file with focused guidance
for an agent. The included `javascript-best-practices` skill is a working
example.

## Add a skill

Create a folder named for the topic and add a `SKILL.md` file:

```text
.claude/skills/
├── javascript-best-practices/
│   └── SKILL.md
└── typescript-review/
    └── SKILL.md
```

Start the file with a short description in YAML frontmatter, then write concise
guidance and state what a useful review response should contain:

```markdown
---
description: Checks TypeScript changes for type-safety problems
---

# TypeScript review

Look for ...

## Response

Explain the finding, its impact, and a practical fix.
```

Keep the advice specific to the skill. Agent instructions can ask the SDK to
invoke a skill when it applies; the agent must have the `invoke_skill` tool.

For details, see the
[Claude Agent SDK skills guide](https://platform.claude.com/docs/en/agent-sdk/skills).

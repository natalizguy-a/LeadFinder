# Agent and skill format (sources: https://code.claude.com/docs/en/sub-agents, https://code.claude.com/docs/en/skills)

- Agent file: `.claude/agents/<name>.md` with YAML frontmatter `name`, `description`, optional `model` (opus/sonnet/haiku), `tools`, `skills`.
- Skill: `.claude/skills/<name>/SKILL.md` with `name` and `description` frontmatter; loaded when relevant.

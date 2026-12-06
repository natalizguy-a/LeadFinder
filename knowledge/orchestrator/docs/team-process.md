# Team process (source: Claude Code subagents docs, https://code.claude.com/docs/en/sub-agents)

- Subagents run with their own context and tools; the lead launches independent subagents in one message so they run in parallel.
- Waves: 1) requirements + architecture, 2) build (UI, data, functions, auth in parallel), 3) peer reviews in parallel (security, QA, accessibility, PWA), 4) fixes + report.
- Every hand-off passes the exact files and decisions the next expert needs.

# Delivery pipeline

- node scripts/build-agents.mjs builds agents.json.
- node tests/run.mjs must pass before a push.
- main is a free branch deploy; agent changes go to agent-changes.

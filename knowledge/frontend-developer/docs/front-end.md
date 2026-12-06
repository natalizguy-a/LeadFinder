# Front-end rules (source: docs/03-architecture.md)

- Static PWA in public/, ES modules, no build step.
- Shared shell (header, footer, roles, chatbot) in public/shell.js.
- Escape every value from OpenStreetMap before rendering.

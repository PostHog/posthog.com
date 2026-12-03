# Use case registry

One JSON file per product listing the use cases we document. AI Observability is the first: `ai-observability.json`.

Pages built from this registry (the use case library, the docs landing describe box, the skill store) read from here, so a use case is defined once.

## Fields

| Field | What it is |
| --- | --- |
| `code` | Permanent ID, like `AIO-UC-18`. Never changes or gets reused, even if the use case is renamed. Shared with the RFC #604 registers in context-mill. |
| `slug` | Readable ID, like `aio-track-llm-costs`. Used in URLs. Can change; `code` can't. |
| `title` | Short name shown in lists and the sidebar. |
| `summary` | One line on what you get. |
| `section` | `setup` or `use-case`. Decides which sidebar section it sits in. |
| `coverage` | `covered`, `partial`, or `gap`: how well our docs back it up today. |
| `features` | Docs pages this use case relies on. Full paths, so they can point outside the product's docs. |
| `capabilities` | The context-mill capability codes (RFC #604) that make this use case possible, like `AIO-2.1`. Empty when no product capability backs it yet, which usually means a product gap or one that belongs to another product. |

## Front matter (next step)

When each use case gets its own page, that page's front matter points back here by code, so the registry stays the source of truth:

```yaml
---
title: Track LLM costs
useCase: AIO-UC-18
---
```

Until those pages exist, `features` lives in this file.

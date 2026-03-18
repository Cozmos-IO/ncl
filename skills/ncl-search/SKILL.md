---
name: ncl-search
version: 1.0.0
description: "Notion Search: Search across all pages and databases."
metadata:
  openclaw:
    category: "productivity"
    requires:
      bins: ["ncl"]
    cliHelp: "ncl search --help"
---

# search

> **PREREQUISITE:** Read `../ncl-shared/SKILL.md` for auth, global flags, and security rules.

Search all accessible Notion content.

## Usage

```bash
ncl search --json '{"query":"meeting notes"}'
ncl search --json '{"query":"projects","filter":{"property":"object","value":"page"}}'
ncl search --json '{"query":"","filter":{"property":"object","value":"database"}}' --page-all
```

## Flags

| Flag | Required | Default | Description |
|------|----------|---------|-------------|
| `--json` | ✓ | — | Search parameters: query, filter, sort |
| `--page-all` | — | — | Auto-paginate results (NDJSON output) |
| `--format` | — | `json` | Output format: `json`, `table`, `yaml`, `csv` |

## Examples

```bash
# Search for pages containing "budget"
ncl search --json '{"query":"budget","filter":{"property":"object","value":"page"}}'

# List all databases
ncl search --json '{"filter":{"property":"object","value":"database"}}'

# Search with sort by last edited, paginate all results
ncl search --json '{"query":"meeting","sort":{"direction":"descending","timestamp":"last_edited_time"}}' --page-all

# Search for pages and pipe to jq for just titles
ncl search --json '{"query":"project","filter":{"property":"object","value":"page"}}' | jq '.results[].properties.title.title[0].plain_text'
```

## Expected Output

```json
{
  "object": "list",
  "results": [
    {
      "object": "page",
      "id": "a1b2c3d4-...",
      "url": "https://www.notion.so/...",
      "properties": { "title": { "title": [{ "plain_text": "Budget 2026" }] } }
    }
  ],
  "has_more": false
}
```

## Tips

- For quick searches, prefer `ncl +search --query "..." --type page|database` instead.
- Empty `query` returns all items of the filtered type.
- Results are sorted by last-edited by default.
- Use `search` (raw) when you need full control over sort/filter; use `+search` (helper) for simple lookups.

### Gotchas

- Notion search is **eventually consistent** — newly created pages may take a few seconds to appear.
- Property names are **case-sensitive** in filter objects.
- Archived pages still return in results with `"archived": true`.
- Search only returns content the integration has been shared with.

## Recipes

### Search for pages, then get one as markdown

```bash
# 1. Search for pages matching a query
ncl +search --query "Sprint Review" --type page

# 2. Get the full content of a result as markdown
ncl pages get-markdown --id <page-id-from-step-1>
```

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-pages](../ncl-pages/SKILL.md) — Page operations (get-markdown, etc.)

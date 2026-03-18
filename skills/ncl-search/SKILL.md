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

| Flag | Required | Description |
|------|----------|-------------|
| `--json` | ✓ | Search parameters: query, filter, sort |
| `--page-all` | — | Auto-paginate results |

## Examples

```bash
# Search for pages containing "budget"
ncl search --json '{"query":"budget","filter":{"property":"object","value":"page"}}'

# List all databases
ncl search --json '{"filter":{"property":"object","value":"database"}}'
```

## Tips

- For quick searches, prefer `ncl +search --query "..." --type page|database` instead.
- Empty `query` returns all items of the filtered type.
- Results are sorted by last-edited by default.

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-search (helper)](../ncl-search/SKILL.md) — Simplified search

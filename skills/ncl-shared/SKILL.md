---
name: ncl-shared
version: 1.0.0
description: "ncl CLI: Shared patterns for authentication, global flags, and output formatting."
metadata:
  openclaw:
    category: "productivity"
    requires:
      bins: ["ncl"]
    cliHelp: "ncl --help"
---

# ncl — Shared Reference

## Installation

```bash
cd ~/Downloads/ncl && npm install && npm link
```

The `ncl` binary must be on `$PATH` via `npm link`.

## Authentication

```bash
export NOTION_API_KEY=ntn_...
```

The integration token must have access to the pages/databases you want to use.

## CLI Syntax

```bash
ncl <resource> <method> [flags]       # Resource commands
ncl +<helper> [flags]                 # Helper commands (simplified)
```

## Global Flags

| Flag | Default | Description |
|------|---------|-------------|
| `--format <FORMAT>` | `json` | Output format: `json`, `table`, `yaml`, `csv` |
| `--dry-run` | — | Show what would be sent without calling the API |
| `--page-all` | — | Auto-paginate (NDJSON output) |
| `--page-limit <N>` | `10` | Max pages when using --page-all |
| `--page-delay <MS>` | `334` | Delay between pages in ms (enforces 3 req/sec) |

## Resources

| Resource | Methods |
|----------|---------|
| `pages` | get, create, update, trash, restore, move, get-markdown, update-markdown, get-property |
| `databases` | get, create, update, query, list |
| `blocks` | get, update, delete, list-children, append-children |
| `search` | (direct) |
| `users` | list, get, me |
| `comments` | list, get, create |
| `file-uploads` | create, send, complete, list, get |
| `data-sources` | create, get, update, query, templates |

## Helpers

| Command | Description |
|---------|-------------|
| `+search` | Quick search for pages/databases |
| `+create-page` | Create a page with markdown body |
| `+query-db` | Query a database with filter/sort/limit |
| `+list-dbs` | List all workspace databases |
| `+health` | Check known database accessibility |

## Examples

```bash
# Verify auth
ncl users me

# List databases as a table
ncl +list-dbs --format table

# Preview a write command without executing
ncl +create-page --parent abc123 --title "Test" --dry-run

# Paginate all results from a large database
ncl databases query --id abc123 --page-all --page-limit 5
```

## Expected Output

`ncl users me` returns:

```json
{
  "object": "user",
  "id": "042deefc-...",
  "name": "Claudia",
  "type": "bot",
  "bot": { "owner": { "type": "workspace", "workspace": true } }
}
```

## Rate Limiting

The CLI enforces a 3 requests/second token-bucket rate limiter. During pagination, `--page-delay 334` (default) spaces requests automatically.

### Gotchas

- API version is `2026-03-11`. The search filter value for databases is `"data_source"`, not `"database"`.
- Page IDs work with or without hyphens (`a1b2c3d4` or `a1b2-c3d4-...`).
- `in_trash` replaced `archived` for trashing pages in API v2026-03-11.
- Rate limit is per-integration, not per-user. Multiple CLI sessions share the same quota.

## Security Rules

- **Never** output `NOTION_API_KEY` directly
- **Always** confirm with user before executing write/delete commands
- Prefer `--dry-run` for destructive operations

## Recipes

### First-time setup and smoke test

```bash
# 1. Verify auth works
ncl users me

# 2. List accessible databases
ncl +list-dbs

# 3. Run health check on known databases
ncl +health

# 4. Search for a page
ncl +search --query "test" --type page
```

## See Also

- [ncl-pages](../ncl-pages/SKILL.md) — Page operations
- [ncl-databases](../ncl-databases/SKILL.md) — Database operations
- [ncl-blocks](../ncl-blocks/SKILL.md) — Block operations
- [ncl-search](../ncl-search/SKILL.md) — Search
- [ncl-users](../ncl-users/SKILL.md) — User operations
- [ncl-comments](../ncl-comments/SKILL.md) — Comment operations
- [ncl-recipes](../ncl-recipes/SKILL.md) — Multi-step workflows

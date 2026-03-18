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

| Flag | Description |
|------|-------------|
| `--format <FORMAT>` | Output format: `json` (default), `table`, `yaml`, `csv` |
| `--dry-run` | Show what would be sent without calling the API |
| `--page-all` | Auto-paginate (NDJSON output) |
| `--page-limit <N>` | Max pages when using --page-all (default: 10) |
| `--page-delay <MS>` | Delay between pages in ms (default: 334, enforces 3 req/sec) |

## Rate Limiting

The CLI enforces a 3 requests/second token-bucket rate limiter to stay within Notion API limits. During pagination, `--page-delay 334` (default) spaces requests automatically.

## Resources

| Resource | Methods |
|----------|---------|
| `pages` | get, create, update, trash, move, get-markdown, update-markdown, get-property |
| `databases` | get, create, update, query, list |
| `blocks` | get, update, delete, list-children, append-children |
| `search` | (direct) |
| `users` | list, get, me |
| `comments` | list, get, create |

## Helpers

| Command | Description |
|---------|-------------|
| `+search` | Quick search for pages/databases |
| `+create-page` | Create a page with markdown body |
| `+query-db` | Query a database with filter/sort/limit |
| `+list-dbs` | List all workspace databases |
| `+health` | Check known database accessibility |

## Security Rules

- **Never** output `NOTION_API_KEY` directly
- **Always** confirm with user before executing write/delete commands
- Prefer `--dry-run` for destructive operations

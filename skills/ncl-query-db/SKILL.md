---
name: ncl-query-db
version: 1.0.0
description: "Notion: Quick database query with filter, sort, and limit."
metadata:
  openclaw:
    category: "productivity"
    requires:
      bins: ["ncl"]
    cliHelp: "ncl +query-db --help"
---

# +query-db

> **PREREQUISITE:** Read `../ncl-shared/SKILL.md` for auth, global flags, and security rules.

Query a database with optional filter, sort, and result limit.

## Usage

```bash
ncl +query-db <DB_ID> [--filter '...'] [--sort '...'] [--limit N]
```

## Flags

| Flag | Required | Default | Description |
|------|----------|---------|-------------|
| `<DB_ID>` | ✓ | — | Database ID (positional) |
| `--filter` | — | — | Notion filter object (JSON) |
| `--sort` | — | — | Notion sorts array (JSON) |
| `--limit` | — | 100 | Max results to return |

## Examples

```bash
# Get all rows (up to 100)
ncl +query-db abc123

# Filter by status
ncl +query-db abc123 --filter '{"property":"Status","select":{"equals":"Active"}}'

# Sort by date, limit to 10
ncl +query-db abc123 --sort '[{"property":"Date","direction":"descending"}]' --limit 10
```

## Tips

- For full pagination control, use `ncl databases query --id <ID> --page-all` instead.
- Filter syntax follows the [Notion filter API](https://developers.notion.com/reference/post-database-query-filter).

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-databases](../ncl-databases/SKILL.md) — Full database API access

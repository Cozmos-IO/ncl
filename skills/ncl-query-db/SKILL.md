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
| `--limit` | — | `100` | Max results to return |
| `--format` | — | `json` | Output format |

## Examples

```bash
# Get all rows (up to 100)
ncl +query-db abc123

# Filter by status
ncl +query-db abc123 --filter '{"property":"Status","select":{"equals":"Active"}}'

# Sort by date, limit to 10
ncl +query-db abc123 --sort '[{"property":"Date","direction":"descending"}]' --limit 10

# Extract just the titles with jq
ncl +query-db abc123 --limit 5 | jq '.results[].properties.Name.title[0].plain_text'
```

## Expected Output

```json
{
  "results": [
    {
      "object": "page",
      "id": "row-id-...",
      "properties": {
        "Name": { "title": [{ "plain_text": "Row Title" }] },
        "Status": { "select": { "name": "Active" } }
      }
    }
  ],
  "count": 1
}
```

## Tips

- For full pagination control, use `ncl databases query --id <ID> --page-all` instead.
- Get the database schema first with `ncl databases get --id <ID>` to find property names.

### Gotchas

- Property names in filters are **case-sensitive** and must match exactly.
- Filter syntax follows the Notion filter API. Common filters:
  - Select: `{"property":"Status","select":{"equals":"Done"}}`
  - Date: `{"property":"Date","date":{"after":"2026-01-01"}}`
  - Checkbox: `{"property":"Active","checkbox":{"equals":true}}`
  - Multi-select contains: `{"property":"Tags","multi_select":{"contains":"urgent"}}`
- Empty results return `{"results":[],"count":0}` — not an error.

## Recipes

### List databases, find one, query it

```bash
# 1. List all databases to find the ID
ncl +list-dbs

# 2. Get the schema to see property names
ncl databases get --id <db-id> | jq '.properties | to_entries[] | {name: .key, type: .value.type}'

# 3. Query with a filter
ncl +query-db <db-id> --filter '{"property":"Status","select":{"equals":"Active"}}' --limit 10
```

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-databases](../ncl-databases/SKILL.md) — Full database API access

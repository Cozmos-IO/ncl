---
name: ncl-databases
version: 1.0.0
description: "Notion Databases: Get, create, update, query, and list databases."
metadata:
  openclaw:
    category: "productivity"
    requires:
      bins: ["ncl"]
    cliHelp: "ncl databases --help"
---

# databases

> **PREREQUISITE:** Read `../ncl-shared/SKILL.md` for auth, global flags, and security rules.

Manage Notion databases.

## Usage

```bash
ncl databases get --id <DB_ID>
ncl databases create --json '{"parent":{...}, "title":[...], "properties":{...}}'
ncl databases update --id <DB_ID> --json '{"title":[...]}'
ncl databases query --id <DB_ID> [--filter '...'] [--sort '...'] [--page-all]
ncl databases list [--page-all]
```

## Flags

| Flag | Required | Default | Description |
|------|----------|---------|-------------|
| `--id` | ✓ (get, update, query) | — | Database ID |
| `--json` | ✓ (create, update) | — | JSON request body |
| `--filter` | — (query) | — | Notion filter object (JSON) |
| `--sort` | — (query) | — | Notion sorts array (JSON) |
| `--page-all` | — | — | Auto-paginate (NDJSON output) |
| `--format` | — | `json` | Output format: `json`, `table`, `yaml`, `csv` |
| `--dry-run` | — | — | Preview without calling API |

## Examples

```bash
# List all databases
ncl databases list

# Get database schema
ncl databases get --id abc123

# Query with filter
ncl databases query --id abc123 --filter '{"property":"Status","select":{"equals":"Active"}}'

# Query with sort and full pagination
ncl databases query --id abc123 --sort '[{"property":"Created","direction":"descending"}]' --page-all

# Query and extract page titles with jq
ncl databases query --id abc123 | jq '.results[].properties.Name.title[0].plain_text'
```

## Expected Output

`ncl databases query --id <db-id>` returns:

```json
{
  "object": "list",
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
  "has_more": false
}
```

## Tips

- Alias: `ncl db` works the same as `ncl databases`.
- Use `--page-all` for large databases to auto-paginate with NDJSON output.
- The `list` command uses Notion search — only databases shared with the integration are returned.
- Get the schema first (`ncl databases get`) to see available property names for filters.

### Gotchas

- Property names in filters are **case-sensitive** and must match exactly.
- In API v2026-03-11, the search filter value is `"data_source"`, not `"database"`. The CLI handles this internally.
- `query` returns page objects (rows), not the database schema. Use `get` for the schema.
- Empty filter returns all rows. Results are unordered without explicit `--sort`.

> [!CAUTION]
> `create` and `update` are **write** commands — use `--dry-run` to preview, then confirm with the user before executing.

## Recipes

### Get schema, build filter, query database

```bash
# 1. Find the database
ncl +list-dbs

# 2. Get the schema to see property names and types
ncl databases get --id <db-id> | jq '.properties | keys'

# 3. Query with a filter built from the schema
ncl databases query --id <db-id> --filter '{"property":"Status","select":{"equals":"Active"}}' --sort '[{"property":"Date","direction":"descending"}]'
```

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-query-db](../ncl-query-db/SKILL.md) — Quick database query helper
- [ncl-list-dbs](../ncl-list-dbs/SKILL.md) — Quick list all databases

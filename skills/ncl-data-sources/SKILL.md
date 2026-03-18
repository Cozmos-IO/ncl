---
name: ncl-data-sources
version: 1.0.0
description: "Notion Data Sources: Create, query, retrieve, update, and list templates."
metadata:
  openclaw:
    category: "productivity"
    requires:
      bins: ["ncl"]
    cliHelp: "ncl data-sources --help"
---

# data-sources

> **PREREQUISITE:** Read `../ncl-shared/SKILL.md` for auth, global flags, and security rules.

Manage Notion data sources (the v2026-03-11 abstraction over databases).

## Usage

```bash
ncl data-sources create --json '{"parent":{"database_id":"..."},"properties":{...}}'
ncl data-sources get --id <DS_ID>
ncl data-sources update --id <DS_ID> --json '{"title":[...]}'
ncl data-sources query --id <DS_ID> [--json '{"filter":{...}}'] [--page-all]
ncl data-sources templates --id <DS_ID> [--name "filter"]
```

## Flags

| Flag | Required | Default | Description |
|------|----------|---------|-------------|
| `--id` | ✓ (get, update, query, templates) | — | Data source ID |
| `--json` | ✓ (create, update) | — | JSON request body |
| `--name` | — (templates) | — | Filter templates by name |
| `--page-all` | — | — | Auto-paginate (NDJSON output) |
| `--format` | — | `json` | Output format |
| `--dry-run` | — | — | Preview without calling API |

## Examples

```bash
# Get data source schema
ncl data-sources get --id abc123

# Query with filter
ncl data-sources query --id abc123 --json '{"filter":{"property":"Status","select":{"equals":"Active"}}}'

# List templates
ncl data-sources templates --id abc123

# Query with pagination
ncl data-sources query --id abc123 --page-all
```

## Expected Output

`ncl data-sources get --id <id>` returns:

```json
{
  "object": "data_source",
  "id": "abc123-...",
  "title": [{ "plain_text": "My Data Source" }],
  "properties": { "Name": { "type": "title" }, "Status": { "type": "select" } },
  "parent": { "type": "database_id", "database_id": "..." }
}
```

## Tips

- Alias: `ncl ds` works the same as `ncl data-sources`.
- Data sources are the newer API abstraction. In API v2026-03-11, search returns `"data_source"` instead of `"database"`.
- Query filter/sort syntax is identical to database queries.

### Gotchas

- Data source endpoints require API version `2026-03-11`.
- These use `client.request()` internally since the SDK doesn't have built-in methods yet.
- Linked data sources are **not** supported via API — use the original source.
- Schema size limit is **50KB**.
- Cannot update `formula`, `status`, or synced content property types.

> [!CAUTION]
> `create` and `update` are **write** commands — use `--dry-run` to preview, then confirm with the user before executing.

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-databases](../ncl-databases/SKILL.md) — Legacy database commands

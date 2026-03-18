---
name: ncl-list-dbs
version: 1.0.0
description: "Notion: List all databases in the workspace with simplified output."
metadata:
  openclaw:
    category: "productivity"
    requires:
      bins: ["ncl"]
    cliHelp: "ncl +list-dbs --help"
---

# +list-dbs

> **PREREQUISITE:** Read `../ncl-shared/SKILL.md` for auth, global flags, and security rules.

List all databases accessible to the integration, with simplified output.

## Usage

```bash
ncl +list-dbs
```

## Flags

| Flag | Required | Default | Description |
|------|----------|---------|-------------|
| `--format` | — | `json` | Output format: `json`, `table`, `yaml`, `csv` |

## Examples

```bash
# JSON output (default)
ncl +list-dbs

# Table output for quick scanning
ncl +list-dbs --format table

# Extract just database IDs and titles with jq
ncl +list-dbs | jq '.databases[] | {id, title}'
```

## Expected Output

```json
{
  "databases": [
    {
      "id": "2fca9fc2-6cb8-8121-...",
      "title": "Brand Database",
      "url": "https://www.notion.so/...",
      "archived": false,
      "last_edited": "2026-02-04T18:09:00.000Z"
    }
  ],
  "count": 11
}
```

## Tips

- For raw Notion API output, use `ncl databases list` instead.
- Only databases shared with the integration are returned.
- Output includes `id`, `title`, `url`, `archived`, `last_edited` for each database.

### Gotchas

- Newly created databases may take a few seconds to appear (search is eventually consistent).
- The count reflects only databases shared with the integration, not all workspace databases.

## Recipes

### List databases, pick one, query it

```bash
# 1. List all databases
ncl +list-dbs

# 2. Get schema of a specific database
ncl databases get --id <db-id-from-step-1> | jq '.properties | keys'

# 3. Query it
ncl +query-db <db-id> --limit 5
```

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-databases](../ncl-databases/SKILL.md) — Full database API access
- [ncl-query-db](../ncl-query-db/SKILL.md) — Query a database

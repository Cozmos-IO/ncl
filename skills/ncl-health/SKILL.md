---
name: ncl-health
version: 1.0.0
description: "Notion: Health check — verify accessibility of all known databases."
metadata:
  openclaw:
    category: "productivity"
    requires:
      bins: ["ncl"]
    cliHelp: "ncl +health --help"
---

# +health

> **PREREQUISITE:** Read `../ncl-shared/SKILL.md` for auth, global flags, and security rules.

Check accessibility of all known workspace databases and the dashboard.

## Usage

```bash
ncl +health
```

## Flags

| Flag | Required | Default | Description |
|------|----------|---------|-------------|
| `--format` | — | `json` | Output format: `json`, `table`, `yaml`, `csv` |

## Known Databases

| Name | ID (truncated) |
|------|----------------|
| Brand Database | `2fca9fc2...856e` |
| Creator Database | `2fca9fc2...c9bd` |
| Content Ideas Hub | `2fca9fc2...e390` |
| Outreach Pipeline | `2fea9fc2...f7b3` |
| 2026 Crypto Conferences | `7f457b0a...57a1` |
| Dashboard | `2fba9fc2...6226` |

## Examples

```bash
# Run health check (JSON)
ncl +health

# Table view for quick scanning
ncl +health --format table

# Check if all healthy with jq
ncl +health | jq '.summary.healthy'
```

## Expected Output

Healthy workspace:

```json
{
  "summary": { "accessible": 6, "total": 6, "healthy": true },
  "results": [
    { "name": "Brand Database", "id": "2fca9fc2...", "accessible": true, "title": "Brand Database", "archived": false },
    { "name": "Dashboard", "id": "2fba9fc2...", "accessible": true, "title": "Dashboard", "archived": false }
  ]
}
```

Unhealthy entry:

```json
{ "name": "Some DB", "id": "...", "accessible": false, "error": "Could not find database with ID: ..." }
```

## Tips

- This is a read-only command — safe to run anytime.
- Use as the first diagnostic step when Notion operations fail.
- A database showing `accessible: false` usually means the integration lost access.

### Gotchas

- Known database IDs are hardcoded. If databases are deleted or recreated, the health check will report them as inaccessible.
- The dashboard check uses `pages.retrieve`, not `databases.retrieve`.

## Recipes

### Health check, then investigate a failing database

```bash
# 1. Run health check
ncl +health

# 2. If a database is failing, try accessing it directly
ncl databases get --id <failing-db-id>

# 3. Search for it by name to see if it was renamed/recreated
ncl +search --query "Brand Database" --type database

# 4. List all databases to compare
ncl +list-dbs
```

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-list-dbs](../ncl-list-dbs/SKILL.md) — Discover all databases

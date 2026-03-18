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

## Output

Returns a summary (`accessible`, `total`, `healthy`) and per-database status including:
- `name`, `id`, `accessible`, `title`, `archived`
- `error` message if not accessible

## Known Databases

| Name | ID |
|------|-----|
| Brand Database | `2fca9fc2...` |
| Creator Database | `2fca9fc2...` |
| Content Ideas Hub | `2fca9fc2...` |
| Outreach Pipeline | `2fea9fc2...` |
| 2026 Crypto Conferences | `7f457b0a...` |
| Dashboard | `2fba9fc2...` |

## Examples

```bash
# Run health check
ncl +health

# Table view
ncl +health --format table
```

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-list-dbs](../ncl-list-dbs/SKILL.md) — Discover all databases

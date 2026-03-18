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

## Output

Returns an array of databases with: `id`, `title`, `url`, `archived`, `last_edited`.

## Examples

```bash
# JSON output (default)
ncl +list-dbs

# Table output
ncl +list-dbs --format table
```

## Tips

- For raw Notion API output, use `ncl databases list` instead.
- Only databases shared with the integration are returned.

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-databases](../ncl-databases/SKILL.md) — Full database API access

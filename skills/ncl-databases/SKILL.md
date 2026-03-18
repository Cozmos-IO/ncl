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

## Methods

| Method | Description |
|--------|-------------|
| `get` | Retrieve database schema by ID |
| `create` | Create a new database |
| `update` | Update database title or properties |
| `query` | Query database rows with filter/sort |
| `list` | List all workspace databases |

## Examples

```bash
# List all databases
ncl databases list

# Query with filter
ncl databases query --id abc123 --filter '{"property":"Status","select":{"equals":"Active"}}'

# Query with sort and pagination
ncl databases query --id abc123 --sort '[{"property":"Created","direction":"descending"}]' --page-all

# Get database schema
ncl databases get --id abc123
```

## Tips

- Use `--page-all` for large databases to auto-paginate with NDJSON output.
- The `list` command uses Notion search (searches only pages/databases the integration has access to).
- Alias: `ncl db` works the same as `ncl databases`.

> [!CAUTION]
> `create` and `update` are **write** commands — confirm with user before executing.

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-query-db](../ncl-query-db/SKILL.md) — Quick database query helper
- [ncl-list-dbs](../ncl-list-dbs/SKILL.md) — Quick list all databases

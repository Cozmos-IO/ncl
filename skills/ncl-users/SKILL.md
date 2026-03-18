---
name: ncl-users
version: 1.0.0
description: "Notion Users: List users, get user details, and identify the bot."
metadata:
  openclaw:
    category: "productivity"
    requires:
      bins: ["ncl"]
    cliHelp: "ncl users --help"
---

# users

> **PREREQUISITE:** Read `../ncl-shared/SKILL.md` for auth, global flags, and security rules.

Manage Notion workspace users.

## Usage

```bash
ncl users list [--page-all]
ncl users get --id <USER_ID>
ncl users me
```

## Flags

| Flag | Required | Default | Description |
|------|----------|---------|-------------|
| `--id` | ✓ (get) | — | User ID |
| `--page-all` | — | — | Auto-paginate user list (NDJSON) |
| `--format` | — | `json` | Output format: `json`, `table`, `yaml`, `csv` |

## Methods

| Method | Description |
|--------|-------------|
| `list` | List all workspace users |
| `get` | Get a user by ID |
| `me` | Get the authenticated bot user |

## Examples

```bash
# Verify auth — who am I?
ncl users me

# List all workspace members
ncl users list

# List users as a table
ncl users list --format table

# Get a specific user by ID
ncl users get --id 042deefc-fa7e-4e35-990b-228c14fa3071
```

## Expected Output

`ncl users me` returns:

```json
{
  "object": "user",
  "id": "042deefc-...",
  "name": "Claudia",
  "type": "bot",
  "bot": {
    "owner": { "type": "workspace", "workspace": true },
    "workspace_name": "Cozmos's Space"
  }
}
```

## Tips

- `ncl users me` is the fastest way to verify your `NOTION_API_KEY` is valid.
- User objects have `type: "person"` or `type: "bot"`.
- Bot users include `workspace_name` and `workspace_id` in the response.

### Gotchas

- Only users who have been shared access with the integration are returned.
- User IDs are UUIDs — they work with or without hyphens.

## Recipes

### Verify auth and list workspace members

```bash
# 1. Confirm bot identity
ncl users me

# 2. List all workspace members
ncl users list

# 3. Get details for a specific member
ncl users get --id <user-id-from-step-2>
```

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-health](../ncl-health/SKILL.md) — Workspace health check

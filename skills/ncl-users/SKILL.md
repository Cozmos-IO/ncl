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

## Methods

| Method | Description |
|--------|-------------|
| `list` | List all workspace users |
| `get` | Get a user by ID |
| `me` | Get the authenticated bot user |

## Examples

```bash
# Who am I?
ncl users me

# List all workspace members
ncl users list
```

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth

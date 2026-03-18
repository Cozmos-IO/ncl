---
name: ncl-comments
version: 1.0.0
description: "Notion Comments: List, get, and create comments on pages."
metadata:
  openclaw:
    category: "productivity"
    requires:
      bins: ["ncl"]
    cliHelp: "ncl comments --help"
---

# comments

> **PREREQUISITE:** Read `../ncl-shared/SKILL.md` for auth, global flags, and security rules.

Manage Notion comments.

## Usage

```bash
ncl comments list --block-id <BLOCK_ID>
ncl comments get --id <COMMENT_ID>
ncl comments create --json '{"parent":{"page_id":"..."}, "rich_text":[{"type":"text","text":{"content":"Comment text"}}]}'
```

## Methods

| Method | Description |
|--------|-------------|
| `list` | List comments on a block or page |
| `get` | Get a comment by ID |
| `create` | Create a new comment |

## Examples

```bash
# List comments on a page
ncl comments list --block-id <page-id>

# Add a comment
ncl comments create --json '{"parent":{"page_id":"abc123"},"rich_text":[{"type":"text","text":{"content":"Looks good!"}}]}'
```

> [!CAUTION]
> `create` is a **write** command — confirm with user before executing.

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-pages](../ncl-pages/SKILL.md) — Page operations

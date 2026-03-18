---
name: ncl-blocks
version: 1.0.0
description: "Notion Blocks: Get, update, delete, and manage block children."
metadata:
  openclaw:
    category: "productivity"
    requires:
      bins: ["ncl"]
    cliHelp: "ncl blocks --help"
---

# blocks

> **PREREQUISITE:** Read `../ncl-shared/SKILL.md` for auth, global flags, and security rules.

Manage Notion blocks (content elements within pages).

## Usage

```bash
ncl blocks get --id <BLOCK_ID>
ncl blocks update --id <BLOCK_ID> --json '{...}'
ncl blocks delete --id <BLOCK_ID>
ncl blocks list-children --id <BLOCK_ID> [--page-all]
ncl blocks append-children --id <BLOCK_ID> --json '{"children":[...]}'
```

## Methods

| Method | Description |
|--------|-------------|
| `get` | Retrieve a block by ID |
| `update` | Update block content |
| `delete` | Delete a block |
| `list-children` | List child blocks of a page or block |
| `append-children` | Append new blocks as children |

## Examples

```bash
# List all blocks in a page
ncl blocks list-children --id <page-id> --page-all

# Append a paragraph
ncl blocks append-children --id <page-id> --json '{"children":[{"object":"block","type":"paragraph","paragraph":{"rich_text":[{"type":"text","text":{"content":"Hello world"}}]}}]}'
```

> [!CAUTION]
> `update`, `delete`, and `append-children` are **write** commands — confirm with user before executing.

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-pages](../ncl-pages/SKILL.md) — Page-level operations

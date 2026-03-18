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

## Flags

| Flag | Required | Default | Description |
|------|----------|---------|-------------|
| `--id` | ✓ | — | Block or page ID |
| `--json` | ✓ (update, append) | — | JSON payload for update or append |
| `--page-all` | — | — | Auto-paginate child blocks (NDJSON output) |
| `--format` | — | `json` | Output format: `json`, `table`, `yaml`, `csv` |
| `--dry-run` | — | — | Preview without calling the API |

## Examples

```bash
# List all blocks in a page
ncl blocks list-children --id <page-id> --page-all

# Append a paragraph
ncl blocks append-children --id <page-id> --json '{"children":[{"object":"block","type":"paragraph","paragraph":{"rich_text":[{"type":"text","text":{"content":"Hello world"}}]}}]}'

# Get a single block by ID
ncl blocks get --id <block-id>

# Pipe block list to jq to extract text content
ncl blocks list-children --id <page-id> --page-all | jq '.results[] | select(.type=="paragraph") | .paragraph.rich_text[0].plain_text'
```

## Expected Output

`ncl blocks get --id <block-id>` returns:

```json
{
  "object": "block",
  "id": "b1c2d3e4-...",
  "type": "paragraph",
  "paragraph": {
    "rich_text": [{ "type": "text", "text": { "content": "Hello world" } }]
  },
  "has_children": false,
  "archived": false
}
```

## Tips

- Use `list-children` on a page ID to get all content blocks.
- Nested blocks (e.g., toggle contents) require a second `list-children` call on the parent block.
- For reading/writing entire page content, prefer `ncl pages get-markdown` / `update-markdown`.

### Gotchas

- Block append is limited to **100 children** per API call.
- Notion API has a **2000-char limit** per `rich_text` element.
- Page IDs work with or without hyphens (`a1b2c3d4` or `a1b2c3d4-e5f6-...`).
- Archived pages still return blocks but with `"archived": true`.
- Deleting a block also deletes all its children — this is not reversible.

> [!CAUTION]
> `update`, `delete`, and `append-children` are **write** commands — use `--dry-run` to preview, then confirm with the user before executing.

## Recipes

### Read page blocks, modify one, update it

```bash
# 1. List all blocks in a page
ncl blocks list-children --id <page-id> --page-all

# 2. Get a specific block to see its current content
ncl blocks get --id <block-id-from-step-1>

# 3. Update the block with new content (dry-run first)
ncl blocks update --id <block-id> --json '{"paragraph":{"rich_text":[{"type":"text","text":{"content":"Updated text"}}]}}' --dry-run

# 4. Execute the update
ncl blocks update --id <block-id> --json '{"paragraph":{"rich_text":[{"type":"text","text":{"content":"Updated text"}}]}}'
```

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-pages](../ncl-pages/SKILL.md) — Page-level operations

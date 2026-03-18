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
ncl comments create --json '{"parent":{"page_id":"..."}, "rich_text":[...]}'
```

## Flags

| Flag | Required | Default | Description |
|------|----------|---------|-------------|
| `--block-id` | ✓ (list) | — | Block or page ID to list comments on |
| `--id` | ✓ (get) | — | Comment ID |
| `--json` | ✓ (create) | — | JSON body with parent and rich_text |
| `--page-all` | — | — | Auto-paginate (NDJSON output) |
| `--format` | — | `json` | Output format: `json`, `table`, `yaml`, `csv` |
| `--dry-run` | — | — | Preview without calling API |

## Examples

```bash
# List comments on a page
ncl comments list --block-id <page-id>

# Add a comment to a page
ncl comments create --json '{"parent":{"page_id":"abc123"},"rich_text":[{"type":"text","text":{"content":"Looks good!"}}]}'

# Preview a comment creation without sending
ncl comments create --json '{"parent":{"page_id":"abc123"},"rich_text":[{"type":"text","text":{"content":"Draft comment"}}]}' --dry-run

# List comments and extract text with jq
ncl comments list --block-id <page-id> | jq '.results[].rich_text[0].plain_text'
```

## Expected Output

`ncl comments list --block-id <page-id>` returns:

```json
{
  "object": "list",
  "results": [
    {
      "object": "comment",
      "id": "c1d2e3f4-...",
      "parent": { "type": "page_id", "page_id": "abc123" },
      "rich_text": [{ "type": "text", "text": { "content": "Looks good!" } }],
      "created_time": "2026-03-18T..."
    }
  ],
  "has_more": false
}
```

## Tips

- Comments are always attached to a page via `parent.page_id`.
- `rich_text` follows the same format as block content — supports bold, italic, links, etc.

### Gotchas

- Notion API has a **2000-char limit** per `rich_text` element.
- You cannot edit or delete comments via the API — only create and list.
- The `--block-id` flag accepts a page ID to list all page-level comments.

> [!CAUTION]
> `create` is a **write** command — use `--dry-run` to preview, then confirm with the user before executing.

## Recipes

### List comments on a page, then add a reply

```bash
# 1. List existing comments
ncl comments list --block-id <page-id>

# 2. Preview your comment
ncl comments create --json '{"parent":{"page_id":"<page-id>"},"rich_text":[{"type":"text","text":{"content":"Agreed, shipping this today."}}]}' --dry-run

# 3. Create the comment
ncl comments create --json '{"parent":{"page_id":"<page-id>"},"rich_text":[{"type":"text","text":{"content":"Agreed, shipping this today."}}]}'
```

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-pages](../ncl-pages/SKILL.md) — Page operations

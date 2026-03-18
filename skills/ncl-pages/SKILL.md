---
name: ncl-pages
version: 1.0.0
description: "Notion Pages: Get, create, update, trash, restore, move pages and convert to/from markdown."
metadata:
  openclaw:
    category: "productivity"
    requires:
      bins: ["ncl"]
    cliHelp: "ncl pages --help"
---

# pages

> **PREREQUISITE:** Read `../ncl-shared/SKILL.md` for auth, global flags, and security rules.

Manage Notion pages.

## Usage

```bash
ncl pages get --id <PAGE_ID>
ncl pages create --json '{"parent":{...}, "properties":{...}}'
ncl pages update --id <PAGE_ID> --json '{"properties":{...}}'
ncl pages trash --id <PAGE_ID>
ncl pages restore --id <PAGE_ID>
ncl pages move --id <PAGE_ID> --json '{"new_parent":{...}}'
ncl pages get-markdown --id <PAGE_ID> [--include-transcript]
ncl pages update-markdown --id <PAGE_ID> --json '{"type":"replace_content",...}'
ncl pages get-property --id <PAGE_ID> --property-id <PROP_ID>
```

## Flags

| Flag | Required | Default | Description |
|------|----------|---------|-------------|
| `--id` | ✓ (most) | — | Page ID |
| `--json` | ✓ (create, update, move, update-markdown) | — | JSON request body |
| `--property-id` | ✓ (get-property) | — | Property ID |
| `--include-transcript` | — | `false` | Include meeting transcripts in markdown |
| `--format` | — | `json` | Output format: `json`, `table`, `yaml`, `csv` |
| `--dry-run` | — | — | Preview without calling API |

## Methods

| Method | Description |
|--------|-------------|
| `get` | Retrieve a page by ID |
| `create` | Create a new page |
| `update` | Update page properties |
| `trash` | Move page to trash (`in_trash: true`) |
| `restore` | Restore page from trash |
| `move` | Move page to a new parent (dedicated endpoint) |
| `get-markdown` | Export page content as markdown (native API) |
| `get-markdown-blocks` | Export as markdown (legacy block-based) |
| `update-markdown` | Update page content via markdown (native API) |
| `update-markdown-blocks` | Replace content from markdown (legacy block-based) |
| `get-property` | Retrieve a single property value |

## Examples

```bash
# Get a page
ncl pages get --id abc123

# Create under a database
ncl pages create --json '{"parent":{"database_id":"def456"}, "properties":{"Name":{"title":[{"text":{"content":"New Page"}}]}}}'

# Export as markdown (native — supports colors, callouts, columns)
ncl pages get-markdown --id abc123

# Surgical find & replace in page content
ncl pages update-markdown --id abc123 --json '{"type":"update_content","update_content":{"content_updates":[{"old_str":"Draft","new_str":"Published"}]}}'

# Replace entire page content
ncl pages update-markdown --id abc123 --json '{"type":"replace_content","replace_content":{"new_str":"# Updated\n- Item 1\n- Item 2"}}'

# Trash a page (dry-run first)
ncl pages trash --id abc123 --dry-run
ncl pages trash --id abc123
```

## Expected Output

`ncl pages get --id <page-id>` returns:

```json
{
  "object": "page",
  "id": "abc123-...",
  "url": "https://www.notion.so/...",
  "properties": {
    "Name": { "title": [{ "plain_text": "My Page" }] }
  },
  "in_trash": false,
  "created_time": "2026-03-18T..."
}
```

`ncl pages get-markdown --id <page-id>` returns:

```json
{
  "object": "page_markdown",
  "id": "abc123-...",
  "markdown": "# Page Title\n\nContent here...",
  "truncated": false,
  "unknown_block_ids": []
}
```

## Tips

- `get-markdown` uses the native API endpoint — it supports Enhanced Markdown (colors, callouts, columns, mentions).
- `get-markdown-blocks` is the legacy fallback using block-level conversion.
- `update-markdown` with `update_content` does surgical edits (find & replace). Use `replace_content` for full page rewrites.
- For complex property structures when creating pages, use `ncl +create-page` helper for simpler syntax.

### Gotchas

- Property names are **case-sensitive** in JSON payloads.
- `trash` uses `in_trash: true` (not `archived: true` — that was removed in API v2026-03-11).
- Pages >~20,000 blocks return `truncated: true` from `get-markdown`.
- `move` uses a dedicated POST endpoint — only regular pages can be moved (not databases).
- `update-markdown` with `update_content`: `old_str` must match exactly once unless `replace_all_matches: true`.

> [!CAUTION]
> `create`, `update`, `trash`, `restore`, `move`, `update-markdown`, and `update-markdown-blocks` are **write** commands — use `--dry-run` to preview, then confirm with the user before executing.

## Recipes

### Get page as markdown, edit, push back

```bash
# 1. Export current content
ncl pages get-markdown --id <page-id>

# 2. Surgical edit — find & replace
ncl pages update-markdown --id <page-id> --json '{"type":"update_content","update_content":{"content_updates":[{"old_str":"TODO","new_str":"DONE"}]}}' --dry-run

# 3. Execute the edit
ncl pages update-markdown --id <page-id> --json '{"type":"update_content","update_content":{"content_updates":[{"old_str":"TODO","new_str":"DONE"}]}}'
```

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-create-page](../ncl-create-page/SKILL.md) — Quick page creation helper
- [ncl-blocks](../ncl-blocks/SKILL.md) — Block-level content operations

---
name: ncl-pages
version: 1.0.0
description: "Notion Pages: Get, create, update, trash, move pages and convert to/from markdown."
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
ncl pages create --json '{"parent":{"page_id":"..."}, "properties":{"title":[{"text":{"content":"Title"}}]}}'
ncl pages update --id <PAGE_ID> --json '{"properties":{...}}'
ncl pages trash --id <PAGE_ID>
ncl pages move --id <PAGE_ID> --json '{"new_parent":{"page_id":"..."}}'
ncl pages get-markdown --id <PAGE_ID>
ncl pages update-markdown --id <PAGE_ID> --json '{"markdown":"# Hello\nContent here"}'
ncl pages get-property --id <PAGE_ID> --property-id <PROP_ID>
```

## Methods

| Method | Description |
|--------|-------------|
| `get` | Retrieve a page by ID |
| `create` | Create a new page |
| `update` | Update page properties |
| `trash` | Archive a page |
| `move` | Move page to a new parent |
| `get-markdown` | Export page content as markdown |
| `update-markdown` | Replace page content from markdown |
| `get-property` | Retrieve a single property value |

## Examples

```bash
# Get a page
ncl pages get --id abc123

# Create under a database
ncl pages create --json '{"parent":{"database_id":"def456"}, "properties":{"Name":{"title":[{"text":{"content":"New Page"}}]}}}'

# Export as markdown
ncl pages get-markdown --id abc123

# Update content from markdown
ncl pages update-markdown --id abc123 --json '{"markdown":"# Updated\n- Item 1\n- Item 2"}'
```

> [!CAUTION]
> `create`, `update`, `trash`, `move`, and `update-markdown` are **write** commands — confirm with user before executing.

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-create-page](../ncl-create-page/SKILL.md) — Quick page creation helper
- [ncl-blocks](../ncl-blocks/SKILL.md) — Block-level content operations

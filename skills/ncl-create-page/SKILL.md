---
name: ncl-create-page
version: 1.0.0
description: "Notion: Quick page creation with title and optional markdown body."
metadata:
  openclaw:
    category: "productivity"
    requires:
      bins: ["ncl"]
    cliHelp: "ncl +create-page --help"
---

# +create-page

> **PREREQUISITE:** Read `../ncl-shared/SKILL.md` for auth, global flags, and security rules.

Create a page with a title and optional markdown body.

## Usage

```bash
ncl +create-page --parent <ID> --title "Page Title" [--body "# Markdown content"]
```

## Flags

| Flag | Required | Default | Description |
|------|----------|---------|-------------|
| `--parent` | ✓ | — | Parent page or database ID |
| `--title` | ✓ | — | Page title |
| `--body` | — | — | Page body as markdown |
| `--db` | — | — | Set if parent is a database |
| `--dry-run` | — | — | Preview without creating |
| `--format` | — | `json` | Output format |

## Examples

```bash
# Simple page under another page
ncl +create-page --parent abc123 --title "Meeting Notes"

# Page with markdown body
ncl +create-page --parent abc123 --title "Project Plan" --body "# Overview\n- Task 1\n- Task 2\n## Timeline\nQ2 2026"

# Page in a database
ncl +create-page --parent db456 --title "New Entry" --db

# Preview without creating
ncl +create-page --parent abc123 --title "Draft" --body "# Test" --dry-run
```

## Expected Output

```json
{
  "object": "page",
  "id": "new-page-id-...",
  "url": "https://www.notion.so/...",
  "parent": { "type": "page_id", "page_id": "abc123" },
  "properties": { "title": [{ "plain_text": "Meeting Notes" }] },
  "created_time": "2026-03-18T..."
}
```

## Tips

- Markdown supports: headings (h1-h3), bullet lists, numbered lists, dividers, paragraphs.
- For complex properties (select, date, relation), use `ncl pages create --json` instead.
- Content is appended in chunks of 100 blocks (Notion API limit).

### Gotchas

- When using `--db`, the title property is set as `Name` (the common default). If your database uses a different title property name, use `ncl pages create --json` instead.
- Markdown tables and images are **not supported** in the block-based converter. Use the native `ncl pages update-markdown` for those.
- Notion API has a **2000-char limit** per `rich_text` element. Long paragraphs may need to be split.

> [!CAUTION]
> This is a **write** command — use `--dry-run` to preview, then confirm with the user before executing.

## Recipes

### Create page, then verify it exists

```bash
# 1. Create the page
ncl +create-page --parent abc123 --title "Sprint Review" --body "# Sprint 42\n- Shipped NCL\n- 11 skill files"

# 2. Verify it appears in search
ncl +search --query "Sprint Review" --type page

# 3. Get the full content back as markdown
ncl pages get-markdown --id <new-page-id>
```

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-pages](../ncl-pages/SKILL.md) — Full page API access

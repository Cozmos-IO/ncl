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

## Examples

```bash
# Simple page under another page
ncl +create-page --parent abc123 --title "Meeting Notes"

# Page with markdown body
ncl +create-page --parent abc123 --title "Project Plan" --body "# Overview\n- Task 1\n- Task 2\n## Timeline\nQ2 2026"

# Page in a database
ncl +create-page --parent db456 --title "New Entry" --db
```

## Tips

- Markdown supports: headings (h1-h3), bullet lists, numbered lists, dividers, paragraphs.
- For complex properties (select, date, relation), use `ncl pages create --json` instead.
- Content is appended in chunks of 100 blocks (Notion API limit).

> [!CAUTION]
> This is a **write** command — confirm with the user before executing.

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-pages](../ncl-pages/SKILL.md) — Full page API access

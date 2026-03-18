# ncl — Notion CLI

Structured CLI access to the Notion API, built for [OpenClaw](https://github.com/ClaudiaCozmos) agents.

## Install

```bash
git clone https://github.com/ClaudiaCozmos/ncl.git
cd ncl && npm install && npm link
export NOTION_API_KEY=ntn_...  # add to shell profile
```

## Quick Start

```bash
ncl users me                          # verify auth
ncl +list-dbs                         # list all databases
ncl +search --query "meeting" --type page  # find pages
ncl pages get-markdown --id <PAGE_ID>      # export as markdown
```

## Command Reference

### Resources

| Command | Methods |
|---------|---------|
| `ncl pages` | get, create, update, trash, restore, move, get-markdown, get-markdown-blocks, update-markdown, update-markdown-blocks, get-property |
| `ncl databases` | get, create, update, query, list |
| `ncl blocks` | get, update, delete, list-children, append-children |
| `ncl search` | search (with JSON filter/sort) |
| `ncl users` | list, get, me |
| `ncl comments` | list, get, create |
| `ncl file-uploads` | create, send, complete, list, get |
| `ncl data-sources` | create, get, update, query, templates |

### Helpers

| Command | Description |
|---------|-------------|
| `ncl +search` | Quick search by query and type |
| `ncl +create-page` | Create page with title + markdown body |
| `ncl +query-db <ID>` | Query database with filter/sort/limit |
| `ncl +list-dbs` | List all workspace databases |
| `ncl +health` | Check known database accessibility |

### Global Flags

| Flag | Default | Description |
|------|---------|-------------|
| `--format` | `json` | Output: json, table, yaml, csv |
| `--dry-run` | — | Preview without API call |
| `--page-all` | — | Auto-paginate (NDJSON) |
| `--page-limit` | `10` | Max pages |
| `--page-delay` | `334` | Delay between pages (ms) |

## Recipes

### Export all pages from a database as markdown

```bash
# 1. List databases to find the target
ncl +list-dbs

# 2. Query all rows
ncl +query-db <DB_ID> --limit 50

# 3. Export each page as markdown
for id in $(ncl +query-db <DB_ID> | jq -r '.results[].id'); do
  ncl pages get-markdown --id "$id" | jq -r '.markdown' > "${id}.md"
done
```

### Create a page with markdown content

```bash
ncl +create-page --parent <PAGE_ID> --title "Sprint Review" \
  --body "# Sprint 42 Review\n## Highlights\n- Shipped NCL CLI\n- 11 skill files\n## Action Items\n1. Write tests\n2. Add recipes"
```

### Surgical markdown edit (find & replace)

```bash
ncl pages update-markdown --id <PAGE_ID> --json '{
  "type": "update_content",
  "update_content": {
    "content_updates": [{"old_str": "Draft", "new_str": "Published"}]
  }
}'
```

### Upload a file and attach to a page

```bash
# 1. Create upload
ncl file-uploads create --filename report.pdf --content-type application/pdf

# 2. Send file data
ncl file-uploads send --id <UPLOAD_ID> --file ./report.pdf

# 3. Reference in a page block
ncl blocks append-children --id <PAGE_ID> --json '{"children":[{"object":"block","type":"file","file":{"type":"file","file":{"url":"<FILE_URL>"}}}]}'
```

## Architecture

```
bin/ncl.js                    # Commander entry point
src/
  client.js                   # Notion SDK + token-bucket rate limiter (3/sec)
  output.js                   # JSON/table/yaml/csv formatting
  pagination.js               # Cursor-based auto-pagination
  resources/                  # One file per Notion resource
  helpers/                    # High-level helper commands (+prefix)
  utils/                      # Markdown conversion, property builders
skills/                       # SKILL.md files for agent discovery
```

## API Version

Uses Notion API `2026-03-11` with `@notionhq/client` SDK. Includes native markdown endpoints, file uploads, data sources, and the dedicated move-page endpoint.

## License

MIT

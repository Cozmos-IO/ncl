---
name: ncl-recipes
version: 1.0.0
description: "Notion CLI: Multi-step workflow recipes for common tasks."
metadata:
  openclaw:
    category: "productivity"
    requires:
      bins: ["ncl"]
    cliHelp: "ncl --help"
---

# ncl Recipes

> **PREREQUISITE:** Read `../ncl-shared/SKILL.md` for auth, global flags, and security rules.

Multi-step workflows combining ncl commands for common Notion tasks.

---

## 1. Export all pages from a database as markdown

**Goal:** Download every row in a database as individual markdown files.

```bash
# 1. Find the database
ncl +list-dbs | jq '.databases[] | {id, title}'

# 2. Query all rows
ncl +query-db <DB_ID> --limit 500

# 3. Export each page
for id in $(ncl +query-db <DB_ID> --limit 500 | jq -r '.results[].id'); do
  ncl pages get-markdown --id "$id" | jq -r '.markdown' > "${id}.md"
  echo "Exported $id"
done
```

**Verify:** Check that `.md` files were created with content.

---

## 2. Duplicate a page with content

**Goal:** Copy a page's content to a new page under a different parent.

```bash
# 1. Get the source page content
ncl pages get-markdown --id <SOURCE_PAGE_ID>

# 2. Create the new page
ncl +create-page --parent <NEW_PARENT_ID> --title "Copy of Original"

# 3. Push the content to the new page
MARKDOWN=$(ncl pages get-markdown --id <SOURCE_PAGE_ID> | jq -r '.markdown')
ncl pages update-markdown --id <NEW_PAGE_ID> --json "{\"type\":\"replace_content\",\"replace_content\":{\"new_str\":$(echo "$MARKDOWN" | jq -Rs .)}}"
```

**Verify:** `ncl pages get-markdown --id <NEW_PAGE_ID>` shows the copied content.

---

## 3. Bulk update database rows matching a filter

**Goal:** Update a property on all rows matching a condition.

```bash
# 1. Query rows matching the filter
ncl +query-db <DB_ID> --filter '{"property":"Status","select":{"equals":"In Progress"}}'

# 2. Update each matching row (dry-run first)
for id in $(ncl +query-db <DB_ID> --filter '{"property":"Status","select":{"equals":"In Progress"}}' | jq -r '.results[].id'); do
  ncl pages update --id "$id" --json '{"properties":{"Status":{"select":{"name":"Done"}}}}' --dry-run
done

# 3. Execute updates
for id in $(ncl +query-db <DB_ID> --filter '{"property":"Status","select":{"equals":"In Progress"}}' | jq -r '.results[].id'); do
  ncl pages update --id "$id" --json '{"properties":{"Status":{"select":{"name":"Done"}}}}'
  echo "Updated $id"
done
```

**Verify:** `ncl +query-db <DB_ID> --filter '{"property":"Status","select":{"equals":"Done"}}'` shows the updated rows.

---

## 4. Create a meeting notes template page

**Goal:** Create a structured meeting notes page with sections.

```bash
ncl +create-page --parent <PAGE_ID> --title "Team Sync — $(date +%Y-%m-%d)" \
  --body "# Team Sync — $(date +%Y-%m-%d)

## Attendees
-

## Agenda
1.

## Discussion Notes


## Action Items
- [ ]

## Next Steps

---
*Created by ncl CLI*"
```

**Verify:** `ncl +search --query "Team Sync" --type page` shows the new page.

---

## 5. Upload a file and reference in a page

**Goal:** Upload a file to Notion and link it in a page.

```bash
# 1. Create the file upload
ncl file-uploads create --filename report.pdf --content-type application/pdf

# 2. Send the file data
ncl file-uploads send --id <FILE_UPLOAD_ID> --file ./report.pdf

# 3. Verify upload status
ncl file-uploads get --id <FILE_UPLOAD_ID>
```

**Verify:** `ncl file-uploads get --id <ID>` shows `"status": "uploaded"`.

---

## 6. Full workspace health audit

**Goal:** Comprehensive check of workspace accessibility and content.

```bash
# 1. Verify auth
ncl users me

# 2. Check known databases
ncl +health

# 3. List all databases (may have new ones not in health check)
ncl +list-dbs

# 4. Compare health check databases with full list
ncl +health | jq '.results[].name'
ncl +list-dbs | jq '.databases[].title'

# 5. Spot-check a database query
ncl +query-db <DB_ID> --limit 3
```

---

## 7. Find and investigate duplicate pages

**Goal:** Search for pages with similar names and compare them.

```bash
# 1. Search for pages by name
ncl +search --query "Sprint Review" --type page

# 2. Compare creation dates
ncl +search --query "Sprint Review" --type page | jq '.results[] | {id, title, last_edited}'

# 3. Get markdown for each to compare content
ncl pages get-markdown --id <PAGE_ID_1>
ncl pages get-markdown --id <PAGE_ID_2>

# 4. Trash the duplicate (dry-run first)
ncl pages trash --id <DUPLICATE_ID> --dry-run
ncl pages trash --id <DUPLICATE_ID>
```

---

## 8. Move pages between databases

**Goal:** Move a page from one database to another.

```bash
# 1. Find the page
ncl +search --query "Target Page" --type page

# 2. Preview the move
ncl pages move --id <PAGE_ID> --json '{"new_parent":{"type":"data_source_id","data_source_id":"<NEW_DB_ID>"}}' --dry-run

# 3. Execute the move
ncl pages move --id <PAGE_ID> --json '{"new_parent":{"type":"data_source_id","data_source_id":"<NEW_DB_ID>"}}'

# 4. Verify
ncl pages get --id <PAGE_ID> | jq '.parent'
```

---

## 9. Archive pages older than N days

**Goal:** Trash all pages in a database that haven't been edited recently.

```bash
# 1. Query for old pages (sorted oldest first)
ncl +query-db <DB_ID> --sort '[{"timestamp":"last_edited_time","direction":"ascending"}]' --limit 20

# 2. Review which pages would be archived
ncl +query-db <DB_ID> --sort '[{"timestamp":"last_edited_time","direction":"ascending"}]' --limit 20 | jq '.results[] | {id, last_edited: .last_edited_time, title: .properties.Name.title[0].plain_text}'

# 3. Trash them (dry-run first)
for id in $(ncl +query-db <DB_ID> ... | jq -r '.results[].id'); do
  ncl pages trash --id "$id" --dry-run
done
```

> [!CAUTION]
> Always dry-run bulk trash operations first. Trashed pages can be restored with `ncl pages restore --id <ID>`.

---

## 10. Generate a report from a database query

**Goal:** Query a database and format results as a readable report.

```bash
# 1. Query the database
ncl +query-db <DB_ID> --filter '{"property":"Status","select":{"equals":"Active"}}' --sort '[{"property":"Priority","direction":"ascending"}]'

# 2. Format as CSV for spreadsheet import
ncl +query-db <DB_ID> --format csv > report.csv

# 3. Or create a summary page from the results
RESULTS=$(ncl +query-db <DB_ID> --limit 10 | jq -r '.results[] | "- \(.properties.Name.title[0].plain_text // "Untitled"): \(.properties.Status.select.name // "N/A")"')
ncl +create-page --parent <PAGE_ID> --title "Status Report — $(date +%Y-%m-%d)" --body "# Active Items\n\n$RESULTS"
```

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-pages](../ncl-pages/SKILL.md) — Page operations
- [ncl-databases](../ncl-databases/SKILL.md) — Database operations
- [ncl-query-db](../ncl-query-db/SKILL.md) — Quick database queries

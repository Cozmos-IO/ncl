# NCL CLI — Notion API Gap Research

> Generated 2026-03-18. Based on Notion API version `2026-03-11`.

## Current Coverage

The NCL CLI (`@notionhq/client` v2.3.0, API default `2022-06-28`) covers:

| Resource | Commands |
|----------|----------|
| pages | get, create, update, trash, move, get-markdown, update-markdown, get-property |
| databases | get, create, update, query, list |
| blocks | get, update, delete, children-list, children-append |
| search | search |
| users | get, list, me |
| comments | create, list |

**Key gap**: The installed SDK (v2.3.0) predates the `2026-03-11` API version. It has **no built-in methods** for File Uploads, Data Sources, Native Markdown, or the dedicated Move Page endpoint. All new endpoints require either upgrading the SDK or using `client.request()` directly.

---

## 1. File Uploads (5 endpoints)

All file upload endpoints require `Notion-Version: 2026-03-11`.

### 1.1 Create File Upload

| Field | Value |
|-------|-------|
| **Method** | `POST` |
| **Path** | `/v1/file_uploads` |
| **SDK method** | `notion.fileUploads.create()` (requires SDK upgrade) |

**Parameters (body):**

| Param | Type | Required | Notes |
|-------|------|----------|-------|
| `mode` | string enum | No | `single_part` (default), `multi_part`, `external_url` |
| `filename` | string | Conditional | Required for `multi_part`; max 900 bytes including extension |
| `content_type` | string | No | MIME type; recommended for multi-part |
| `number_of_parts` | integer | Conditional | Required when `mode=multi_part`; range 1-10,000 |
| `external_url` | string | Conditional | Required when `mode=external_url`; must be HTTPS |

**Request example:**
```json
{
  "mode": "single_part",
  "filename": "document.pdf",
  "content_type": "application/pdf"
}
```

**Response shape:**
```json
{
  "object": "file_upload",
  "id": "uuid",
  "status": "pending",
  "filename": "document.pdf",
  "content_type": "application/pdf",
  "content_length": null,
  "upload_url": "https://...",
  "complete_url": "https://...",
  "expiry_time": "ISO-8601",
  "number_of_parts": { "total": 1, "sent": 0 },
  "created_time": "ISO-8601",
  "created_by": { "id": "uuid", "type": "person" },
  "last_edited_time": "ISO-8601",
  "in_trash": false
}
```

**CLI implementation notes:**
- Command: `ncl file-uploads create --mode single_part --filename doc.pdf --content-type application/pdf`
- For `external_url` mode, accept `--url` flag
- For `multi_part` mode, accept `--parts <n>` flag
- Alternatively accept `--json` for full body control

---

### 1.2 Send File Upload (upload binary)

| Field | Value |
|-------|-------|
| **Method** | `POST` |
| **Path** | `/v1/file_uploads/{file_upload_id}/send` |
| **SDK method** | `notion.fileUploads.send()` (requires SDK upgrade) |

**Parameters:**

| Param | Location | Type | Required | Notes |
|-------|----------|------|----------|-------|
| `file_upload_id` | path | string (UUID) | Yes | From create response |
| `file` | body (multipart/form-data) | binary | Yes | Raw file contents |
| `part_number` | body (multipart/form-data) | string | No | Integer 1-1,000 for multi-part uploads |

**Response:** Same file upload object shape as create, with updated `number_of_parts.sent`.

**CLI implementation notes:**
- Command: `ncl file-uploads send --id <uuid> --file ./path/to/file.pdf [--part 1]`
- Must use `multipart/form-data` content type — cannot use standard JSON body
- Need to use `node:fs` to read file from disk and `FormData` to construct request
- Multi-part uploads can be sent concurrently and out-of-order
- Cannot use `client.request()` directly; need raw fetch with form data

---

### 1.3 Complete File Upload

| Field | Value |
|-------|-------|
| **Method** | `POST` |
| **Path** | `/v1/file_uploads/{file_upload_id}/complete` |
| **SDK method** | `notion.fileUploads.complete({ file_upload_id })` (requires SDK upgrade) |

**Parameters:**

| Param | Location | Type | Required |
|-------|----------|------|----------|
| `file_upload_id` | path | string (UUID) | Yes |

**Request body:** None.

**Response shape:** Same file upload object with `status` updated (e.g., `"uploaded"`), plus `file_import_result` field.

**CLI implementation notes:**
- Command: `ncl file-uploads complete --id <uuid>`
- Simple endpoint; only needed for multi-part uploads
- Single-part uploads auto-complete on send

---

### 1.4 List File Uploads

| Field | Value |
|-------|-------|
| **Method** | `GET` |
| **Path** | `/v1/file_uploads` |
| **SDK method** | `notion.fileUploads.list()` (requires SDK upgrade) |

**Parameters (query):**

| Param | Type | Required | Notes |
|-------|------|----------|-------|
| `status` | string enum | No | `pending`, `uploaded`, `expired`, `failed` |
| `start_cursor` | string | No | Pagination cursor |
| `page_size` | integer | No | 1-100 |

**Response shape:**
```json
{
  "object": "list",
  "type": "file_upload",
  "results": [ { "object": "file_upload", ... } ],
  "has_more": true,
  "next_cursor": "uuid-or-null"
}
```

**CLI implementation notes:**
- Command: `ncl file-uploads list [--status uploaded] [--page-size 10]`
- Use existing pagination helper from `pagination.js`

---

### 1.5 Retrieve File Upload

| Field | Value |
|-------|-------|
| **Method** | `GET` |
| **Path** | `/v1/file_uploads/{file_upload_id}` |
| **SDK method** | `notion.fileUploads.retrieve({ file_upload_id })` (requires SDK upgrade) |

**Parameters:**

| Param | Location | Type | Required |
|-------|----------|------|----------|
| `file_upload_id` | path | string (UUID) | Yes |

**Response:** Full file upload object (same shape as create response, plus `file_import_result`).

**CLI implementation notes:**
- Command: `ncl file-uploads get --id <uuid>`
- Straightforward GET; use `client.request()` if SDK not upgraded

---

## 2. Data Sources (5 endpoints)

Data Sources are a newer abstraction over databases. All require `Notion-Version: 2026-03-11`.

### 2.1 Create Data Source

| Field | Value |
|-------|-------|
| **Method** | `POST` |
| **Path** | `/v1/data_sources` |
| **SDK method** | None in v2.3.0; use `client.request()` |

**Parameters (body):**

| Param | Type | Required | Notes |
|-------|------|----------|-------|
| `parent` | object | Yes | `{ database_id: "uuid" }` |
| `properties` | object | Yes | Property schema (same structure as database properties) |
| `title` | rich_text[] | No | Max 100 items |
| `icon` | object | No | Emoji, file, external, or custom emoji |

**Request example:**
```json
{
  "parent": { "database_id": "a1b2c3d4-..." },
  "title": [{ "type": "text", "text": { "content": "My Data Source" } }],
  "properties": {
    "Name": { "type": "title", "title": {} },
    "Status": { "type": "select", "select": { "options": [{ "name": "Done", "color": "green" }] } }
  }
}
```

**Response shape:**
```json
{
  "object": "data_source",
  "id": "uuid",
  "title": [...],
  "properties": { ... },
  "parent": { "type": "database_id", "database_id": "..." },
  "is_inline": false,
  "in_trash": false,
  "created_time": "ISO-8601",
  "last_edited_time": "ISO-8601",
  "url": "https://notion.so/..."
}
```

**Gotchas:**
- A standard "table" view is auto-created alongside the data source
- View management is NOT available via API (UI only)

**CLI implementation notes:**
- Command: `ncl data-sources create --json '<body>'`
- Use `client.request({ path: "/v1/data_sources", method: "post", body })` until SDK upgrade

---

### 2.2 Query Data Source

| Field | Value |
|-------|-------|
| **Method** | `POST` |
| **Path** | `/v1/data_sources/{data_source_id}/query` |
| **SDK method** | None in v2.3.0; use `client.request()` |

**Parameters:**

| Param | Location | Type | Required | Notes |
|-------|----------|------|----------|-------|
| `data_source_id` | path | string (UUID) | Yes | |
| `filter_properties` | query | string[] | No | Filter returned properties by name/ID |
| `filter` | body | object | No | Compound `and`/`or` filters; same syntax as database query |
| `sorts` | body | array | No | `[{ property, direction }]` or timestamp sorts |
| `start_cursor` | body | string | No | Pagination cursor |
| `page_size` | body | integer | No | 1-100 |
| `in_trash` | body | boolean | No | Include trashed items |
| `result_type` | body | string | No | `"page"` or `"data_source"` (wikis only) |

**Request example:**
```json
{
  "filter": {
    "property": "Status",
    "select": { "equals": "Done" }
  },
  "sorts": [{ "property": "Created", "direction": "descending" }],
  "page_size": 50
}
```

**Response shape:** Standard paginated list of page objects (same as database query).

**Gotchas:**
- Formula/Rollup with 50+ relation references may not evaluate completely
- 503 responses include `retry_guidance` in `additional_data`
- Use `filter_properties` to reduce response size for large schemas
- Results are unordered without explicit sorts

**CLI implementation notes:**
- Command: `ncl data-sources query --id <uuid> --json '<filter/sort body>' [--page-size 50]`
- Reuse existing pagination and filter patterns from `databases.js`

---

### 2.3 Retrieve Data Source

| Field | Value |
|-------|-------|
| **Method** | `GET` |
| **Path** | `/v1/data_sources/{data_source_id}` |
| **SDK method** | None in v2.3.0; use `client.request()` |

**Parameters:**

| Param | Location | Type | Required |
|-------|----------|------|----------|
| `data_source_id` | path | string (UUID) | Yes |

**Response:** Full data source object or partial (properties-only) depending on permissions.

**Gotchas:**
- Linked data sources NOT supported via API; must use original source database
- Related databases must be shared with the integration

**CLI implementation notes:**
- Command: `ncl data-sources get --id <uuid>`

---

### 2.4 Update Data Source

| Field | Value |
|-------|-------|
| **Method** | `PATCH` |
| **Path** | `/v1/data_sources/{data_source_id}` |
| **SDK method** | None in v2.3.0; use `client.request()` |

**Parameters (body, all optional):**

| Param | Type | Notes |
|-------|------|-------|
| `title` | rich_text[] | Max 100 items |
| `icon` | object or null | Emoji, file, external, custom emoji |
| `properties` | object | Set property value to `null` to remove it |
| `in_trash` | boolean | Move to/from trash |
| `parent` | object | Move to different database via `{ database_id }` |

**Request example:**
```json
{
  "title": [{ "type": "text", "text": { "content": "Renamed Source" } }],
  "properties": {
    "Old Column": null,
    "New Column": { "type": "checkbox", "checkbox": {} }
  }
}
```

**Gotchas:**
- 50KB max schema size
- Cannot update `formula`, `status`, synced content, or `place` property types
- Cannot update rows (use `PATCH /v1/pages/{page_id}` instead)
- Property type conversions may cause data loss
- Moving data sources creates linked views in original database

**CLI implementation notes:**
- Command: `ncl data-sources update --id <uuid> --json '<body>'`

---

### 2.5 List Data Source Templates

| Field | Value |
|-------|-------|
| **Method** | `GET` |
| **Path** | `/v1/data_sources/{data_source_id}/templates` |
| **SDK method** | None in v2.3.0; use `client.request()` |

**Parameters (query):**

| Param | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | string | No | Case-insensitive substring filter |
| `start_cursor` | string | No | Pagination cursor |
| `page_size` | integer | No | 1-100 |

**Response shape:**
```json
{
  "templates": [
    { "id": "uuid", "name": "Template Name", "is_default": true }
  ],
  "has_more": false,
  "next_cursor": null
}
```

**Gotchas:**
- Templates are valid Notion pages, retrievable via `GET /v1/pages/{id}`
- Bot must have access to the parent database

**CLI implementation notes:**
- Command: `ncl data-sources templates --id <uuid> [--name "filter"]`

---

## 3. Native Markdown (2 endpoints)

These replace the current CLI's manual block-to-markdown conversion with server-side rendering. Require `Notion-Version: 2026-03-11`.

### 3.1 Retrieve Page as Markdown

| Field | Value |
|-------|-------|
| **Method** | `GET` |
| **Path** | `/v1/pages/{page_id}/markdown` |
| **SDK method** | None in v2.3.0; use `client.request()` |

**Parameters:**

| Param | Location | Type | Required | Notes |
|-------|----------|------|----------|-------|
| `page_id` | path | string (UUID) | Yes | Also accepts non-navigable block IDs |
| `include_transcript` | query | boolean | No | Include meeting note transcripts; default false |

**Response shape:**
```json
{
  "object": "page_markdown",
  "id": "uuid",
  "markdown": "# Page Title\n\nContent...",
  "truncated": false,
  "unknown_block_ids": []
}
```

**Gotchas:**
- Pages >~20,000 blocks are truncated (`truncated: true`)
- `unknown_block_ids` contains IDs of blocks that couldn't load (permissions, unsupported types)
- Unknown blocks appear as `<unknown url="..." alt="..."/>` tags in the markdown
- Re-fetch unknown block IDs individually; handle `object_not_found` gracefully
- Bookmarks, embeds, link previews have no markdown equivalent
- Uses Notion's **Enhanced Markdown** format (see section 8)

**CLI implementation notes:**
- Command: `ncl pages get-markdown-native --id <uuid> [--include-transcript]`
- This should **replace** the current `pages get-markdown` which manually converts blocks
- The native endpoint returns far richer markdown (colors, callouts, columns, mentions)
- Handle truncation by recursively fetching `unknown_block_ids`

---

### 3.2 Update Page Markdown

| Field | Value |
|-------|-------|
| **Method** | `PATCH` |
| **Path** | `/v1/pages/{page_id}/markdown` |
| **SDK method** | None in v2.3.0; use `client.request()` |

**Parameters (body):**

Four operation types (use one per request):

#### `update_content` (recommended)
```json
{
  "type": "update_content",
  "update_content": {
    "content_updates": [
      {
        "old_str": "text to find",
        "new_str": "replacement text",
        "replace_all_matches": false
      }
    ],
    "allow_deleting_content": false
  }
}
```

#### `replace_content` (recommended)
```json
{
  "type": "replace_content",
  "replace_content": {
    "new_str": "# Complete new content\n\nReplaces entire page.",
    "allow_deleting_content": false
  }
}
```

#### `insert_content` (deprecated)
```json
{
  "type": "insert_content",
  "insert_content": {
    "content": "## New Section\n\nInserted text.",
    "after": "start text...end text"
  }
}
```

#### `replace_content_range` (deprecated)
```json
{
  "type": "replace_content_range",
  "replace_content_range": {
    "content": "## Updated Section",
    "content_range": "start text...end text",
    "allow_deleting_content": false
  }
}
```

**Response:** Same `page_markdown` object with full updated content.

**Gotchas:**
- Max 100 `content_updates` per request
- `old_str` must match exactly once unless `replace_all_matches: true`
- Synced pages cannot be updated (returns 409)
- Child pages/databases are protected; set `allow_deleting_content: true` to override
- Use `\n` for newlines in JSON strings

**CLI implementation notes:**
- Command: `ncl pages update-markdown-native --id <uuid> --json '<body>'`
- Also add convenience flags: `--replace "old" --with "new"` for simple find/replace
- This should **replace** the current `pages update-markdown` which deletes all blocks then re-appends
- The native endpoint supports surgical edits without destroying and rebuilding content

---

## 4. Page Operations — Dedicated Endpoints

### 4.1 Move Page (dedicated endpoint)

| Field | Value |
|-------|-------|
| **Method** | `POST` |
| **Path** | `/v1/pages/{page_id}/move` |
| **SDK method** | None in v2.3.0; use `client.request()` |

**Parameters:**

| Param | Location | Type | Required | Notes |
|-------|----------|------|----------|-------|
| `page_id` | path | string (UUID) | Yes | Must be a regular page, NOT a database |
| `parent` | body | object | Yes | New parent location |

**Parent formats (mutually exclusive):**

```json
// Move under a page
{ "parent": { "type": "page_id", "page_id": "<uuid>" } }

// Move into a data source (database)
{ "parent": { "type": "data_source_id", "data_source_id": "<uuid>" } }
```

**Response:** Page object with updated parent.

**Gotchas:**
- This is a **distinct** `POST` endpoint, separate from `PATCH /v1/pages/{page_id}`
- Only regular pages can be moved; databases cannot
- Bot must have edit access to the new parent
- For databases with multiple data sources, use `data_source_id` not `database_id`

**CLI implementation notes:**
- The current `ncl pages move` uses `pages.update({ parent })` which is the old API
- Should be updated to use the dedicated `POST /v1/pages/{page_id}/move` endpoint
- Command: `ncl pages move --id <uuid> --parent-page <uuid>` or `--parent-datasource <uuid>`

---

### 4.2 Trash Page (not a separate endpoint)

| Field | Value |
|-------|-------|
| **Method** | `PATCH` |
| **Path** | `/v1/pages/{page_id}` (same as update) |
| **SDK method** | `notion.pages.update({ page_id, in_trash: true })` |

**Breaking change in `2026-03-11`:** The `archived` parameter was **removed** and replaced with `in_trash`.

**Parameters (body):**

| Param | Type | Required | Notes |
|-------|------|----------|-------|
| `in_trash` | boolean | Yes | `true` to trash, `false` to restore |

**Gotchas:**
- The API does NOT support permanent deletion
- The current CLI uses `archived: true` which will break when upgrading to API version `2026-03-11`

**CLI implementation notes:**
- Current `ncl pages trash` uses `{ archived: true }` -- must migrate to `{ in_trash: true }`
- Add `ncl pages restore --id <uuid>` using `{ in_trash: false }`

---

## 5. Webhooks

Webhooks are **not managed via REST API endpoints**. They are configured through the Notion integration UI.

**What the API provides:**

- Event delivery via HTTP POST to your webhook URL
- Verification via `X-Notion-Signature` header (HMAC-SHA256, format: `sha256={hexdigest}`)
- One-time `verification_token` delivery on setup

**Supported event types:**
- `page.content_updated`
- `comment.created`
- `data_source.schema_updated` (API version 2025-09-03+)
- `database.schema_updated` (deprecated)
- `page.locked`

**CLI implementation notes:**
- No CRUD endpoints to implement
- Could add a `ncl webhooks verify` utility command that validates HMAC signatures
- Could add a `ncl webhooks listen` command that spins up a local server for development

---

## 6. OAuth / Tokens (3 endpoints)

These are for public integrations doing OAuth. The installed SDK (v2.3.0) already has `notion.oauth.token()`, `notion.oauth.introspect()`, and `notion.oauth.revoke()`.

### 6.1 Create Token

| Field | Value |
|-------|-------|
| **Method** | `POST` |
| **Path** | `/v1/oauth/token` |
| **SDK method** | `notion.oauth.token({ client_id, client_secret, grant_type, code, ... })` |

**Auth:** Basic authentication (client_id:client_secret), NOT bearer token.

**Parameters (body):**

| Param | Type | Required | Notes |
|-------|------|----------|-------|
| `grant_type` | string | Yes | `"authorization_code"` or `"refresh_token"` |
| `code` | string | Conditional | Required for `authorization_code` grant |
| `redirect_uri` | string | Conditional | Required if multiple redirect URIs configured |
| `refresh_token` | string | Conditional | Required for `refresh_token` grant |
| `external_account` | object | No | `{ key, name }` for linking external accounts |

**Response shape:**
```json
{
  "access_token": "string",
  "token_type": "bearer",
  "refresh_token": "string or null",
  "bot_id": "uuid",
  "workspace_id": "uuid",
  "workspace_name": "string or null",
  "workspace_icon": "string or null",
  "owner": { "type": "user|workspace", "user": { ... } },
  "duplicated_template_id": "uuid or null",
  "request_id": "uuid"
}
```

### 6.2 Introspect Token

| Field | Value |
|-------|-------|
| **Method** | `POST` |
| **Path** | `/v1/oauth/introspect` |
| **SDK method** | `notion.oauth.introspect({ client_id, client_secret, token })` |

**Auth:** Basic authentication.

**Parameters (body):**

| Param | Type | Required |
|-------|------|----------|
| `token` | string | Yes |

**Response:**
```json
{
  "active": true,
  "scope": "string",
  "iat": 1234567890,
  "request_id": "uuid"
}
```

### 6.3 Revoke Token

| Field | Value |
|-------|-------|
| **Method** | `POST` |
| **Path** | `/v1/oauth/revoke` |
| **SDK method** | `notion.oauth.revoke({ client_id, client_secret, token })` |

Already available in the SDK.

**CLI implementation notes:**
- Low priority for CLI since these are OAuth flows for public integrations
- The CLI uses internal integration tokens (env var `NOTION_API_KEY`), not OAuth
- Could add `ncl auth introspect` to check token validity and scope
- These require `client_id` + `client_secret`, not bearer token auth

---

## 7. Rate Limits & Constraints

### Request Rate Limits

| Constraint | Value |
|------------|-------|
| Average rate | 3 requests/second per integration |
| Burst | Brief bursts above 3 rps allowed |
| Rate limit response | HTTP 429 with `Retry-After` header (seconds) |
| Retry strategy | Honor `Retry-After` or use exponential backoff |

The current CLI has a token-bucket rate limiter at 3 req/s in `client.js` — this is already correct.

### Request Size Limits

| Constraint | Value |
|------------|-------|
| Max block elements per request | 1,000 |
| Max payload size | 500 KB |
| Rich text content | 2,000 characters |
| Equation expressions | 1,000 characters |
| URLs | 2,000 characters |
| Email addresses | 200 characters |
| Phone numbers | 200 characters |
| Multi-select options per array | 100 |
| Related pages per array | 100 |
| People mentions per array | 100 |
| Any block type array | 100 elements |
| File upload filename | 900 bytes (including extension) |
| File upload parts | 1-10,000 (create), 1-1,000 (send) |

**CLI implementation notes:**
- The current `update-markdown` command already chunks block appends at 100 per request (correct)
- Add validation for rich text length (2,000 chars) and payload size (500 KB) before sending

---

## 8. Enhanced Markdown Format Reference

The native markdown endpoints use Notion's Enhanced Markdown format, which extends standard markdown with XML-like tags:

**Key extensions beyond standard markdown:**
- Colors: `{color="red"}` on blocks, `<span color="blue">text</span>` inline
- Callouts: `<callout icon="icon" color="Color">content</callout>`
- Toggles: `<details><summary>Title</summary>content</details>`
- Columns: `<columns><column>content</column></columns>`
- Mentions: `<mention-page url="URL">Title</mention-page>`, `<mention-user>`, `<mention-date>`
- Tables: Full HTML `<table>` with `<colgroup>`, header attributes
- Synced blocks: `<synced_block url="URL">`, `<synced_block_reference>`
- Empty lines: `<empty-block/>` (plain empty lines are stripped)
- Underline: `<span underline="true">text</span>`
- Custom emoji: `:emoji_name:` syntax
- Indentation: Tabs for child block nesting

**CLI implementation notes:**
- The current `blocksToMarkdown()` in `pages.js` produces basic markdown only
- The current `markdownToBlocks()` in `utils/markdown-to-blocks.js` parses basic markdown only
- Switching to native markdown endpoints eliminates the need for both custom converters
- If keeping local conversion as fallback, the enhanced format extensions would need to be added

---

## 9. Implementation Priority Matrix

| Priority | Endpoint(s) | Rationale |
|----------|------------|-----------|
| **P0 — Breaking** | Trash page: `archived` -> `in_trash` migration | Will break on SDK/API upgrade |
| **P0 — Breaking** | Move page: switch to `POST .../move` | Current `pages.update({parent})` may stop working |
| **P1 — High** | Native Markdown GET/PATCH | Replaces fragile block-level markdown with server-side rendering; massive improvement |
| **P1 — High** | File Uploads (all 5) | New capability not available any other way |
| **P2 — Medium** | Data Sources (all 5) | New resource type; growing importance for wikis |
| **P3 — Low** | OAuth endpoints | CLI uses internal tokens; only matters for public integrations |
| **P3 — Low** | Webhook utilities | No API endpoints; only helper commands |

---

## 10. SDK Upgrade Requirements

The current `@notionhq/client@2.3.0` (API default `2022-06-28`) must be upgraded for:

1. **Built-in `fileUploads.*` methods** — available in newer SDK versions
2. **`Notion-Version: 2026-03-11` header** — required for all new endpoints
3. **`in_trash` parameter** — replaces `archived` in `2026-03-11`

**Workaround without upgrading:** Use `client.request()` for raw HTTP calls:
```javascript
const result = await getClient().request({
  path: `/v1/pages/${pageId}/markdown`,
  method: 'get'
});
```

However, this still sends `Notion-Version: 2022-06-28` unless the client is constructed with `{ notionVersion: '2026-03-11' }`. **Recommendation:** Upgrade the SDK and set `notionVersion: '2026-03-11'` in client constructor.

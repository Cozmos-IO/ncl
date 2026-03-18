---
name: ncl-files
version: 1.0.0
description: "Notion File Uploads: Create, send, complete, list, and retrieve file uploads."
metadata:
  openclaw:
    category: "productivity"
    requires:
      bins: ["ncl"]
    cliHelp: "ncl file-uploads --help"
---

# file-uploads

> **PREREQUISITE:** Read `../ncl-shared/SKILL.md` for auth, global flags, and security rules.

Manage Notion file uploads.

## Usage

```bash
ncl file-uploads create --filename <NAME> --content-type <MIME> [--mode single_part|multi_part|external_url]
ncl file-uploads send --id <UPLOAD_ID> --file <PATH> [--part N]
ncl file-uploads complete --id <UPLOAD_ID>
ncl file-uploads list [--status uploaded] [--page-all]
ncl file-uploads get --id <UPLOAD_ID>
```

## Flags

| Flag | Required | Default | Description |
|------|----------|---------|-------------|
| `--id` | ✓ (send, complete, get) | — | File upload ID |
| `--filename` | ✓ (create) | — | Filename with extension |
| `--content-type` | — | — | MIME type (e.g., `application/pdf`) |
| `--mode` | — | `single_part` | Upload mode |
| `--file` | ✓ (send) | — | Path to local file |
| `--part` | — | — | Part number for multi-part uploads |
| `--status` | — | — | Filter: `pending`, `uploaded`, `expired`, `failed` |
| `--json` | — | — | Full JSON body (alternative to individual flags) |
| `--dry-run` | — | — | Preview without calling API |

## Examples

```bash
# Upload a single file
ncl file-uploads create --filename report.pdf --content-type application/pdf
ncl file-uploads send --id <UPLOAD_ID> --file ./report.pdf

# Import from external URL
ncl file-uploads create --mode external_url --url "https://example.com/image.png" --json '{"mode":"external_url","external_url":"https://example.com/image.png"}'

# List completed uploads
ncl file-uploads list --status uploaded

# Check upload status
ncl file-uploads get --id <UPLOAD_ID>
```

## Expected Output

`ncl file-uploads create` returns:

```json
{
  "object": "file_upload",
  "id": "upload-uuid-...",
  "status": "pending",
  "filename": "report.pdf",
  "content_type": "application/pdf"
}
```

## Tips

- Single-part uploads (≤20MB) auto-complete on send — no need to call `complete`.
- Multi-part uploads (>20MB): call `create` with `--mode multi_part --parts N`, then `send` each part, then `complete`.
- File uploads expire if not completed within the time window.

### Gotchas

- Filename max is **900 bytes** including extension.
- Multi-part uploads support up to **10,000 parts** at create time, **1,000 per send**.
- The `send` command uses raw `fetch` with `multipart/form-data`, not the SDK.
- File uploads require API version `2026-03-11`.

> [!CAUTION]
> `create` and `send` are **write** commands — use `--dry-run` to preview, then confirm with the user before executing.

## See Also

- [ncl-shared](../ncl-shared/SKILL.md) — Global flags and auth
- [ncl-pages](../ncl-pages/SKILL.md) — Attach files to pages via blocks
- [ncl-recipes](../ncl-recipes/SKILL.md) — Upload workflow recipe

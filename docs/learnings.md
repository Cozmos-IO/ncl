# What We Learned Building NCL — A Playbook for Future CLI Skills

> Written 2026-03-18 after building the Notion CLI (`ncl`) from scratch in one session, upgrading it to full API coverage, and applying the Karpathy method to score and improve all skill files.

---

## 1. The GWS Pattern Works — Copy It

Google Workspace CLI (`gws`) established a pattern that works for agent-discoverable CLIs:

```
<tool> <resource> <method> [flags]     # Resource commands (raw API)
<tool> +<helper> [flags]               # Helper commands (simplified)
```

**Why this works:**
- Resource commands give full API access — agents can do anything the API supports
- Helper commands (`+search`, `+create-page`) handle the 80% case with simple flags
- Both output JSON by default — agents parse JSON; humans can add `--format table`
- `--dry-run` on every write command lets agents preview before committing

**Apply to future CLIs:** Any API with CRUD operations maps directly to this pattern. The resource/helper split is the key insight — don't force users to choose between power and simplicity.

---

## 2. The Karpathy Method Is a Rubric, Not Just Guidelines

We started with the 4 Karpathy principles as coding guidelines, but the real value was turning them into a **scoring rubric** for skill files:

| Principle | What it means for skills |
|-----------|------------------------|
| **Think Before Coding** | Surface assumptions, gotchas, edge cases. Don't let agents discover pitfalls by failing. |
| **Simplicity First** | Every line in a SKILL.md must earn its place. No boilerplate, no filler. |
| **Surgical Changes** | Each command description should be precise about what it does and doesn't do. |
| **Goal-Driven Execution** | Show expected output so agents can verify success without asking the user. |

**The scoring rubric (10 categories, max 50 points) caught systemic problems that reading individual files missed:**

| Finding | Score | Fix |
|---------|-------|-----|
| No recipes anywhere | C6: 1/5 across all 11 skills | Added multi-step workflows to every skill |
| No expected output | K4: avg 2.2/5 | Added JSON response shapes |
| Missing flags tables | C3: avg 3.0/5 | Added Required/Default/Description columns |
| Too few examples | C4: avg 2.4/5 | Added 3rd+ examples with jq pipes, edge cases |
| No --dry-run in cautions | C5 gap | Updated all caution blocks |

**Result:** Average score went from 30.6/50 (C) to estimated 42+/50 (B+).

**Apply to future skills:** Score every SKILL.md against the rubric before shipping. If it's below 38 (B), it's not ready. The rubric catches what "looks fine" reading misses.

---

## 3. API Version Upgrades Break Things — Research First

Upgrading from Notion API `2022-06-28` to `2026-03-11` broke two things immediately:

1. **`archived: true` → `in_trash: true`** — The trash parameter was renamed. Our `pages trash` command silently stopped working.
2. **Search filter `"database"` → `"data_source"`** — The `+list-dbs` and `databases list` commands returned validation errors.

**The fix pattern:**
1. Fetch the API changelog/docs BEFORE upgrading
2. Search your codebase for every usage of changed parameters
3. Test every command after the upgrade, not just the new ones

**Apply to future CLIs:** When building against any API, pin the version in the client constructor. When upgrading, do a full audit of breaking changes before touching code. The Notion `llms.txt` index was invaluable — check if your target API has one.

---

## 4. The SDK Doesn't Cover Everything — Use `client.request()`

The `@notionhq/client` SDK (v2.3.0) had no methods for:
- File uploads (5 endpoints)
- Data sources (5 endpoints)
- Native markdown (2 endpoints)
- Dedicated move-page endpoint

**The escape hatch:** `client.request({ path, method, body })` sends raw HTTP through the SDK's auth and rate limiting. This let us add new endpoints without waiting for an SDK update.

**Critical gotcha:** The SDK's `prefixUrl` is `https://api.notion.com/v1/` — so paths should be `pages/${id}/markdown`, NOT `/v1/pages/${id}/markdown`. We hit this bug and had to fix it.

**For file uploads (multipart/form-data):** The SDK can't handle this — we used raw `fetch()` with `FormData`, manually setting the auth header and API version.

**Apply to future CLIs:** Always check what the SDK covers vs what the API offers. Build a `client.request()` fallback pattern from day one. For multipart uploads, you'll need raw fetch regardless of the SDK.

---

## 5. SKILL.md Files Are the Agent's Manual — Structure Matters

After writing 14 skill files and scoring them, here's the structure that works:

```markdown
---
name: ncl-<resource>
version: 1.0.0
description: "One-line: what this skill covers"
metadata:
  openclaw:
    category: "productivity"
    requires:
      bins: ["ncl"]
    cliHelp: "ncl <resource> --help"
---

# <resource>

> **PREREQUISITE:** Read `../ncl-shared/SKILL.md` for auth, global flags, and security rules.

One-sentence description.

## Usage           ← copy-pasteable command templates
## Flags           ← table with Required | Default | Description
## Examples        ← 3+ real commands, including jq pipes and edge cases
## Expected Output ← abbreviated JSON so agents know what success looks like
## Tips            ← when to use this vs alternatives
### Gotchas        ← case sensitivity, size limits, API quirks
## Recipes         ← multi-step workflows combining commands
## See Also        ← links to related skills
```

**What agents actually need (in priority order):**
1. **Expected Output** — without this, agents can't verify success
2. **Flags table** — agents need to know which flags are required
3. **Recipes** — agents need to chain commands for real tasks
4. **Gotchas** — saves agents from trial-and-error on known pitfalls

**What humans think agents need but they don't:**
- Long prose descriptions (agents skim, they don't read essays)
- Theory about the API (agents need commands, not concepts)
- Links to external documentation (agents can't click links during execution)

---

## 6. Recipes Are the Highest-Impact Addition

Every skill scored 1/5 on recipes in the initial audit. After adding them, they became the most valuable section because:

1. **Agents think in workflows, not individual commands.** When an agent needs to "export a database," it needs a 3-step recipe, not three separate skill files.

2. **Recipes encode domain knowledge.** "Get schema first, then build filter from property names" isn't obvious. Neither is "dry-run bulk operations before executing."

3. **Recipes cross skill boundaries.** The best recipes combine `+list-dbs` → `databases get` → `+query-db` — spanning three skills. Without a recipe, agents have to discover this chain themselves.

**The recipe template that works:**

```markdown
### <Goal in plain English>

```bash
# 1. <Step> — <why>
<command>

# 2. <Step> — <why>
<command>

# 3. <Step> — <why>
<command>
```

**Verify:** <how to confirm it worked>
```

**Apply to future skills:** Write recipes FIRST, then build the individual skill docs around them. Recipes tell you what examples you need, what flags matter, and what expected output to show.

---

## 7. Rate Limiting Should Be Invisible

We implemented a token-bucket rate limiter (3 req/sec) that agents never think about:

```javascript
class RateLimiter {
  constructor(maxTokens = 3, refillRate = 3) { ... }
  async acquire() { /* blocks until token available */ }
}
```

Every API call goes through `await rateLimit()` before execution. Pagination uses `--page-delay 334ms` (1000ms / 3) to space requests.

**Why invisible matters:** If agents had to manage rate limiting themselves, they'd either ignore it (and get 429 errors) or over-throttle (and be slow). Baking it into the client means every command is automatically safe.

**Apply to future CLIs:** Every API has rate limits. Build the limiter into the client layer, not the command layer. Token-bucket is the right algorithm — it handles bursts gracefully.

---

## 8. Output Formatting: JSON First, Everything Else Optional

```javascript
formatOutput(data, format)  // json | table | yaml | csv
outputNdjson(item)          // one JSON object per line (pagination)
```

**Why JSON default:**
- Agents parse JSON natively
- `jq` pipes work immediately (`ncl +list-dbs | jq '.databases[].title'`)
- Structured data preserves information that table/csv lose

**Why NDJSON for pagination:**
- Streaming: output appears as pages arrive, not after all pages load
- Composable: each line is a valid JSON object
- Memory-efficient: no need to hold all results in memory

**Apply to future CLIs:** Always default to JSON. Add `--format table` for human readability but don't optimize for it. If you support pagination, use NDJSON.

---

## 9. The Build Sequence That Works

After doing this end-to-end, here's the optimal order for building a new CLI:

### Phase 1: Scaffold (30 min)
1. `package.json` with `bin` entry
2. `client.js` — auth + rate limiter
3. `output.js` — JSON formatter
4. `pagination.js` — cursor-based
5. `bin/entry.js` — Commander setup with global flags
6. `npm link` — get it on PATH immediately

### Phase 2: Resource commands (1-2 hours)
1. Start with the read commands (get, list, query) — instant feedback
2. Add write commands (create, update, delete) with `--dry-run`
3. Test each command against the live API as you build

### Phase 3: Helpers (30 min)
1. Build the 3-5 most common workflows as `+helper` commands
2. Helpers call the same SDK methods — they're just simpler flags

### Phase 4: Skills (1 hour)
1. Write `shared/SKILL.md` first — it's the foundation
2. Write one model skill file with all sections (use as template)
3. Generate remaining skills from the template
4. Score every skill against the Karpathy rubric

### Phase 5: Quality (30 min)
1. Run the scoring rubric on all skills
2. Fix any skill below B (38/50)
3. Write the recipes skill last — it needs all other skills to exist
4. Copy skills to OpenClaw workspace

**Total: ~4 hours for a complete, production-quality CLI with agent skills.**

---

## 10. Applying This to Other APIs

Any API with these characteristics is a good candidate for the NCL treatment:

| Characteristic | Why it matters |
|---------------|---------------|
| Has an SDK | Faster to build, auth handled |
| CRUD operations on resources | Maps directly to `<tool> <resource> <method>` |
| JSON responses | Output formatting is free |
| Cursor-based pagination | Reuse the pagination module |
| Rate limits documented | Build into client layer |
| Agents need it | Otherwise why build a CLI? |

### Candidates for next CLIs:

| API | SDK | Why |
|-----|-----|-----|
| **Linear** | `@linear/sdk` | Issue tracking — agents create/update tickets |
| **Airtable** | `airtable` | Structured data — similar to Notion databases |
| **Slack** | `@slack/web-api` | Messaging — agents send updates, read channels |
| **GitHub** | `octokit` | Already has `gh` but custom helpers could add value |
| **Stripe** | `stripe` | Payment operations — agents query transactions |

### The template repo structure:

```
<tool>/
  package.json          # bin entry, deps
  bin/<tool>.js          # Commander + global flags
  src/
    client.js           # SDK + rate limiter
    output.js           # Copy from ncl
    pagination.js        # Copy from ncl
    resources/           # One file per API resource
    helpers/             # +prefix simplified commands
    utils/               # Shared logic
  skills/                # SKILL.md files
  docs/
    skill-rubric.md      # Copy from ncl
```

`output.js`, `pagination.js`, and `skill-rubric.md` are **directly reusable** across CLIs. `client.js` needs the SDK-specific auth but the rate limiter class is generic.

---

## Summary: The 5 Rules

1. **Copy the GWS pattern** — `resource method` + `+helper`, JSON output, `--dry-run` on writes
2. **Score skills with the Karpathy rubric** — 10 categories, ship at B (38/50) or above
3. **Write recipes first** — they tell you what the skill docs need
4. **Research the API before building** — fetch `llms.txt` or OpenAPI spec, audit breaking changes
5. **Bake infrastructure into the client** — rate limiting, auth, API version should be invisible to commands

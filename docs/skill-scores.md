# NCL Skill Quality Audit — Karpathy Method

**Auditor:** Claude Opus 4.6 (1M context)
**Date:** 2026-03-18
**Rubric:** `/docs/skill-rubric.md` (10 categories, 1-5 each, max 50)
**Grading:** A = 45-50, B = 38-44, C = 30-37, D = 22-29, F = <22

---

## Individual Skill Scores

### ncl-shared — 34/50 (C)
K1:4 K2:4 K3:3 K4:2 | C1:5 C2:3 C3:4 C4:2 C5:4 C6:1
**Strengths:** Clean frontmatter. Good global flags table with defaults. Security rules section is explicit. Rate limiting documented. Resource/helper overview is a solid reference map.
**Weaknesses:** No examples at all — this is the foundation skill and has zero copy-pasteable commands. No verification steps (how does a user confirm `ncl` is installed and auth works?). No recipes showing multi-step workflows. The prerequisite chain is backwards — it IS the prerequisite but doesn't link to any "see-also" skills.
**Priority fixes:**
1. Add a "Verify Setup" section: `ncl users me` to confirm auth, expected output shape.
2. Add 3+ examples demonstrating global flags (`--format table`, `--dry-run`, `--page-all`).
3. Add see-also links to all child skills.
4. Add a recipe: "First-time setup and smoke test" workflow.

---

### ncl-blocks — 28/50 (D)
K1:2 K2:3 K3:3 K4:1 | C1:5 C2:5 C3:2 C4:2 C5:4 C6:1
**Strengths:** Good frontmatter. Full prerequisite + see-also chain. Caution block for write commands. Methods table is clear.
**Weaknesses:** Only 2 examples (needs 3+). No flags table — what flags does `get` accept? Does `list-children` support `--format`? No expected output shown anywhere. No edge cases (what happens when block ID is invalid? archived page?). The append-children JSON example is a wall of text — no formatting help. No recipes. No dry-run mention for write commands. No verification steps.
**Priority fixes:**
1. Add a flags table for each method (at minimum the shared ones).
2. Add expected output for `get` and `list-children` (even abbreviated).
3. Add 3rd example covering an edge case (e.g., nested blocks, or getting a deleted block).
4. Mention `--dry-run` in the caution block.
5. Add a recipe: "Read page content as blocks, modify one, update it."

---

### ncl-comments — 25/50 (D)
K1:1 K2:3 K3:3 K4:1 | C1:5 C2:5 C3:2 C4:2 C5:3 C6:1
**Strengths:** Clean frontmatter. Prerequisite and see-also present. Caution block for write command. Compact and focused.
**Weaknesses:** Only 2 examples. No flags table at all — what flags does `list` accept besides `--block-id`? Pagination? No expected output. Zero edge case coverage (what if no comments exist? what about inline comments vs page comments?). No tips or assumptions. No dry-run mention. No recipes. No verification — how do you confirm a comment was created?
**Priority fixes:**
1. Add flags table for `list` and `create`.
2. Add expected output for `list` (show the JSON shape).
3. Add 3rd example (e.g., listing with pagination, or creating a discussion comment).
4. Mention `--dry-run` in caution block.
5. Add a tip about page comments vs block-level comments.

---

### ncl-create-page — 38/50 (B)
K1:4 K2:4 K3:4 K4:3 | C1:5 C2:5 C3:5 C4:3 C5:5 C6:1
**Strengths:** Best skill in the set. Full flags table with required/default columns. 3 real examples covering page-under-page, markdown body, and database parent. Tips section surfaces edge cases (100-block limit, complex properties workaround). `--dry-run` flag documented. Caution block present. Good see-also chain.
**Weaknesses:** No expected output shown (what does the response look like on success?). No recipes (e.g., "create page then add comments" or "query DB, create page from results"). No error case coverage (invalid parent ID, missing title). The markdown support list could mention what is NOT supported.
**Priority fixes:**
1. Add expected output on success (abbreviated JSON with page ID and URL).
2. Add one recipe: "Create page from template and verify."
3. Document what happens on error (invalid parent, auth failure).
4. Mention unsupported markdown features (tables, images, code blocks with language).

---

### ncl-databases — 34/50 (C)
K1:3 K2:3 K3:3 K4:2 | C1:5 C2:5 C3:3 C4:4 C5:4 C6:1
**Strengths:** 4 examples covering list, filter, sort+pagination, and schema retrieval. Good tips section (alias mention, pagination behavior). Full see-also with related helpers. Caution block present.
**Weaknesses:** No dedicated flags table — flags are inlined in usage but not tabulated with required/default. No expected output for any command. No error cases. The `create` and `update` JSON syntax is opaque — no schema hints. No recipes. No dry-run mention.
**Priority fixes:**
1. Add a flags table (especially for `query` which has 3+ flags).
2. Show expected output for `query` (at minimum the shape of a row).
3. Mention `--dry-run` in the caution block.
4. Add a recipe: "Get schema, then query with a filter built from the schema."
5. Add a tip about common filter gotchas (property name must match exactly, case-sensitive).

---

### ncl-health — 30/50 (C)
K1:2 K2:4 K3:3 K4:4 | C1:5 C2:4 C3:2 C4:2 C5:5 C6:1
**Strengths:** Good output description — lists the exact fields returned (`accessible`, `total`, `healthy`, per-db status). Known databases table is useful context. Read-only command so safety is inherently fine. Focused and minimal.
**Weaknesses:** Only 2 examples. No flags table (does it accept `--format`? any other flags?). Hardcoded database IDs — will go stale. No edge case coverage (what if a DB was deleted? what does the error field look like?). No recipe. The known databases table duplicates IDs (likely a copy-paste error — `2fca9fc2...` appears 3 times for different DBs).
**Priority fixes:**
1. Fix the known databases table — IDs appear duplicated/wrong.
2. Add flags table (even if just `--format`).
3. Add example of unhealthy output (show what `error` field looks like).
4. Add 3rd example or expected output snippet.

---

### ncl-list-dbs — 28/50 (D)
K1:2 K2:4 K3:3 K4:3 | C1:5 C2:5 C3:2 C4:2 C5:5 C6:1
**Strengths:** Minimal and focused — every line earns its place. Good output field description. Tips differentiate it from `ncl databases list`. See-also links complete. Read-only so safety is fine.
**Weaknesses:** Only 2 examples (trivially similar — just different `--format`). No flags table. No expected output shown. No edge cases (empty workspace, no shared databases). No recipe. No verification step.
**Priority fixes:**
1. Add expected output (show the JSON array shape).
2. Add flags table.
3. Add a 3rd example (pipe to jq for extracting IDs, or combine with query-db).
4. Add a recipe: "List DBs, pick one, query it."

---

### ncl-pages — 33/50 (C)
K1:2 K2:3 K3:3 K4:2 | C1:5 C2:5 C3:3 C4:4 C5:4 C6:1
**Strengths:** 4 good examples covering get, create, markdown export, and markdown update. Full see-also chain with create-page helper and blocks. Caution block correctly lists all 5 write methods. Comprehensive methods table (8 methods).
**Weaknesses:** No flags table — 8 methods with various flags, none tabulated. No expected output. No edge cases (what happens with `trash` on already-archived page? what does `get-property` return for different property types?). No tips section. No recipes. The `create` JSON is complex but no guidance on building it. No dry-run mention.
**Priority fixes:**
1. Add flags table (at least for the most complex methods: `create`, `update`).
2. Add expected output for `get` and `get-markdown`.
3. Add tips about property types and common JSON pitfalls.
4. Mention `--dry-run` in caution block.
5. Add a recipe: "Get page as markdown, edit, push back with update-markdown."

---

### ncl-query-db — 35/50 (C)
K1:3 K2:4 K3:4 K4:3 | C1:5 C2:5 C3:5 C4:3 C5:5 C6:1
**Strengths:** Full flags table with required/default columns. 3 examples covering basic, filter, and sort+limit. Good tips differentiating from full `databases query`. Link to Notion filter API docs. Read-only so safety is fine. Clean and focused.
**Weaknesses:** No expected output. No edge cases (invalid DB ID, empty results, filter on nonexistent property). No recipes. No verification step. Tip about filter syntax links externally but doesn't show common filter patterns inline.
**Priority fixes:**
1. Add expected output (show the shape of a result row).
2. Add common filter patterns inline (date range, multi-select contains, checkbox).
3. Add a recipe: "List DBs, find the right one, query it with filter."
4. Document empty result behavior.

---

### ncl-search — 29/50 (D)
K1:2 K2:3 K3:3 K4:2 | C1:5 C2:4 C3:4 C4:2 C5:5 C6:1
**Strengths:** Flags table present with required column. Tips section with useful info (empty query trick, default sort). Read-only so safety is fine. Clean frontmatter.
**Weaknesses:** Only 2 examples. See-also links to itself ("ncl-search (helper)") — this is a bug. No expected output. No edge cases (no results found, rate limiting on large searches). No recipes. The `--json` flag makes it harder to use than the `+search` helper but doesn't explain when you'd want the raw version. No sort example despite mentioning sort in the flags.
**Priority fixes:**
1. Fix the self-referential see-also link — should link to a different skill or be removed.
2. Add 3rd example showing sort parameter.
3. Add expected output snippet.
4. Add a tip explaining when to use `search` vs `+search`.
5. Add a recipe: "Search for pages, then get one as markdown."

---

### ncl-users — 23/50 (D)
K1:1 K2:4 K3:3 K4:1 | C1:5 C2:4 C3:2 C4:2 C5:5 C6:1
**Strengths:** Minimal and clean. Frontmatter correct. Read-only so no safety concerns. See-also link present.
**Weaknesses:** Thinnest skill in the set. Only 2 examples. No flags table (does `list` accept `--format`? `--page-all` is in usage but not tabulated). No expected output at all — `users me` is the most common verification command and doesn't show what it returns. No tips. No edge cases. No recipes. Only one see-also link. No verification guidance.
**Priority fixes:**
1. Add expected output for `users me` (this is critical — it's the auth verification command).
2. Add flags table.
3. Add 3rd example (e.g., get user by ID, pipe user list to jq).
4. Add a tip about bot vs person user types.
5. This skill could be the "verify your setup works" entry point — add guidance for that.

---

## Summary Table

| Skill | K1 | K2 | K3 | K4 | C1 | C2 | C3 | C4 | C5 | C6 | Total | Grade |
|-------|----|----|----|----|----|----|----|----|----|----|-------|-------|
| ncl-shared | 4 | 4 | 3 | 2 | 5 | 3 | 4 | 2 | 4 | 1 | **34** | C |
| ncl-blocks | 2 | 3 | 3 | 1 | 5 | 5 | 2 | 2 | 4 | 1 | **28** | D |
| ncl-comments | 1 | 3 | 3 | 1 | 5 | 5 | 2 | 2 | 3 | 1 | **25** | D |
| ncl-create-page | 4 | 4 | 4 | 3 | 5 | 5 | 5 | 3 | 5 | 1 | **38** | B |
| ncl-databases | 3 | 3 | 3 | 2 | 5 | 5 | 3 | 4 | 4 | 1 | **34** | C |
| ncl-health | 2 | 4 | 3 | 4 | 5 | 4 | 2 | 2 | 5 | 1 | **30** | C |
| ncl-list-dbs | 2 | 4 | 3 | 3 | 5 | 5 | 2 | 2 | 5 | 1 | **28** | D |
| ncl-pages | 2 | 3 | 3 | 2 | 5 | 5 | 3 | 4 | 4 | 1 | **33** | C |
| ncl-query-db | 3 | 4 | 4 | 3 | 5 | 5 | 5 | 3 | 5 | 1 | **35** | C |
| ncl-search | 2 | 3 | 3 | 2 | 5 | 4 | 4 | 2 | 5 | 1 | **29** | D |
| ncl-users | 1 | 4 | 3 | 1 | 5 | 4 | 2 | 2 | 5 | 1 | **23** | D |

**Average: 30.6/50 (C)**

---

## Overall Findings

### Systemic Weaknesses (affect ALL or nearly all skills)

1. **C6 Recipes: 1/5 across the board.** Not a single skill has a multi-step workflow or recipe. This is the single biggest gap. Users need to see how skills compose — "list DBs, pick one, query it, export a page from results." Every skill scores 1 here.

2. **K4 Goal-Driven: Average 2.2/5.** No skill shows expected output. Users cannot verify success because they don't know what success looks like. The `ncl users me` command is the natural auth verification step and doesn't show its output anywhere.

3. **C4 Examples: Average 2.4/5.** Only 3 skills reach 3+ examples. Most have exactly 2, which is below the rubric threshold for "adequate."

4. **C3 Flags Tables: Average 3.0/5.** Only `ncl-create-page` and `ncl-query-db` have proper flags tables with required/default columns. The resource skills (blocks, comments, pages, users) rely on usage strings alone — users have to guess which flags are required.

### What Works Well

- **C1 Frontmatter: 5/5 everywhere.** Every skill has valid YAML with all metadata fields. This is flawless.
- **C2 Prerequisite Chain: Average 4.6/5.** Almost every skill links to ncl-shared and has relevant see-also. Good job.
- **C5 Safety: Average 4.5/5.** Write commands have caution blocks. The gap is that `--dry-run` is rarely mentioned alongside caution blocks.

### Top 5 Recommendations (ordered by impact)

1. **Add recipes to every skill.** Even one recipe per skill showing a 2-3 step workflow would move all C6 scores from 1 to 3. Focus on cross-skill composition.

2. **Add expected output to every skill.** Show the JSON shape for at least the most common command. Even an abbreviated 5-line snippet transforms K4 scores.

3. **Add flags tables to resource skills.** Blocks, comments, pages, users, and search all need proper flags tables with required/default columns. Copy the format from ncl-create-page.

4. **Add a 3rd example to every skill.** Target edge cases: empty results, errors, archived items, piping to jq.

5. **Mention `--dry-run` in every caution block.** Change the standard caution from "confirm with user before executing" to "use `--dry-run` to preview, then confirm with user before executing."

### Bug Found

- `ncl-search` see-also links to itself as "ncl-search (helper)" — needs to be fixed or removed.
- `ncl-health` known databases table has duplicated IDs (`2fca9fc2...` used for 3 different databases).

### Model Skill: ncl-create-page

Use `ncl-create-page` as the template for upgrading all other skills. It is the only skill that scores B, and it earns that through: full flags table, 3 examples, tips surfacing edge cases, dry-run documented, and good see-also. To reach A, it only needs expected output and one recipe.

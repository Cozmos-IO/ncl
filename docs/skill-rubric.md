# NCL Skill Quality Rubric (Karpathy Method)

Scoring system for evaluating SKILL.md files against the 4 Karpathy principles plus CLI-specific criteria.

## Scoring Categories (1-5 each, max 50 points)

### Karpathy Principles

| # | Category | 1 (Poor) | 3 (Adequate) | 5 (Excellent) |
|---|----------|----------|--------------|---------------|
| K1 | **Think Before Coding** — Does the skill surface assumptions, edge cases, and alternative approaches? | No caveats or gotchas mentioned | Some tips section | Explicit assumptions, multiple approaches shown, edge cases called out |
| K2 | **Simplicity First** — Is the skill minimal and focused? No unnecessary complexity? | Bloated with irrelevant info | Covers the essentials | Laser-focused, every line earns its place, no speculative content |
| K3 | **Surgical Changes** — Does the skill guide precise, targeted actions? | Vague instructions that could lead to scope creep | Reasonable guidance | Clear boundaries on what each command does and doesn't do |
| K4 | **Goal-Driven Execution** — Does the skill define verifiable success criteria? | No way to verify success | Some examples to test against | Clear verify steps, expected output described, error cases covered |

### CLI Skill Quality

| # | Category | 1 (Poor) | 3 (Adequate) | 5 (Excellent) |
|---|----------|----------|--------------|---------------|
| C1 | **Frontmatter** — Valid YAML, correct category, requires, cliHelp | Missing or broken | Present but incomplete | Complete with all metadata fields |
| C2 | **Prerequisite Chain** — Links to ncl-shared, see-also references | No links | Has prerequisite | Full prerequisite + see-also with related skills |
| C3 | **Usage/Flags** — Clear syntax, flags table with required/default | Missing flags or unclear syntax | Basic usage shown | Full flags table, all options documented with defaults |
| C4 | **Examples** — Real, copy-pasteable command examples | No examples | 1-2 basic examples | 3+ examples covering common + edge cases |
| C5 | **Safety** — Write commands have caution, dry-run mentioned | No safety guidance for writes | Caution block present | Caution + dry-run tip + confirmation guidance |
| C6 | **Recipes** — Multi-step workflows, real-world patterns | No workflows | Hints at combinations | Full recipes with piped commands and multi-step flows |

## Scoring Template

```
Skill: ncl-<name>
K1 Think Before Coding:  /5
K2 Simplicity First:     /5
K3 Surgical Changes:     /5
K4 Goal-Driven:          /5
C1 Frontmatter:          /5
C2 Prerequisite Chain:   /5
C3 Usage/Flags:          /5
C4 Examples:             /5
C5 Safety:               /5
C6 Recipes:              /5
TOTAL:                   /50
Grade: [A/B/C/D/F]
```

**Grading:** A = 45-50, B = 38-44, C = 30-37, D = 22-29, F = <22

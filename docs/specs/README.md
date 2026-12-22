# Specifications (`docs/specs/`)

`ajj-design` uses **spec-driven development**. Before starting non-trivial architectural changes, build/runtime work, or new component batches, we write a concise specification in `docs/specs/` that captures **why** we are doing the work, the **decisions and learnings** shaping it, the **public contract**, and **how we verify it**.

Specs are tool-agnostic documentation — readable by humans and any coding agent — and do not prescribe agent-framework-specific execution recipes.

## Workflow

1. **Specify first:** Draft a dated spec in `docs/specs/YYYY-MM-DD-<topic>.md` using the template below.
2. **Capture the "why":** Record trade-offs, rejected alternatives, and past production learnings (with GitHub issue/PR references) so future contributors do not re-introduce solved bugs.
3. **Track execution in GitHub Issues:** File one or more GitHub issues linked to the spec for tracking milestones, checklists, and PRs. Keep the spec focused on durable architecture and contracts; keep task checklists and status updates in GitHub Issues.
4. **Update status as work lands:** Move a spec's status through `Draft` → `Approved` → `Implemented` → `Superseded` (linking the superseding spec). Never silently rewrite historical specs to match later refactors; add a new spec instead.

## Spec Template

```markdown
# <Title>

- **Date:** YYYY-MM-DD
- **Status:** Draft | Approved | Implemented | Superseded by `<file>`
- **Tracking Issue:** `#<num>` (optional until filed)

## Context & Why
What problem or opportunity motivates this change? Why now?

## Decisions & Rationale
Key architectural choices, alternatives considered, and why we chose this path.

## Learnings & Constraints
Past bugs, browser/bundler constraints, semver rules, or design-system invariants
that the implementation must preserve.

## Contract & Architecture
Public API (tags, attributes, slots, parts, events, exports, tokens), internal
design boundaries, and non-goals.

## Verification & Acceptance Criteria
Automated tests, size/performance budgets, and manual checks required before the
spec is considered implemented.
```

## Index

### Foundational Decisions & Active Roadmap
- [2026-12-12-architecture-decisions-and-learnings.md](./2026-12-12-architecture-decisions-and-learnings.md) — Core platform decisions, bundler/tree-shaking learnings (#12, #14), parity vs. signature divergence, and lightweight-first principles
- [2026-12-12-phase-1-lightweight-runtime-and-budgets.md](./2026-12-12-phase-1-lightweight-runtime-and-budgets.md) (`#64`) — Phase 1: Subpath exports, decorator-free Lit builds, CSS/JS minification, lazy listeners, and automated `test:size` / `test:perf` CI gates
- [2026-12-12-phase-2-shared-core-components.md](./2026-12-12-phase-2-shared-core-components.md) (`#65`) — Phase 2: Shared core component expansion across Hardline, Glassline, and Inkline (Batches 2A–2C)
- [2026-12-12-phase-3-system-signature-components.md](./2026-12-12-phase-3-system-signature-components.md) (`#66`) — Phase 3: System-signature components for Hardline, Glassline, and Inkline + `create-system.sh` scaffold separation

### Implemented
- [2026-12-21-first-paint-stylesheet.md](./2026-12-21-first-paint-stylesheet.md) (`#70`) — Generated `first-paint.css` that stops layout shift before Hardline components are defined

### Historical Specs (Implemented)
- [2026-04-21-atom-contracts.md](./2026-04-21-atom-contracts.md) — Initial atom shell contracts and ARIA association design
- [2026-05-08-design-system-completion.md](./2026-05-08-design-system-completion.md) — Web-only focus, dark mode token tier, and the 17-atom expansion
- [2026-05-12-ajj-design-platform-refactor.md](./2026-05-12-ajj-design-platform-refactor.md) — Multi-system monorepo refactor (`hardline` + scaffold script)

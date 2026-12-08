# Implementation Notes

## Architecture

The workspace is a client side React 19 and TypeScript application built with Vite and tested with Vitest, Playwright, and axe-core.

- `src/model.ts`: Data types (`Review`, `Claim`, `Evidence`, `UseDecision`), sample library pilot scenario, URL validation, JSON import validation, completeness check, and Markdown export formatter.
- `src/main.tsx`: Three panel verification workspace, context switcher, JSON/Markdown import and export controls, confirmation modal, and research summary tab.
- `src/style.css`: Responsive three column desktop layout and single column mobile layout with accessible focus styles.
- `src/model.test.ts`: Unit tests covering completeness rules, URL validation, JSON schema checks, and Markdown serialization.
- `tests/workspace.spec.ts`: End to end Playwright tests covering claim editing, local persistence across reloads, JSON export and import, context switching, keyboard focus management, mobile viewport fit, and automated accessibility checks.

## Storage and validation

Workspace state is saved locally under the `aitv-review-v1` key in `localStorage`. Imported JSON files are checked against schema version `1` with bounds on file size (2 MB), claim count (200), source count per claim (100), valid ISO timestamps, unique IDs, and `http:` / `https:` URLs before replacing active state.

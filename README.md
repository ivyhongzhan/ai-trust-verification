# AI Trust & Verification Workspace

A React and TypeScript workspace for checking AI answers one claim at a time, built by **Hong Zhan** (2026).

[Live Demo](https://ivyhongzhan.github.io/ai-trust-verification/) · [Case Study](https://ivyhongzhan.github.io/research/ai-trust-verification/) · [Design Rationale](docs/RESEARCH_RATIONALE.md) · [Study Protocol](docs/STUDY_PROTOCOL.md) · [Implementation Notes](docs/IMPLEMENTATION.md)

![Desktop verification workspace](docs/screenshots/workspace-desktop.jpg)

## Overview

In my empirical audits of AI trust discussions on Reddit ([*How LLM Labels Change Comparisons of Trust Discourse Across Reddit Communities*](https://github.com/ivyhongzhan/llm-labels-trust-reddit), under review at *PACM HCI (CSCW)*, and [*Pooled Shares Mask Community Reversals in AI Trust Discourse on Reddit*](https://github.com/ivyhongzhan/genai-trust-reddit-analysis), under review at *Journal of Computational Social Science*), trust and distrust operate as distinct dimensions rather than opposite ends of a single rating, while aggregate community labels cannot show how an individual verifies a specific AI answer before acting on it.

I built **AI Trust & Verification Workspace** to examine that review process at the individual level:

> How does reviewing an AI answer one claim at a time with structured source fields compare with reading the answer alongside plain notes when people judge accuracy and decide how to use it?

## Features

- **Intended use framing:** Switch between personal planning and public communication tasks to compare how use stakes shape what needs checking.
- **Claim breakdown:** Break an AI answer into individual claims and track review status (`Unreviewed`, `Supported`, `Contradicted`, `Mixed evidence`, `Unresolved`).
- **Source ledger:** Attach source excerpts to each claim, label whether a source supports, challenges, or provides context, and record scope limits.
- **Separate trust and distrust notes:** Document reasons to rely on the answer and reasons for doubt in separate fields before choosing an intended use decision.
- **Local storage and export:** Saves state in `localStorage` with schema checks on JSON import and readable Markdown export.

## Quick walkthrough

1. Open the [live demo](https://ivyhongzhan.github.io/ai-trust-verification/), which loads a sample municipal library scenario with three claims and three short notices.
2. Select Claim 01 ("The pilot gives every resident access to the library on Sundays") and compare it against Notice A ("adult library cardholders at the Central branch only").
3. Click **Add source**, paste the excerpt, mark the relation as **Challenges**, and note what the notice covers.
4. Set your judgment and reasoning, or mark Claim 03 ("increased attendance by 40%") as **Unresolved** based on Notice C.
5. Export your session as JSON or Markdown.

## Experimental study protocol

Alongside the workspace, [`docs/STUDY_PROTOCOL.md`](docs/STUDY_PROTOCOL.md) specifies a randomized study protocol and sample scenario materials comparing this structured workspace against plain note taking across personal planning and public communication tasks, scoring both judgment quality and review effort. Participant recruitment and data collection have not started yet.

## Local development

Requires Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

Build and run checks:

```sh
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

## License

Released under the [MIT License](LICENSE).

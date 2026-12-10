# Design Rationale

**AI Trust & Verification Workspace**  
Hong Zhan · 2026

## Motivation

In my studies of AI trust discussions across Reddit communities ([*How LLM Labels Change Comparisons of Trust Discourse Across Reddit Communities*](https://github.com/ivyhongzhan/llm-labels-trust-reddit), under review at *PACM HCI (CSCW)*, and [*Pooled Shares Mask Community Reversals in AI Trust Discourse on Reddit*](https://github.com/ivyhongzhan/genai-trust-reddit-analysis), under review at *Journal of Computational Social Science*), I examined how automated and human annotations capture dimensions of trust and distrust across thousands of posts. While corpus analysis clarifies measurement validity and community differences, text archives cannot capture what happens when a person sits down with an AI response, checks sources, and decides whether to act on it.

This prototype moves from corpus measurement to interactive verification:

> How does a structured claim and evidence workspace, compared with an AI answer and plain notes, affect judgment quality and verification effort across different intended uses?

## Theoretical grounding

Three strands of literature shaped the interface:

1. **Cognitive forcing and deliberation effort:** Buçinca, Malaya, and Gajos (2021, *PACM HCI / CSCW*, [DOI](https://doi.org/10.1145/3449287)) show that deliberation prompts can curb overreliance on AI advice while adding cognitive effort, motivating an evaluation design that measures both judgment quality and effort.
2. **Explanations vs. complementary performance:** Bansal et al. (2021, *CHI*, [DOI](https://doi.org/10.1145/3411764.3445717)) find that presenting AI explanations can increase acceptance of wrong advice rather than improving joint accuracy, motivating user authored source checks instead of automated confidence badges.
3. **Trust and distrust as distinct dimensions:** Lewicki, McAllister, and Bies (1998, *Academy of Management Review*, [DOI](https://doi.org/10.5465/amr.1998.926620)) and Lee and See (2004, *Human Factors*, [DOI](https://doi.org/10.1518/hfes.46.1.50_30392)) treat trust, distrust, and reliance as distinct concepts, motivating separate fields for reasons to rely on an answer, reasons for doubt, and the final use decision.

## Key interface choices

- **Claim decomposition:** Generative answers often mix accurate statements with overstated scope or unverified numbers in the same paragraph. Reviewing one claim at a time prevents a single true detail from carrying an unsupported claim alongside it.
- **Relational evidence with scope notes:** Rather than treating any attached link as proof, each source entry asks how the excerpt relates to the claim (`Supports`, `Challenges`, `Context`) and what conditions or limits apply.
- **First class `Unresolved` state:** When available documents neither confirm nor refute a claim (such as an unpublished attendance evaluation in the sample task), marking `Unresolved` with a clear reason completes the record without forcing a guess.
- **Use context switching:** Switching between `Personal planning` and `Public communication` keeps the gathered evidence intact while resetting the use decision so the reviewer reconsiders what qualifications are needed for the new audience.

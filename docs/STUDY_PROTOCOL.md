# Experimental Study Protocol

**AI Trust & Verification Workspace**  
Hong Zhan · 2026  
*Status: Study protocol and sample materials prepared; participant recruitment and data collection have not started.*

## Research questions

- **RQ1 (Judgment quality):** Does reviewing an AI answer in a structured claim and evidence workspace improve the quality of final judgments compared with reading the answer alongside plain notes?
- **RQ2 (Verification effort):** How do completion time, source consultation, and perceived mental effort compare between the two interfaces?
- **RQ3 (Intended use stakes):** How does reviewing for personal planning compare with reviewing for public communication when the underlying evidence pack stays fixed?

## Phase 1: Formative usability sessions

Recruit 6 to 8 adults who use generative AI tools regularly for 45 to 60 minute sessions combining two review tasks, concurrent verbal walkthroughs, and brief follow up interviews. Sessions focus on how participants split claims, interpret `Unresolved` vs. `Mixed evidence`, and experience the effort of filling source limitation notes. Interface adjustments are locked prior to Phase 2.

## Phase 2: Randomized experiment

### Design

A two arm between participant comparison with within participant variation in intended use:

1. **Control condition (Plain notes):** Question, AI answer, local source pack, and an open notes box.
2. **Treatment condition (Structured workspace):** Identical question, AI answer, source pack, and time budget paired with the claim and evidence workspace.

Each participant completes four informational review tasks (two framed as personal planning and two framed as public communication, counterbalanced with balanced Latin squares) after a five minute practice task.

### Task structure

Each task presents a short informational question, an AI response of 120 to 180 words containing three target claims (covering supported, contradicted, and unresolved statements), and three to four local reference notices. In the sample Northbridge library task included in the public demo:

1. *"The pilot gives every resident access to the library on Sundays"* (Contradicted by Notice A: limited to adult cardholders at the Central branch).
2. *"The pilot lasts twelve weeks"* (Supported by Notice B: 6 September through 22 November).
3. *"The pilot increased attendance by 40%"* (Unresolved under Notice C: evaluation not yet published).

### Outcome measures

After each task, participants in both arms complete the same final response form for the three target claims:

- **Primary outcome (Judgment quality, 0 to 3 ordinal rubric):** Scored by two coders blind to interface condition based on accuracy of the claim judgment (`Supported`, `Contradicted`, `Mixed`, `Unresolved`) and alignment of the cited evidence and scope limits.
- **Secondary outcomes:** Unqualified endorsement of contradicted or unresolved claims, task completion time, source views, and a single 1 to 7 mental effort rating after each task.

### Planned analysis

Ordinal judgment scores are modeled with a cumulative link mixed model including fixed effects for interface arm, use context, task order, and prior topic familiarity, with random intercepts for participant and task item. False acceptance is modeled with a logistic mixed model, and task duration with a log time model accounting for the six minute task cap. Sample size will be finalized via prospective power simulation following a small materials pilot (planning target: 120 participants, 60 per arm) and preregistered prior to confirmatory data collection.

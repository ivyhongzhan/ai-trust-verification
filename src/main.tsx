import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  Download,
  FileText,
  Plus,
  Trash2,
} from "lucide-react";
import {
  type Review,
  type Claim,
  type Evidence,
  demo,
  emptyReview,
  newClaim,
  uid,
  complete,
  judgments,
  parseReview,
  markdown,
  safeUrl,
  contexts,
  type Context,
} from "./model";
import "./style.css";

const KEY = "aitv-review-v1";
const NOTES_KEY = "aitv-control-notes-v1";

function badgeClass(judgment: Claim["judgment"]) {
  if (judgment === "Supported") return "badge supported";
  if (judgment === "Contradicted") return "badge contradicted";
  if (judgment === "Mixed evidence") return "badge mixed";
  return "badge";
}

function ReplacementDialog({
  kind,
  cancel,
  replace,
}: {
  kind: "demo" | "clear";
  cancel: () => void;
  replace: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (previous instanceof HTMLElement) previous.focus();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby="dialogTitle"
      onCancel={cancel}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const buttons =
          ref.current?.querySelectorAll<HTMLButtonElement>("button");
        if (!buttons?.length) return;
        const first = buttons[0],
          last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }}
    >
      <h2 id="dialogTitle">
        {kind === "demo" ? "Load sample task?" : "Clear this workspace?"}
      </h2>
      <p>
        This replaces your current local record. Export it first if you want to
        keep it.
      </p>
      <div className="modalActions">
        <button autoFocus onClick={cancel}>
          Cancel
        </button>
        <button className="primary" onClick={replace}>
          Replace workspace
        </button>
      </div>
    </dialog>
  );
}

function App() {
  const [notice, setNotice] = useState("");
  const [review, setReview] = useState<Review>(() => {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? parseReview(raw) : demo();
    } catch {
      return demo();
    }
  });
  const [plainNotes, setPlainNotes] = useState(() => {
    try {
      return localStorage.getItem(NOTES_KEY) || "";
    } catch {
      return "";
    }
  });
  const [condition, setCondition] = useState<"structured" | "control">(
    "structured",
  );
  const [selected, setSelected] = useState(review.claims[0]?.id || "");
  const [tab, setTab] = useState<"workspace" | "research">("workspace");
  const [filter, setFilter] = useState("All claims");
  const [confirm, setConfirm] = useState<"demo" | "clear" | null>(null);
  const [saved, setSaved] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(review));
      setSaved("Saved locally");
    } catch {
      setSaved("Storage unavailable; export to save");
    }
  }, [review]);

  useEffect(() => {
    try {
      localStorage.setItem(NOTES_KEY, plainNotes);
    } catch {
      // Ignore storage errors for scratch notes
    }
  }, [plainNotes]);

  const active = review.claims.find((c) => c.id === selected);
  const done = review.claims.filter(complete).length;

  function patch(c: Claim) {
    setReview((r) => ({
      ...r,
      claims: r.claims.map((x) =>
        x.id === c.id ? { ...c, updatedAt: new Date().toISOString() } : x,
      ),
    }));
  }

  function evidence(e: Evidence) {
    if (active)
      patch({
        ...active,
        evidence: active.evidence.map((x) => (x.id === e.id ? e : x)),
      });
  }

  function download(format: "json" | "md") {
    const blob = new Blob(
      [format === "json" ? JSON.stringify(review, null, 2) : markdown(review)],
      { type: format === "json" ? "application/json" : "text/markdown" },
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `verification-record.${format}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setNotice(
      "Exported your review. Check it for private information before sharing.",
    );
  }

  async function importFile(file?: File) {
    if (!file) return;
    try {
      if (file.size > 2_000_000) throw Error("File exceeds the 2 MB limit.");
      const next = parseReview(await file.text());
      if (
        !window.confirm(
          "Replace the current workspace with this imported review? Export first to keep your current work.",
        )
      )
        return;
      setReview(next);
      setSelected(next.claims[0]?.id || "");
      setNotice("Review imported.");
    } catch (e) {
      setNotice(e instanceof Error ? e.message : "Import failed.");
    }
  }

  return (
    <>
      <header>
        <div className="headerInner">
          <div className="siteTitle">
            <h1>AI Trust &amp; Verification Workspace</h1>
            <span className="siteMeta">Research prototype · Hong Zhan</span>
          </div>
          <div className="headerLinks">
            <a
              href="https://github.com/ivyhongzhan/ai-trust-verification/tree/main/docs"
              target="_blank"
              rel="noreferrer"
            >
              Study protocol &amp; docs <ArrowUpRight size={13} />
            </a>
            <a
              href="https://github.com/ivyhongzhan/ai-trust-verification"
              target="_blank"
              rel="noreferrer"
            >
              GitHub <ArrowUpRight size={13} />
            </a>
          </div>
        </div>
      </header>
      <main>
        <div className="introBar">
          <p>
            Prototype interface for checking AI-generated answers claim by claim
            against source documents. Built for a planned two-arm study
            comparing structured evidence review with plain notes.
          </p>
        </div>
        <nav aria-label="Main navigation">
          <button
            className={tab === "workspace" ? "navActive" : ""}
            onClick={() => setTab("workspace")}
          >
            Workspace
          </button>
          <button
            className={tab === "research" ? "navActive" : ""}
            onClick={() => setTab("research")}
          >
            Study &amp; design notes
          </button>
          <span>Browser localStorage · JSON &amp; Markdown export</span>
        </nav>
        {notice && (
          <div role="status" className="notice">
            <span>{notice}</span>
            <button
              aria-label="Dismiss notification"
              onClick={() => setNotice("")}
            >
              ×
            </button>
          </div>
        )}
        {tab === "research" ? (
          <section className="research">
            <p className="statusLine">
              <strong>Status:</strong> Interface prototype and study protocol
              prepared; participant recruitment and data collection have not
              started.
            </p>
            <h2>From Reddit corpus audits to individual verification</h2>
            <p>
              This prototype follows two prior empirical studies on public AI
              trust discourse:{" "}
              <a href="https://github.com/ivyhongzhan/llm-labels-trust-reddit">
                How LLM Labels Change Comparisons of Trust Discourse Across
                Reddit Communities
              </a>{" "}
              (
              <a
                href="https://ivyhongzhan.github.io/research/llm-labels-trust-reddit/demo/"
                target="_blank"
                rel="noreferrer"
              >
                demo
              </a>
              ) and{" "}
              <a href="https://github.com/ivyhongzhan/genai-trust-reddit-analysis">
                Pooled Shares Mask Community Reversals in AI Trust Discourse on
                Reddit
              </a>
              . Across 230,567 posts from 39 subreddits, seven OpenAI annotation
              configurations, and 2,633 human labels, those analyses showed that
              trust and distrust behave as distinct dimensions whose balance
              reverses across communities.
            </p>
            <p>
              Forum audits capture how people talk about AI systems in public,
              not how an individual inspects a specific AI answer when deciding
              whether to act on it. This workspace translates those findings
              into a controlled verification task.
            </p>

            <h3>Design rationale</h3>
            <ul className="rationaleList">
              <li>
                <strong>Claim decomposition and explicit source limits:</strong>{" "}
                <a href="https://doi.org/10.1145/3411764.3445717">
                  Bansal et al. (2021)
                </a>{" "}
                show that surface-level explanations can increase acceptance of
                incorrect AI advice. Breaking an answer into discrete claims and
                requiring a scope/limitation note for each source forces
                inspection of what a document does not establish, while allowing
                claims to stay marked <code>Unresolved</code> without
                fabricating support.
              </li>
              <li>
                <strong>Structured verification friction:</strong> Following{" "}
                <a href="https://doi.org/10.1145/3449287">
                  Buçinca, Malaya &amp; Gajos (2021)
                </a>{" "}
                on cognitive forcing functions, the study tests whether
                claim-level structure improves judgment quality relative to
                free-form notes and measures the corresponding time and mental
                effort cost.
              </li>
              <li>
                <strong>Separate trust and doubt fields:</strong> Drawing on{" "}
                <a href="https://doi.org/10.5465/amr.1998.926620">
                  Lewicki, McAllister &amp; Bies (1998)
                </a>
                , reasons to rely on an answer and reasons for doubt are
                recorded separately rather than collapsed into a single
                confidence score, then paired with an intended-use decision
                under low- vs. high-stakes framing.
              </li>
            </ul>

            <h3>Planned experiment</h3>
            <dl className="studySpecs">
              <div>
                <dt>Research questions</dt>
                <dd>
                  (1) Does structured claim and evidence review improve final
                  judgment quality compared with plain notes? (2) How do
                  completion time, source consultation, and mental effort
                  compare? (3) How do judgments shift between personal planning
                  and public communication when the source pack stays fixed?
                </dd>
              </div>
              <div>
                <dt>Formative phase</dt>
                <dd>
                  6–8 think-aloud usability sessions (45–60 min) to refine claim
                  splitting, <code>Unresolved</code> vs.{" "}
                  <code>Mixed evidence</code> wording, and scope-note friction
                  before locking the interface.
                </dd>
              </div>
              <div>
                <dt>Experimental design</dt>
                <dd>
                  Two-arm between-participant comparison (structured workspace
                  vs. plain notes control; both viewable via the condition
                  toggle in the Workspace tab) with within-participant variation
                  in intended use across 4 tasks counterbalanced via balanced
                  Latin squares.
                </dd>
              </div>
              <div>
                <dt>Outcome measures</dt>
                <dd>
                  Primary: 0–3 ordinal judgment quality rubric blind
                  double-coded on claim accuracy and evidence/scope alignment.
                  Secondary: unqualified endorsement of contradicted or
                  unresolved claims, task duration (6-minute cap), source views,
                  and a 1–7 mental effort rating.
                </dd>
              </div>
              <div>
                <dt>Planned analysis</dt>
                <dd>
                  Cumulative link mixed model for ordinal judgment scores,
                  logistic mixed model for false acceptance, and log-time model
                  for duration. Target sample size (planning baseline: N = 120,
                  60 per arm) will be finalized via power simulation and
                  preregistered prior to confirmatory data collection.
                </dd>
              </div>
            </dl>
            <a
              className="textLink"
              href="https://github.com/ivyhongzhan/ai-trust-verification/tree/main/docs"
              target="_blank"
              rel="noreferrer"
            >
              Read full study protocol, rationale &amp; implementation notes{" "}
              <ArrowUpRight size={15} />
            </a>
          </section>
        ) : (
          <>
            <div className="toolbar">
              <div className="toolbarGroup">
                <div
                  className="conditionSwitch"
                  role="group"
                  aria-label="Study condition view"
                >
                  <button
                    type="button"
                    aria-pressed={condition === "structured"}
                    className={
                      condition === "structured" ? "activeCondition" : ""
                    }
                    onClick={() => setCondition("structured")}
                  >
                    Structured workspace
                  </button>
                  <button
                    type="button"
                    aria-pressed={condition === "control"}
                    className={condition === "control" ? "activeCondition" : ""}
                    onClick={() => setCondition("control")}
                  >
                    Plain notes (Control)
                  </button>
                </div>
                <span className="saveStatus">{saved}</span>
              </div>
              <div className="toolbarGroup">
                <button onClick={() => setConfirm("demo")}>
                  Load sample task
                </button>
                <label className="button">
                  Import JSON
                  <input
                    aria-label="Import JSON"
                    type="file"
                    accept=".json,application/json"
                    onChange={(e) => {
                      void importFile(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
                <button onClick={() => download("json")}>
                  <Download size={14} /> JSON
                </button>
                <button onClick={() => download("md")}>
                  <Download size={14} /> Markdown
                </button>
                <button
                  aria-label="Clear workspace"
                  onClick={() => setConfirm("clear")}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>

            <section className="contextPanel">
              <div>
                <h2>Task context</h2>
                <p>
                  Compare how the same AI answer and source pack are judged
                  under personal planning vs. public communication. Changing
                  context keeps all claim evidence and resets only the overall
                  use decision.
                </p>
              </div>
              <label>
                Intended use
                <select
                  aria-label="Intended use"
                  value={review.context}
                  onChange={(e) => {
                    setReview({
                      ...review,
                      context: e.target.value as Context,
                      useDecision: {
                        ...review.useDecision,
                        choice: "Undecided",
                        reason: "",
                      },
                    });
                    setNotice(
                      "Context changed. Evidence is retained; reconsider your use decision.",
                    );
                  }}
                >
                  {contexts.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
                <span className="contextHint">
                  {review.context === "Personal planning"
                    ? "Scenario: planning your own Sunday library visit."
                    : "Scenario: drafting a public notice for residents where qualifications and unresolved claims must be explicit."}
                </span>
              </label>
            </section>

            {condition === "control" ? (
              <div className="controlWorkspace">
                <section className="panel inputPanel">
                  <div className="sectionTitle">
                    <h2>Question, answer &amp; sources</h2>
                  </div>
                  <label>
                    Question
                    <textarea
                      rows={2}
                      value={review.question}
                      onChange={(e) =>
                        setReview({ ...review, question: e.target.value })
                      }
                      placeholder="Question posed to the AI"
                    />
                  </label>
                  <label>
                    AI answer
                    <textarea
                      rows={5}
                      value={review.answer}
                      onChange={(e) =>
                        setReview({ ...review, answer: e.target.value })
                      }
                      placeholder="Paste an AI response to review…"
                    />
                  </label>
                  <label>
                    Reference material{" "}
                    <span className="optional">(optional)</span>
                    <textarea
                      rows={10}
                      value={review.references}
                      onChange={(e) =>
                        setReview({ ...review, references: e.target.value })
                      }
                      placeholder="Paste source excerpts, notices, or links."
                    />
                  </label>
                </section>
                <section className="panel">
                  <div className="sectionTitle">
                    <h2>Plain notes (Control condition)</h2>
                  </div>
                  <p className="controlNote">
                    Control arm from the study protocol: identical question, AI
                    answer, and source pack paired with an unstructured notepad
                    instead of claim-level evidence fields.
                  </p>
                  <label>
                    Free-form notes
                    <textarea
                      rows={16}
                      value={plainNotes}
                      onChange={(e) => setPlainNotes(e.target.value)}
                      placeholder="Write any verification notes, discrepancies, or open questions here…"
                    />
                  </label>
                </section>
              </div>
            ) : (
              <div className="workspace">
                <section className="panel inputPanel">
                  <div className="sectionTitle">
                    <h2>Question, answer &amp; sources</h2>
                  </div>
                  <label>
                    Question
                    <textarea
                      rows={2}
                      value={review.question}
                      onChange={(e) =>
                        setReview({ ...review, question: e.target.value })
                      }
                      placeholder="Question posed to the AI"
                    />
                  </label>
                  <label>
                    AI answer
                    <textarea
                      rows={5}
                      value={review.answer}
                      onChange={(e) =>
                        setReview({ ...review, answer: e.target.value })
                      }
                      placeholder="Paste an AI response to review…"
                    />
                  </label>
                  <p className="hint">
                    Update the claim list if you edit the original answer text.
                  </p>
                  <label>
                    Reference material{" "}
                    <span className="optional">(optional)</span>
                    <textarea
                      rows={10}
                      value={review.references}
                      onChange={(e) =>
                        setReview({ ...review, references: e.target.value })
                      }
                      placeholder="Paste source excerpts, notices, or links."
                    />
                  </label>
                  <details>
                    <summary>Review instructions</summary>
                    <ol>
                      <li>
                        Split the AI answer into individual claims that can be
                        checked against sources.
                      </li>
                      <li>
                        Add source excerpts that support, challenge, or
                        contextualize each claim, along with scope limitations.
                      </li>
                      <li>
                        Select a judgment and explain your reasoning. Use
                        &ldquo;Unresolved&rdquo; when available sources do not
                        settle the claim.
                      </li>
                      <li>
                        Export the record as JSON or Markdown to keep a local
                        copy.
                      </li>
                    </ol>
                  </details>
                </section>

                <section className="panel claimsPanel">
                  <div className="sectionTitle">
                    <h2>Claims</h2>
                  </div>
                  <div className="progressLabel">
                    <strong>
                      {done} / {review.claims.length}
                    </strong>
                    <span>documented</span>
                  </div>
                  <progress
                    aria-label="Review documentation progress"
                    value={done}
                    max={review.claims.length || 1}
                  />
                  <p className="hint">
                    Complete requires a judgment, reasoning, and at least one
                    source with scope notes (or reasoning alone for
                    &ldquo;Unresolved&rdquo;).
                  </p>
                  <label className="filterLabel">
                    Filter
                    <select
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                    >
                      <option>All claims</option>
                      <option>Needs documentation</option>
                      <option>Complete records</option>
                    </select>
                  </label>
                  <div className="claimList">
                    {review.claims
                      .filter(
                        (c) =>
                          filter === "All claims" ||
                          (filter === "Complete records"
                            ? complete(c)
                            : !complete(c)),
                      )
                      .map((c) => (
                        <button
                          key={c.id}
                          className={`claimCard ${selected === c.id ? "selected" : ""}`}
                          onClick={() => setSelected(c.id)}
                        >
                          <div>
                            <span className="claimNumber">
                              {String(review.claims.indexOf(c) + 1).padStart(
                                2,
                                "0",
                              )}
                            </span>
                            <span className={badgeClass(c.judgment)}>
                              {c.judgment}
                            </span>
                          </div>
                          <p>{c.text || "Untitled claim"}</p>
                          <small>
                            {c.evidence.length} source
                            {c.evidence.length !== 1 ? "s" : ""} ·{" "}
                            {complete(c) ? "Complete" : "Incomplete"}
                          </small>
                          <ChevronRight className="chevron" size={15} />
                        </button>
                      ))}
                  </div>
                  <button
                    className="addClaim"
                    onClick={() => {
                      const c = newClaim();
                      setReview({ ...review, claims: [...review.claims, c] });
                      setSelected(c.id);
                      setFilter("All claims");
                    }}
                  >
                    <Plus size={15} /> Add claim
                  </button>
                </section>

                <section className="panel reviewPanel">
                  <div className="sectionTitle">
                    <h2>Claim review</h2>
                  </div>
                  {active ? (
                    <>
                      <label>
                        Claim text
                        <textarea
                          rows={3}
                          value={active.text}
                          onChange={(e) =>
                            patch({ ...active, text: e.target.value })
                          }
                        />
                      </label>
                      <div className="evidenceHeader">
                        <h3>
                          Sources <span>{active.evidence.length}</span>
                        </h3>
                        <button
                          onClick={() =>
                            patch({
                              ...active,
                              evidence: [
                                ...active.evidence,
                                {
                                  id: uid(),
                                  title: "",
                                  url: "",
                                  excerpt: "",
                                  relation: "Context",
                                  limitation: "",
                                },
                              ],
                            })
                          }
                        >
                          <Plus size={14} /> Add source
                        </button>
                      </div>
                      {!active.evidence.length && (
                        <div className="empty">
                          <FileText size={20} />
                          <strong>No sources linked yet</strong>
                          <p>
                            Add an excerpt from a source and note what it does
                            or does not cover.
                          </p>
                        </div>
                      )}
                      {active.evidence.map((e, i) => (
                        <fieldset className="evidence" key={e.id}>
                          <legend>Source {i + 1}</legend>
                          <label>
                            Source title
                            <input
                              value={e.title}
                              onChange={(x) =>
                                evidence({ ...e, title: x.target.value })
                              }
                            />
                          </label>
                          <label>
                            Source URL (optional)
                            <input
                              type="url"
                              value={e.url}
                              onChange={(x) =>
                                evidence({ ...e, url: x.target.value })
                              }
                              placeholder="https://…"
                            />
                          </label>
                          {e.url && !safeUrl(e.url) && (
                            <p role="alert">
                              Use a full http:// or https:// URL.
                            </p>
                          )}
                          {safeUrl(e.url) && (
                            <a href={e.url} target="_blank" rel="noreferrer">
                              Open source <ArrowUpRight size={12} />
                            </a>
                          )}
                          <label>
                            Relationship to claim
                            <select
                              value={e.relation}
                              onChange={(x) =>
                                evidence({
                                  ...e,
                                  relation: x.target
                                    .value as Evidence["relation"],
                                })
                              }
                            >
                              <option>Supports</option>
                              <option>Challenges</option>
                              <option>Context</option>
                            </select>
                          </label>
                          <label>
                            Relevant excerpt / observation
                            <textarea
                              rows={3}
                              value={e.excerpt}
                              onChange={(x) =>
                                evidence({ ...e, excerpt: x.target.value })
                              }
                            />
                          </label>
                          <label>
                            Scope, limitations &amp; source independence
                            <textarea
                              rows={2}
                              placeholder="What does this source not establish? Is it independent?"
                              value={e.limitation}
                              onChange={(x) =>
                                evidence({ ...e, limitation: x.target.value })
                              }
                            />
                          </label>
                          <button
                            onClick={() =>
                              patch({
                                ...active,
                                evidence: active.evidence.filter(
                                  (x) => x.id !== e.id,
                                ),
                              })
                            }
                          >
                            Remove source {i + 1}
                          </button>
                        </fieldset>
                      ))}
                      <div className="judgmentBox">
                        <label>
                          Judgment
                          <select
                            aria-label="Judgment"
                            value={active.judgment}
                            onChange={(e) =>
                              patch({
                                ...active,
                                judgment: e.target.value as Claim["judgment"],
                              })
                            }
                          >
                            {judgments.map((j) => (
                              <option key={j}>{j}</option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Reasoning &amp; remaining uncertainty
                          <textarea
                            rows={3}
                            placeholder="What supports this judgment? What remains open?"
                            value={active.rationale}
                            onChange={(e) =>
                              patch({ ...active, rationale: e.target.value })
                            }
                          />
                        </label>
                      </div>
                      <div className="recordFooter">
                        <span>
                          {complete(active) ? (
                            <>
                              <Check size={14} /> Record complete
                            </>
                          ) : (
                            "Incomplete record"
                          )}
                        </span>
                        <button
                          onClick={() => {
                            if (
                              window.confirm(
                                "Delete this claim and its evidence?",
                              )
                            ) {
                              setReview({
                                ...review,
                                claims: review.claims.filter(
                                  (c) => c.id !== active.id,
                                ),
                              });
                              setSelected(
                                review.claims.find((c) => c.id !== active.id)
                                  ?.id || "",
                              );
                            }
                          }}
                        >
                          Delete claim
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="empty">
                      <FileText size={20} />
                      <p>Select or add a claim to begin.</p>
                    </div>
                  )}
                </section>
              </div>
            )}

            <section className="usePanel">
              <div>
                <h2>Overall use decision</h2>
                <p>
                  Record reasons to rely on this answer and reasons for doubt
                  separately before choosing whether to use it in the selected
                  context.
                </p>
              </div>
              <div className="useFields">
                <label>
                  Reasons to rely on this answer
                  <textarea
                    rows={2}
                    value={review.useDecision.trustConsideration}
                    onChange={(e) =>
                      setReview({
                        ...review,
                        useDecision: {
                          ...review.useDecision,
                          trustConsideration: e.target.value,
                        },
                      })
                    }
                  />
                </label>
                <label>
                  Reasons for doubt
                  <textarea
                    rows={2}
                    value={review.useDecision.distrustConsideration}
                    onChange={(e) =>
                      setReview({
                        ...review,
                        useDecision: {
                          ...review.useDecision,
                          distrustConsideration: e.target.value,
                        },
                      })
                    }
                  />
                </label>
                <label>
                  Intended use decision
                  <select
                    aria-label="Intended use decision"
                    value={review.useDecision.choice}
                    onChange={(e) =>
                      setReview({
                        ...review,
                        useDecision: {
                          ...review.useDecision,
                          choice: e.target
                            .value as Review["useDecision"]["choice"],
                        },
                      })
                    }
                  >
                    {[
                      "Undecided",
                      "Use as stated",
                      "Use with qualification",
                      "Do not use",
                    ].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Reason, conditions &amp; remaining checks
                  <textarea
                    rows={2}
                    value={review.useDecision.reason}
                    onChange={(e) =>
                      setReview({
                        ...review,
                        useDecision: {
                          ...review.useDecision,
                          reason: e.target.value,
                        },
                      })
                    }
                  />
                </label>
              </div>
            </section>
          </>
        )}
      </main>
      <footer>
        <span>Hong Zhan · AI Trust &amp; Verification Workspace · 2026</span>
        <span>Client-side research prototype · No telemetry</span>
      </footer>
      {confirm && (
        <ReplacementDialog
          kind={confirm}
          cancel={() => setConfirm(null)}
          replace={() => {
            const r = confirm === "demo" ? demo() : emptyReview();
            setReview(r);
            setSelected(r.claims[0]?.id || "");
            setFilter("All claims");
            setConfirm(null);
            setNotice("Workspace replaced.");
          }}
        />
      )}
    </>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

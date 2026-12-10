import React, { useEffect, useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight,
  Check,
  ChevronRight,
  Download,
  FileText,
  FlaskConical,
  Plus,
  ShieldCheck,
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
        {kind === "demo" ? "Load sample scenario?" : "Clear this workspace?"}
      </h2>
      <p>
        This replaces your current local record. Export it first if you want to
        keep it.
      </p>
      <button autoFocus onClick={cancel}>
        Cancel
      </button>
      <button className="primary" onClick={replace}>
        Replace workspace
      </button>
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
  const [selected, setSelected] = useState(review.claims[0]?.id || "");
  const [tab, setTab] = useState<"workspace" | "research">("workspace");
  const [filter, setFilter] = useState("All claims");
  const [confirm, setConfirm] = useState<"demo" | "clear" | null>(null);
  const [saved, setSaved] = useState("");
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(review));
      setSaved("Saved in browser");
    } catch {
      setSaved("Storage unavailable: export to keep your work");
    }
  }, [review]);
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
        <a className="brand" href="#">
          <span className="brandIcon">
            <ShieldCheck size={23} />
          </span>
          AI Trust & Verification
          <span className="prototype">RESEARCH PROTOTYPE</span>
        </a>
        <a
          className="byline"
          href="https://github.com/ivyhongzhan"
          target="_blank"
          rel="noreferrer"
        >
          Hong Zhan <ArrowUpRight size={14} />
        </a>
      </header>
      <main>
        <div className="hero">
          <div>
            <h1>Claim-level verification workspace</h1>
            <p>
              Review an AI-generated answer sentence by sentence against source
              documents—tracking what each source actually covers, what it
              leaves out, and why you would or wouldn&apos;t rely on it.
            </p>
          </div>
          <aside className="heroAside">
            <FlaskConical size={23} />
            <strong>Research question</strong>
            <p>
              How does structured claim and evidence review compare with plain
              notes on judgment quality and verification effort?
            </p>
            <a
              href="https://github.com/ivyhongzhan/ai-trust-verification/tree/main/docs"
              target="_blank"
              rel="noreferrer"
            >
              Study protocol &amp; docs ↗
            </a>
          </aside>
        </div>
        <nav aria-label="Main navigation">
          <button
            className={tab === "workspace" ? "navActive" : ""}
            onClick={() => setTab("workspace")}
          >
            Verification workspace
          </button>
          <button
            className={tab === "research" ? "navActive" : ""}
            onClick={() => setTab("research")}
          >
            Research notes
          </button>
          <span>Saved locally in browser · JSON &amp; Markdown export</span>
        </nav>
        {notice && (
          <div role="status" className="notice">
            {notice}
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
            <div className="eyebrow">RESEARCH NOTES</div>
            <h2>From corpus measurement to individual verification</h2>
            <p>
              <strong>Companion empirical studies:</strong>{" "}
              <a href="https://github.com/ivyhongzhan/llm-labels-trust-reddit">
                How LLM Labels Change Comparisons of Trust Discourse Across
                Reddit Communities
              </a>{" "}
              and{" "}
              <a href="https://github.com/ivyhongzhan/genai-trust-reddit-analysis">
                Pooled Shares Mask Community Reversals in AI Trust Discourse on
                Reddit
              </a>
              .
            </p>
            <p>
              Those studies examine how trust and distrust dimensions behave
              across Reddit communities and LLM annotation setups. This
              workspace extends that line of work to individual verification:
              how people inspect claims against source documents before acting
              on an AI answer.
            </p>
            <h3>Research question</h3>
            <p>
              How does a structured claim and evidence workspace, compared with
              reading an AI answer alongside plain notes, affect judgment
              quality and verification effort?
            </p>
            <div className="researchGrid">
              <article>
                <h3>What this prototype tracks</h3>
                <p>
                  Each review breaks an answer into individual claims, pairs
                  them with source excerpts (tagged as supporting, challenging,
                  or context) and scope limitations, and lets reviewers mark
                  claims as unresolved. Everything stays in browser storage and
                  exports to JSON or Markdown.
                </p>
              </article>
              <article>
                <h3>Planned experiment</h3>
                <p>
                  We plan to run a two-arm randomized study comparing this
                  workspace against reading an AI answer with a plain notepad.
                  Participants will review answers for both a personal planning
                  task and a public communication task, and we will measure
                  judgment accuracy and time/effort spent. Data collection has
                  not started yet.
                </p>
              </article>
            </div>
            <h3>Research trajectory</h3>
            <section className="lineage" aria-label="Research trajectory">
              <article>
                <span>01 · PRIOR REDDIT AUDIT</span>
                <strong>
                  LLM Annotation &amp; AI Trust Discourse on Reddit
                </strong>
                <p>
                  Audited 230,567 Reddit posts across 39 communities and seven
                  OpenAI configurations alongside 2,633 human annotations.
                </p>
                <a
                  href="https://ivyhongzhan.github.io/research/llm-labels-trust-reddit/demo/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Audit Demo ↗
                </a>{" "}
                <a
                  href="https://github.com/ivyhongzhan/llm-labels-trust-reddit"
                  target="_blank"
                  rel="noreferrer"
                >
                  Code ↗
                </a>
              </article>
              <article>
                <span>02 · FROM FORUM DATA TO LAB TASK</span>
                <strong>Why move to individual verification</strong>
                <p>
                  Reddit threads tell us how people talk about AI trust broadly,
                  not how they actually check an answer when they have to act on
                  it.
                </p>
              </article>
              <article>
                <span>03 · PROTOTYPE INTERFACE</span>
                <strong>Claim review with source limits</strong>
                <p>
                  Splits an answer into individual claims and asks reviewers to
                  log source scope alongside trust and doubt reasons.
                </p>
              </article>
              <article>
                <span>04 · PLANNED EVALUATION</span>
                <strong>Compare quality and effort</strong>
                <p>
                  Two-arm study (structured workspace vs. plain notes) across
                  low- and high-stakes tasks. Data collection has not started
                  yet.
                </p>
              </article>
            </section>
            <h3>Related literature</h3>
            <p>
              <a href="https://doi.org/10.1145/3449287">
                Buçinca, Malaya &amp; Gajos (2021)
              </a>{" "}
              examine deliberation prompts and cognitive effort in AI assisted
              decisions.{" "}
              <a href="https://doi.org/10.1145/3411764.3445717">
                Bansal et al. (2021)
              </a>{" "}
              show why explanations alone can increase acceptance of incorrect
              advice.{" "}
              <a href="https://doi.org/10.5465/amr.1998.926620">
                Lewicki, McAllister &amp; Bies (1998)
              </a>{" "}
              motivate recording reasons to trust and reasons to doubt in
              separate fields.
            </p>
            <a
              className="textLink"
              href="https://github.com/ivyhongzhan/ai-trust-verification/tree/main/docs"
            >
              Read design rationale, study protocol &amp; implementation notes{" "}
              <ArrowUpRight size={16} />
            </a>
          </section>
        ) : (
          <>
            <div className="toolbar">
              <div>
                <span className="liveDot" />
                {saved}
              </div>
              <div>
                <button onClick={() => setConfirm("demo")}>
                  Load sample scenario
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
                <div className="eyebrow">USE CONTEXT</div>
                <h2>Task context</h2>
                <p>
                  Switch between personal planning and public communication to
                  see how the bar for verification changes for the exact same
                  answer.
                </p>
              </div>
              <label>
                INTENDED USE
                <select
                  aria-label="INTENDED USE"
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
                <span>
                  {review.context === "Personal planning"
                    ? "Plan your own Sunday visit. What would you check before acting?"
                    : "Prepare a public notice for residents. What qualifications and unresolved claims must be visible?"}
                </span>
              </label>
            </section>
            <div className="workspace">
              <section className="panel inputPanel">
                <div className="sectionTitle">
                  <span className="step">01</span>
                  <h2>Set the context</h2>
                </div>
                <label>
                  YOUR QUESTION
                  <textarea
                    rows={2}
                    value={review.question}
                    onChange={(e) =>
                      setReview({ ...review, question: e.target.value })
                    }
                    placeholder="What did you ask the AI?"
                  />
                </label>
                <label>
                  AI ANSWER
                  <textarea
                    rows={5}
                    value={review.answer}
                    onChange={(e) =>
                      setReview({ ...review, answer: e.target.value })
                    }
                    placeholder="Paste an answer to examine…"
                  />
                </label>
                <p className="hint">
                  Update claims below if you edit the original answer text.
                </p>
                <label>
                  REFERENCE MATERIAL <span>OPTIONAL</span>
                  <textarea
                    rows={10}
                    value={review.references}
                    onChange={(e) =>
                      setReview({ ...review, references: e.target.value })
                    }
                    placeholder="Paste source links, excerpts, or notes."
                  />
                </label>
                <details>
                  <summary>How to review an answer</summary>
                  <ol>
                    <li>
                      Break the answer into specific claims you can check one by
                      one.
                    </li>
                    <li>
                      Log excerpts that either support or contradict each claim,
                      and note what the source doesn&apos;t cover.
                    </li>
                    <li>
                      Write down your judgment—marking a claim
                      &ldquo;Unresolved&rdquo; is fine when the evidence
                      isn&apos;t there.
                    </li>
                    <li>
                      Export your review as JSON or Markdown if you want to save
                      a copy.
                    </li>
                  </ol>
                </details>
              </section>
              <section className="panel claimsPanel">
                <div className="sectionTitle">
                  <span className="step">02</span>
                  <h2>Map the claims</h2>
                </div>
                <div className="progressLabel">
                  <strong>
                    {done} / {review.claims.length}
                  </strong>
                  <span>records complete</span>
                </div>
                <progress
                  aria-label="Review documentation progress"
                  value={done}
                  max={review.claims.length || 1}
                />
                <p className="hint">
                  A complete record has a judgment, reasoning, and evidence with
                  scope notes. “Unresolved” can be complete with reasoning
                  alone.
                </p>
                <label className="filterLabel">
                  SHOW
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
                          <span
                            className={
                              "badge " +
                              (c.judgment === "Supported" ? "supported" : "")
                            }
                          >
                            {c.judgment}
                          </span>
                        </div>
                        <p>{c.text || "Untitled claim"}</p>
                        <small>
                          {c.evidence.length} source record
                          {c.evidence.length !== 1 ? "s" : ""} ·{" "}
                          {complete(c) ? "Documented" : "Needs documentation"}
                        </small>
                        <ChevronRight className="chevron" size={16} />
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
                  <Plus size={16} /> Add a claim manually
                </button>
              </section>
              <section className="panel reviewPanel">
                <div className="sectionTitle">
                  <span className="step">03</span>
                  <h2>Examine & decide</h2>
                </div>
                {active ? (
                  <>
                    <label>
                      CLAIM UNDER REVIEW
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
                        Evidence ledger <span>{active.evidence.length}</span>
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
                        <FileText size={25} />
                        <strong>No evidence recorded yet</strong>
                        <p>
                          Read a source, record what it says, and explain its
                          scope. A citation alone is not support.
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
                          Scope, limitations & source independence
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
                        YOUR JUDGMENT
                        <select
                          aria-label="YOUR JUDGMENT"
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
                        REASONING &amp; REMAINING UNCERTAINTY
                        <textarea
                          rows={3}
                          placeholder="What supports your judgment? What remains open?"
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
                          "Incomplete documentation"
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
                    <FileText />
                    <p>Add or select a claim to begin.</p>
                  </div>
                )}
              </section>
            </div>
            <section className="usePanel">
              <div>
                <div className="eyebrow">OVERALL ASSESSMENT</div>
                <h2>Would you use this answer in this context?</h2>
                <p>
                  Before deciding whether to use this answer, write down what
                  speaks in its favor and what still feels uncertain in separate
                  boxes.
                </p>
              </div>
              <div className="useFields">
                <label>
                  What would justify relying on this answer?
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
                  What gives you reason for doubt?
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
                  Reason, conditions & remaining checks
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
        <footer>
          <span>Hong Zhan · AI Trust &amp; Verification Workspace · 2026</span>
          <span>Claim review &amp; source evidence ledger</span>
        </footer>
      </main>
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

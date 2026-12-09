import React, { useState } from "react";

export default function Defence({
  reports = [],
  metrics,
  reviewerUnlocked = false,
  setReviewerUnlocked,
  onClassifyReport,
  onRequestReview,
  onGoToScanner,
  darkMode = true,
}) {
  const [expanded, setExpanded] = useState({});
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);
  const [triageDrafts, setTriageDrafts] = useState({});
  const [triageErrors, setTriageErrors] = useState({});

  const toggleExpand = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    if (pinInput.trim() === "1234") {
      setReviewerUnlocked?.(true);
      setPinError(false);
      setPinInput("");
    } else {
      setPinError(true);
    }
  };

  const handleInlineClassify = (rep) => {
    const draft = triageDrafts[rep.id] || {
      classification: "Legitimate",
      reason: "",
    };
    if (!draft.reason || !draft.reason.trim()) {
      setTriageErrors((prev) => ({
        ...prev,
        [rep.id]: "Reason is required before applying classification.",
      }));
      return;
    }

    const ok = onClassifyReport?.(rep.id, draft.classification, draft.reason);
    if (ok) {
      setTriageErrors((prev) => ({ ...prev, [rep.id]: "" }));
      setTriageDrafts((prev) => ({
        ...prev,
        [rep.id]: { classification: "Legitimate", reason: "" },
      }));
    }
  };

  const segments = 12;
  const filledSegments = Math.round((metrics.threatPercent / 100) * segments);

  const hudSurface = darkMode
    ? "bg-[#070d12] border-slate-800 text-slate-100"
    : "bg-slate-950 border-slate-800 text-slate-100";

  const renderItemCard = (rep, zone) => {
    const isExpanded = Boolean(expanded[rep.id]);
    const isJarvis = zone === "jarvis";
    const isInconclusive =
      rep.manualReview?.classification === "Inconclusive";
    const isSuspicious = rep.manualReview?.classification === "Suspicious";

    const draft = triageDrafts[rep.id] || {
      classification: "Legitimate",
      reason: "",
    };

    return (
      <div
        key={rep.id}
        className={`rounded-xl border p-4 space-y-3 transition ${
          isJarvis
            ? "bg-cyan-950/35 border-cyan-500/40"
            : isInconclusive
            ? "bg-amber-950/30 border-amber-500/50"
            : "bg-rose-950/35 border-rose-500/45"
        }`}
      >
        {/* Compact Summary Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`font-mono text-xs font-black ${
                isJarvis ? "text-cyan-300" : "text-rose-300"
              }`}
            >
              {rep.id}
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-200">
              {rep.category}
            </span>
          </div>

          <button
            type="button"
            onClick={() => toggleExpand(rep.id)}
            className={`text-[11px] font-mono font-bold px-2.5 py-1 rounded border cursor-pointer transition ${
              isJarvis
                ? "border-cyan-500/50 text-cyan-300 hover:bg-cyan-500/20"
                : "border-orange-500/50 text-orange-300 hover:bg-orange-500/20"
            }`}
          >
            {isExpanded ? "▲ Collapse" : "▼ Auto vs Manual"}
          </button>
        </div>

        {/* Automated vs Manual Distinction Chips */}
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
          <span className="px-2 py-0.5 rounded border border-slate-600 bg-slate-900 text-slate-200">
            AUTO: {rep.automatedCheck?.level} (
            {rep.automatedCheck?.totalScore ?? 0} pts)
          </span>
          <span className="text-slate-500">→</span>
          {rep.manualReview ? (
            <span
              className={`px-2 py-0.5 rounded border font-bold ${
                isJarvis
                  ? "bg-cyan-500/20 text-cyan-200 border-cyan-400/60"
                  : isSuspicious
                  ? "bg-rose-500/25 text-rose-200 border-rose-400/60"
                  : "bg-amber-500/25 text-amber-200 border-amber-400/60"
              }`}
            >
              MANUAL: {rep.manualReview.classification.toUpperCase()}
              {isInconclusive ? " • UNRESOLVED" : ""}
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded border border-orange-500/50 bg-orange-950/60 text-orange-200 font-bold">
              MANUAL: {rep.reviewRequested ? "REVIEW REQUESTED" : "UNREVIEWED"}
            </span>
          )}
        </div>

        <p className="text-xs text-slate-200 leading-relaxed line-clamp-2">
          {rep.description}
        </p>

        {/* Expandable Breakdown */}
        {isExpanded && (
          <div className="pt-3 border-t border-slate-800 space-y-2.5 text-xs">
            <div className="rounded-lg bg-slate-950/90 border border-slate-800 p-3 space-y-1">
              <p className="font-mono text-[11px] font-bold text-slate-400">
                STAGE 1 • ORIGINAL AUTOMATED CHECK (PRESERVED)
              </p>
              <p className="text-slate-200">
                Classification: <strong>{rep.automatedCheck?.level}</strong> (
                {rep.automatedCheck?.totalScore ?? 0} risk pts)
              </p>
              <p className="text-slate-400 text-[11px]">
                Triggered Rules:{" "}
                {rep.automatedCheck?.triggeredRules?.length
                  ? rep.automatedCheck.triggeredRules.join(" • ")
                  : "None"}
              </p>
            </div>

            <div className="rounded-lg bg-slate-950/90 border border-slate-800 p-3 space-y-1">
              <p
                className={`font-mono text-[11px] font-bold ${
                  isJarvis ? "text-cyan-400" : "text-orange-400"
                }`}
              >
                STAGE 2 • HUMAN MANUAL REVIEW
              </p>
              {rep.manualReview ? (
                <>
                  <p className="text-slate-100">
                    Verdict:{" "}
                    <strong>{rep.manualReview.classification}</strong> (
                    {rep.manualReview.reviewedAt})
                  </p>
                  <p className="text-slate-300">
                    Reviewer Reason: {rep.manualReview.reason}
                  </p>
                  <p className="text-[11px] font-mono text-slate-400">
                    Defence Routing:{" "}
                    {isJarvis
                      ? "Cleared & moved to J.A.R.V.I.S."
                      : isInconclusive
                      ? "Inconclusive — retained in U.L.T.R.O.N. as unresolved"
                      : "Confirmed Suspicious — contained under U.L.T.R.O.N."}
                  </p>
                </>
              ) : (
                <p className="text-slate-300">
                  {rep.reviewRequested
                    ? `Pending human verdict. User appeal: "${rep.reviewRequestReason}"`
                    : "Awaiting human verification. Original automated check currently governs routing."}
                </p>
              )}
            </div>

            {!isJarvis && !rep.reviewRequested && !rep.manualReview && (
              <button
                type="button"
                onClick={() => onRequestReview?.(rep.id, "")}
                className="px-3 py-1.5 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/50 text-[11px] font-bold hover:bg-cyan-500/30 cursor-pointer"
              >
                ⚖️ Request False-Positive Review
              </button>
            )}
          </div>
        )}

        {/* Direct Inline Reviewer Triage inside U.L.T.R.O.N. (when unlocked) */}
        {!isJarvis && reviewerUnlocked && (
          <div className="pt-3 border-t border-rose-500/30 space-y-2.5">
            <p className="font-mono text-[10px] uppercase tracking-wider text-orange-300">
              Inline Reviewer Override (Moves Legitimate → J.A.R.V.I.S.)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {["Legitimate", "Suspicious", "Inconclusive"].map((cls) => {
                const active = draft.classification === cls;
                const activeStyle =
                  cls === "Legitimate"
                    ? "bg-cyan-500 text-slate-950 border-cyan-300"
                    : cls === "Suspicious"
                    ? "bg-rose-600 text-white border-rose-400"
                    : "bg-amber-500 text-slate-950 border-amber-300";
                return (
                  <button
                    key={cls}
                    type="button"
                    onClick={() =>
                      setTriageDrafts((prev) => ({
                        ...prev,
                        [rep.id]: { ...draft, classification: cls },
                      }))
                    }
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                      active
                        ? activeStyle
                        : "bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500"
                    }`}
                  >
                    {cls}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={draft.reason}
                onChange={(e) => {
                  setTriageDrafts((prev) => ({
                    ...prev,
                    [rep.id]: { ...draft, reason: e.target.value },
                  }));
                  if (triageErrors[rep.id]) {
                    setTriageErrors((prev) => ({ ...prev, [rep.id]: "" }));
                  }
                }}
                placeholder="Required reviewer reason..."
                className="flex-1 rounded-lg bg-slate-950 border border-slate-700 px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={() => handleInlineClassify(rep)}
                className="px-3.5 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black cursor-pointer"
              >
                Commit Verdict
              </button>
            </div>
            {triageErrors[rep.id] && (
              <p className="text-[11px] font-semibold text-rose-400">
                {triageErrors[rep.id]}
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-7">
      {/* High-Contrast Tactical HUD Banner */}
      <section className={`rounded-2xl border p-6 sm:p-8 space-y-5 ${hudSurface}`}>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-cyan-400">
              Module 04 • Digital Defence Protocol
            </p>
            <h2 className="text-2xl sm:text-3xl font-black mt-1 tracking-tight">
              <span className="text-cyan-400">J.A.R.V.I.S.</span>{" "}
              <span className="text-slate-500 text-xl">vs</span>{" "}
              <span className="text-rose-500">U.L.T.R.O.N.</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Cleared false positives route to J.A.R.V.I.S.; suspicious,
              pending, and inconclusive cases remain contained under U.L.T.R.O.N.
            </p>
          </div>

          {/* Reviewer Unlock Control directly in HUD */}
          {!reviewerUnlocked ? (
            <form
              onSubmit={handleUnlock}
              className="flex flex-wrap items-center gap-2 bg-slate-900/90 border border-slate-700 p-2.5 rounded-xl"
            >
              <span className="text-xs font-mono text-slate-300 px-1">
                🔐 Reviewer PIN:
              </span>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="1234"
                className="w-24 rounded-lg bg-slate-950 border border-slate-700 px-2.5 py-1.5 text-xs font-mono text-center text-white"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black cursor-pointer"
              >
                Unlock Triage
              </button>
              {pinError && (
                <span className="w-full text-[11px] text-rose-400 font-semibold px-1">
                  Invalid PIN (use 1234)
                </span>
              )}
            </form>
          ) : (
            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-950/60 border border-cyan-500/50 text-xs font-mono text-cyan-300">
              <span>🔓 REVIEWER TRIAGE ACTIVE</span>
              <button
                type="button"
                onClick={() => setReviewerUnlocked?.(false)}
                className="ml-2 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-300 hover:text-white cursor-pointer"
              >
                Lock
              </button>
            </div>
          )}
        </div>

        {/* Quick Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
          <div className="rounded-xl bg-cyan-950/40 border border-cyan-500/40 p-3">
            <p className="text-cyan-400 text-[10px]">J.A.R.V.I.S. CLEARED</p>
            <p className="text-2xl font-black text-cyan-200 mt-1">
              {metrics.jarvisItems.length}
            </p>
          </div>
          <div className="rounded-xl bg-rose-950/40 border border-rose-500/40 p-3">
            <p className="text-rose-400 text-[10px]">VERIFIED SUSPICIOUS</p>
            <p className="text-2xl font-black text-rose-200 mt-1">
              {metrics.verifiedSuspicious}
            </p>
          </div>
          <div className="rounded-xl bg-amber-950/40 border border-amber-500/40 p-3">
            <p className="text-amber-400 text-[10px]">INCONCLUSIVE (HOLD)</p>
            <p className="text-2xl font-black text-amber-200 mt-1">
              {metrics.inconclusiveCount}
            </p>
          </div>
          <div className="rounded-xl bg-orange-950/40 border border-orange-500/40 p-3">
            <p className="text-orange-400 text-[10px]">PENDING REVIEW</p>
            <p className="text-2xl font-black text-orange-200 mt-1">
              {metrics.pendingReviewCount}
            </p>
          </div>
        </div>
      </section>

      {/* SPLIT TACTICAL HUD: J.A.R.V.I.S. | SEGMENTED THREAT METER | U.L.T.R.O.N. */}
      <div className="grid grid-cols-1 lg:grid-cols-11 gap-5 items-stretch">
        {/* LEFT PANEL: J.A.R.V.I.S. (BLUE / CYAN) */}
        <section className="lg:col-span-5 rounded-2xl border-2 border-cyan-500/50 bg-[#06131a] text-slate-100 p-5 sm:p-6 flex flex-col space-y-4">
          <div className="flex items-center justify-between border-b border-cyan-500/30 pb-3">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-widest text-cyan-400">
                SAFE ZONE • VERIFIED FALSE POSITIVES
              </p>
              <h3 className="text-xl font-black text-cyan-300">
                🔵 J.A.R.V.I.S.
              </h3>
            </div>
            <span className="font-mono text-xs font-black px-3 py-1 rounded-full bg-cyan-950 border border-cyan-400/60 text-cyan-200">
              {metrics.jarvisItems.length} CLEARED
            </span>
          </div>

          {metrics.jarvisItems.length === 0 ? (
            <div className="flex-1 rounded-xl border border-dashed border-cyan-800/70 bg-cyan-950/20 p-6 flex flex-col items-center justify-center text-center text-xs text-cyan-200/70 space-y-2">
              <p className="font-bold text-cyan-300">
                No cleared items under J.A.R.V.I.S. yet
              </p>
              <p>
                When a reviewer classifies a flagged report as{" "}
                <strong>Legitimate</strong> with a recorded reason, it moves
                here while retaining its original automated scan score.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {metrics.jarvisItems.map((rep) => renderItemCard(rep, "jarvis"))}
            </div>
          )}
        </section>

        {/* CENTER COLUMN: PROMINENT SEGMENTED OVERALL THREAT METER */}
        <section className="lg:col-span-1 rounded-2xl border border-slate-700 bg-[#05080c] text-slate-100 p-4 flex flex-col items-center justify-between gap-4">
          <div className="text-center space-y-1">
            <p className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
              THREAT
            </p>
            <p className="text-lg font-mono font-black text-white">
              {metrics.threatPercent}%
            </p>
          </div>

          {/* Vertical Segmented Meter on Desktop, Horizontal on Mobile */}
          <div className="flex lg:flex-col-reverse gap-1.5 items-center justify-center w-full py-2">
            {Array.from({ length: segments }).map((_, idx) => {
              const active = idx < filledSegments;
              let segColor = "bg-slate-800 border-slate-700";
              if (active) {
                if (idx >= 9) segColor = "bg-rose-500 border-rose-300 shadow-sm shadow-rose-500/60";
                else if (idx >= 5) segColor = "bg-orange-500 border-orange-300";
                else segColor = "bg-amber-400 border-amber-200";
              }
              return (
                <div
                  key={idx}
                  className={`h-3 w-full lg:w-8 lg:h-3.5 rounded-sm border transition-all ${segColor}`}
                />
              );
            })}
          </div>

          <div className="text-center space-y-1">
            <span
              className={`inline-block font-mono text-[10px] font-black px-2 py-0.5 rounded border ${metrics.colorClass}`}
            >
              {metrics.level}
            </span>
          </div>
        </section>

        {/* RIGHT PANEL: U.L.T.R.O.N. (RED / ORANGE) */}
        <section className="lg:col-span-5 rounded-2xl border-2 border-rose-500/55 bg-[#16080a] text-slate-100 p-5 sm:p-6 flex flex-col space-y-4">
          <div className="flex items-center justify-between border-b border-rose-500/30 pb-3">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-widest text-orange-400">
                CONTAINMENT • SUSPICIOUS & UNRESOLVED
              </p>
              <h3 className="text-xl font-black text-rose-400">
                🔴 U.L.T.R.O.N.
              </h3>
            </div>
            <span className="font-mono text-xs font-black px-3 py-1 rounded-full bg-rose-950 border border-rose-400/60 text-rose-200">
              {metrics.ultronItems.length} ACTIVE
            </span>
          </div>

          {metrics.ultronItems.length === 0 ? (
            <div className="flex-1 rounded-xl border border-dashed border-rose-800/70 bg-rose-950/20 p-6 flex flex-col items-center justify-center text-center text-xs text-rose-200/75 space-y-3">
              <p className="font-bold text-rose-300">
                No active threats or unresolved reports in U.L.T.R.O.N.
              </p>
              <p>
                {reports.length === 0
                  ? "Scan and report a message in Module 01 to populate the Defence Protocol."
                  : "All submitted reports have been reviewed and cleared under J.A.R.V.I.S."}
              </p>
              {reports.length === 0 && (
                <button
                  type="button"
                  onClick={() => onGoToScanner?.()}
                  className="px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 font-black text-xs cursor-pointer"
                >
                  Go to Scanner →
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {metrics.ultronItems.map((rep) => renderItemCard(rep, "ultron"))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
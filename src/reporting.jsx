import React, { useState, useEffect } from "react";
import { analyzeContent } from "./scanner.jsx";

const CLASSIFICATIONS = [
  {
    value: "Suspicious",
    label: "Suspicious (Confirm Threat → U.L.T.R.O.N.)",
    activeClass: "bg-rose-600 text-white border-rose-400",
  },
  {
    value: "Legitimate",
    label: "Legitimate (False Positive → J.A.R.V.I.S.)",
    activeClass: "bg-cyan-500 text-slate-950 border-cyan-300",
  },
  {
    value: "Inconclusive",
    label: "Inconclusive (Keep Unresolved → U.L.T.R.O.N.)",
    activeClass: "bg-amber-500 text-slate-950 border-amber-300",
  },
];

const FILTER_OPTIONS = [
  "All",
  "Review Requested",
  "Pending Review",
  "Suspicious",
  "Inconclusive",
  "Legitimate",
];

function GoldenHourResponder({
  reportText = "",
  trackingId = "DRAFT-PREVIEW",
  category = "UPI Fraud",
  darkMode = true,
}) {
  const [moneyLost, setMoneyLost] = useState(true);
  const [copied, setCopied] = useState(false);

  // Auto-extract Indicators of Compromise (IOCs) from pasted scam text
  const extractedUpi = [
    ...new Set(
      (reportText.match(/[a-zA-Z0-9._-]+@[a-zA-Z]{2,}/g) || []).filter(
        (v) => !v.includes(".")
      )
    ),
  ];

  const extractedUrls = [
    ...new Set(
      reportText.match(
        /(?:https?|hxxps?):\/\/[^\s"'<>]+|\b[a-z0-9-]+(?:\[\.\]|\(\.\))[a-z0-9.-]+(?:\/[^\s"'<>]*)?/gi
      ) || []
    ),
  ];

  const extractedPhones = [
    ...new Set(
      reportText.match(/(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/g) || []
    ),
  ];

  const dossierText = [
    `=== WATCHTOWER CYBER INCIDENT DOSSIER ===`,
    `Watchtower Case ID: ${trackingId}`,
    `Category: ${category}`,
    `Generated: ${new Date().toLocaleString()}`,
    `Action Route: ${
      moneyLost
        ? "FINANCIAL LOSS -> Call 1930 & File on cybercrime.gov.in (NCRP)"
        : "NO FINANCIAL LOSS -> Report on DoT Chakshu (sancharsaathi.gov.in/sfc)"
    }`,
    extractedUpi.length ? `Suspect UPI ID(s): ${extractedUpi.join(", ")}` : null,
    extractedPhones.length
      ? `Suspect Phone(s): ${extractedPhones.join(", ")}`
      : null,
    extractedUrls.length
      ? `Suspicious URL(s): ${extractedUrls.join(", ")}`
      : null,
    `Raw Scam Evidence:\n"${reportText.trim()}"`,
  ]
    .filter(Boolean)
    .join("\n");

  const handleCopyDossier = async () => {
    try {
      await navigator.clipboard.writeText(dossierText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      try {
        const tempArea = document.createElement("textarea");
        tempArea.value = dossierText;
        document.body.appendChild(tempArea);
        tempArea.select();
        document.execCommand("copy");
        document.body.removeChild(tempArea);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {
        setCopied(false);
      }
    }
  };

  return (
    <section
      className={`rounded-2xl border-2 p-6 space-y-4 ${
        moneyLost
          ? darkMode
            ? "bg-rose-950/35 border-rose-500/60 text-rose-50"
            : "bg-rose-50 border-rose-300 text-slate-900"
          : darkMode
          ? "bg-[#0c1612] border-emerald-500/50 text-emerald-50"
          : "bg-emerald-50 border-emerald-300 text-slate-900"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider px-2.5 py-0.5 rounded bg-rose-600 text-white font-bold">
            ⚡ Rapid Victim Action Protocol
          </span>
          <h4 className="text-base sm:text-lg font-black mt-1.5">
            {moneyLost
              ? "Golden Hour Active: Freeze Funds Within 60 Mins"
              : "Preventive Triage: Report Fraud Attempt to Chakshu"}
          </h4>
        </div>

        {/* Loss vs No-Loss Triage Switch */}
        <div className="flex rounded-xl overflow-hidden border border-emerald-800/60 text-xs font-bold shrink-0">
          <button
            type="button"
            onClick={() => setMoneyLost(true)}
            className={`px-3 py-2 cursor-pointer transition ${
              moneyLost ? "bg-rose-600 text-white" : "bg-transparent opacity-70"
            }`}
          >
            💸 Money Debited
          </button>
          <button
            type="button"
            onClick={() => setMoneyLost(false)}
            className={`px-3 py-2 cursor-pointer transition ${
              !moneyLost
                ? "bg-emerald-500 text-slate-950"
                : "bg-transparent opacity-70"
            }`}
          >
            🛡️ No Loss Yet
          </button>
        </div>
      </div>

      {/* Auto-Extracted IOC Badges */}
      {(extractedUpi.length > 0 ||
        extractedUrls.length > 0 ||
        extractedPhones.length > 0) && (
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
          <span className="opacity-75">Auto-Extracted IOCs:</span>
          {extractedUpi.map((upi) => (
            <span
              key={upi}
              className="px-2.5 py-1 rounded-lg bg-amber-950/80 text-amber-200 border border-amber-500/40"
            >
              UPI: {upi}
            </span>
          ))}
          {extractedPhones.map((ph) => (
            <span
              key={ph}
              className="px-2.5 py-1 rounded-lg bg-amber-950/80 text-amber-200 border border-amber-500/40"
            >
              TEL: {ph}
            </span>
          ))}
          {extractedUrls.map((u) => (
            <span
              key={u}
              className="px-2.5 py-1 rounded-lg bg-rose-950/80 text-rose-200 border border-rose-500/40 break-all"
            >
              URL: {u}
            </span>
          ))}
        </div>
      )}

      {/* Official Indian Cyber Response Routing */}
      {moneyLost ? (
        <div className="text-xs space-y-1.5 leading-relaxed opacity-95">
          <p>
            <strong>1. Dial 1930 Immediately (24×7 Toll-Free):</strong> Share
            your UTR/Transaction ID and Case <strong>{trackingId}</strong> to
            trigger a receiving-bank hold.
          </p>
          <p>
            <strong>
              2. File on NCRP &amp; Notify Bank Within 3 Working Days:
            </strong>{" "}
            Submit your formal complaint at{" "}
            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noreferrer"
              className="underline font-bold text-amber-300"
            >
              cybercrime.gov.in
            </a>{" "}
            and notify your bank within 3 working days to protect zero-liability
            eligibility.
          </p>
        </div>
      ) : (
        <div className="text-xs space-y-1.5 leading-relaxed opacity-95">
          <p>
            <strong>Report to DoT Chakshu (Within 30 Days):</strong> Since no
            money was lost, report the caller number, SMS header, or WhatsApp
            account at{" "}
            <a
              href="https://sancharsaathi.gov.in/sfc"
              target="_blank"
              rel="noreferrer"
              className="underline font-bold text-emerald-300"
            >
              sancharsaathi.gov.in/sfc
            </a>{" "}
            for telecom-level blocking.
          </p>
        </div>
      )}

      <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleCopyDossier}
          className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-black transition cursor-pointer"
        >
          {copied
            ? "✓ Complaint Dossier Copied!"
            : "📋 Copy 1930 / Bank-Ready Dossier"}
        </button>
        <span className="text-[11px] font-mono opacity-75">
          Includes auto-extracted IOCs + {trackingId}
        </span>
      </div>
    </section>
  );
}

export default function Reporting({
  prefillData,
  reports = [],
  setReports,
  reviewerUnlocked = false,
  setReviewerUnlocked,
  onRequestReview,
  onClassifyReport,
  onOpenDefence,
  darkMode = true,
}) {
  const [viewMode, setViewMode] = useState("user");
  const [category, setCategory] = useState("UPI Fraud");
  const [description, setDescription] = useState("");
  const [evidenceName, setEvidenceName] = useState("");
  const [requestReviewOnSubmit, setRequestReviewOnSubmit] = useState(false);
  const [reviewRequestNote, setReviewRequestNote] = useState("");
  const [attachedAutoCheck, setAttachedAutoCheck] = useState(null);
  const [formError, setFormError] = useState("");
  const [submittedId, setSubmittedId] = useState(null);
  const [lastSubmitted, setLastSubmitted] = useState(null);
  const [selectedDossierReport, setSelectedDossierReport] = useState(null);

  // User-side review request inputs on existing reports
  const [openReviewPromptId, setOpenReviewPromptId] = useState(null);
  const [existingReviewReasons, setExistingReviewReasons] = useState({});

  // Compact row expand/collapse state
  const [expandedCards, setExpandedCards] = useState({});

  // Reviewer lock & classification drafts
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);
  const [statusFilter, setStatusFilter] = useState("All");
  const [noteDrafts, setNoteDrafts] = useState({});
  const [reviewDrafts, setReviewDrafts] = useState({});
  const [reviewErrors, setReviewErrors] = useState({});

  useEffect(() => {
    if (prefillData?.text) {
      setCategory(prefillData.category || "Phishing");
      setDescription(prefillData.text);
      setAttachedAutoCheck(prefillData.automatedCheck || null);
      setRequestReviewOnSubmit(Boolean(prefillData.requestReview));
      setReviewRequestNote("");
      setViewMode("user");
      setSubmittedId(null);
      setLastSubmitted(null);
      setSelectedDossierReport(null);
      setFormError("");
    }
  }, [prefillData]);

  const toggleExpand = (id) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setEvidenceName(file.name);
  };

  const handleSubmitReport = (e) => {
    e.preventDefault();
    const trimmedDesc = description.trim();
    if (!trimmedDesc) {
      setFormError("Please enter the suspicious URL, SMS, or incident details.");
      return;
    }

    setFormError("");
    const newId = `CFR-2026-${Math.floor(100 + Math.random() * 899)}`;
    const now = new Date();
    const stamp = now.toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    // Preserve Scanner's automated result or compute a baseline rule check automatically
    let automatedCheck = attachedAutoCheck;
    if (!automatedCheck) {
      const auto = analyzeContent(trimmedDesc);
      automatedCheck = {
        level: auto.level,
        totalScore: auto.totalScore,
        triggeredRules: auto.triggered.map((r) => r.shortTitle),
        scannedAt: auto.scannedAt,
      };
    }

    const initialNotes = [
      {
        timestamp: stamp,
        text: `Incident submitted. Automated check recorded: ${automatedCheck.level} (${automatedCheck.totalScore} pts). Routed to U.L.T.R.O.N. pending manual review.`,
      },
    ];

    if (requestReviewOnSubmit) {
      initialNotes.push({
        timestamp: stamp,
        text: reviewRequestNote.trim()
          ? `User requested false-positive review: "${reviewRequestNote.trim()}"`
          : "User requested false-positive review on submission.",
      });
    }

    const newReport = {
      id: newId,
      category,
      description: trimmedDesc,
      evidence: evidenceName || "No file attached",
      status: requestReviewOnSubmit ? "Review Requested" : "Submitted",
      createdAt: now.toLocaleDateString([], {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      automatedCheck,
      reviewRequested: requestReviewOnSubmit,
      reviewRequestReason: requestReviewOnSubmit
        ? reviewRequestNote.trim() ||
          "Flagged by automated checker; user believes this may be legitimate."
        : "",
      manualReview: null,
      notes: initialNotes,
    };

    if (typeof setReports === "function") {
      setReports((prev) => [newReport, ...prev]);
    }

    setSubmittedId(newId);
    setLastSubmitted({
      id: newId,
      text: trimmedDesc,
      category,
    });
    setSelectedDossierReport(null);
    setDescription("");
    setEvidenceName("");
    setRequestReviewOnSubmit(false);
    setReviewRequestNote("");
    setAttachedAutoCheck(null);
  };

  const handleAddNote = (reportId) => {
    const text = (noteDrafts[reportId] || "").trim();
    if (!text || typeof setReports !== "function") return;

    const stamp = new Date().toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    setReports((prev) =>
      prev.map((rep) =>
        rep.id === reportId
          ? {
              ...rep,
              notes: [...rep.notes, { timestamp: stamp, text }],
            }
          : rep
      )
    );

    setNoteDrafts((prev) => ({ ...prev, [reportId]: "" }));
  };

  const handleUnlockReviewer = (e) => {
    e.preventDefault();
    if (pinInput.trim() === "1234") {
      setReviewerUnlocked?.(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const submitManualClassification = (rep) => {
    const draft = reviewDrafts[rep.id] || {
      classification: rep.manualReview?.classification || "Legitimate",
      reason: "",
    };

    if (!draft.reason || !draft.reason.trim()) {
      setReviewErrors((prev) => ({
        ...prev,
        [rep.id]: "A reviewer reason is required before saving this classification.",
      }));
      return;
    }

    const ok = onClassifyReport?.(rep.id, draft.classification, draft.reason);
    if (ok) {
      setReviewErrors((prev) => ({ ...prev, [rep.id]: "" }));
      setReviewDrafts((prev) => ({
        ...prev,
        [rep.id]: { classification: draft.classification, reason: "" },
      }));
    }
  };

  const getAutoBadge = (level) => {
    if (level === "High Risk")
      return "bg-rose-950 text-rose-300 border-rose-500/50";
    if (level === "Medium Risk")
      return "bg-amber-950 text-amber-300 border-amber-500/50";
    return "bg-emerald-950 text-emerald-300 border-emerald-500/50";
  };

  const getManualBadge = (manualReview) => {
    if (!manualReview) {
      return "bg-slate-800 text-slate-300 border-slate-600";
    }
    if (manualReview.classification === "Legitimate") {
      return "bg-cyan-950 text-cyan-300 border-cyan-500/60";
    }
    if (manualReview.classification === "Suspicious") {
      return "bg-rose-950 text-rose-300 border-rose-500/60";
    }
    return "bg-amber-950 text-amber-300 border-amber-500/60";
  };

  const filteredReports = reports.filter((r) => {
    if (statusFilter === "All") return true;
    if (statusFilter === "Review Requested")
      return r.reviewRequested && !r.manualReview;
    if (statusFilter === "Pending Review") return !r.manualReview;
    return r.manualReview?.classification === statusFilter;
  });

  const activeDossier = description.trim()
    ? {
        id: "DRAFT-PREVIEW",
        text: description,
        category,
      }
    : selectedDossierReport || lastSubmitted;

  const cardSurface = darkMode
    ? "bg-[#0c1612] border-emerald-900/70 text-emerald-50"
    : "bg-white border-emerald-200 text-slate-900";

  const subSurface = darkMode
    ? "bg-[#070e0b] border-emerald-800/70"
    : "bg-emerald-50/60 border-emerald-200";

  return (
    <div className="space-y-8">
      {/* Header + View Switcher */}
      <section className={`rounded-2xl border p-6 sm:p-8 ${cardSurface}`}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">
              Module 02 • Reporting, False-Positive Appeals & Manual Audit
            </p>
            <h2 className="text-2xl sm:text-3xl font-black mt-1">
              Fraud Reporting & Review Console
            </h2>
            <p
              className={`text-sm mt-1.5 ${
                darkMode ? "text-emerald-200/75" : "text-slate-600"
              }`}
            >
              Submit suspicious items, generate 1930 / Chakshu action dossiers,
              request false-positive reviews, and classify cases.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setViewMode("user")}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                viewMode === "user"
                  ? "bg-emerald-500 text-slate-950"
                  : darkMode
                  ? "bg-[#070e0b] text-emerald-200 border border-emerald-900"
                  : "bg-emerald-50 text-emerald-900 border border-emerald-200"
              }`}
            >
              📝 Submit & Track ({reports.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode("reviewer")}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                viewMode === "reviewer"
                  ? "bg-emerald-500 text-slate-950"
                  : darkMode
                  ? "bg-[#070e0b] text-emerald-200 border border-emerald-900"
                  : "bg-emerald-50 text-emerald-900 border border-emerald-200"
              }`}
            >
              🛡️ Reviewer Console
            </button>
          </div>
        </div>
      </section>

      {/* VIEW 1: USER SUBMISSION + GOLDEN HOUR RESPONDER + TRACKING */}
      {viewMode === "user" && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-7">
          <div className="lg:col-span-3 space-y-6">
            <form
              onSubmit={handleSubmitReport}
              className={`rounded-2xl border p-6 sm:p-8 space-y-5 ${cardSurface}`}
            >
              <h3 className="text-xl font-bold">
                {requestReviewOnSubmit
                  ? "⚖️ Submit False-Positive Review Request"
                  : "🚨 Submit Cyber Fraud Incident"}
              </h3>

              {attachedAutoCheck && (
                <div className="rounded-xl border border-cyan-500/40 bg-cyan-950/40 p-3.5 text-xs text-cyan-100 space-y-1">
                  <p className="font-bold text-cyan-300">
                    ✓ Original Automated Scan Attached (Preserved for Audit)
                  </p>
                  <p className="font-mono">
                    Automated Verdict: {attachedAutoCheck.level} (
                    {attachedAutoCheck.totalScore} pts) • Rules:{" "}
                    {attachedAutoCheck.triggeredRules?.length
                      ? attachedAutoCheck.triggeredRules.join(", ")
                      : "None"}
                  </p>
                </div>
              )}

              {submittedId && (
                <div className="rounded-xl border border-emerald-500/60 bg-emerald-950/70 p-4 text-xs text-emerald-100 space-y-2">
                  <p className="font-bold text-sm text-emerald-300">
                    ✅ Report Logged — Tracking ID: {submittedId}
                  </p>
                  <p>
                    Original automated check retained. Case is now live in the
                    U.L.T.R.O.N. defence queue awaiting manual review.
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenDefence?.()}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500 text-slate-950 font-bold cursor-pointer"
                  >
                    Open Defence Protocol →
                  </button>
                </div>
              )}

              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase text-emerald-400">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={`w-full rounded-xl border p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    darkMode
                      ? "bg-[#070e0b] border-emerald-800 text-emerald-50"
                      : "bg-white border-emerald-300 text-slate-900"
                  }`}
                >
                  <option value="UPI Fraud">UPI Fraud</option>
                  <option value="Banking Scam">Banking Scam</option>
                  <option value="Phishing">Phishing</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase text-emerald-400">
                  Message Content / Suspicious URL
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    if (formError) setFormError("");
                  }}
                  placeholder="Paste the message or URL that was flagged or suspected of fraud..."
                  className={`w-full rounded-xl border p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                    darkMode
                      ? "bg-[#070e0b] border-emerald-800 text-emerald-50 placeholder-emerald-500/40"
                      : "bg-white border-emerald-300 text-slate-900 placeholder-slate-400"
                  }`}
                />
                {formError && (
                  <p className="text-xs font-semibold text-rose-400">
                    {formError}
                  </p>
                )}
              </div>

              {/* False-Positive Review Request Checkbox */}
              <div className={`rounded-xl border p-4 space-y-3 ${subSurface}`}>
                <label className="flex items-start gap-3 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={requestReviewOnSubmit}
                    onChange={(e) => setRequestReviewOnSubmit(e.target.checked)}
                    className="mt-0.5 accent-cyan-400"
                  />
                  <span>
                    <strong className="text-cyan-400 block">
                      ⚖️ Request Manual Review (Possible False Positive)
                    </strong>
                    Flag this entry for human verification if the automated rule
                    engine misclassified a legitimate message.
                  </span>
                </label>

                {requestReviewOnSubmit && (
                  <input
                    type="text"
                    value={reviewRequestNote}
                    onChange={(e) => setReviewRequestNote(e.target.value)}
                    placeholder="Optional: explain why you think this message is legitimate (e.g., official HR reminder)..."
                    className={`w-full rounded-lg border px-3 py-2 text-xs ${
                      darkMode
                        ? "bg-[#0c1612] border-cyan-800 text-emerald-50"
                        : "bg-white border-cyan-300 text-slate-900"
                    }`}
                  />
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-mono uppercase text-emerald-400">
                  Supporting Evidence (Optional)
                </label>
                <input
                  type="file"
                  accept="image/*,.pdf,.txt"
                  onChange={handleFileChange}
                  className={`w-full rounded-xl border p-3 text-xs ${
                    darkMode
                      ? "bg-[#070e0b] border-emerald-800 text-emerald-200"
                      : "bg-white border-emerald-300 text-slate-700"
                  }`}
                />
                {evidenceName && (
                  <p className="text-xs font-mono text-emerald-400">
                    Attached metadata: {evidenceName}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-black tracking-wide transition cursor-pointer"
              >
                {requestReviewOnSubmit
                  ? "⚖️ Submit & Request Manual Review"
                  : "🚨 Submit Fraud Report"}
              </button>
            </form>

            {/* Golden Hour Emergency Responder & 1930 / Chakshu Dossier Generator */}
            {activeDossier && (
              <GoldenHourResponder
                reportText={activeDossier.text}
                trackingId={activeDossier.id}
                category={activeDossier.category}
                darkMode={darkMode}
              />
            )}
          </div>

          {/* Compact Tracked Incident List with Expandable Breakdown & Request Review */}
          <aside
            className={`lg:col-span-2 rounded-2xl border p-6 space-y-4 ${cardSurface}`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">Tracked Reports</h3>
              <span className="text-xs font-mono text-emerald-400">
                {reports.length} TOTAL
              </span>
            </div>

            {reports.length === 0 ? (
              <div
                className={`rounded-xl border border-dashed p-6 text-center text-xs space-y-2 ${subSurface}`}
              >
                <p className="font-bold">No reports logged yet.</p>
                <p className="opacity-75">
                  Scan a message in Module 01 or submit a report on the left to
                  start tracking automated vs. manual verdicts.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                {reports.map((rep) => {
                  const isExpanded = Boolean(expandedCards[rep.id]);
                  const isCleared =
                    rep.manualReview?.classification === "Legitimate";

                  return (
                    <div
                      key={rep.id}
                      className={`rounded-xl border p-3.5 space-y-2.5 text-xs ${subSurface}`}
                    >
                      {/* Compact Summary Row */}
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold text-emerald-400">
                          {rep.id}
                        </span>
                        <span
                          className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded border ${
                            isCleared
                              ? "bg-cyan-950 text-cyan-300 border-cyan-500/50"
                              : "bg-rose-950 text-rose-300 border-rose-500/50"
                          }`}
                        >
                          {isCleared ? "J.A.R.V.I.S." : "U.L.T.R.O.N."}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border ${getAutoBadge(
                            rep.automatedCheck?.level
                          )}`}
                        >
                          AUTO: {rep.automatedCheck?.level}
                        </span>
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded border ${getManualBadge(
                            rep.manualReview
                          )}`}
                        >
                          MANUAL:{" "}
                          {rep.manualReview
                            ? rep.manualReview.classification
                            : rep.reviewRequested
                            ? "Review Requested"
                            : "Pending"}
                        </span>
                      </div>

                      <p className="line-clamp-2 opacity-85">
                        {rep.description}
                      </p>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => toggleExpand(rep.id)}
                          className="text-[11px] font-mono text-emerald-400 hover:underline cursor-pointer"
                        >
                          {isExpanded
                            ? "▲ Hide Breakdown"
                            : "▼ View Auto vs Manual"}
                        </button>

                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedDossierReport({
                                id: rep.id,
                                text: rep.description,
                                category: rep.category,
                              })
                            }
                            className="px-2 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[11px] font-bold hover:bg-amber-500/30 cursor-pointer"
                          >
                            ⚡ 1930 Dossier
                          </button>

                          {!rep.manualReview && !rep.reviewRequested && (
                            <button
                              type="button"
                              onClick={() =>
                                setOpenReviewPromptId(
                                  openReviewPromptId === rep.id ? null : rep.id
                                )
                              }
                              className="px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[11px] font-bold hover:bg-cyan-500/30 cursor-pointer"
                            >
                              ⚖️ Request Review
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Inline Review Request Prompt */}
                      {openReviewPromptId === rep.id && (
                        <div className="pt-2 border-t border-emerald-900/50 space-y-2">
                          <input
                            type="text"
                            value={existingReviewReasons[rep.id] || ""}
                            onChange={(e) =>
                              setExistingReviewReasons((prev) => ({
                                ...prev,
                                [rep.id]: e.target.value,
                              }))
                            }
                            placeholder="Why might this be a false positive?"
                            className={`w-full rounded-lg border px-2.5 py-1.5 text-xs ${
                              darkMode
                                ? "bg-[#0c1612] border-cyan-700 text-emerald-50"
                                : "bg-white border-cyan-300 text-slate-900"
                            }`}
                          />
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onRequestReview?.(
                                  rep.id,
                                  existingReviewReasons[rep.id] || ""
                                );
                                setOpenReviewPromptId(null);
                              }}
                              className="px-3 py-1 rounded-lg bg-cyan-500 text-slate-950 font-bold text-[11px] cursor-pointer"
                            >
                              Submit Review Request
                            </button>
                            <button
                              type="button"
                              onClick={() => setOpenReviewPromptId(null)}
                              className="px-2.5 py-1 rounded-lg border border-slate-700 text-[11px] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Expandable Automated vs Manual Breakdown */}
                      {isExpanded && (
                        <div className="pt-2.5 border-t border-emerald-900/60 space-y-2 text-[11px]">
                          <div className="rounded-lg bg-slate-950/60 border border-slate-800 p-2.5 space-y-1">
                            <p className="font-mono font-bold text-slate-300">
                              1. AUTOMATED CHECK (RETAINED)
                            </p>
                            <p>
                              Verdict: {rep.automatedCheck?.level} (
                              {rep.automatedCheck?.totalScore ?? 0} pts)
                            </p>
                            <p className="opacity-75">
                              Rules:{" "}
                              {rep.automatedCheck?.triggeredRules?.length
                                ? rep.automatedCheck.triggeredRules.join(" • ")
                                : "No rules triggered"}
                            </p>
                          </div>

                          <div className="rounded-lg bg-slate-950/60 border border-slate-800 p-2.5 space-y-1">
                            <p className="font-mono font-bold text-cyan-300">
                              2. MANUAL REVIEW STATUS
                            </p>
                            {rep.manualReview ? (
                              <>
                                <p>
                                  Classification:{" "}
                                  <strong>
                                    {rep.manualReview.classification}
                                  </strong>{" "}
                                  ({rep.manualReview.reviewedAt})
                                </p>
                                <p>Reason: {rep.manualReview.reason}</p>
                              </>
                            ) : (
                              <p className="opacity-80">
                                {rep.reviewRequested
                                  ? `Awaiting reviewer verification. Appeal note: ${rep.reviewRequestReason}`
                                  : "Not yet manually reviewed."}
                              </p>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* VIEW 2: REVIEWER CONSOLE */}
      {viewMode === "reviewer" && (
        <section className={`rounded-2xl border p-6 sm:p-8 space-y-6 ${cardSurface}`}>
          {!reviewerUnlocked ? (
            <form
              onSubmit={handleUnlockReviewer}
              className="max-w-md mx-auto py-8 text-center space-y-4"
            >
              <p className="text-3xl">🔐</p>
              <h3 className="text-xl font-black">Authorized Reviewer Access</h3>
              <p
                className={`text-xs ${
                  darkMode ? "text-emerald-200/75" : "text-slate-600"
                }`}
              >
                Enter reviewer PIN (<strong>1234</strong>) to classify cases as
                Suspicious, Legitimate, or Inconclusive. Unlocking here also
                enables inline triage in the U.L.T.R.O.N. panel.
              </p>
              <input
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Enter PIN (1234)"
                className={`w-full rounded-xl border p-3 text-center font-mono text-sm ${
                  darkMode
                    ? "bg-[#070e0b] border-emerald-800 text-emerald-50"
                    : "bg-white border-emerald-300 text-slate-900"
                }`}
              />
              {pinError && (
                <p className="text-xs text-rose-400 font-semibold">
                  Incorrect PIN. Use 1234.
                </p>
              )}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-black transition cursor-pointer"
              >
                Unlock Reviewer Console
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h3 className="text-xl font-bold">
                    Reviewer Classification & Audit Console
                  </h3>
                  <p className="text-xs text-emerald-400 font-mono">
                    UNLOCKED • CLASSIFY AS SUSPICIOUS, LEGITIMATE, OR INCONCLUSIVE
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {FILTER_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setStatusFilter(opt)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        statusFilter === opt
                          ? "bg-emerald-500 text-slate-950 border-emerald-400"
                          : darkMode
                          ? "bg-[#070e0b] text-emerald-200 border-emerald-800"
                          : "bg-emerald-50 text-emerald-900 border-emerald-200"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {filteredReports.length === 0 ? (
                <div
                  className={`rounded-xl border border-dashed p-8 text-center text-xs ${subSurface}`}
                >
                  No reports match this filter.
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredReports.map((rep) => {
                    const draft = reviewDrafts[rep.id] || {
                      classification:
                        rep.manualReview?.classification || "Legitimate",
                      reason: "",
                    };
                    const isCleared =
                      rep.manualReview?.classification === "Legitimate";

                    return (
                      <div
                        key={rep.id}
                        className={`rounded-2xl border p-5 space-y-4 ${subSurface}`}
                      >
                        {/* Compact Top Row */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-black text-sm text-emerald-400">
                              {rep.id}
                            </span>
                            <span
                              className={`text-xs font-mono px-2.5 py-0.5 rounded border ${getAutoBadge(
                                rep.automatedCheck?.level
                              )}`}
                            >
                              AUTO: {rep.automatedCheck?.level} (
                              {rep.automatedCheck?.totalScore ?? 0} pts)
                            </span>
                            <span
                              className={`text-xs font-mono px-2.5 py-0.5 rounded border ${getManualBadge(
                                rep.manualReview
                              )}`}
                            >
                              MANUAL:{" "}
                              {rep.manualReview
                                ? rep.manualReview.classification
                                : "Unreviewed"}
                            </span>
                            {rep.reviewRequested && !rep.manualReview && (
                              <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/50">
                                ⚖️ Review Requested
                              </span>
                            )}
                          </div>

                          <span
                            className={`text-xs font-mono font-bold px-2.5 py-1 rounded border ${
                              isCleared
                                ? "bg-cyan-950 text-cyan-300 border-cyan-500/50"
                                : "bg-rose-950 text-rose-300 border-rose-500/50"
                            }`}
                          >
                            PANEL: {isCleared ? "J.A.R.V.I.S." : "U.L.T.R.O.N."}
                          </span>
                        </div>

                        <p className="text-sm leading-relaxed">
                          {rep.description}
                        </p>

                        {rep.reviewRequested && rep.reviewRequestReason && (
                          <div className="rounded-xl border border-cyan-500/40 bg-cyan-950/30 p-3 text-xs text-cyan-200">
                            <strong>User Appeal Note:</strong>{" "}
                            {rep.reviewRequestReason}
                          </div>
                        )}

                        {rep.manualReview && (
                          <div className="rounded-xl border border-slate-700 bg-slate-950/70 p-3 text-xs space-y-1">
                            <p className="font-mono font-bold text-cyan-300">
                              CURRENT MANUAL VERDICT:{" "}
                              {rep.manualReview.classification} (
                              {rep.manualReview.reviewedAt})
                            </p>
                            <p>
                              <strong>Recorded Reason:</strong>{" "}
                              {rep.manualReview.reason}
                            </p>
                          </div>
                        )}

                        {/* Manual Classification Controls */}
                        <div className="rounded-xl border border-emerald-900/60 p-4 space-y-3 bg-black/20">
                          <p className="text-xs font-mono uppercase text-emerald-400">
                            Record Manual Review Verdict (Retains Original
                            Automated Score)
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                            {CLASSIFICATIONS.map((c) => {
                              const selected = draft.classification === c.value;
                              return (
                                <button
                                  key={c.value}
                                  type="button"
                                  onClick={() =>
                                    setReviewDrafts((prev) => ({
                                      ...prev,
                                      [rep.id]: {
                                        ...draft,
                                        classification: c.value,
                                      },
                                    }))
                                  }
                                  className={`px-3 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                                    selected
                                      ? c.activeClass
                                      : darkMode
                                      ? "bg-[#0c1612] text-emerald-200 border-emerald-900 hover:border-emerald-600"
                                      : "bg-white text-slate-700 border-slate-300"
                                  }`}
                                >
                                  {c.label}
                                </button>
                              );
                            })}
                          </div>

                          <div className="flex flex-col sm:flex-row gap-2">
                            <input
                              type="text"
                              value={draft.reason}
                              onChange={(e) => {
                                setReviewDrafts((prev) => ({
                                  ...prev,
                                  [rep.id]: {
                                    ...draft,
                                    reason: e.target.value,
                                  },
                                }));
                                if (reviewErrors[rep.id]) {
                                  setReviewErrors((prev) => ({
                                    ...prev,
                                    [rep.id]: "",
                                  }));
                                }
                              }}
                              placeholder="Required: enter reviewer justification / evidence reason..."
                              className={`flex-1 rounded-lg border px-3 py-2 text-xs ${
                                darkMode
                                  ? "bg-[#0c1612] border-emerald-800 text-emerald-50"
                                  : "bg-white border-emerald-300 text-slate-900"
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => submitManualClassification(rep)}
                              className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black transition cursor-pointer"
                            >
                              Apply Classification
                            </button>
                          </div>

                          {reviewErrors[rep.id] && (
                            <p className="text-xs font-semibold text-rose-400">
                              {reviewErrors[rep.id]}
                            </p>
                          )}
                        </div>

                        {/* Audit Trail + Progress Note */}
                        <div className="space-y-2 pt-2 border-t border-emerald-900/50">
                          <p className="text-xs font-mono uppercase text-emerald-400">
                            Audit Log ({rep.notes.length}):
                          </p>
                          <ul className="space-y-1 text-xs">
                            {rep.notes.map((n, idx) => (
                              <li key={idx} className="flex gap-2">
                                <span className="font-mono text-emerald-400 shrink-0">
                                  [{n.timestamp}]
                                </span>
                                <span>{n.text}</span>
                              </li>
                            ))}
                          </ul>

                          <div className="flex flex-col sm:flex-row gap-2 pt-1">
                            <input
                              type="text"
                              value={noteDrafts[rep.id] || ""}
                              onChange={(e) =>
                                setNoteDrafts((prev) => ({
                                  ...prev,
                                  [rep.id]: e.target.value,
                                }))
                              }
                              placeholder="Append additional progress note..."
                              className={`flex-1 rounded-lg border px-3 py-2 text-xs ${
                                darkMode
                                  ? "bg-[#0c1612] border-emerald-800 text-emerald-50"
                                  : "bg-white border-emerald-300 text-slate-900"
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() => handleAddNote(rep.id)}
                              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition cursor-pointer"
                            >
                              + Append Note
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
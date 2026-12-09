import React, { useState, useEffect, useMemo } from "react";
import Scanner from "./scanner.jsx";
import Reporting from "./reporting.jsx";
import Learning from "./learning.jsx";
import Defence from "./defence.jsx";

const INITIAL_REPORTS = [];

const INITIAL_PROGRESS = {
  completedSimulations: [],
  quizHistory: [],
  bestScore: 0,
};

const STEPS = [
  { id: "scanner", num: "01", label: "Scan Link / Message", icon: "🔍" },
  { id: "reporting", num: "02", label: "Report & Track", icon: "🚨" },
  { id: "learning", num: "03", label: "Learn & Quiz", icon: "🎓" },
  { id: "defence", num: "04", label: "Defence Protocol", icon: "🛡️" },
];

function normalizeReport(rep) {
  return {
    ...rep,
    automatedCheck: rep.automatedCheck || {
      level: "Medium Risk",
      totalScore: 0,
      triggeredRules: [],
      scannedAt: rep.createdAt || "Legacy Entry",
    },
    reviewRequested: Boolean(rep.reviewRequested),
    reviewRequestReason: rep.reviewRequestReason || "",
    manualReview: rep.manualReview || null, // { classification: "Suspicious" | "Legitimate" | "Inconclusive", reason, reviewedAt }
    notes: Array.isArray(rep.notes) ? rep.notes : [],
  };
}

export function computeThreatMetrics(reports) {
  const jarvisItems = reports.filter(
    (r) => r.manualReview?.classification === "Legitimate"
  );
  const ultronItems = reports.filter(
    (r) => r.manualReview?.classification !== "Legitimate"
  );

  const verifiedSuspicious = ultronItems.filter(
    (r) => r.manualReview?.classification === "Suspicious"
  ).length;
  const inconclusiveCount = ultronItems.filter(
    (r) => r.manualReview?.classification === "Inconclusive"
  ).length;
  const pendingReviewCount = ultronItems.filter((r) => !r.manualReview).length;

  let score = 0;
  ultronItems.forEach((item) => {
    if (item.manualReview?.classification === "Suspicious") {
      score += 35;
    } else if (item.manualReview?.classification === "Inconclusive") {
      score += 20;
    } else if (item.automatedCheck?.level === "High Risk") {
      score += 30;
    } else if (item.automatedCheck?.level === "Medium Risk") {
      score += 20;
    } else {
      score += 10;
    }
  });

  const threatPercent = Math.min(100, score);

  let level = "NOMINAL";
  let statusText = "All systems clear";
  let colorClass = "text-cyan-400 border-cyan-500/50 bg-cyan-950/60";
  let barColor = "bg-cyan-400";

  if (threatPercent >= 75) {
    level = "CRITICAL";
    statusText = "Active high-severity threats under U.L.T.R.O.N.";
    colorClass = "text-rose-300 border-rose-500/60 bg-rose-950/70";
    barColor = "bg-rose-500";
  } else if (threatPercent >= 40) {
    level = "ELEVATED";
    statusText = "Suspicious or unresolved items require defence triage";
    colorClass = "text-orange-300 border-orange-500/60 bg-orange-950/70";
    barColor = "bg-orange-500";
  } else if (threatPercent > 0) {
    level = "GUARDED";
    statusText = "Unresolved items active under U.L.T.R.O.N.";
    colorClass = "text-amber-300 border-amber-500/60 bg-amber-950/70";
    barColor = "bg-amber-400";
  }

  return {
    jarvisItems,
    ultronItems,
    verifiedSuspicious,
    inconclusiveCount,
    pendingReviewCount,
    threatPercent,
    level,
    statusText,
    colorClass,
    barColor,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState("scanner");
  const [darkMode, setDarkMode] = useState(() => {
    try {
      const savedTheme = localStorage.getItem("watchtower_theme");
      return savedTheme ? JSON.parse(savedTheme) : true;
    } catch {
      return true;
    }
  });
  const [prefillData, setPrefillData] = useState(null);
  const [reviewerUnlocked, setReviewerUnlocked] = useState(false);

  const [reports, setReports] = useState(() => {
    try {
      const saved = localStorage.getItem("watchtower_reports");
      const parsed = saved ? JSON.parse(saved) : INITIAL_REPORTS;
      return Array.isArray(parsed) ? parsed.map(normalizeReport) : [];
    } catch {
      return INITIAL_REPORTS;
    }
  });

  const [progress, setProgress] = useState(() => {
    try {
      const saved = localStorage.getItem("watchtower_progress");
      return saved ? JSON.parse(saved) : INITIAL_PROGRESS;
    } catch {
      return INITIAL_PROGRESS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("watchtower_theme", JSON.stringify(darkMode));
    } catch {}
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem("watchtower_reports", JSON.stringify(reports));
    } catch (err) {
      console.error("Failed to save reports:", err);
    }
  }, [reports]);

  useEffect(() => {
    try {
      localStorage.setItem("watchtower_progress", JSON.stringify(progress));
    } catch (err) {
      console.error("Failed to save progress:", err);
    }
  }, [progress]);

  const metrics = useMemo(() => computeThreatMetrics(reports), [reports]);

  const handleReportScam = (
    inputText,
    detectedCategory = "Phishing",
    automatedCheck = null,
    requestReviewFlag = false
  ) => {
    setPrefillData({
      text: inputText,
      category: detectedCategory,
      automatedCheck,
      requestReview: requestReviewFlag,
      timestamp: Date.now(),
    });
    setActiveTab("reporting");
  };

  const handleRequestReview = (reportId, reasonText = "") => {
    const stamp = new Date().toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    setReports((prev) =>
      prev.map((rep) => {
        if (rep.id !== reportId) return rep;
        const trimmedReason = reasonText.trim();
        return {
          ...rep,
          reviewRequested: true,
          reviewRequestReason:
            trimmedReason ||
            rep.reviewRequestReason ||
            "User requested manual review for a potential false positive.",
          status:
            rep.manualReview?.classification === "Legitimate"
              ? rep.status
              : "Review Requested",
          notes: [
            ...rep.notes,
            {
              timestamp: stamp,
              text: trimmedReason
                ? `User requested manual review (False Positive check): "${trimmedReason}"`
                : "User requested manual review of automated classification.",
            },
          ],
        };
      })
    );
  };

  const handleClassifyReport = (reportId, classification, reason) => {
    const trimmedReason = reason.trim();
    if (!trimmedReason) return false;

    const stamp = new Date().toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const statusByClass = {
      Legitimate: "Cleared (False Positive)",
      Suspicious: "Verified Suspicious",
      Inconclusive: "Inconclusive (Unresolved)",
    };

    const panelTarget =
      classification === "Legitimate"
        ? "J.A.R.V.I.S. (Cleared)"
        : "U.L.T.R.O.N. (Active / Unresolved)";

    setReports((prev) =>
      prev.map((rep) => {
        if (rep.id !== reportId) return rep;
        return {
          ...rep,
          status: statusByClass[classification] || "Under Review",
          manualReview: {
            classification,
            reason: trimmedReason,
            reviewedAt: stamp,
          },
          notes: [
            ...rep.notes,
            {
              timestamp: stamp,
              text: `Manual Review → ${classification} [Routed to ${panelTarget}]. Reason: ${trimmedReason}`,
            },
          ],
        };
      })
    );

    return true;
  };

  const segments = 10;
  const filledSegments = Math.round((metrics.threatPercent / 100) * segments);

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        darkMode
          ? "bg-[#070d0a] text-emerald-50"
          : "bg-emerald-50/40 text-slate-900"
      }`}
    >
      {/* Top Navbar */}
      <header
        className={`sticky top-0 z-20 border-b backdrop-blur ${
          darkMode
            ? "bg-[#0b1410]/95 border-emerald-900/60"
            : "bg-white/95 border-emerald-200"
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center text-xl border ${
                darkMode
                  ? "bg-emerald-950 border-emerald-500/40 text-emerald-400"
                  : "bg-emerald-100 border-emerald-300 text-emerald-800"
              }`}
            >
              ☢️
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black tracking-tight">
                  WATCHTOWER
                </h1>
                <span
                  className={`text-[11px] font-mono uppercase px-2 py-0.5 rounded border ${
                    darkMode
                      ? "bg-emerald-950/80 text-emerald-400 border-emerald-700/60"
                      : "bg-emerald-100 text-emerald-800 border-emerald-300"
                  }`}
                >
                  Doomsday Grid
                </span>
              </div>
              <p
                className={`text-xs ${
                  darkMode ? "text-emerald-300/70" : "text-slate-600"
                }`}
              >
                Digital Safety & Digital Defence Protocol
              </p>
            </div>
          </div>

          {/* Nav Tabs + Theme Switch */}
          <div className="flex flex-wrap items-center gap-2">
            <nav className="flex flex-wrap gap-2">
              {STEPS.map((step) => {
                const isActive = activeTab === step.id;
                const isDefence = step.id === "defence";
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveTab(step.id)}
                    className={`px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer border ${
                      isActive
                        ? isDefence
                          ? "bg-cyan-500 text-slate-950 border-cyan-300 shadow-md shadow-cyan-950"
                          : darkMode
                          ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-950"
                          : "bg-emerald-700 text-white border-emerald-700 shadow-sm"
                        : darkMode
                        ? "bg-[#0f1c16] text-emerald-200/80 border-emerald-900/60 hover:border-emerald-500/50"
                        : "bg-white text-slate-700 border-emerald-200 hover:bg-emerald-50"
                    }`}
                  >
                    {step.icon} {step.label}
                    {isDefence && metrics.ultronItems.length > 0 && (
                      <span className="ml-1.5 px-1.5 py-0.5 text-[10px] font-mono rounded-full bg-rose-600 text-white">
                        {metrics.ultronItems.length}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold transition cursor-pointer border ${
                darkMode
                  ? "bg-[#0f1c16] text-emerald-300 border-emerald-800 hover:border-emerald-500"
                  : "bg-white text-slate-800 border-emerald-200 hover:bg-emerald-50"
              }`}
            >
              {darkMode ? "☀️ Light Mode" : "🟢 Doomsday Dark"}
            </button>
          </div>
        </div>

        {/* Live Overall Threat Indicator Bar (Always Visible) */}
        <div
          className={`border-t ${
            darkMode
              ? "bg-[#060b09] border-emerald-950"
              : "bg-slate-900 text-slate-100 border-slate-800"
          }`}
        >
          <div className="max-w-6xl mx-auto px-5 py-2 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono uppercase tracking-wider text-slate-400">
                OVERALL THREAT:
              </span>
              <span
                className={`font-mono font-black px-2.5 py-0.5 rounded border ${metrics.colorClass}`}
              >
                {metrics.level} ({metrics.threatPercent}%)
              </span>

              {/* Compact Segmented HUD Bar */}
              <div className="hidden sm:flex items-center gap-1" aria-hidden="true">
                {Array.from({ length: segments }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-2.5 w-3 rounded-xs transition-all ${
                      i < filledSegments ? metrics.barColor : "bg-slate-800"
                    }`}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 font-mono">
              <button
                type="button"
                onClick={() => setActiveTab("defence")}
                className="flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                J.A.R.V.I.S. CLEARED: {metrics.jarvisItems.length}
              </button>
              <span className="text-slate-700">|</span>
              <button
                type="button"
                onClick={() => setActiveTab("defence")}
                className="flex items-center gap-1.5 text-rose-400 hover:text-rose-300 cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                U.L.T.R.O.N. ACTIVE: {metrics.ultronItems.length}
              </button>
            </div>
          </div>
        </div>

        {/* 4-Step Flow Strip */}
        <div
          className={`border-t ${
            darkMode
              ? "bg-[#08100c] border-emerald-950"
              : "bg-emerald-50/70 border-emerald-100"
          }`}
        >
          <div className="max-w-6xl mx-auto px-5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              {STEPS.map((step, idx) => {
                const active = activeTab === step.id;
                return (
                  <React.Fragment key={step.id}>
                    <button
                      type="button"
                      onClick={() => setActiveTab(step.id)}
                      className={`flex items-center gap-1.5 font-mono cursor-pointer transition ${
                        active
                          ? step.id === "defence"
                            ? "text-cyan-400 font-bold"
                            : darkMode
                            ? "text-emerald-400 font-bold"
                            : "text-emerald-800 font-bold"
                          : darkMode
                          ? "text-emerald-200/50 hover:text-emerald-300"
                          : "text-slate-500 hover:text-slate-800"
                      }`}
                    >
                      <span>[{step.num}]</span>
                      <span>{step.label}</span>
                    </button>
                    {idx < STEPS.length - 1 && (
                      <span
                        className={
                          darkMode ? "text-emerald-800" : "text-emerald-300"
                        }
                      >
                        ──▶
                      </span>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
            <span
              className={`font-mono ${
                darkMode ? "text-emerald-400/70" : "text-emerald-700"
              }`}
            >
              AUTOMATED + MANUAL AUDIT PROTOCOL
            </span>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-5 py-8">
        {activeTab === "scanner" && (
          <Scanner onReportScam={handleReportScam} darkMode={darkMode} />
        )}

        {activeTab === "reporting" && (
          <Reporting
            prefillData={prefillData}
            reports={reports}
            setReports={setReports}
            reviewerUnlocked={reviewerUnlocked}
            setReviewerUnlocked={setReviewerUnlocked}
            onRequestReview={handleRequestReview}
            onClassifyReport={handleClassifyReport}
            onOpenDefence={() => setActiveTab("defence")}
            darkMode={darkMode}
          />
        )}

        {activeTab === "learning" && (
          <Learning
            progress={progress}
            setProgress={setProgress}
            darkMode={darkMode}
          />
        )}

        {activeTab === "defence" && (
          <Defence
            reports={reports}
            metrics={metrics}
            reviewerUnlocked={reviewerUnlocked}
            setReviewerUnlocked={setReviewerUnlocked}
            onClassifyReport={handleClassifyReport}
            onRequestReview={handleRequestReview}
            onGoToScanner={() => setActiveTab("scanner")}
            darkMode={darkMode}
          />
        )}
      </main>
    </div>
  );
}
import React, { useState, useEffect } from "react";
import Scanner from "./scanner.jsx";
import Reporting from "./reporting.jsx";
import Learning from "./learning.jsx";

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
];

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

  const [reports, setReports] = useState(() => {
    try {
      const saved = localStorage.getItem("watchtower_reports");
      return saved ? JSON.parse(saved) : INITIAL_REPORTS;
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

  const handleReportScam = (inputText, detectedCategory = "Phishing") => {
    setPrefillData({
      text: inputText,
      category: detectedCategory,
      timestamp: Date.now(),
    });
    setActiveTab("reporting");
  };

  return (
    <div
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        darkMode
          ? "bg-[#070d0a] text-emerald-50"
          : "bg-emerald-50/40 text-slate-900"
      }`}
    >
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
                Digital Safety & Cyber Fraud Prevention System
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <nav className="flex flex-wrap gap-2">
              {STEPS.map((step) => {
                const isActive = activeTab === step.id;
                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => setActiveTab(step.id)}
                    className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer border ${
                      isActive
                        ? darkMode
                          ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-md shadow-emerald-950"
                          : "bg-emerald-700 text-white border-emerald-700 shadow-sm"
                        : darkMode
                        ? "bg-[#0f1c16] text-emerald-200/80 border-emerald-900/60 hover:border-emerald-500/50"
                        : "bg-white text-slate-700 border-emerald-200 hover:bg-emerald-50"
                    }`}
                  >
                    {step.icon} {step.label}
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
              {darkMode ? "☀️ Light Mode" : "🟢 Dark Mode"}
            </button>
          </div>
        </div>

        <div
          className={`border-t ${
            darkMode
              ? "bg-[#08100c] border-emerald-950"
              : "bg-emerald-50/70 border-emerald-100"
          }`}
        >
          <div className="max-w-6xl mx-auto px-5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2 sm:gap-4">
              {STEPS.map((step, idx) => {
                const active = activeTab === step.id;
                return (
                  <React.Fragment key={step.id}>
                    <button
                      type="button"
                      onClick={() => setActiveTab(step.id)}
                      className={`flex items-center gap-1.5 font-mono cursor-pointer transition ${
                        active
                          ? darkMode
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
              RULE-BASED ENGINE • LOCAL PERSISTENCE
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-5 py-8">
        {activeTab === "scanner" && (
          <Scanner onReportScam={handleReportScam} darkMode={darkMode} />
        )}

        {activeTab === "reporting" && (
          <Reporting
            prefillData={prefillData}
            reports={reports}
            setReports={setReports}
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
      </main>
    </div>
  );
}
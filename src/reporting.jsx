import React, { useState, useEffect } from "react";

const STATUS_OPTIONS = [
  "Submitted",
  "Under Review",
  "Verified Scam",
  "Resolved",
];

export default function Reporting({
  prefillData,
  reports = [],
  setReports,
  darkMode = true,
}) {
  const [viewMode, setViewMode] = useState("user"); // "user" | "reviewer"
  const [category, setCategory] = useState("UPI Fraud");
  const [description, setDescription] = useState("");
  const [evidenceName, setEvidenceName] = useState("");
  const [submittedId, setSubmittedId] = useState(null);

  // Lightweight demo reviewer lock
  const [reviewerUnlocked, setReviewerUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);

  // Filter & reviewer note inputs
  const [statusFilter, setStatusFilter] = useState("All");
  const [noteDrafts, setNoteDrafts] = useState({});

  useEffect(() => {
    if (prefillData?.text) {
      setCategory(prefillData.category || "Phishing");
      setDescription(prefillData.text);
      setViewMode("user");
      setSubmittedId(null);
    }
  }, [prefillData]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setEvidenceName(file.name);
    }
  };

  const handleSubmitReport = (e) => {
    e.preventDefault();
    if (!description.trim()) return;

    const newId = `CFR-2026-${Math.floor(103 + Math.random() * 890)}`;
    const now = new Date();
    const newReport = {
      id: newId,
      category,
      description: description.trim(),
      evidence: evidenceName || "No file attached",
      status: "Submitted",
      createdAt: now.toLocaleDateString([], {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      notes: [
        {
          timestamp: now.toLocaleString([], {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          }),
          text: "Incident submitted via Watchtower portal.",
        },
      ],
    };

    if (typeof setReports === "function") {
      setReports((prev) => [newReport, ...prev]);
    }

    setSubmittedId(newId);
    setDescription("");
    setEvidenceName("");
  };

  const handleStatusChange = (reportId, nextStatus) => {
    if (typeof setReports !== "function") return;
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
              status: nextStatus,
              notes: [
                ...rep.notes,
                {
                  timestamp: stamp,
                  text: `Status updated to "${nextStatus}" by Reviewer.`,
                },
              ],
            }
          : rep
      )
    );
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
      setReviewerUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const getStatusBadge = (status) => {
    if (status === "Verified Scam") {
      return "bg-rose-950 text-rose-300 border-rose-500/50";
    }
    if (status === "Under Review" || status === "Submitted") {
      return "bg-amber-950 text-amber-300 border-amber-500/50";
    }
    return "bg-emerald-950 text-emerald-300 border-emerald-500/50";
  };

  const filteredReports =
    statusFilter === "All"
      ? reports
      : reports.filter((r) => r.status === statusFilter);

  const cardSurface = darkMode
    ? "bg-[#0c1612] border-emerald-900/70 text-emerald-50"
    : "bg-white border-emerald-200 text-slate-900";

  const subSurface = darkMode
    ? "bg-[#070e0b] border-emerald-800/70"
    : "bg-emerald-50/60 border-emerald-200";

  return (
    <div className="space-y-8">
      {/* Header + User/Reviewer Switch */}
      <section className={`rounded-2xl border p-6 sm:p-8 ${cardSurface}`}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">
              Module 02 • Incident Reporting & Audit Log
            </p>
            <h2 className="text-2xl sm:text-3xl font-black mt-1">
              Fraud Reporting & Status Tracker
            </h2>
            <p
              className={`text-sm mt-1.5 ${
                darkMode ? "text-emerald-200/75" : "text-slate-600"
              }`}
            >
              Log suspicious fraud incidents with a tracking ID, or switch to
              the Reviewer Dashboard to verify cases and post status notes.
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
              📝 Submit & Track Report
            </button>
            <button
              type="button"
              onClick={() => setViewMode("reviewer")}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition cursor-pointer ${
                viewMode === "reviewer"
                  ? "bg-emerald-500 text-slate-950"
                  : darkMode
                  ? "bg-[#070e0b] text-emerald-200 border border-emerald-900"
                  : "bg-emerald-50 text-emerald-900 border-emerald-200"
              }`}
            >
              🛡️ Reviewer Dashboard ({reports.length})
            </button>
          </div>
        </div>
      </section>

      {/* VIEW 1: CITIZEN SUBMISSION + LIVE TRACKING LIST */}
      {viewMode === "user" && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-7">
          {/* Report Form */}
          <form
            onSubmit={handleSubmitReport}
            className={`lg:col-span-3 rounded-2xl border p-6 sm:p-8 space-y-5 ${cardSurface}`}
          >
            <h3 className="text-xl font-bold">Submit Cyber Fraud Incident</h3>

            {prefillData?.text && (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/50 p-3.5 text-xs text-emerald-200">
                ✓ Pre-filled automatically from your Scanner result. Review the
                details below and submit.
              </div>
            )}

            {submittedId && (
              <div className="rounded-xl border border-emerald-500/60 bg-emerald-950/70 p-4 text-xs text-emerald-100 space-y-1">
                <p className="font-bold text-sm text-emerald-300">
                  ✅ Report Logged — Tracking ID: {submittedId}
                </p>
                <p>
                  Your case is now visible in the tracking feed and Reviewer
                  Dashboard.
                </p>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-mono uppercase text-emerald-400">
                Fraud Category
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
                Incident Description / Suspicious URL or Message
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe what happened, including the suspicious link, UPI handle, or sender number..."
                className={`w-full rounded-xl border p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                  darkMode
                    ? "bg-[#070e0b] border-emerald-800 text-emerald-50 placeholder-emerald-500/40"
                    : "bg-white border-emerald-300 text-slate-900 placeholder-slate-400"
                }`}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-mono uppercase text-emerald-400">
                Supporting Evidence (Optional Screenshot / File)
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
              🚨 Submit Fraud Report
            </button>
          </form>

          {/* Recent Reports Status Feed */}
          <aside className={`lg:col-span-2 rounded-2xl border p-6 space-y-4 ${cardSurface}`}>
            <h3 className="text-lg font-bold">Tracked Incident Status</h3>
            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {reports.map((rep) => (
                <div
                  key={rep.id}
                  className={`rounded-xl border p-4 space-y-2.5 text-xs ${subSurface}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-emerald-400">
                      {rep.id}
                    </span>
                    <span
                      className={`font-bold px-2.5 py-0.5 rounded-full border ${getStatusBadge(
                        rep.status
                      )}`}
                    >
                      {rep.status}
                    </span>
                  </div>
                  <p className="font-semibold">{rep.category}</p>
                  <p className="opacity-80 leading-relaxed">{rep.description}</p>
                  <div className="pt-1 border-t border-emerald-900/50 space-y-1">
                    <p className="font-mono text-[11px] text-emerald-400">
                      Latest Note:
                    </p>
                    <p className="opacity-85">
                      {rep.notes?.[rep.notes.length - 1]?.text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* VIEW 2: AUTHORIZED REVIEWER / ADMIN DASHBOARD */}
      {viewMode === "reviewer" && (
        <section className={`rounded-2xl border p-6 sm:p-8 space-y-6 ${cardSurface}`}>
          {!reviewerUnlocked ? (
            <form
              onSubmit={handleUnlockReviewer}
              className="max-w-md mx-auto py-8 text-center space-y-4"
            >
              <p className="text-3xl">🔐</p>
              <h3 className="text-xl font-black">
                Authorized Reviewer Access
              </h3>
              <p
                className={`text-xs ${
                  darkMode ? "text-emerald-200/75" : "text-slate-600"
                }`}
              >
                Enter the demo reviewer passcode (<strong>1234</strong>) to
                verify incidents and update case status notes.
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
                  Incorrect PIN. Use 1234 for the demo reviewer console.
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
                    Reviewer Case Management Console
                  </h3>
                  <p className="text-xs text-emerald-400 font-mono">
                    SESSION VERIFIED • {reports.length} TOTAL INCIDENTS
                  </p>
                </div>

                {/* Status Filter */}
                <div className="flex flex-wrap gap-2">
                  {["All", ...STATUS_OPTIONS].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                        statusFilter === st
                          ? "bg-emerald-500 text-slate-950 border-emerald-400"
                          : darkMode
                          ? "bg-[#070e0b] text-emerald-200 border-emerald-800"
                          : "bg-emerald-50 text-emerald-900 border-emerald-200"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {filteredReports.map((rep) => (
                  <div
                    key={rep.id}
                    className={`rounded-2xl border p-5 space-y-4 ${subSurface}`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-mono font-black text-sm text-emerald-400">
                          {rep.id}
                        </span>
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-emerald-950 text-emerald-200 border border-emerald-800">
                          {rep.category}
                        </span>
                        <span className="text-xs opacity-70">
                          • {rep.createdAt} • Evidence: {rep.evidence}
                        </span>
                      </div>

                      {/* Status Selector */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono opacity-75">
                          Status:
                        </span>
                        <select
                          value={rep.status}
                          onChange={(e) =>
                            handleStatusChange(rep.id, e.target.value)
                          }
                          className={`rounded-lg border px-3 py-1.5 text-xs font-bold ${getStatusBadge(
                            rep.status
                          )}`}
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option
                              key={opt}
                              value={opt}
                              className="bg-slate-900 text-white"
                            >
                              {opt}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <p className="text-sm leading-relaxed">{rep.description}</p>

                    {/* Audit Notes Log */}
                    <div className="space-y-2 pt-2 border-t border-emerald-900/50">
                      <p className="text-xs font-mono uppercase text-emerald-400">
                        Progress & Audit Trail:
                      </p>
                      <ul className="space-y-1.5 text-xs">
                        {rep.notes.map((n, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="font-mono text-emerald-400 shrink-0">
                              [{n.timestamp}]
                            </span>
                            <span>{n.text}</span>
                          </li>
                        ))}
                      </ul>

                      {/* Append Note Input */}
                      <div className="flex flex-col sm:flex-row gap-2 pt-2">
                        <input
                          type="text"
                          value={noteDrafts[rep.id] || ""}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({
                              ...prev,
                              [rep.id]: e.target.value,
                            }))
                          }
                          placeholder="Add timestamped reviewer note..."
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
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
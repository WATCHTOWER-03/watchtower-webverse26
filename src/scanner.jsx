import React, { useState } from "react";

const SAMPLE_PRESETS = [
  {
    label: "🚨 Fake KYC SMS (.xyz)",
    mode: "message",
    category: "Banking Scam",
    text: "URGENT: Your SBI Bank KYC has expired and your account will be BLOCKED in 2 hours. Update PAN immediately at http://sbi-kyc.verify-login.xyz/update to avoid suspension.",
  },
  {
    label: "💸 UPI Collect Trap",
    mode: "message",
    category: "UPI Fraud",
    text: "Congrats! You won ₹4,999 cashback from rewards-claim99@ybl. Open your UPI app and enter your UPI PIN on the collect request to receive your reward.",
  },
  {
    label: "🔗 IP / @ Spoofed URL",
    mode: "url",
    category: "Phishing",
    text: "http://www.paypa1-security.top@192.168.45.12/login/verify-account",
  },
  {
    label: "✅ Clean Official Link",
    mode: "url",
    category: "Phishing",
    text: "https://www.npci.org.in",
  },
];

const RULES = [
  {
    id: "ip_url",
    points: 3,
    category: "Phishing",
    shortTitle: "Raw IP Address in URL",
    detail:
      "The link routes directly to a numeric IP address (e.g., 192.168.x.x) instead of an official human-readable domain, bypassing standard domain trust checks.",
    test: (text) => /\b\d{1,3}(?:\.\d{1,3}){3}\b/.test(text),
    extract: (text) => text.match(/\b\d{1,3}(?:\.\d{1,3}){3}\b/g) || [],
  },
  {
    id: "at_symbol",
    points: 3,
    category: "Phishing",
    shortTitle: "'@' Symbol URL Redirection Trick",
    detail:
      "In URL syntax, browsers treat everything before '@' as user info and navigate to the actual host after '@', masking the true destination.",
    test: (text) => /https?:\/\/[^\s]*@[^\s]+/i.test(text),
    extract: (text) => text.match(/https?:\/\/[^\s]*@[^\s]+/gi) || [],
  },
  {
    id: "risky_tld",
    points: 2,
    category: "Phishing",
    shortTitle: "High-Abuse Top-Level Domain (.xyz / .top / .tk)",
    detail:
      "The link uses a low-cost extension (.xyz, .top, .tk, .click, .buzz) frequently used in disposable phishing campaigns.",
    test: (text) => /\.(xyz|top|tk|ml|ga|cf|click|buzz)(\/|\b|$)/i.test(text),
    extract: (text) =>
      text.match(/[a-z0-9.-]+\.(xyz|top|tk|ml|ga|cf|click|buzz)/gi) || [],
  },
  {
    id: "non_https",
    points: 1,
    category: "Phishing",
    shortTitle: "Unencrypted HTTP Link (No HTTPS)",
    detail:
      "The URL uses plain 'http://' instead of 'https://', meaning traffic is unencrypted and lacks TLS certificate validation.",
    test: (text) => /\bhttp:\/\//i.test(text),
    extract: (text) => text.match(/\bhttp:\/\/[^\s]+/gi) || [],
  },
  {
    id: "upi_pin_trap",
    points: 3,
    category: "UPI Fraud",
    shortTitle: "UPI PIN / Collect Request Trap",
    detail:
      "Legitimate refunds or cashback never require entering a UPI PIN or approving a collect request—doing so debits money from your account.",
    test: (text) =>
      /(enter\s+upi\s+pin|upi\s+pin\s+to\s+receive|collect\s+request|rewards-claim|cashback.*@[a-z]+)/i.test(
        text
      ),
    extract: (text) =>
      text.match(
        /(enter\s+upi\s+pin|upi\s+pin\s+to\s+receive|collect\s+request|[a-z0-9._-]+@[a-z]+)/gi
      ) || [],
  },
  {
    id: "urgency_threat",
    points: 2,
    category: "Banking Scam",
    shortTitle: "Artificial Urgency / Account Block Threat",
    detail:
      "Phrases like 'KYC expired', 'account blocked', or 'within 2 hours' manufacture panic to pressure victims into acting before verifying.",
    test: (text) =>
      /(urgent|kyc\s*expired|account\s*(will\s*be\s*)?(blocked|suspended)|within\s*\d+\s*hours?|immediately|disconnected\s*tonight)/i.test(
        text
      ),
    extract: (text) =>
      text.match(
        /(urgent|kyc\s*expired|account\s*(?:will\s*be\s*)?(?:blocked|suspended)|within\s*\d+\s*hours?|immediately|disconnected\s*tonight)/gi
      ) || [],
  },
  {
    id: "brand_spoof",
    points: 2,
    category: "Banking Scam",
    shortTitle: "Suspected Brand Impersonation / Lookalike Spelling",
    detail:
      "References to major banks or payment brands (SBI, HDFC, PayPal, NPCI) paired with suspicious subdomains or character substitutions (e.g., 'paypa1').",
    test: (text) =>
      /(paypa1|sbi-kyc|hdfc-verify|verify-login|secure-update)/i.test(text),
    extract: (text) =>
      text.match(
        /(paypa1|sbi-kyc|hdfc-verify|verify-login|secure-update)/gi
      ) || [],
  },
];

export default function Scanner({ onReportScam, darkMode = true }) {
  const [scanMode, setScanMode] = useState("message"); // "url" | "message"
  const [inputText, setInputText] = useState("");
  const [result, setResult] = useState(null);

  const runScan = (textToScan = inputText) => {
    const trimmed = textToScan.trim();
    if (!trimmed) return;

    const triggered = RULES.filter((rule) => rule.test(trimmed)).map(
      (rule) => ({
        ...rule,
        matches: [...new Set(rule.extract(trimmed))],
      })
    );

    const totalScore = triggered.reduce((sum, r) => sum + r.points, 0);

    let level = "Low Risk";
    let summary =
      "No known rule-based red flags matched this input. Still verify the source independently before trusting it.";
    let badgeStyle =
      "bg-emerald-950 text-emerald-300 border-emerald-500/50";
    let borderStyle = "border-emerald-500/40";

    if (totalScore >= 5) {
      level = "High Risk";
      summary = `${triggered.length} critical fraud indicators triggered (${totalScore} risk pts). Do NOT click links, share OTPs, or enter your UPI PIN.`;
      badgeStyle = "bg-rose-950 text-rose-300 border-rose-500/60";
      borderStyle = "border-rose-500/50";
    } else if (totalScore >= 2) {
      level = "Medium Risk";
      summary = `${triggered.length} suspicious pattern(s) detected (${totalScore} risk pts). Treat with caution and verify via official channels.`;
      badgeStyle = "bg-amber-950 text-amber-300 border-amber-500/60";
      borderStyle = "border-amber-500/50";
    }

    const detectedCategory =
      triggered.find((r) => r.category === "UPI Fraud")?.category ||
      triggered.find((r) => r.category === "Banking Scam")?.category ||
      "Phishing";

    setResult({
      scannedText: trimmed,
      level,
      summary,
      badgeStyle,
      borderStyle,
      totalScore,
      triggered,
      detectedCategory,
    });
  };

  const handlePresetClick = (preset) => {
    setScanMode(preset.mode);
    setInputText(preset.text);
    runScan(preset.text);
  };

  const cardSurface = darkMode
    ? "bg-[#0c1612] border-emerald-900/70 text-emerald-50"
    : "bg-white border-emerald-200 text-slate-900";

  const subSurface = darkMode
    ? "bg-[#070e0b] border-emerald-800/70"
    : "bg-emerald-50/60 border-emerald-200";

  return (
    <div className="space-y-8">
      {/* Scanner Input Card */}
      <section className={`rounded-2xl border p-6 sm:p-8 space-y-6 ${cardSurface}`}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">
              Module 01 • Rule-Based Threat Inspection
            </p>
            <h2 className="text-2xl sm:text-3xl font-black mt-1">
              Suspicious Content Scanner
            </h2>
            <p
              className={`text-sm mt-1.5 ${
                darkMode ? "text-emerald-200/75" : "text-slate-600"
              }`}
            >
              Paste a suspicious URL, SMS alert, UPI prompt, or email to inspect
              transparent regex and keyword risk signals.
            </p>
          </div>

          {/* URL vs Message Mode Switch */}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setScanMode("message")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                scanMode === "message"
                  ? "bg-emerald-500 text-slate-950"
                  : darkMode
                  ? "bg-[#070e0b] text-emerald-200 border border-emerald-900"
                  : "bg-emerald-50 text-emerald-900 border border-emerald-200"
              }`}
            >
              💬 SMS / Email / UPI
            </button>
            <button
              type="button"
              onClick={() => setScanMode("url")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                scanMode === "url"
                  ? "bg-emerald-500 text-slate-950"
                  : darkMode
                  ? "bg-[#070e0b] text-emerald-200 border border-emerald-900"
                  : "bg-emerald-50 text-emerald-900 border border-emerald-200"
              }`}
            >
              🔗 URL / Domain Check
            </button>
          </div>
        </div>

        {/* One-Click Demo Presets */}
        <div className="space-y-2">
          <p className="text-xs font-mono uppercase text-emerald-400">
            Quick Demo Presets (1-Click Scan):
          </p>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_PRESETS.map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handlePresetClick(preset)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  darkMode
                    ? "bg-[#070e0b] text-emerald-200 border-emerald-800/80 hover:border-emerald-400"
                    : "bg-emerald-50 text-emerald-900 border-emerald-200 hover:bg-emerald-100"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Textarea / Input */}
        <div className="space-y-3">
          <textarea
            rows={scanMode === "url" ? 2 : 4}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={
              scanMode === "url"
                ? "Paste suspicious URL here (e.g., http://sbi-kyc.verify-login.xyz/update)..."
                : "Paste suspicious SMS, email body, or UPI request text here..."
            }
            className={`w-full rounded-xl border p-4 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
              darkMode
                ? "bg-[#070e0b] border-emerald-800 text-emerald-50 placeholder-emerald-500/40"
                : "bg-white border-emerald-300 text-slate-900 placeholder-slate-400"
            }`}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => runScan(inputText)}
                className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-black tracking-wide transition cursor-pointer"
              >
                🔍 Scan Content
              </button>
              {inputText && (
                <button
                  type="button"
                  onClick={() => {
                    setInputText("");
                    setResult(null);
                  }}
                  className={`px-4 py-3 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                    darkMode
                      ? "bg-[#070e0b] text-emerald-300 border-emerald-800"
                      : "bg-white text-slate-700 border-emerald-200"
                  }`}
                >
                  Clear
                </button>
              )}
            </div>

            <span className="text-xs font-mono text-emerald-400/80">
              {RULES.length} active deterministic rules • 100% client-side
            </span>
          </div>
        </div>
      </section>

      {/* SCAN RESULTS: SHORT VERDICT FIRST -> DETAILED ANALYSIS */}
      {result && (
        <section
          className={`rounded-2xl border-2 p-6 sm:p-8 space-y-6 ${cardSurface} ${result.borderStyle}`}
        >
          {/* PART A: SHORT VERDICT + QUICK BULLETS + MANDATORY DISCLAIMER */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className={`text-sm font-black uppercase px-4 py-1.5 rounded-full border ${result.badgeStyle}`}
                >
                  {result.level}
                </span>
                <span className="text-xs font-mono px-3 py-1 rounded-lg bg-emerald-950/60 text-emerald-300 border border-emerald-800">
                  Risk Score: {result.totalScore} pts
                </span>
              </div>

              {result.level !== "Low Risk" &&
                typeof onReportScam === "function" && (
                  <button
                    type="button"
                    onClick={() =>
                      onReportScam(result.scannedText, result.detectedCategory)
                    }
                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-bold transition cursor-pointer"
                  >
                    🚨 Report This Scam →
                  </button>
                )}
            </div>

            <p className="text-base font-semibold leading-relaxed">
              {result.summary}
            </p>

            {/* Quick Red Flag Bullet Summary */}
            {result.triggered.length > 0 && (
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1">
                {result.triggered.map((rule) => (
                  <li
                    key={rule.id}
                    className="flex items-center gap-2 text-xs font-semibold px-3.5 py-2.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-200"
                  >
                    <span>🚩</span>
                    <span>{rule.shortTitle}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Mandatory Safety Disclaimer Banner */}
            <div
              className={`rounded-xl border p-4 text-xs leading-relaxed ${
                darkMode
                  ? "bg-amber-950/40 border-amber-500/40 text-amber-200"
                  : "bg-amber-50 border-amber-300 text-amber-950"
              }`}
            >
              <strong>⚠️ Safety Disclaimer:</strong> Watchtower uses transparent,
              rule-based pattern matching for educational screening and{" "}
              <strong>cannot guarantee 100% safety</strong>. Newly registered
              scam domains or subtle social engineering may pass basic checks—always
              verify through official apps or helplines.
            </div>
          </div>

          {/* PART B: DETAILED RULE-BY-RULE ANALYSIS */}
          <div
            className={`pt-6 border-t space-y-4 ${
              darkMode ? "border-emerald-900/70" : "border-emerald-200"
            }`}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">
                Detailed Technical Breakdown
              </h3>
              <span className="text-xs font-mono text-emerald-400">
                {result.triggered.length} OF {RULES.length} RULES TRIGGERED
              </span>
            </div>

            {result.triggered.length === 0 ? (
              <div className={`rounded-xl border p-5 text-sm ${subSurface}`}>
                <p className="font-semibold text-emerald-400">
                  No known phishing patterns matched in the inspected text.
                </p>
                <p className="text-xs mt-1 opacity-80">
                  Checked against raw IP hosts, '@' URL masking, risky TLDs
                  (.xyz/.top/.tk), unencrypted HTTP, UPI PIN collect traps,
                  urgency threats, and brand spoofing rules.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {result.triggered.map((rule, idx) => (
                  <div
                    key={rule.id}
                    className={`rounded-xl border p-4 sm:p-5 space-y-2 ${subSurface}`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-sm text-rose-300">
                        {idx + 1}. {rule.shortTitle}
                      </p>
                      <span className="text-xs font-mono px-2.5 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-500/40">
                        +{rule.points} risk pts • {rule.category}
                      </span>
                    </div>

                    <p
                      className={`text-xs leading-relaxed ${
                        darkMode ? "text-emerald-100/80" : "text-slate-700"
                      }`}
                    >
                      {rule.detail}
                    </p>

                    {rule.matches.length > 0 && (
                      <div className="pt-1 flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono opacity-70">Matched:</span>
                        {rule.matches.map((m, i) => (
                          <code
                            key={i}
                            className="px-2 py-0.5 rounded bg-rose-950/80 text-rose-200 border border-rose-500/40 font-mono break-all"
                          >
                            {m}
                          </code>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
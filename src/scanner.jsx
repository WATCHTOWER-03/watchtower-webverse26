import React, { useState } from "react";

const MULTI_PART_TLDS = new Set([
  "co.in",
  "org.in",
  "net.in",
  "gov.in",
  "ac.in",
  "nic.in",
  "res.in",
  "co.uk",
  "org.uk",
  "gov.uk",
  "ac.uk",
  "com.au",
  "net.au",
  "org.au",
  "co.nz",
  "co.za",
  "com.br",
  "com.sg",
  "com.my",
]);

const TRUSTED_BRAND_KEYWORDS = [
  "sbi",
  "hdfc",
  "icici",
  "axis",
  "kotak",
  "pnb",
  "bob",
  "canara",
  "indusind",
  "yesbank",
  "idfc",
  "rbi",
  "npci",
  "upi",
  "bhim",
  "paytm",
  "phonepe",
  "gpay",
  "googlepay",
  "paypal",
  "amazon",
  "flipkart",
  "google",
  "apple",
  "microsoft",
  "uidai",
  "aadhaar",
  "irctc",
  "epfo",
  "bank",
];

/**
 * Safely normalizes defanged and percent-encoded URL candidates without throwing.
 */
export function normalizeUrlCandidate(rawInput = "") {
  let normalized = String(rawInput || "");

  // 1. Convert defanged schemes hxxp:// and hxxps:// (case-insensitive)
  normalized = normalized
    .replace(/\bhxxps:\/\//gi, "https://")
    .replace(/\bhxxp:\/\//gi, "http://");

  // 2. Replace defanged dot notations ([.], (.), {.}) with standard dots
  normalized = normalized.replace(/\[\.\]|\(\.\)|\{\.\}/g, ".");

  // 3. Decode percent-encoded characters token-by-token inside try/catch
  normalized = normalized.replace(
    /(?:https?:\/\/[^\s"'<>]+|[^\s"'<>]*%[0-9a-f]{2}[^\s"'<>]*)/gi,
    (token) => {
      try {
        return decodeURIComponent(token);
      } catch {
        try {
          return token
            .replace(/%2f/gi, "/")
            .replace(/%3a/gi, ":")
            .replace(/%40/gi, "@")
            .replace(/%3f/gi, "?")
            .replace(/%3d/gi, "=")
            .replace(/%26/gi, "&");
        } catch {
          return token;
        }
      }
    }
  );

  return normalized;
}

function extractUrlTokens(text = "") {
  const matches =
    text.match(
      /(?:https?:\/\/[^\s"'<>]+|\[[0-9a-f:]+\](?::\d+)?(?:\/[^\s"'<>]*)?|\b(?:[a-z0-9-]+\.)+[a-z]{2,}(?::\d+)?(?:\/[^\s"'<>]*)?)/gi
    ) || [];

  return matches.map((token) =>
    token.endsWith("]") ? token : token.replace(/[.,);!?]+$/, "")
  );
}

function extractHostname(urlToken = "") {
  try {
    const withScheme = /^https?:\/\//i.test(urlToken)
      ? urlToken
      : `http://${urlToken}`;
    const parsed = new URL(withScheme);
    return parsed.hostname.toLowerCase();
  } catch {
    const withoutScheme = urlToken.replace(/^https?:\/\//i, "");
    const authority = withoutScheme.split(/[/?#]/)[0] || "";
    const hostPort = authority.includes("@")
      ? authority.split("@").pop()
      : authority;
    if (hostPort.startsWith("[")) {
      const endBracket = hostPort.indexOf("]");
      return endBracket !== -1
        ? hostPort.slice(0, endBracket + 1).toLowerCase()
        : hostPort.toLowerCase();
    }
    return (hostPort.split(":")[0] || "").toLowerCase();
  }
}

function isValidIpv4(host = "") {
  const parts = host.split(".");
  if (parts.length !== 4) return false;
  return parts.every((part) => {
    if (!/^\d{1,3}$/.test(part)) return false;
    const num = Number(part);
    return num >= 0 && num <= 255;
  });
}

function isIpv6Host(host = "") {
  const bare = host.replace(/^\[|\]$/g, "");
  return bare.includes(":") && /^[0-9a-f:]+$/i.test(bare);
}

function splitRegistrableDomain(hostname = "") {
  const cleanHost = hostname.replace(/\.+$/, "").toLowerCase();
  if (!cleanHost || isValidIpv4(cleanHost) || isIpv6Host(cleanHost)) {
    return { subdomain: "", rootDomain: cleanHost };
  }

  const labels = cleanHost.split(".").filter(Boolean);
  if (labels.length <= 2) {
    return { subdomain: "", rootDomain: cleanHost };
  }

  const lastTwo = labels.slice(-2).join(".");
  const rootLabelCount =
    MULTI_PART_TLDS.has(lastTwo) && labels.length >= 3 ? 3 : 2;

  return {
    subdomain: labels.slice(0, -rootLabelCount).join("."),
    rootDomain: labels.slice(-rootLabelCount).join("."),
  };
}

function findSubdomainBrandSpoofs(normalizedText = "") {
  const urls = extractUrlTokens(normalizedText);
  const flagged = [];

  for (const url of urls) {
    const host = extractHostname(url);
    const { subdomain, rootDomain } = splitRegistrableDomain(host);
    if (!subdomain || !rootDomain) continue;

    const matchedBrand = TRUSTED_BRAND_KEYWORDS.find(
      (brand) => subdomain.includes(brand) && !rootDomain.includes(brand)
    );

    if (matchedBrand) {
      flagged.push(`${subdomain}.${rootDomain}`);
    }
  }

  return [...new Set(flagged)];
}

export const RULES = [
  {
    id: "defanged_link",
    points: 2,
    category: "Phishing",
    shortTitle: "Defanged / Obfuscated Link Evasion (hxxp / [.])",
    detail:
      "The message uses defanged notation such as 'hxxp://' or '[.]' / '(.)' to bypass basic link filters while still instructing victims to copy and open the URL.",
    test: (rawText) =>
      /\bhxxps?:\/\//i.test(rawText) ||
      /[a-z0-9-](?:\[\.\]|\(\.\)|\{\.\})[a-z0-9-]/i.test(rawText),
    extract: (rawText) =>
      rawText.match(
        /(?:\bhxxps?:\/\/[^\s"'<>]+|\b[a-z0-9-]+(?:\[\.\]|\(\.\)|\{\.\})[^\s"'<>]+)/gi
      ) || [],
  },
  {
    id: "ip_url",
    points: 3,
    category: "Phishing",
    shortTitle: "Raw IPv4 / IPv6 Address Host in URL",
    detail:
      "The link routes directly to a bare numeric IPv4 or IPv6 address instead of an official domain name, bypassing standard domain trust checks.",
    test: (rawText, normalizedText = normalizeUrlCandidate(rawText)) =>
      extractUrlTokens(normalizedText).some((u) => {
        const host = extractHostname(u);
        return isValidIpv4(host) || isIpv6Host(host);
      }),
    extract: (rawText, normalizedText = normalizeUrlCandidate(rawText)) =>
      extractUrlTokens(normalizedText).filter((u) => {
        const host = extractHostname(u);
        return isValidIpv4(host) || isIpv6Host(host);
      }),
  },
  {
    id: "encoded_redirect",
    points: 3,
    category: "Phishing",
    shortTitle: "Encoded URL Characters, '@' Trick, or Nested Redirect",
    detail:
      "URLs containing percent-encoded delimiters (%2F, %3A, %40), '@' userinfo authority masking, or redirect/url query parameters are frequently used to disguise the final destination.",
    test: (rawText, normalizedText = normalizeUrlCandidate(rawText)) => {
      const hasEncodedDelimiters =
        /(?:https?:\/\/|hxxps?:\/\/|\b[a-z0-9.-]+\.[a-z]{2,})[^\s"'<>]*%(?:2f|3a|40)/i.test(
          rawText
        );
      const hasAtAuthority = /https?:\/\/[^/\s?#]+@[^\s"'<>]+/i.test(
        normalizedText
      );
      const hasNestedRedirect =
        /[?&](?:redirect|redirect_uri|redirect_url|url|next|return|return_to|dest|target|goto)=(?:https?:\/\/|\/\/|%2f|www\.)[^\s"'<>]+/i.test(
          normalizedText
        );
      return hasEncodedDelimiters || hasAtAuthority || hasNestedRedirect;
    },
    extract: (rawText, normalizedText = normalizeUrlCandidate(rawText)) => {
      const rawEncoded =
        rawText.match(
          /(?:https?:\/\/|hxxps?:\/\/|\b[a-z0-9.-]+\.[a-z]{2,})[^\s"'<>]*%(?:2f|3a|40)[^\s"'<>]*/gi
        ) || [];
      const normTricks =
        normalizedText.match(
          /(?:https?:\/\/[^/\s?#]+@[^\s"'<>]+|[?&](?:redirect|redirect_uri|redirect_url|url|next|return|return_to|dest|target|goto)=(?:https?:\/\/|\/\/|www\.)[^\s"'<>]+)/gi
        ) || [];
      return [...rawEncoded, ...normTricks];
    },
  },
  {
    id: "subdomain_brand_spoof",
    points: 3,
    category: "Banking Scam",
    shortTitle: "Subdomain Brand Spoofing (Mismatched Root Domain)",
    detail:
      "A trusted bank or payment brand keyword appears in the left-hand subdomain while the actual registrable root domain on the right belongs to an unrelated domain.",
    test: (rawText, normalizedText = normalizeUrlCandidate(rawText)) =>
      findSubdomainBrandSpoofs(normalizedText).length > 0,
    extract: (rawText, normalizedText = normalizeUrlCandidate(rawText)) =>
      findSubdomainBrandSpoofs(normalizedText),
  },
  {
    id: "risky_tld",
    points: 2,
    category: "Phishing",
    shortTitle: "High-Abuse Top-Level Domain (.xyz / .top / .tk)",
    detail:
      "The link uses a low-cost extension (.xyz, .top, .tk, .click, .buzz) frequently seen in disposable phishing campaigns.",
    test: (rawText, normalizedText = normalizeUrlCandidate(rawText)) =>
      /\.(xyz|top|tk|ml|ga|cf|click|buzz)(?:\/|\?|#|\b|$)/i.test(normalizedText),
    extract: (rawText, normalizedText = normalizeUrlCandidate(rawText)) =>
      normalizedText.match(
        /[a-z0-9.-]+\.(?:xyz|top|tk|ml|ga|cf|click|buzz)/gi
      ) || [],
  },
  {
    id: "non_https",
    points: 1,
    category: "Phishing",
    shortTitle: "Unencrypted HTTP Link (No HTTPS)",
    detail:
      "The URL uses plain 'http://' instead of 'https://', meaning traffic is unencrypted and lacks TLS validation—especially risky on login, KYC, OTP, or payment pages.",
    test: (rawText, normalizedText = normalizeUrlCandidate(rawText)) =>
      /\bhttp:\/\//i.test(normalizedText),
    extract: (rawText, normalizedText = normalizeUrlCandidate(rawText)) =>
      normalizedText.match(/\bhttp:\/\/[^\s"'<>]+/gi) || [],
  },
  {
    id: "upi_pin_trap",
    points: 3,
    category: "UPI Fraud",
    shortTitle: "UPI PIN / Collect Request Trap",
    detail:
      "Legitimate refunds or cashback never require entering a UPI PIN or approving a collect request—doing so debits money from your account.",
    test: (rawText, normalizedText = normalizeUrlCandidate(rawText)) =>
      /(enter\s+upi\s+pin|upi\s+pin\s+to\s+receive|collect\s+request|rewards-claim|cashback.*@[a-z]+)/i.test(
        normalizedText
      ),
    extract: (rawText, normalizedText = normalizeUrlCandidate(rawText)) =>
      normalizedText.match(
        /(enter\s+upi\s+pin|upi\s+pin\s+to\s+receive|collect\s+request|[a-z0-9._-]+@[a-z]+)/gi
      ) || [],
  },
  {
    id: "urgency_threat",
    points: 2,
    category: "Banking Scam",
    shortTitle: "Artificial Urgency / Account Block Threat",
    detail:
      "Phrases like 'urgent', 'KYC expired', 'account blocked', 'Not you?', or 'block instantly' manufacture panic to pressure victims into acting before verifying.",
    test: (rawText, normalizedText = normalizeUrlCandidate(rawText)) =>
      /(urgent|kyc\s*(expired|update|verification|reminder)|account\s*(will\s*be\s*)?(blocked|suspended|frozen)|within\s*\d+\s*hours?|immediately|instantly|not\s+you\?|block\s+(now|instantly|immediately)|disconnected\s*tonight)/i.test(
        normalizedText
      ),
    extract: (rawText, normalizedText = normalizeUrlCandidate(rawText)) =>
      normalizedText.match(
        /(urgent|kyc\s*(?:expired|update|verification|reminder)|account\s*(?:will\s*be\s*)?(?:blocked|suspended|frozen)|within\s*\d+\s*hours?|immediately|instantly|not\s+you\?|block\s+(?:now|instantly|immediately)|disconnected\s*tonight)/gi
      ) || [],
  },
  {
    id: "brand_spoof",
    points: 2,
    category: "Banking Scam",
    shortTitle: "Suspected Brand Impersonation / Lookalike Spelling",
    detail:
      "References to major banks or payment brands paired with lookalike spellings or verify/update/block domain patterns.",
    test: (rawText, normalizedText = normalizeUrlCandidate(rawText)) =>
      /(paypa1|sbi-kyc|hdfc-verify|hdfc-bk|hdfc-alert|verify-login|secure-update)/i.test(
        normalizedText
      ),
    extract: (rawText, normalizedText = normalizeUrlCandidate(rawText)) =>
      normalizedText.match(
        /(paypa1|sbi-kyc|hdfc-verify|hdfc-bk|hdfc-alert|verify-login|secure-update)/gi
      ) || [],
  },
];

export function analyzeContent(rawText) {
  const trimmed = (rawText || "").trim();
  const normalized = normalizeUrlCandidate(trimmed);

  const triggered = RULES.filter((rule) => rule.test(trimmed, normalized)).map(
    (rule) => ({
      ...rule,
      matches: [...new Set(rule.extract(trimmed, normalized))],
    })
  );

  const totalScore = triggered.reduce((sum, r) => sum + r.points, 0);

  let level = "Low Risk";
  let summary =
    "No known rule-based red flags matched this input. Still verify the source independently before trusting it.";
  let badgeStyle = "bg-emerald-950 text-emerald-300 border-emerald-500/50";
  let borderStyle = "border-emerald-500/40";

  if (totalScore >= 5) {
    level = "High Risk";
    summary = `${triggered.length} critical fraud indicators triggered (${totalScore} risk pts). Do NOT click links, share OTPs, or enter your UPI PIN until verified.`;
    badgeStyle = "bg-rose-950 text-rose-300 border-rose-500/60";
    borderStyle = "border-rose-500/50";
  } else if (totalScore >= 2) {
    level = "Medium Risk";
    summary = `${triggered.length} suspicious pattern(s) detected (${totalScore} risk pts). Treat with caution—or request a manual review if you believe this message is legitimate.`;
    badgeStyle = "bg-amber-950 text-amber-300 border-amber-500/60";
    borderStyle = "border-amber-500/50";
  }

  const detectedCategory =
    triggered.find((r) => r.category === "UPI Fraud")?.category ||
    triggered.find((r) => r.category === "Banking Scam")?.category ||
    "Phishing";

  return {
    scannedText: trimmed,
    level,
    summary,
    badgeStyle,
    borderStyle,
    totalScore,
    triggered,
    detectedCategory,
    scannedAt: new Date().toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

export default function Scanner({ onReportScam, darkMode = true }) {
  const [scanMode, setScanMode] = useState("message");
  const [inputText, setInputText] = useState("");
  const [inputError, setInputError] = useState("");
  const [result, setResult] = useState(null);

  const runScan = (textToScan = inputText) => {
    const trimmed = textToScan.trim();
    if (!trimmed) {
      setInputError("Paste a URL, SMS, email, or UPI message before scanning.");
      return;
    }
    setInputError("");
    setResult(analyzeContent(trimmed));
  };

  const buildAutomatedPayload = (scanRes) => ({
    level: scanRes.level,
    totalScore: scanRes.totalScore,
    triggeredRules: scanRes.triggered.map((r) => r.shortTitle),
    scannedAt: scanRes.scannedAt,
  });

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
              Paste a URL, SMS alert, UPI prompt, or email to inspect
              transparent rule-based indicators—and escalate false positives for
              manual review.
            </p>
          </div>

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

        {/* Input Box */}
        <div className="space-y-3">
          <textarea
            rows={scanMode === "url" ? 2 : 4}
            value={inputText}
            onChange={(e) => {
              setInputText(e.target.value);
              if (inputError) setInputError("");
            }}
            placeholder={
              scanMode === "url"
                ? "Paste URL to inspect (supports http/https, hxxp, [.] defanged links)..."
                : "Paste SMS, email, or UPI message text to inspect..."
            }
            className={`w-full rounded-xl border p-4 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
              darkMode
                ? "bg-[#070e0b] border-emerald-800 text-emerald-50 placeholder-emerald-500/40"
                : "bg-white border-emerald-300 text-slate-900 placeholder-slate-400"
            }`}
          />

          {inputError && (
            <p className="text-xs font-semibold text-rose-400">{inputError}</p>
          )}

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
                    setInputError("");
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
          {/* PART A: SHORT VERDICT + QUICK BULLETS + ACTIONS + DISCLAIMER */}
          <div className="space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[11px] font-mono uppercase px-2.5 py-1 rounded bg-slate-800 text-slate-200 border border-slate-700">
                  AUTOMATED RESULT
                </span>
                <span
                  className={`text-sm font-black uppercase px-4 py-1.5 rounded-full border ${result.badgeStyle}`}
                >
                  {result.level}
                </span>
                <span className="text-xs font-mono px-3 py-1 rounded-lg bg-emerald-950/60 text-emerald-300 border border-emerald-800">
                  Score: {result.totalScore} pts
                </span>
              </div>

              {result.level !== "Low Risk" &&
                typeof onReportScam === "function" && (
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        onReportScam(
                          result.scannedText,
                          result.detectedCategory,
                          buildAutomatedPayload(result),
                          false
                        )
                      }
                      className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs sm:text-sm font-bold transition cursor-pointer"
                    >
                      🚨 Report This Scam →
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onReportScam(
                          result.scannedText,
                          result.detectedCategory,
                          buildAutomatedPayload(result),
                          true
                        )
                      }
                      className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs sm:text-sm font-bold transition cursor-pointer"
                    >
                      ⚖️ Request Review (False Positive?)
                    </button>
                  </div>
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

            {/* Safety & False-Positive Limitation Disclaimer */}
            <div
              className={`rounded-xl border p-4 text-xs leading-relaxed ${
                darkMode
                  ? "bg-amber-950/40 border-amber-500/40 text-amber-200"
                  : "bg-amber-50 border-amber-300 text-amber-950"
              }`}
            >
              <strong>⚠️ Transparency & Limitations Disclaimer:</strong>{" "}
              Watchtower uses transparent, rule-based pattern matching and{" "}
              <strong>cannot guarantee 100% accuracy</strong>. Sophisticated
              scams may evade basic rules, and legitimate urgent messages can
              trigger <strong>false positives</strong>. If this flag looks
              incorrect, use <strong>Request Review</strong> for manual human
              verification.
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
                  Checked against defanged links (hxxp/[.]), raw IPv4/IPv6
                  hosts, encoded/@/nested redirects, subdomain brand spoofing,
                  risky TLDs, unencrypted HTTP, UPI PIN traps, and urgency
                  threats.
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
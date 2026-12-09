import React, { useState } from "react";

const SIMULATIONS = [
  {
    id: "upi",
    title: "Fake UPI Collect Request",
    channel: "MOBILE PAYMENT SHEET",
    tag: "UPI Fraud",
    tagStyle: "bg-amber-950/70 text-amber-300 border-amber-500/40",
    instruction: "Tap the 3 red flags in this payment prompt:",
    redFlags: {
      vpa: {
        label: "Spoofed Cashback Handle",
        explanation:
          "Cashback rewards do not originate from random personal/spoofed handles like 'rewards-claim99@ybl'.",
      },
      type: {
        label: "Collect (Pay) Trap",
        explanation:
          "A UPI collect request to 'Pay' pulls funds out of your account—it never credits money to you.",
      },
      pin: {
        label: "PIN Required to Receive",
        explanation:
          "Entering your UPI PIN authorizes a debit. You never enter your PIN to receive money.",
      },
    },
  },
  {
    id: "kyc",
    title: "Fake Bank KYC SMS",
    channel: "SMS MESSAGE THREAD",
    tag: "Smishing / KYC",
    tagStyle: "bg-rose-950/70 text-rose-300 border-rose-500/40",
    instruction: "Tap the 3 red flags in this SMS alert:",
    redFlags: {
      sender: {
        label: "10-Digit Personal Sender",
        explanation:
          "Legitimate bank alerts use registered sender IDs, not an ordinary mobile number.",
      },
      urgency: {
        label: "2-Hour Account Threat",
        explanation:
          "Panic deadlines ('BLOCKED in 2 hours') push victims to click before verifying.",
      },
      link: {
        label: "HTTP + .xyz Domain",
        explanation:
          "Unencrypted http:// paired with a .xyz domain is a classic smishing indicator.",
      },
    },
  },
  {
    id: "email",
    title: "Spoofed Login Email",
    channel: "EMAIL CLIENT PREVIEW",
    tag: "Phishing Email",
    tagStyle: "bg-emerald-950/80 text-emerald-300 border-emerald-500/40",
    instruction: "Tap the 3 red flags in this security email:",
    redFlags: {
      domain: {
        label: "Lookalike Domain ('paypa1')",
        explanation:
          "Replacing 'l' with '1' and using '.top' mimics a trusted brand to harvest credentials.",
      },
      greeting: {
        label: "Generic Salutation",
        explanation:
          "Mass phishing templates use 'Dear Valued Customer' instead of real account identifiers.",
      },
      ipLink: {
        label: "Raw IP Login URL",
        explanation:
          "Pointing a login button to a bare IP (http://192.168.45.12/login) bypasses domain trust checks.",
      },
    },
  },
];

const QUIZ_QUESTIONS = [
  {
    id: 1,
    question:
      "Someone sends a UPI collect request saying 'Claim ₹2,500 Cashback' and asks for your UPI PIN. What does entering your UPI PIN do?",
    options: [
      "Credits ₹2,500 into your bank account",
      "Authorizes a debit from your account",
      "Locks your UPI ID safely for 24 hours",
      "Verifies your bank IFSC code",
    ],
    correctIndex: 1,
    explanation:
      "Your UPI PIN is strictly for authorizing outgoing payments—never to receive money.",
  },
  {
    id: 2,
    question: "Which link shows the strongest combination of URL red flags?",
    options: [
      "https://www.npci.org.in",
      "https://support.google.com",
      "http://sbi-kyc.verify-login.xyz/update",
      "https://www.rbi.org.in",
    ],
    correctIndex: 2,
    explanation:
      "It uses unencrypted http://, stacked brand-like subdomains, and a .xyz extension.",
  },
  {
    id: 3,
    question:
      "You get an SMS from +91 98204-55190 claiming your electricity will be cut tonight unless you call back immediately. What stands out most?",
    options: [
      "Personal phone sender paired with an urgent same-day threat",
      "The message mentions electricity",
      "The text is under 160 characters",
      "Utility bills are monthly",
    ],
    correctIndex: 0,
    explanation:
      "Scammers combine fear and urgency with personal numbers or unverified callback numbers.",
  },
  {
    id: 4,
    question:
      "Why is an '@' symbol inside a URL like 'http://bank.com@198.51.100.7/auth' dangerous?",
    options: [
      "It forces HTTPS encryption",
      "It masks the actual destination host after '@'",
      "It blocks cookies on the page",
      "It proves the domain is government-owned",
    ],
    correctIndex: 1,
    explanation:
      "In URL syntax, everything before '@' can be treated as userinfo, while the real host follows '@'.",
  },
  {
    id: 5,
    question:
      "Why does Watchtower display a safety disclaimer even when a rule-based scan finds no matching red flags?",
    options: [
      "Rule-based checks can miss brand-new domains or subtle scams",
      "JavaScript cannot read text longer than 50 characters",
      "Browsers block all rule-based checks",
      "Disclaimers speed up regex matching",
    ],
    correctIndex: 0,
    explanation:
      "Transparent rule-based checks catch known patterns, not every emerging scam—so human verification still matters.",
  },
];

export default function Learning({
  progress = {},
  setProgress,
  darkMode = true,
}) {
  const completedSimulations = Array.isArray(progress?.completedSimulations)
    ? progress.completedSimulations
    : [];
  const quizHistory = Array.isArray(progress?.quizHistory)
    ? progress.quizHistory
    : [];
  const bestScore =
    typeof progress?.bestScore === "number" ? progress.bestScore : 0;

  const [activeTab, setActiveTab] = useState("simulations");
  const [foundFlags, setFoundFlags] = useState({
    upi: [],
    kyc: [],
    email: [],
  });
  const [activeTooltip, setActiveTooltip] = useState({});

  const [currentQ, setCurrentQ] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const updateProgress = (updater) => {
    if (typeof setProgress !== "function") return;
    setProgress((prev) => {
      const base = {
        completedSimulations: Array.isArray(prev?.completedSimulations)
          ? prev.completedSimulations
          : [],
        quizHistory: Array.isArray(prev?.quizHistory) ? prev.quizHistory : [],
        bestScore: typeof prev?.bestScore === "number" ? prev.bestScore : 0,
      };
      return { ...prev, ...updater(base) };
    });
  };

  const handleFlagClick = (simId, flagKey) => {
    const sim = SIMULATIONS.find((s) => s.id === simId);
    const totalFlags = Object.keys(sim.redFlags).length;

    setActiveTooltip((prev) => ({
      ...prev,
      [simId]: sim.redFlags[flagKey],
    }));

    setFoundFlags((prev) => {
      const current = prev[simId] || [];
      if (current.includes(flagKey)) return prev;
      const updated = [...current, flagKey];

      if (
        updated.length === totalFlags &&
        !completedSimulations.includes(simId)
      ) {
        updateProgress((base) => ({
          completedSimulations: [...base.completedSimulations, simId],
        }));
      }

      return { ...prev, [simId]: updated };
    });
  };

  const handleOptionSelect = (optionIdx) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIdx);
    if (optionIdx === QUIZ_QUESTIONS[currentQ].correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    if (currentQ + 1 < QUIZ_QUESTIONS.length) {
      setCurrentQ((prev) => prev + 1);
      setSelectedOption(null);
    } else {
      const percentage = Math.round((score / QUIZ_QUESTIONS.length) * 100);
      const entry = {
        id: Date.now(),
        date: new Date().toLocaleString([], {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }),
        score,
        total: QUIZ_QUESTIONS.length,
        percentage,
      };

      updateProgress((base) => ({
        quizHistory: [entry, ...base.quizHistory].slice(0, 10),
        bestScore: Math.max(base.bestScore, score),
      }));
      setQuizFinished(true);
    }
  };

  const handleRestartQuiz = () => {
    setCurrentQ(0);
    setSelectedOption(null);
    setScore(0);
    setQuizFinished(false);
  };

  const getSimFoundCount = (simId) =>
    completedSimulations.includes(simId) ? 3 : (foundFlags[simId] || []).length;

  const quizCompleted = quizHistory.length > 0;
  const completedCount = completedSimulations.length + (quizCompleted ? 1 : 0);
  const progressPercent = Math.round((completedCount / 4) * 100);

  const safetyLevel =
    progressPercent === 100
      ? {
          label: "Cyber Guardian",
          style: "bg-emerald-950 text-emerald-300 border-emerald-500/50",
        }
      : progressPercent >= 50
      ? {
          label: "Scam Aware",
          style: "bg-amber-950 text-amber-300 border-amber-500/40",
        }
      : {
          label: "Beginner",
          style: "bg-emerald-950/50 text-emerald-200 border-emerald-800",
        };

  const cardSurface = darkMode
    ? "bg-[#0c1612] border-emerald-900/70 text-emerald-50"
    : "bg-white border-emerald-200 text-slate-900";

  const frameSurface = darkMode
    ? "bg-[#070e0b] border-emerald-800/70"
    : "bg-emerald-50/60 border-emerald-200";

  const getHotspotClass = (simId, flagKey) => {
    const found =
      (foundFlags[simId] || []).includes(flagKey) ||
      completedSimulations.includes(simId);

    if (found) {
      return "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border-2 border-rose-500 bg-rose-950/90 text-rose-200 font-semibold cursor-pointer transition";
    }
    return darkMode
      ? "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-dashed border-amber-400/80 bg-amber-950/40 text-amber-200 hover:bg-amber-900/50 cursor-pointer transition"
      : "inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-dashed border-amber-500 bg-amber-50 text-amber-950 hover:bg-amber-100 cursor-pointer transition";
  };

  return (
    <div className="space-y-8">
      {/* Header & Progress */}
      <section className={`rounded-2xl border p-6 sm:p-8 ${cardSurface}`}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-emerald-400">
              Module 03 • Interactive Training
            </p>
            <h2 className="text-2xl sm:text-3xl font-black mt-1">
              Cybersecurity Awareness Lab
            </h2>
            <p
              className={`text-sm mt-1.5 ${
                darkMode ? "text-emerald-200/75" : "text-slate-600"
              }`}
            >
              Inspect realistic scam mockups, spot all 3 red flags per card, and
              test your response with the 5-question quiz.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span
              className={`text-xs font-bold px-3.5 py-1.5 rounded-full border ${safetyLevel.style}`}
            >
              Rank: {safetyLevel.label}
            </span>
            <span
              className={`text-xs font-mono font-semibold px-3.5 py-1.5 rounded-full border ${
                darkMode
                  ? "bg-[#070e0b] text-emerald-300 border-emerald-800"
                  : "bg-emerald-50 text-emerald-800 border-emerald-200"
              }`}
            >
              Best Score: {bestScore}/{QUIZ_QUESTIONS.length}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex justify-between text-xs font-mono mb-2">
            <span>
              PROGRESS ({completedCount}/4 MILESTONES)
            </span>
            <span className="text-emerald-400 font-bold">{progressPercent}%</span>
          </div>
          <div
            className={`w-full h-3 rounded-full overflow-hidden ${
              darkMode ? "bg-[#070e0b]" : "bg-emerald-100"
            }`}
          >
            <div
              className="h-full bg-emerald-500 transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* Sub-Tabs */}
        <div
          className={`flex flex-wrap gap-3 mt-6 pt-5 border-t ${
            darkMode ? "border-emerald-900/70" : "border-emerald-100"
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab("simulations")}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              activeTab === "simulations"
                ? "bg-emerald-500 text-slate-950"
                : darkMode
                ? "bg-[#070e0b] text-emerald-200 border border-emerald-900 hover:border-emerald-600"
                : "bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
            }`}
          >
            🎯 Spot the Red Flags ({completedSimulations.length}/3)
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("quiz")}
            className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition cursor-pointer ${
              activeTab === "quiz"
                ? "bg-emerald-500 text-slate-950"
                : darkMode
                ? "bg-[#070e0b] text-emerald-200 border border-emerald-900 hover:border-emerald-600"
                : "bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
            }`}
          >
            🧠 5-Question Quiz {quizCompleted ? "✓" : ""}
          </button>
        </div>
      </section>

      {/* SIMULATIONS VIEW */}
      {activeTab === "simulations" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          {SIMULATIONS.map((sim) => {
            const foundCount = getSimFoundCount(sim.id);
            const done = foundCount === 3;

            return (
              <div
                key={sim.id}
                className={`rounded-2xl border p-6 flex flex-col justify-between space-y-5 ${cardSurface}`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${sim.tagStyle}`}
                    >
                      {sim.tag}
                    </span>

                    <span
                      className={`text-xs font-mono font-bold px-2.5 py-1 rounded-full border ${
                        done
                          ? "bg-emerald-950 text-emerald-300 border-emerald-500/50"
                          : "bg-amber-950/60 text-amber-300 border-amber-500/40"
                      }`}
                    >
                      {done ? "✓ 3/3 found" : `${foundCount}/3 found`}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold">{sim.title}</h3>
                    <p
                      className={`text-xs mt-1 ${
                        darkMode ? "text-emerald-200/70" : "text-slate-600"
                      }`}
                    >
                      {sim.instruction}
                    </p>
                  </div>

                  {/* Realistic Channel Frame */}
                  <div className={`rounded-xl border p-4 text-xs space-y-3 ${frameSurface}`}>
                    <div className="flex items-center justify-between border-b border-emerald-900/50 pb-2 font-mono text-[11px] text-emerald-400">
                      <span>{sim.channel}</span>
                      <span>HOTSPOT</span>
                    </div>

                    {sim.id === "upi" && (
                      <div className="space-y-3 text-center">
                        <div>
                          <button
                            type="button"
                            onClick={() => handleFlagClick("upi", "type")}
                            className={getHotspotClass("upi", "type")}
                          >
                            🚩 Collect Request (Pay)
                          </button>
                        </div>
                        <p className="text-2xl font-black">₹4,999.00</p>
                        <div className="space-y-2">
                          <p>From UPI Handle:</p>
                          <button
                            type="button"
                            onClick={() => handleFlagClick("upi", "vpa")}
                            className={getHotspotClass("upi", "vpa")}
                          >
                            🚩 rewards-claim99@ybl
                          </button>
                        </div>
                        <div>
                          <button
                            type="button"
                            onClick={() => handleFlagClick("upi", "pin")}
                            className={getHotspotClass("upi", "pin")}
                          >
                            🚩 Enter UPI PIN to Receive
                          </button>
                        </div>
                      </div>
                    )}

                    {sim.id === "kyc" && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="opacity-70">From:</span>
                          <button
                            type="button"
                            onClick={() => handleFlagClick("kyc", "sender")}
                            className={getHotspotClass("kyc", "sender")}
                          >
                            🚩 +91 98204-55190
                          </button>
                        </div>
                        <div className="space-y-2 leading-relaxed">
                          <button
                            type="button"
                            onClick={() => handleFlagClick("kyc", "urgency")}
                            className={`text-left ${getHotspotClass(
                              "kyc",
                              "urgency"
                            )}`}
                          >
                            🚩 KYC expired! Account BLOCKED in 2 hours.
                          </button>
                          <button
                            type="button"
                            onClick={() => handleFlagClick("kyc", "link")}
                            className={`text-left break-all ${getHotspotClass(
                              "kyc",
                              "link"
                            )}`}
                          >
                            🚩 http://sbi-kyc-update.xyz/verify
                          </button>
                        </div>
                      </div>
                    )}

                    {sim.id === "email" && (
                      <div className="space-y-3">
                        <div className="space-y-1.5">
                          <p className="opacity-70">Sender Address:</p>
                          <button
                            type="button"
                            onClick={() => handleFlagClick("email", "domain")}
                            className={`break-all text-left ${getHotspotClass(
                              "email",
                              "domain"
                            )}`}
                          >
                            🚩 security@paypa1-support.top
                          </button>
                        </div>
                        <div>
                          <button
                            type="button"
                            onClick={() => handleFlagClick("email", "greeting")}
                            className={getHotspotClass("email", "greeting")}
                          >
                            🚩 Dear Valued Customer,
                          </button>
                        </div>
                        <div>
                          <button
                            type="button"
                            onClick={() => handleFlagClick("email", "ipLink")}
                            className={`break-all text-left ${getHotspotClass(
                              "email",
                              "ipLink"
                            )}`}
                          >
                            🚩 http://192.168.45.12/login
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Red Flag Explanation Box */}
                <div className="min-h-[92px]">
                  {activeTooltip[sim.id] ? (
                    <div className="rounded-xl border border-rose-500/50 bg-rose-950/60 p-3.5 text-xs text-rose-100">
                      <p className="font-bold text-rose-300">
                        🚩 {activeTooltip[sim.id].label}
                      </p>
                      <p className="mt-1 leading-relaxed">
                        {activeTooltip[sim.id].explanation}
                      </p>
                    </div>
                  ) : (
                    <div
                      className={`rounded-xl border border-dashed p-3.5 text-xs text-center ${
                        darkMode
                          ? "border-emerald-800/80 text-emerald-300/60 bg-[#070e0b]/50"
                          : "border-emerald-200 text-slate-500 bg-emerald-50/40"
                      }`}
                    >
                      Click any flagged hotspot above to inspect why it is a
                      trap.
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* QUIZ VIEW */}
      {activeTab === "quiz" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-7">
          <div className={`lg:col-span-2 rounded-2xl border p-6 sm:p-8 ${cardSurface}`}>
            {!quizFinished ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between text-xs font-mono text-emerald-400">
                  <span>
                    QUESTION {currentQ + 1} / {QUIZ_QUESTIONS.length}
                  </span>
                  <span>SCORE: {score}</span>
                </div>

                <h3 className="text-xl font-bold leading-snug">
                  {QUIZ_QUESTIONS[currentQ].question}
                </h3>

                <div className="space-y-3">
                  {QUIZ_QUESTIONS[currentQ].options.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrect =
                      idx === QUIZ_QUESTIONS[currentQ].correctIndex;

                    let style = darkMode
                      ? "bg-[#070e0b] border-emerald-900/70 hover:border-emerald-500/60 text-emerald-50"
                      : "bg-white border-emerald-200 hover:bg-emerald-50 text-slate-800";

                    if (selectedOption !== null) {
                      if (isCorrect) {
                        style =
                          "bg-emerald-950/90 border-emerald-500 text-emerald-200 font-semibold";
                      } else if (isSelected) {
                        style =
                          "bg-rose-950/90 border-rose-500 text-rose-200 font-semibold";
                      } else {
                        style = "opacity-45 border-emerald-900/40";
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={selectedOption !== null}
                        onClick={() => handleOptionSelect(idx)}
                        className={`w-full text-left p-4 rounded-xl border text-sm transition cursor-pointer disabled:cursor-default ${style}`}
                      >
                        <span className="font-mono font-bold mr-2.5">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div
                    className={`rounded-xl border p-4 text-sm space-y-3 ${
                      selectedOption === QUIZ_QUESTIONS[currentQ].correctIndex
                        ? "bg-emerald-950/70 border-emerald-500/50 text-emerald-100"
                        : "bg-rose-950/70 border-rose-500/50 text-rose-100"
                    }`}
                  >
                    <p className="font-bold">
                      {selectedOption === QUIZ_QUESTIONS[currentQ].correctIndex
                        ? "✅ Threat Identified"
                        : "❌ Red Flag Missed"}
                    </p>
                    <p>{QUIZ_QUESTIONS[currentQ].explanation}</p>
                    <button
                      type="button"
                      onClick={handleNextQuestion}
                      className="px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 text-xs font-bold hover:bg-emerald-400 transition cursor-pointer"
                    >
                      {currentQ + 1 < QUIZ_QUESTIONS.length
                        ? "Next Question →"
                        : "Complete & Save Score"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 space-y-4">
                <p className="text-4xl">☢️</p>
                <h3 className="text-2xl font-black">
                  Quiz Complete: {score}/{QUIZ_QUESTIONS.length}
                </h3>
                <p
                  className={`text-sm max-w-md mx-auto ${
                    darkMode ? "text-emerald-200/75" : "text-slate-600"
                  }`}
                >
                  Your score and progress bar have been saved to localStorage.
                </p>
                <div className="flex justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleRestartQuiz}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 text-sm font-bold hover:bg-emerald-400 transition cursor-pointer"
                  >
                    Retake Quiz
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("simulations")}
                    className={`px-5 py-2.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                      darkMode
                        ? "bg-[#070e0b] text-emerald-200 border-emerald-800"
                        : "bg-emerald-50 text-emerald-900 border-emerald-200"
                    }`}
                  >
                    Back to Simulations
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* History Panel */}
          <aside className={`rounded-2xl border p-6 space-y-4 ${cardSurface}`}>
            <h3 className="font-bold text-base">Completion & Quiz Log</h3>
            <div className="space-y-2">
              {SIMULATIONS.map((sim) => {
                const count = getSimFoundCount(sim.id);
                return (
                  <div
                    key={sim.id}
                    className={`flex items-center justify-between text-xs p-3 rounded-xl border ${frameSurface}`}
                  >
                    <span className="font-medium">{sim.title}</span>
                    <span
                      className={
                        count === 3
                          ? "text-emerald-400 font-mono font-bold"
                          : "text-amber-300 font-mono"
                      }
                    >
                      {count}/3
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 space-y-2">
              <p className="text-xs font-mono uppercase text-emerald-400">
                Recent Quiz Runs
              </p>
              {quizHistory.length === 0 ? (
                <p
                  className={`text-xs p-3 rounded-xl border ${frameSurface}`}
                >
                  No quiz attempts recorded yet.
                </p>
              ) : (
                quizHistory.map((item, i) => (
                  <div
                    key={item.id || i}
                    className={`flex items-center justify-between text-xs p-3 rounded-xl border ${frameSurface}`}
                  >
                    <span className="opacity-75">{item.date}</span>
                    <span className="font-mono font-bold text-emerald-400">
                      {item.score}/{item.total} ({item.percentage}%)
                    </span>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
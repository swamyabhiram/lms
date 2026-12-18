(function (global) {
  "use strict";

  const StockPath = (global.StockPath = global.StockPath || {});
  const { MODULES, QUIZZES, GLOSSARY, SIM_STOCKS } = StockPath.DATA;
  const Storage = StockPath.Storage;
  const Charts = StockPath.Charts;
  const Widgets = StockPath.Widgets;
  const formatINR = StockPath.formatINR;
  const escapeHtml = StockPath.escapeHtml;

  let currentAccount = Storage.getActiveSession();
  let state = currentAccount
    ? Storage.loadState(currentAccount.email, currentAccount.name)
    : Storage.createDefaultState();

  let currentView = "overview";
  let activeQuizId = null;
  let quizAnswers = {};
  let quizSubmitted = false;
  let selectedTicker = SIM_STOCKS[0].symbol;
  let showSmaOverlay = true;
  let autoTickTimer = null;
  let dictCategory = "All";
  let dictQuery = "";
  let previewCertificate = false;

  function getAllLessons() {
    const items = [];
    MODULES.forEach((mod) => {
      mod.lessons.forEach((lesson) => items.push({ module: mod, lesson }));
    });
    return items;
  }

  function getPortfolioMetrics() {
    let holdingsValue = 0;
    Object.keys(state.portfolio.positions).forEach((sym) => {
      const pos = state.portfolio.positions[sym];
      const mkt = state.portfolio.market[sym];
      if (pos && pos.shares > 0 && mkt) {
        holdingsValue += pos.shares * mkt.price;
      }
    });
    const starting = state.portfolio.startingCash || 100000;
    const totalEquity = state.portfolio.cash + holdingsValue;
    const totalReturn = totalEquity - starting;
    return {
      cash: state.portfolio.cash,
      holdingsValue,
      totalEquity,
      totalReturn,
      returnPct: (totalReturn / starting) * 100
    };
  }

  function showToast(msg) {
    const box = document.getElementById("toast-container");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3000);
  }

  function saveCurrentState() {
    Storage.saveState(state, currentAccount ? currentAccount.email : null);
  }

  function updateNavChrome() {
    const allLessons = getAllLessons();
    const lessonsDone = state.completedLessons.length;
    const quizzesPassed = QUIZZES.filter((q) => state.quizResults[q.id] && state.quizResults[q.id].passed).length;

    document.getElementById("nav-lessons-count").textContent = `${lessonsDone}/${allLessons.length}`;
    document.getElementById("nav-quizzes-count").textContent = `${quizzesPassed}/${QUIZZES.length}`;

    document.querySelectorAll(".nav-link").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === currentView);
    });
  }

  function applyTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    Storage.setThemePreference(next);
    const sun = document.getElementById("theme-icon-sun");
    const moon = document.getElementById("theme-icon-moon");
    if (next === "dark") {
      sun.classList.remove("hidden");
      moon.classList.add("hidden");
    } else {
      sun.classList.add("hidden");
      moon.classList.remove("hidden");
    }
  }

  function closeMobileDrawer() {
    document.getElementById("mobile-drawer").classList.add("hidden");
    document.getElementById("mobile-drawer-backdrop").classList.add("hidden");
  }

  function navigate(view, opts = {}) {
    if (view !== "practice" && autoTickTimer) {
      clearInterval(autoTickTimer);
      autoTickTimer = null;
    }
    currentView = view;
    if (opts.lessonId) state.activeLessonId = opts.lessonId;
    if (opts.quizId !== undefined) {
      activeQuizId = opts.quizId;
      quizAnswers = {};
      quizSubmitted = false;
    }
    saveCurrentState();
    updateNavChrome();
    renderView();
    closeMobileDrawer();
    global.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderView() {
    const main = document.getElementById("main-content");
    if (currentView === "overview") renderOverview(main);
    else if (currentView === "learn") renderLearn(main);
    else if (currentView === "quizzes") renderQuizzes(main);
    else if (currentView === "practice") renderPractice(main);
    else if (currentView === "dictionary") renderDictionary(main);
    else if (currentView === "certificate") renderCertificate(main);
  }

  // =========================================================
  // Overview
  // =========================================================

  function renderOverview(main) {
    const allLessons = getAllLessons();
    const doneCount = state.completedLessons.length;
    const totalCount = allLessons.length;
    const pct = Math.round((doneCount / totalCount) * 100);
    const quizzesPassed = QUIZZES.filter((q) => state.quizResults[q.id] && state.quizResults[q.id].passed).length;
    const metrics = getPortfolioMetrics();
    const nextLesson = allLessons.find((item) => !state.completedLessons.includes(item.lesson.id)) || allLessons[0];

    main.innerHTML = `
      <div class="stack">
        <div class="page-head">
          <div>
            <h1>Welcome, ${escapeHtml(state.learnerName || "Learner")}</h1>
            <p>A step-by-step guide to understanding Indian equities, reading company numbers, and managing risk.</p>
          </div>
          <div class="row-wrap">
            <button id="ov-continue-btn" class="btn btn-primary" type="button">
              ${doneCount === 0 ? "Start Lesson 1" : doneCount === totalCount ? "Review Lessons" : "Continue Learning"}
            </button>
            <button id="ov-practice-btn" class="btn btn-secondary" type="button">Open Practice (₹)</button>
          </div>
        </div>

        <section class="grid-3">
          <div class="card">
            <div class="stat-label">Lessons Completed</div>
            <div class="stat-value">${doneCount} / ${totalCount} (${pct}%)</div>
            <div class="progress-track">
              <div class="progress-fill" style="width:${pct}%"></div>
            </div>
          </div>

          <div class="card">
            <div class="stat-label">Quizzes Passed</div>
            <div class="stat-value">${quizzesPassed} / ${QUIZZES.length}</div>
            <div class="stat-label">70% score required per module</div>
          </div>

          <div class="card">
            <div class="stat-label">Virtual Portfolio Value</div>
            <div class="stat-value mono">${formatINR(metrics.totalEquity)}</div>
            <div class="stat-label mono ${metrics.totalReturn >= 0 ? "text-up" : "text-down"}">
              ${metrics.totalReturn >= 0 ? "+" : ""}${formatINR(metrics.totalReturn)} (${metrics.returnPct.toFixed(2)}%)
            </div>
          </div>
        </section>

        <section class="summary-bar">
          <div>
            <h2>${doneCount === totalCount ? "All lessons finished" : "Next up: " + escapeHtml(nextLesson.lesson.title)}</h2>
            <p>${escapeHtml(nextLesson.module.title)} &bull; ${escapeHtml(nextLesson.lesson.duration)}</p>
          </div>
          <button id="ov-next-btn" class="btn btn-secondary" type="button">Open Lesson</button>
        </section>

        <section>
          <div class="card-head">
            <h2 class="card-title">Course Modules</h2>
            <span class="muted">${MODULES.length} modules &bull; NSE &amp; BSE curriculum</span>
          </div>
          <div class="grid-2">
            ${MODULES.map((mod) => {
              const modDone = mod.lessons.filter((l) => state.completedLessons.includes(l.id)).length;
              const modPct = Math.round((modDone / mod.lessons.length) * 100);
              const quiz = QUIZZES.find((q) => q.moduleId === mod.id);
              const quizRes = quiz ? state.quizResults[quiz.id] : null;
              const resumeLesson = mod.lessons.find((l) => !state.completedLessons.includes(l.id)) || mod.lessons[0];

              return `
                <article class="card module-card">
                  <div>
                    <div class="row-between">
                      <span class="tag tag-blue">Module ${mod.number} &bull; ${escapeHtml(mod.level)}</span>
                      ${
                        quizRes
                          ? `<span class="tag ${quizRes.passed ? "tag-up" : "tag-warn"}">Quiz: ${quizRes.pct}%</span>`
                          : `<span class="muted">~${mod.estimatedMinutes} min</span>`
                      }
                    </div>
                    <h3>${escapeHtml(mod.title)}</h3>
                    <p>${escapeHtml(mod.description)}</p>
                  </div>
                  <div class="stack">
                    <div>
                      <div class="row-between">
                        <span class="muted">${modDone} of ${mod.lessons.length} lessons</span>
                        <span class="mono">${modPct}%</span>
                      </div>
                      <div class="progress-track">
                        <div class="progress-fill" style="width:${modPct}%"></div>
                      </div>
                    </div>
                    <div class="row-wrap">
                      <button class="btn btn-primary btn-sm open-lesson-btn" data-lesson="${resumeLesson.id}" type="button">
                        ${modDone === 0 ? "Start" : modDone === mod.lessons.length ? "Review" : "Continue"}
                      </button>
                      ${
                        quiz
                          ? `<button class="btn btn-secondary btn-sm open-quiz-btn" data-quiz="${quiz.id}" type="button">Module Quiz</button>`
                          : ""
                      }
                    </div>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        </section>
      </div>
    `;

    document.getElementById("ov-continue-btn").addEventListener("click", () => {
      navigate("learn", { lessonId: nextLesson.lesson.id });
    });
    document.getElementById("ov-next-btn").addEventListener("click", () => {
      navigate("learn", { lessonId: nextLesson.lesson.id });
    });
    document.getElementById("ov-practice-btn").addEventListener("click", () => navigate("practice"));

    main.querySelectorAll(".open-lesson-btn").forEach((btn) => {
      btn.addEventListener("click", () => navigate("learn", { lessonId: btn.dataset.lesson }));
    });
    main.querySelectorAll(".open-quiz-btn").forEach((btn) => {
      btn.addEventListener("click", () => navigate("quizzes", { quizId: btn.dataset.quiz }));
    });
  }

  // =========================================================
  // Learn / Lesson Reader
  // =========================================================

  function renderLearn(main) {
    const allLessons = getAllLessons();
    const idx = Math.max(0, allLessons.findIndex((x) => x.lesson.id === state.activeLessonId));
    const current = allLessons[idx] || allLessons[0];
    const { module: mod, lesson } = current;

    const isDone = state.completedLessons.includes(lesson.id);
    const prevLesson = idx > 0 ? allLessons[idx - 1].lesson : null;
    const nextLesson = idx < allLessons.length - 1 ? allLessons[idx + 1].lesson : null;
    const moduleQuiz = QUIZZES.find((q) => q.moduleId === mod.id);
    const isLastInMod = mod.lessons[mod.lessons.length - 1].id === lesson.id;

    main.innerHTML = `
      <div class="learn-layout">
        <aside class="card outline-panel" aria-label="Modules and Lessons">
          ${MODULES.map((m) => `
            <div class="outline-group">
              <div class="outline-group-title">M${m.number}: ${escapeHtml(m.title)}</div>
              ${m.lessons
                .map((l) => {
                  const done = state.completedLessons.includes(l.id);
                  const active = l.id === lesson.id;
                  return `
                    <button class="lesson-item-btn ${active ? "active" : ""}" data-lesson="${l.id}" type="button">
                      <span class="lesson-check ${done ? "done" : ""}">${done ? "&#10003;" : ""}</span>
                      <span>${escapeHtml(l.title)}</span>
                    </button>
                  `;
                })
                .join("")}
            </div>
          `).join("")}
        </aside>

        <article class="card lesson-reader">
          <div class="lesson-content-col">
            <div class="row-wrap">
              <span class="tag tag-blue">Module ${mod.number} &bull; ${escapeHtml(mod.level)}</span>
              <span class="muted">${escapeHtml(lesson.duration)}</span>
              ${isDone ? `<span class="tag tag-up">Completed</span>` : ""}
            </div>

            <h1>${escapeHtml(lesson.title)}</h1>
            <p class="lesson-summary">${escapeHtml(lesson.summary)}</p>

            ${lesson.sections
              .map(
                (sec) => `
              <section class="lesson-section">
                <h2>${escapeHtml(sec.heading)}</h2>
                ${sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
              </section>
            `
              )
              .join("")}

            ${lesson.widget ? Widgets.renderWidgetMarkup(lesson.widget) : ""}

            ${
              lesson.example
                ? `
              <div class="example-box">
                <strong>${escapeHtml(lesson.example.title)}</strong>
                <span>${escapeHtml(lesson.example.text)}</span>
              </div>
            `
                : ""
            }

            <section class="lesson-section">
              <h2>Key Points to Remember</h2>
              <ul class="takeaways-list">
                ${lesson.keyPoints.map((kp) => `<li>${escapeHtml(kp)}</li>`).join("")}
              </ul>
            </section>

            <section class="lesson-section">
              <div class="row-between">
                <label for="lesson-note-input"><strong>Your Notes</strong></label>
                <span id="note-status" class="muted">Saved automatically</span>
              </div>
              <textarea id="lesson-note-input" class="notes-area" placeholder="Write key formulas, questions, or Indian stock notes...">${escapeHtml(state.notes[lesson.id] || "")}</textarea>
            </section>

            <div class="lesson-footer">
              <div class="row-wrap">
                <button id="prev-lesson-btn" class="btn btn-secondary" type="button" ${prevLesson ? "" : "disabled"}>&larr; Previous</button>
                <button id="next-lesson-btn" class="btn btn-secondary" type="button" ${nextLesson ? "" : "disabled"}>Next &rarr;</button>
              </div>
              <div class="row-wrap">
                ${
                  isLastInMod && moduleQuiz
                    ? `<button id="goto-quiz-btn" class="btn btn-secondary" type="button">Take Module ${mod.number} Quiz</button>`
                    : ""
                }
                <button id="toggle-done-btn" class="btn ${isDone ? "btn-secondary" : "btn-primary"}" type="button">
                  ${isDone ? "Completed (Undo)" : "Mark as Completed"}
                </button>
              </div>
            </div>
          </div>
        </article>
      </div>
    `;

    main.querySelectorAll(".lesson-item-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeLessonId = btn.dataset.lesson;
        saveCurrentState();
        renderLearn(main);
      });
    });

    if (lesson.widget) {
      Widgets.bindWidget(lesson.widget);
    }

    const noteInput = document.getElementById("lesson-note-input");
    noteInput.addEventListener("input", () => {
      state.notes[lesson.id] = noteInput.value;
      saveCurrentState();
      document.getElementById("note-status").textContent = "Saved";
    });

    document.getElementById("toggle-done-btn").addEventListener("click", () => {
      if (isDone) {
        state.completedLessons = state.completedLessons.filter((id) => id !== lesson.id);
      } else {
        state.completedLessons.push(lesson.id);
        showToast("Lesson marked completed.");
      }
      saveCurrentState();
      updateNavChrome();
      renderLearn(main);
    });

    if (prevLesson) {
      document.getElementById("prev-lesson-btn").addEventListener("click", () => {
        state.activeLessonId = prevLesson.id;
        saveCurrentState();
        renderLearn(main);
      });
    }
    if (nextLesson) {
      document.getElementById("next-lesson-btn").addEventListener("click", () => {
        state.activeLessonId = nextLesson.id;
        saveCurrentState();
        renderLearn(main);
      });
    }
    const quizBtn = document.getElementById("goto-quiz-btn");
    if (quizBtn && moduleQuiz) {
      quizBtn.addEventListener("click", () => navigate("quizzes", { quizId: moduleQuiz.id }));
    }
  }

  // =========================================================
  // Quizzes
  // =========================================================

  function renderQuizzes(main) {
    if (!activeQuizId) {
      main.innerHTML = `
        <div class="stack">
          <div class="page-head">
            <div>
              <h1>Module Quizzes</h1>
              <p>Check your understanding of each Indian stock market module (70% needed to pass).</p>
            </div>
          </div>
          <div class="grid-2">
            ${QUIZZES.map((q) => {
              const mod = MODULES.find((m) => m.id === q.moduleId);
              const res = state.quizResults[q.id];
              return `
                <article class="card module-card">
                  <div>
                    <div class="row-between">
                      <span class="tag tag-blue">Module ${mod ? mod.number : ""}</span>
                      ${
                        res
                          ? `<span class="tag ${res.passed ? "tag-up" : "tag-down"}">Best: ${res.pct}% (${res.passed ? "Passed" : "Retry"})</span>`
                          : `<span class="tag tag-neutral">Not taken</span>`
                      }
                    </div>
                    <h3>${escapeHtml(q.title)}</h3>
                    <p>${q.questions.length} questions &bull; Pass score: ${q.passScore}%</p>
                  </div>
                  <div>
                    <button class="btn btn-primary start-quiz-btn" data-quiz="${q.id}" type="button">
                      ${res ? "Retake Quiz" : "Start Quiz"}
                    </button>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        </div>
      `;

      main.querySelectorAll(".start-quiz-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeQuizId = btn.dataset.quiz;
          quizAnswers = {};
          quizSubmitted = false;
          renderQuizzes(main);
        });
      });
      return;
    }

    const quiz = QUIZZES.find((q) => q.id === activeQuizId) || QUIZZES[0];
    let correct = 0;
    if (quizSubmitted) {
      quiz.questions.forEach((q, i) => {
        if (quizAnswers[i] === q.correctIndex) correct++;
      });
    }
    const pct = quizSubmitted ? Math.round((correct / quiz.questions.length) * 100) : 0;
    const passed = pct >= quiz.passScore;

    main.innerHTML = `
      <div class="stack">
        <div class="summary-bar">
          <div>
            <h2>${escapeHtml(quiz.title)}</h2>
            <p>Select one option for each of the ${quiz.questions.length} questions, then submit.</p>
          </div>
          <button id="back-quizzes-btn" class="btn btn-secondary btn-sm" type="button">&larr; All Quizzes</button>
        </div>

        ${
          quizSubmitted
            ? `
          <div class="card">
            <div class="row-between">
              <strong>${passed ? "Passed!" : "Needs Review"}</strong>
              <span class="tag ${passed ? "tag-up" : "tag-down"}">${correct} / ${quiz.questions.length} (${pct}%)</span>
            </div>
            <p class="muted">${passed ? "Great job—your pass record is saved." : "Review the explanations below and try again."}</p>
          </div>
        `
            : ""
        }

        <div>
          ${quiz.questions
            .map((q, qIdx) => {
              const chosen = quizAnswers[qIdx];
              return `
                <div class="card quiz-card" data-qwrap="${qIdx}">
                  <div><strong>${qIdx + 1}. ${escapeHtml(q.prompt)}</strong></div>
                  <div class="quiz-options">
                    ${q.options
                      .map((opt, oIdx) => {
                        let cls = "quiz-option";
                        if (quizSubmitted) {
                          if (oIdx === q.correctIndex) cls += " correct";
                          else if (chosen === oIdx) cls += " wrong";
                        } else if (chosen === oIdx) {
                          cls += " selected";
                        }
                        return `
                          <button type="button" class="${cls}" data-q="${qIdx}" data-o="${oIdx}" ${quizSubmitted ? "disabled" : ""}>
                            <span class="mono">${String.fromCharCode(65 + oIdx)}.</span>
                            <span>${escapeHtml(opt)}</span>
                          </button>
                        `;
                      })
                      .join("")}
                  </div>
                  ${
                    quizSubmitted
                      ? `<div class="example-box"><strong>Explanation</strong><span>${escapeHtml(q.explanation)}</span></div>`
                      : ""
                  }
                </div>
              `;
            })
            .join("")}
        </div>

        <div class="row-wrap">
          ${
            quizSubmitted
              ? `<button id="retry-quiz-btn" class="btn btn-primary" type="button">Retry Quiz</button>`
              : `<button id="submit-quiz-btn" class="btn btn-primary" type="button">Submit Quiz</button>`
          }
        </div>
      </div>
    `;

    document.getElementById("back-quizzes-btn").addEventListener("click", () => {
      activeQuizId = null;
      renderQuizzes(main);
    });

    if (!quizSubmitted) {
      // Update option classes in-place without rebuilding the whole DOM
      main.querySelectorAll(".quiz-option").forEach((btn) => {
        btn.addEventListener("click", () => {
          const qIdx = parseInt(btn.dataset.q, 10);
          const oIdx = parseInt(btn.dataset.o, 10);
          quizAnswers[qIdx] = oIdx;
          const wrap = main.querySelector(`[data-qwrap="${qIdx}"]`);
          wrap.querySelectorAll(".quiz-option").forEach((optBtn) => {
            optBtn.classList.toggle("selected", parseInt(optBtn.dataset.o, 10) === oIdx);
          });
        });
      });

      document.getElementById("submit-quiz-btn").addEventListener("click", () => {
        if (Object.keys(quizAnswers).length < quiz.questions.length) {
          showToast("Please answer all questions before submitting.");
          return;
        }
        quizSubmitted = true;
        let hits = 0;
        quiz.questions.forEach((q, i) => {
          if (quizAnswers[i] === q.correctIndex) hits++;
        });
        const scorePct = Math.round((hits / quiz.questions.length) * 100);
        const didPass = scorePct >= quiz.passScore;
        const prev = state.quizResults[quiz.id];
        state.quizResults[quiz.id] = {
          score: hits,
          total: quiz.questions.length,
          pct: prev ? Math.max(prev.pct, scorePct) : scorePct,
          passed: (prev && prev.passed) || didPass
        };
        saveCurrentState();
        updateNavChrome();
        renderQuizzes(main);
      });
    } else {
      document.getElementById("retry-quiz-btn").addEventListener("click", () => {
        quizAnswers = {};
        quizSubmitted = false;
        renderQuizzes(main);
      });
    }
  }

  // =========================================================
  // Virtual Practice Trading (₹1,00,000)
  // =========================================================

  function stepSimulatedMarket() {
    SIM_STOCKS.forEach((meta) => {
      const mkt = state.portfolio.market[meta.symbol];
      if (!mkt) return;
      const movePct = (Math.random() * 2 - 0.96) * 0.018;
      const next = Math.max(20, Number((mkt.price * (1 + movePct)).toFixed(2)));
      mkt.price = next;
      mkt.history.push(next);
      if (mkt.history.length > 36) mkt.history.shift();
    });
    saveCurrentState();
  }

  function renderPractice(main) {
    const metrics = getPortfolioMetrics();
    const activeMeta = SIM_STOCKS.find((s) => s.symbol === selectedTicker) || SIM_STOCKS[0];
    const activeMkt = state.portfolio.market[activeMeta.symbol];
    const prevPrice = activeMkt.history[activeMkt.history.length - 2] || activeMkt.price;
    const change = activeMkt.price - prevPrice;
    const changePct = (change / prevPrice) * 100;
    const heldShares = (state.portfolio.positions[activeMeta.symbol] || {}).shares || 0;

    main.innerHTML = `
      <div class="stack">
        <div class="page-head">
          <div>
            <h1>Virtual Practice Trading (₹)</h1>
            <p>Practice buying and selling Indian stocks with ₹1,00,000 virtual capital (simulated prices).</p>
          </div>
          <div class="row-wrap">
            <button id="sim-next-btn" class="btn btn-primary btn-sm" type="button">Next Market Day</button>
            <button id="sim-auto-btn" class="btn btn-secondary btn-sm" type="button">${autoTickTimer ? "Pause Auto" : "Auto-Update"}</button>
          </div>
        </div>

        <section class="grid-3">
          <div class="card">
            <div class="stat-label">Total Portfolio Value</div>
            <div class="stat-value mono">${formatINR(metrics.totalEquity)}</div>
            <div class="stat-label mono ${metrics.totalReturn >= 0 ? "text-up" : "text-down"}">
              ${metrics.totalReturn >= 0 ? "+" : ""}${formatINR(metrics.totalReturn)} (${metrics.returnPct.toFixed(2)}%)
            </div>
          </div>
          <div class="card">
            <div class="stat-label">Available Cash</div>
            <div class="stat-value mono">${formatINR(metrics.cash)}</div>
            <div class="stat-label">Ready for CNC delivery buys</div>
          </div>
          <div class="card">
            <div class="stat-label">Invested in Shares</div>
            <div class="stat-value mono">${formatINR(metrics.holdingsValue)}</div>
            <div class="stat-label">${Object.keys(state.portfolio.positions).length} stocks held</div>
          </div>
        </section>

        <section class="stock-strip">
          ${SIM_STOCKS.map((s) => {
            const m = state.portfolio.market[s.symbol];
            const prev = m.history[m.history.length - 2] || m.price;
            const pct = ((m.price - prev) / prev) * 100;
            return `
              <button class="stock-tile ${s.symbol === selectedTicker ? "active" : ""}" data-symbol="${s.symbol}" type="button">
                <div class="row-between">
                  <strong>${s.symbol}</strong>
                  <span class="mono">${formatINR(m.price)}</span>
                </div>
                <div class="row-between">
                  <span class="muted">${escapeHtml(s.sector)}</span>
                  <span class="mono ${pct >= 0 ? "text-up" : "text-down"}">${pct >= 0 ? "+" : ""}${pct.toFixed(2)}%</span>
                </div>
              </button>
            `;
          }).join("")}
        </section>

        <section class="practice-layout">
          <div class="card">
            <div class="card-head">
              <div>
                <h2 class="card-title">${escapeHtml(activeMeta.name)} (${activeMeta.symbol})</h2>
                <div class="row-wrap">
                  <span class="mono"><strong>${formatINR(activeMkt.price)}</strong></span>
                  <span class="mono ${change >= 0 ? "text-up" : "text-down"}">${change >= 0 ? "+" : ""}${formatINR(change)} (${changePct.toFixed(2)}%)</span>
                  <span class="muted">P/E ${activeMeta.pe} &bull; ROCE ${activeMeta.roce}%</span>
                </div>
              </div>
              <label class="checkbox-label">
                <input id="sma-toggle-cb" type="checkbox" ${showSmaOverlay ? "checked" : ""} />
                <span>Show 5-Day Average</span>
              </label>
            </div>
            <div class="chart-wrap">
              <canvas id="practice-canvas"></canvas>
            </div>
          </div>

          <div class="card">
            <h2 class="card-title">Order Window &mdash; ${activeMeta.symbol}</h2>
            <div class="stack">
              <div class="field">
                <label for="order-side">Buy / Sell (CNC Delivery)</label>
                <select id="order-side">
                  <option value="BUY">Buy ${activeMeta.symbol}</option>
                  <option value="SELL">Sell ${activeMeta.symbol}</option>
                </select>
              </div>
              <div class="field">
                <label for="order-qty">Quantity (Shares)</label>
                <div class="row-between">
                  <input id="order-qty" type="number" min="1" step="1" value="5" />
                  <button id="order-max-btn" class="btn btn-secondary btn-sm" type="button">Max</button>
                </div>
              </div>
              <div class="order-summary">
                <div class="row-between"><span class="muted">Share Price</span><span class="mono">${formatINR(activeMkt.price)}</span></div>
                <div class="row-between"><span class="muted">Order Value</span><span id="order-total-val" class="mono">${formatINR(activeMkt.price * 5)}</span></div>
                <div class="row-between"><span class="muted">Shares Held</span><span class="mono">${heldShares}</span></div>
              </div>
              <button id="place-order-btn" class="btn btn-primary btn-block" type="button">Place Virtual Order</button>
            </div>
          </div>
        </section>

        <section class="grid-2">
          <div class="card">
            <div class="card-head"><h2 class="card-title">Your Holdings</h2></div>
            ${
              Object.keys(state.portfolio.positions).length === 0
                ? `<p class="muted">You do not hold any shares yet. Buy a stock above to begin.</p>`
                : `
              <div class="table-scroll">
                <table class="data-table">
                  <thead><tr><th>Stock</th><th>Qty</th><th>Avg Buy</th><th>LTP</th><th>P&amp;L (₹)</th></tr></thead>
                  <tbody>
                    ${Object.keys(state.portfolio.positions)
                      .map((sym) => {
                        const pos = state.portfolio.positions[sym];
                        const ltp = state.portfolio.market[sym].price;
                        const pnl = (ltp - pos.avgCost) * pos.shares;
                        return `
                          <tr>
                            <td><strong>${sym}</strong></td>
                            <td class="mono">${pos.shares}</td>
                            <td class="mono">${formatINR(pos.avgCost)}</td>
                            <td class="mono">${formatINR(ltp)}</td>
                            <td class="mono ${pnl >= 0 ? "text-up" : "text-down"}">${pnl >= 0 ? "+" : ""}${formatINR(pnl)}</td>
                          </tr>
                        `;
                      })
                      .join("")}
                  </tbody>
                </table>
              </div>
            `
            }
          </div>

          <div class="card">
            <div class="card-head"><h2 class="card-title">Order History</h2></div>
            ${
              state.portfolio.trades.length === 0
                ? `<p class="muted">Your executed virtual trades will appear here.</p>`
                : `
              <div class="table-scroll">
                <table class="data-table">
                  <thead><tr><th>Type</th><th>Stock</th><th>Qty</th><th>Price</th><th>Total (₹)</th></tr></thead>
                  <tbody>
                    ${state.portfolio.trades
                      .slice(0, 8)
                      .map(
                        (t) => `
                      <tr>
                        <td><span class="tag ${t.side === "BUY" ? "tag-up" : "tag-down"}">${t.side}</span></td>
                        <td><strong>${t.symbol}</strong></td>
                        <td class="mono">${t.shares}</td>
                        <td class="mono">${formatINR(t.price)}</td>
                        <td class="mono">${formatINR(t.total)}</td>
                      </tr>
                    `
                      )
                      .join("")}
                  </tbody>
                </table>
              </div>
            `
            }
          </div>
        </section>
      </div>
    `;

    Charts.drawPriceChart(document.getElementById("practice-canvas"), activeMkt.history, showSmaOverlay);

    main.querySelectorAll(".stock-tile").forEach((btn) => {
      btn.addEventListener("click", () => {
        selectedTicker = btn.dataset.symbol;
        renderPractice(main);
      });
    });

    document.getElementById("sma-toggle-cb").addEventListener("change", (e) => {
      showSmaOverlay = e.target.checked;
      Charts.drawPriceChart(document.getElementById("practice-canvas"), activeMkt.history, showSmaOverlay);
    });

    document.getElementById("sim-next-btn").addEventListener("click", () => {
      stepSimulatedMarket();
      renderPractice(main);
    });

    document.getElementById("sim-auto-btn").addEventListener("click", () => {
      if (autoTickTimer) {
        clearInterval(autoTickTimer);
        autoTickTimer = null;
      } else {
        autoTickTimer = setInterval(() => {
          stepSimulatedMarket();
          if (currentView === "practice") renderPractice(main);
        }, 2000);
      }
      renderPractice(main);
    });

    const sideEl = document.getElementById("order-side");
    const qtyEl = document.getElementById("order-qty");
    const refreshEst = () => {
      const qty = Math.max(0, parseInt(qtyEl.value, 10) || 0);
      document.getElementById("order-total-val").textContent = formatINR(qty * activeMkt.price);
    };
    qtyEl.addEventListener("input", refreshEst);

    document.getElementById("order-max-btn").addEventListener("click", () => {
      qtyEl.value = sideEl.value === "BUY"
        ? Math.max(1, Math.floor(state.portfolio.cash / activeMkt.price))
        : Math.max(0, heldShares);
      refreshEst();
    });

    document.getElementById("place-order-btn").addEventListener("click", () => {
      const side = sideEl.value;
      const qty = parseInt(qtyEl.value, 10);
      if (!qty || qty <= 0) {
        showToast("Please enter a valid share quantity.");
        return;
      }
      const price = activeMkt.price;
      const total = Number((qty * price).toFixed(2));

      if (side === "BUY") {
        if (total > state.portfolio.cash) {
          showToast("Not enough virtual cash for this order.");
          return;
        }
        state.portfolio.cash = Number((state.portfolio.cash - total).toFixed(2));
        const existing = state.portfolio.positions[activeMeta.symbol];
        if (existing) {
          const totalShares = existing.shares + qty;
          const avgCost = (existing.shares * existing.avgCost + total) / totalShares;
          state.portfolio.positions[activeMeta.symbol] = { shares: totalShares, avgCost };
        } else {
          state.portfolio.positions[activeMeta.symbol] = { shares: qty, avgCost: price };
        }
      } else {
        const existing = state.portfolio.positions[activeMeta.symbol];
        if (!existing || existing.shares < qty) {
          showToast(`You only hold ${existing ? existing.shares : 0} shares of ${activeMeta.symbol}.`);
          return;
        }
        state.portfolio.cash = Number((state.portfolio.cash + total).toFixed(2));
        const rem = existing.shares - qty;
        if (rem === 0) delete state.portfolio.positions[activeMeta.symbol];
        else existing.shares = rem;
      }

      state.portfolio.trades.unshift({
        side,
        symbol: activeMeta.symbol,
        shares: qty,
        price,
        total
      });
      saveCurrentState();
      showToast(`${side} ${qty} ${activeMeta.symbol} at ${formatINR(price)} completed.`);
      renderPractice(main);
    });
  }

  // =========================================================
  // Dictionary (targeted DOM updates, never nuking input focus)
  // =========================================================

  function renderDictionaryCards() {
    const grid = document.getElementById("dictionary-grid");
    if (!grid) return;
    const q = dictQuery.trim().toLowerCase();
    const list = GLOSSARY.filter((item) => {
      const catOk = dictCategory === "All" || item.category === dictCategory;
      const qOk = !q || item.term.toLowerCase().includes(q) || item.def.toLowerCase().includes(q);
      return catOk && qOk;
    });

    grid.innerHTML = list.length === 0
      ? `<div class="card"><p class="muted">No matching terms found.</p></div>`
      : list
          .map(
            (g) => `
          <article class="card">
            <div class="row-between">
              <strong>${escapeHtml(g.term)}</strong>
              <span class="tag tag-blue">${escapeHtml(g.category)}</span>
            </div>
            <p class="muted">${escapeHtml(g.def)}</p>
          </article>
        `
          )
          .join("");
  }

  function renderDictionary(main) {
    const categories = ["All", "Basics", "Fundamentals", "Charts", "Risk"];
    main.innerHTML = `
      <div class="stack">
        <div class="page-head">
          <div>
            <h1>Indian Stock Market Dictionary</h1>
            <p>Plain-English definitions of SEBI, NSE/BSE, accounting, and chart terms.</p>
          </div>
        </div>
        <div class="card row-between">
          <div class="filter-pills">
            ${categories
              .map((cat) => `<button class="filter-pill ${dictCategory === cat ? "active" : ""}" data-cat="${cat}" type="button">${cat}</button>`)
              .join("")}
          </div>
          <div class="search-box">
            <input id="dict-search-input" type="search" placeholder="Filter terms..." value="${escapeHtml(dictQuery)}" />
          </div>
        </div>
        <div id="dictionary-grid" class="dictionary-grid"></div>
      </div>
    `;

    renderDictionaryCards();

    main.querySelectorAll(".filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        dictCategory = btn.dataset.cat;
        main.querySelectorAll(".filter-pill").forEach((b) => b.classList.toggle("active", b.dataset.cat === dictCategory));
        renderDictionaryCards();
      });
    });

    document.getElementById("dict-search-input").addEventListener("input", (e) => {
      dictQuery = e.target.value;
      renderDictionaryCards();
    });
  }

  // =========================================================
  // Certificate
  // =========================================================

  function renderCertificate(main) {
    const allLessons = getAllLessons();
    const lessonsDone = state.completedLessons.length;
    const quizzesPassed = QUIZZES.filter((q) => state.quizResults[q.id] && state.quizResults[q.id].passed).length;
    const unlocked = lessonsDone === allLessons.length && quizzesPassed === QUIZZES.length;
    const avgPct =
      quizzesPassed > 0
        ? Math.round(QUIZZES.reduce((sum, q) => sum + ((state.quizResults[q.id] && state.quizResults[q.id].pct) || 0), 0) / QUIZZES.length)
        : 0;

    main.innerHTML = `
      <div class="stack">
        <div class="page-head no-print">
          <div>
            <h1>Completion Certificate</h1>
            <p>Complete all 16 lessons and pass all 4 module quizzes to unlock your printable certificate.</p>
          </div>
        </div>

        ${
          !unlocked
            ? `
          <div class="card no-print">
            <div class="row-wrap">
              <span class="tag ${lessonsDone === allLessons.length ? "tag-up" : "tag-warn"}">Lessons: ${lessonsDone}/${allLessons.length}</span>
              <span class="tag ${quizzesPassed === QUIZZES.length ? "tag-up" : "tag-warn"}">Quizzes Passed: ${quizzesPassed}/${QUIZZES.length}</span>
              <button id="toggle-preview-btn" class="btn btn-secondary btn-sm" type="button">
                ${previewCertificate ? "Hide Sample Preview" : "Preview Certificate"}
              </button>
            </div>
          </div>
        `
            : ""
        }

        ${
          unlocked || previewCertificate
            ? `
          <div class="certificate-sheet">
            <div class="muted">STOCKPATH INDIA &bull; NSE &amp; BSE EQUITY COURSE ${!unlocked ? "(SAMPLE PREVIEW)" : ""}</div>
            <h2>Certificate of Completion</h2>
            <p class="muted">Awarded to</p>
            <div class="certificate-name">${escapeHtml(state.learnerName || "Learner")}</div>
            <p class="muted">for completing all modules on Indian Stock Market Basics, Company Fundamentals, Chart Reading, and Risk Management in ₹.</p>
            <div class="certificate-meta">
              <div><span class="muted">Date:</span> <strong>${new Date().toLocaleDateString("en-IN")}</strong></div>
              <div><span class="muted">Quiz Average:</span> <strong>${unlocked ? avgPct + "%" : "Pending"}</strong></div>
            </div>
          </div>
          <div class="text-center no-print">
            <button id="print-cert-btn" class="btn btn-primary" type="button">Print / Save as PDF</button>
          </div>
        `
            : ""
        }
      </div>
    `;

    const prevBtn = document.getElementById("toggle-preview-btn");
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        previewCertificate = !previewCertificate;
        renderCertificate(main);
      });
    }
    const printBtn = document.getElementById("print-cert-btn");
    if (printBtn) {
      printBtn.addEventListener("click", () => global.print());
    }
  }

  // =========================================================
  // Auth & Global Chrome Wiring
  // =========================================================

  function enterApp(account) {
    currentAccount = account;
    state = Storage.loadState(account.email, account.name);
    if (account.name && !state.learnerName) state.learnerName = account.name;

    document.getElementById("auth-screen").classList.add("hidden");
    document.getElementById("app-shell").classList.remove("hidden");

    const displayName = state.learnerName || account.name || "Learner";
    document.getElementById("account-avatar").textContent = displayName.charAt(0).toUpperCase();
    document.getElementById("account-name-label").textContent = displayName.split(" ")[0];
    document.getElementById("modal-account-name").textContent = displayName;
    document.getElementById("modal-account-email").textContent = account.email;
    document.getElementById("modal-account-level").textContent = account.level || "Beginner";
    document.getElementById("learner-name-input").value = displayName;

    currentView = "overview";
    activeQuizId = null;
    updateNavChrome();
    renderView();
  }

  function exitToAuth() {
    if (autoTickTimer) {
      clearInterval(autoTickTimer);
      autoTickTimer = null;
    }
    Storage.signOut();
    currentAccount = null;
    document.getElementById("account-modal").classList.add("hidden");
    document.getElementById("app-shell").classList.add("hidden");
    document.getElementById("auth-screen").classList.remove("hidden");
    document.getElementById("signin-password").value = "";
  }

  function evaluateStrength(pw) {
    let score = 0;
    if (pw.length >= 6) score += 25;
    if (pw.length >= 10) score += 20;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 20;
    if (/\d/.test(pw)) score += 15;
    if (/[^A-Za-z0-9]/.test(pw)) score += 20;
    if (score >= 80) return { pct: 100, text: "Strong password" };
    if (score >= 50) return { pct: 65, text: "Good password" };
    if (score > 0) return { pct: 35, text: "Weak — add numbers or capital letters" };
    return { pct: 0, text: "Enter at least 6 characters" };
  }

  function setupAuthEvents() {
    const tabSignin = document.getElementById("tab-signin");
    const tabSignup = document.getElementById("tab-signup");
    const signinForm = document.getElementById("signin-form");
    const signupForm = document.getElementById("signup-form");
    const signinErr = document.getElementById("signin-error");
    const signupErr = document.getElementById("signup-error");

    function setMode(mode) {
      const isSignin = mode === "signin";
      signinErr.classList.add("hidden");
      signupErr.classList.add("hidden");
      tabSignin.classList.toggle("active", isSignin);
      tabSignup.classList.toggle("active", !isSignin);
      tabSignin.setAttribute("aria-selected", String(isSignin));
      tabSignup.setAttribute("aria-selected", String(!isSignin));
      signinForm.classList.toggle("hidden", !isSignin);
      signupForm.classList.toggle("hidden", isSignin);
    }

    tabSignin.addEventListener("click", () => setMode("signin"));
    tabSignup.addEventListener("click", () => setMode("signup"));
    document.getElementById("switch-to-signup").addEventListener("click", () => setMode("signup"));
    document.getElementById("switch-to-signin").addEventListener("click", () => setMode("signin"));

    document.getElementById("auth-theme-btn").addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(current === "light" ? "dark" : "light");
    });

    document.querySelectorAll(".password-toggle").forEach((btn) => {
      btn.addEventListener("click", () => {
        const inp = document.getElementById(btn.dataset.target);
        const hidden = inp.type === "password";
        inp.type = hidden ? "text" : "password";
        btn.textContent = hidden ? "Hide" : "Show";
      });
    });

    document.getElementById("signup-password").addEventListener("input", (e) => {
      const res = evaluateStrength(e.target.value);
      document.getElementById("password-strength-bar").style.width = res.pct + "%";
      document.getElementById("password-strength-label").textContent = res.text;
    });

    signinForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      signinErr.classList.add("hidden");
      const res = await Storage.loginWithBackend(
        document.getElementById("signin-email").value,
        document.getElementById("signin-password").value,
        document.getElementById("signin-remember").checked
      );
      if (!res.ok) {
        signinErr.textContent = res.error;
        signinErr.classList.remove("hidden");
        return;
      }
      enterApp(res.account);
      showToast(`Signed in as ${res.account.name}`);
    });

    document.getElementById("demo-login-btn").addEventListener("click", async () => {
      const res = await Storage.loginWithBackend("rohan@stockpath.in", "Nifty@123", true);
      if (res.ok) {
        enterApp(res.account);
        showToast("Entered Demo Account");
      } else {
        signinErr.textContent = res.error;
        signinErr.classList.remove("hidden");
      }
    });

    signupForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      signupErr.classList.add("hidden");
      const pw = document.getElementById("signup-password").value;
      const confirm = document.getElementById("signup-confirm").value;
      if (pw !== confirm) {
        signupErr.textContent = "Passwords do not match.";
        signupErr.classList.remove("hidden");
        return;
      }
      if (!document.getElementById("signup-terms").checked) {
        signupErr.textContent = "Please acknowledge the virtual-trading educational notice.";
        signupErr.classList.remove("hidden");
        return;
      }
      const res = await Storage.registerWithBackend({
        name: document.getElementById("signup-name").value,
        email: document.getElementById("signup-email").value,
        password: pw,
        level: document.getElementById("signup-level").value
      });
      if (!res.ok) {
        signupErr.textContent = res.error;
        signupErr.classList.remove("hidden");
        return;
      }
      enterApp(res.account);
      showToast(`Account created! Welcome, ${res.account.name}`);
    });
  }

  function setupGlobalEvents() {
    document.querySelectorAll(".nav-link").forEach((btn) => {
      btn.addEventListener("click", () => navigate(btn.dataset.view));
    });

    document.getElementById("brand-home-link").addEventListener("click", (e) => {
      e.preventDefault();
      navigate("overview");
    });

    document.getElementById("mobile-menu-btn").addEventListener("click", () => {
      document.getElementById("mobile-drawer").classList.remove("hidden");
      document.getElementById("mobile-drawer-backdrop").classList.remove("hidden");
    });
    document.getElementById("close-drawer-btn").addEventListener("click", closeMobileDrawer);
    document.getElementById("mobile-drawer-backdrop").addEventListener("click", closeMobileDrawer);

    document.getElementById("theme-toggle").addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(current === "light" ? "dark" : "light");
      renderView();
    });

    const searchInput = document.getElementById("global-search");
    const searchDrop = document.getElementById("search-results");
    searchInput.addEventListener("input", () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        searchDrop.classList.add("hidden");
        searchDrop.innerHTML = "";
        return;
      }
      const lessons = getAllLessons()
        .filter(({ lesson }) => lesson.title.toLowerCase().includes(q) || lesson.summary.toLowerCase().includes(q))
        .slice(0, 5)
        .map(({ module, lesson }) => ({
          type: `Module ${module.number}`,
          title: lesson.title,
          run: () => navigate("learn", { lessonId: lesson.id })
        }));

      const terms = GLOSSARY.filter((g) => g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q))
        .slice(0, 4)
        .map((g) => ({
          type: "Dictionary",
          title: g.term,
          run: () => {
            dictCategory = "All";
            dictQuery = g.term;
            navigate("dictionary");
          }
        }));

      const hits = [...lessons, ...terms];
      searchDrop.innerHTML = hits.length === 0
        ? `<div class="search-item"><span class="muted">No matches found</span></div>`
        : hits
            .map(
              (h, idx) => `
            <button class="search-item" data-idx="${idx}" type="button">
              <span class="search-item-type">${escapeHtml(h.type)}</span>
              <span class="search-item-title">${escapeHtml(h.title)}</span>
            </button>
          `
            )
            .join("");

      searchDrop.querySelectorAll(".search-item[data-idx]").forEach((el) => {
        el.addEventListener("click", () => {
          hits[parseInt(el.dataset.idx, 10)].run();
          searchInput.value = "";
          searchDrop.classList.add("hidden");
        });
      });
      searchDrop.classList.remove("hidden");
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-box")) searchDrop.classList.add("hidden");
    });

    const modal = document.getElementById("account-modal");
    document.getElementById("account-btn").addEventListener("click", () => modal.classList.remove("hidden"));
    document.getElementById("close-account-modal").addEventListener("click", () => modal.classList.add("hidden"));
    modal.querySelector(".modal-backdrop").addEventListener("click", () => modal.classList.add("hidden"));

    document.getElementById("learner-name-input").addEventListener("input", (e) => {
      const nextName = e.target.value.trim() || "Learner";
      state.learnerName = nextName;
      if (currentAccount) {
        Storage.updateAccountName(currentAccount.email, nextName);
        currentAccount.name = nextName;
      }
      document.getElementById("account-avatar").textContent = nextName.charAt(0).toUpperCase();
      document.getElementById("account-name-label").textContent = nextName.split(" ")[0];
      document.getElementById("modal-account-name").textContent = nextName;
      saveCurrentState();
      if (currentView === "overview" || currentView === "certificate") renderView();
    });

    document.getElementById("export-data-btn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "stockpath-india-backup.json";
      a.click();
      URL.revokeObjectURL(url);
      showToast("Backup downloaded.");
    });

    document.getElementById("import-data-input").addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.completedLessons)) {
            throw new Error("Invalid backup");
          }
          state = Object.assign(Storage.createDefaultState(currentAccount ? currentAccount.name : "Learner"), parsed);
          saveCurrentState();
          updateNavChrome();
          modal.classList.add("hidden");
          renderView();
          showToast("Backup restored.");
        } catch (_err) {
          showToast("Invalid backup JSON file.");
        }
      };
      reader.readAsText(file);
    });

    document.getElementById("reset-progress-btn").addEventListener("click", () => {
      state = Storage.resetState(currentAccount ? currentAccount.email : null, currentAccount ? currentAccount.name : "Learner");
      updateNavChrome();
      modal.classList.add("hidden");
      navigate("overview");
      showToast("Lessons and virtual ₹1,00,000 balance reset.");
    });

    document.getElementById("logout-btn").addEventListener("click", () => {
      exitToAuth();
      showToast("Signed out.");
    });
  }

  async function init() {
    applyTheme(Storage.getThemePreference());
    setupAuthEvents();
    setupGlobalEvents();

    const apiOnline = await Storage.detectServerApi();
    if (apiOnline) {
      const serverUser = await Storage.restoreServerSession();
      if (serverUser) {
        enterApp(serverUser);
        return;
      }
    } else if (currentAccount) {
      enterApp(currentAccount);
      return;
    }

    document.getElementById("auth-screen").classList.remove("hidden");
    document.getElementById("app-shell").classList.add("hidden");
  }

  document.addEventListener("DOMContentLoaded", init);
})(window);

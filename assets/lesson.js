/* Shared interactive components for lessons. No dependencies.

   1. Multiple-choice quiz: immediate feedback.
      <div class="quiz" data-answer="2">           (0-based index of the correct option)
        <p class="q">Question?</p>
        <button class="opt">...</button> x N
        <div class="feedback" data-right="Why right." data-wrong="Hint / why."></div>
      </div>

   2. Retrieval recall: type from memory, then reveal the model answer.
      <div class="recall">
        <p class="q">Question?</p>
        <textarea placeholder="From memory..."></textarea>
        <div class="reveal">Model answer</div>
      </div>

   3. Prediction: commit to a guess before running an experiment.
      Same markup as recall, with class="predict". The reveal is locked until
      something has been typed.

   4. Teacher report: added automatically before .nav on every lesson.
      Records each first quiz choice (right or wrong), each recall/predict text
      (and whether it was written before the model answer was shown), plus
      free-text lab notes. "Copy report" puts a Markdown report on the
      clipboard to paste into the chat. "Download report" saves it as a .md
      file. State is kept in localStorage per page, so a reload does not lose it.

   A running score appears in any element with id="quiz-score".
*/
(function () {
  "use strict";

  /* ---------- Persistent state (per page, best effort) ---------- */
  const KEY = "lesson-state:" + location.pathname;
  let state = { quiz: {}, text: {}, revealed: {}, notes: "" };
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) state = Object.assign(state, JSON.parse(raw));
  } catch (e) { /* storage unavailable: work without it */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };

  const clean = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");

  /* ---------- Quiz ---------- */
  const quizzes = [...document.querySelectorAll(".quiz")];
  const updateScore = () => {
    const el = document.getElementById("quiz-score");
    if (!el) return;
    const done = Object.keys(state.quiz).length;
    const ok = quizzes.filter((q, i) => state.quiz[i] === Number(q.dataset.answer)).length;
    el.textContent = `quiz: ${ok}/${done} correct · ${quizzes.length - done} left`;
  };

  quizzes.forEach((quiz, qi) => {
    const answer = Number(quiz.dataset.answer);
    const opts = [...quiz.querySelectorAll("button.opt")];
    const fb = quiz.querySelector(".feedback");
    const mark = (i) => {
      quiz.dataset.done = "1";
      const ok = i === answer;
      opts[i].classList.add(ok ? "correct" : "wrong");
      opts[answer].classList.add("correct");
      opts.forEach((b) => (b.disabled = true));
      if (fb) {
        fb.innerHTML = (ok ? "<strong>Correct.</strong> " : "<strong>Not correct.</strong> ") +
          (ok ? fb.dataset.right || "" : fb.dataset.wrong || fb.dataset.right || "");
        fb.classList.add("show");
      }
    };
    opts.forEach((btn, i) => {
      btn.type = "button";
      btn.addEventListener("click", () => {
        if (quiz.dataset.done) return;
        state.quiz[qi] = i;
        save();
        mark(i);
        updateScore();
      });
    });
    if (state.quiz[qi] !== undefined) mark(state.quiz[qi]);
  });

  /* ---------- Recall / predict ---------- */
  const boxes = [...document.querySelectorAll(".recall, .predict")];
  boxes.forEach((box, bi) => {
    const ta = box.querySelector("textarea");
    const rev = box.querySelector(".reveal");
    if (ta) {
      if (state.text[bi]) ta.value = state.text[bi];
      ta.addEventListener("input", () => { state.text[bi] = ta.value; save(); });
    }
    if (!rev) return;
    const isPredict = box.classList.contains("predict");
    const show = () => { if (ta) ta.readOnly = true; rev.classList.add("show"); };
    if (state.revealed[bi]) { show(); return; }
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    btn.textContent = isPredict ? "Record my prediction and show the answer" : "Show the model answer";
    btn.addEventListener("click", () => {
      if (ta && !ta.value.trim()) {
        ta.placeholder = isPredict ? "Write a guess first. A wrong guess is part of the method." :
                                     "Recall the answer from memory first. This effort helps you keep the knowledge.";
        ta.focus();
        return;
      }
      state.revealed[bi] = true;
      save();
      show();
      btn.remove();
    });
    rev.after(btn);
  });

  /* ---------- Teacher report ---------- */
  const buildReport = () => {
    const title = clean(document.querySelector("h1")) || document.title;
    const lines = [`# Lesson report: ${title}`, "", `File: ${location.pathname.split("/").slice(-2).join("/")}`,
                   `Date: ${new Date().toISOString().slice(0, 16).replace("T", " ")}`, ""];
    lines.push("## Quiz (first choice only)", "");
    quizzes.forEach((q, i) => {
      const opts = [...q.querySelectorAll("button.opt")].map(clean);
      const ans = Number(q.dataset.answer);
      const pick = state.quiz[i];
      const qText = clean(q.querySelector(".q"));
      if (pick === undefined) lines.push(`${i + 1}. ${qText}`, "   - NOT ANSWERED");
      else if (pick === ans) lines.push(`${i + 1}. ${qText}`, `   - CORRECT: "${opts[pick]}"`);
      else lines.push(`${i + 1}. ${qText}`, `   - WRONG: chose "${opts[pick]}"`, `   - correct: "${opts[ans]}"`);
    });
    lines.push("", "## Recall and predictions (written before the model answer was shown)", "");
    boxes.forEach((b, i) => {
      const kind = b.classList.contains("predict") ? "PREDICT" : "RECALL";
      const txt = (state.text[i] || "").trim();
      lines.push(`### ${kind}: ${clean(b.querySelector(".q"))}`, "",
                 txt ? txt.split("\n").map((l) => "> " + l).join("\n") : "> (empty)",
                 "", `Model answer shown: ${state.revealed[i] ? "yes" : "no"}`, "");
    });
    lines.push("## Lab results and questions", "", (state.notes || "").trim() || "(empty)", "");
    return lines.join("\n");
  };

  const nav = document.querySelector(".nav");
  if (nav) {
    const panel = document.createElement("section");
    panel.className = "report";
    panel.innerHTML = `
      <h2><span class="step">✓</span>Report to your teacher</h2>
      <p>Your teacher cannot see this page. When you finish, send your report:</p>
      <ol>
        <li>Write your lab results and questions in the box.</li>
        <li>Click <strong>Copy report</strong>.</li>
        <li>Paste the report into the chat.</li>
      </ol>
      <p class="small muted">The report includes your wrong quiz choices. Wrong choices show your teacher where to help you, so do not change them.</p>
      <textarea class="notes" placeholder="Lab results: predictions compared with results, the three times, the TSan line numbers, questions..."></textarea>
      <div class="report-actions">
        <button type="button" class="btn" data-act="copy">Copy report</button>
        <button type="button" class="btn" data-act="download">Download report</button>
        <span class="report-status small muted"></span>
      </div>
      <textarea class="report-out" readonly hidden></textarea>`;
    nav.before(panel);
    const notes = panel.querySelector(".notes");
    const status = panel.querySelector(".report-status");
    const out = panel.querySelector(".report-out");
    notes.value = state.notes || "";
    notes.addEventListener("input", () => { state.notes = notes.value; save(); });
    panel.querySelector('[data-act="copy"]').addEventListener("click", async () => {
      const text = buildReport();
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = "Copied. Paste it into the chat.";
      } catch (e) {
        out.hidden = false; out.value = text; out.focus(); out.select();
        status.textContent = "Automatic copy failed. The report is selected below: press Cmd+C.";
      }
    });
    panel.querySelector('[data-act="download"]').addEventListener("click", () => {
      const name = (location.pathname.split("/").pop() || "lesson").replace(/\.html$/, "") + "-report.md";
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([buildReport()], { type: "text/markdown" }));
      a.download = name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      status.textContent = `Saved as ${name} in your Downloads folder.`;
    });
  }

  updateScore();
})();

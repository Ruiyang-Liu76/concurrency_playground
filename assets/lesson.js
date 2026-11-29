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
      something has been typed, so you can't peek without committing.

   A running score appears in any element with id="quiz-score".
*/
(function () {
  "use strict";
  let answered = 0, correct = 0;
  const total = () => document.querySelectorAll(".quiz").length;
  const updateScore = () => {
    const el = document.getElementById("quiz-score");
    if (el) el.textContent = `quiz: ${correct}/${answered} correct · ${total() - answered} left`;
  };

  document.querySelectorAll(".quiz").forEach((quiz) => {
    const answer = Number(quiz.dataset.answer);
    const opts = [...quiz.querySelectorAll("button.opt")];
    const fb = quiz.querySelector(".feedback");
    opts.forEach((btn, i) => {
      btn.type = "button";
      btn.addEventListener("click", () => {
        if (quiz.dataset.done) return;
        quiz.dataset.done = "1";
        answered++;
        const ok = i === answer;
        if (ok) correct++;
        btn.classList.add(ok ? "correct" : "wrong");
        opts[answer].classList.add("correct");
        opts.forEach((b) => (b.disabled = true));
        if (fb) {
          fb.innerHTML = (ok ? "<strong>Correct.</strong> " : "<strong>Not correct.</strong> ") +
            (ok ? fb.dataset.right || "" : fb.dataset.wrong || fb.dataset.right || "");
          fb.classList.add("show");
        }
        updateScore();
      });
    });
  });

  document.querySelectorAll(".recall, .predict").forEach((box) => {
    const ta = box.querySelector("textarea");
    const rev = box.querySelector(".reveal");
    if (!rev) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn";
    const isPredict = box.classList.contains("predict");
    btn.textContent = isPredict ? "Record my prediction and show the answer" : "Show the model answer";
    btn.addEventListener("click", () => {
      if (ta && !ta.value.trim()) {
        ta.placeholder = isPredict ? "Write a guess first. A wrong guess is part of the method." :
                                     "Recall the answer from memory first. This effort helps you keep the knowledge.";
        ta.focus();
        return;
      }
      if (ta) ta.readOnly = true;
      rev.classList.add("show");
      btn.remove();
    });
    rev.after(btn);
  });

  updateScore();
})();

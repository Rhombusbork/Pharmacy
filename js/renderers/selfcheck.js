// 스스로 채점 렌더러 ("type": "selfcheck").
// 종이에 직접 답(예: 메커니즘)을 그린 뒤 [정답 보기]로 정답을 확인하고,
// 맞았는지 틀렸는지 스스로 눌러서 기록한다. render(question, container, onAnswer) 모양은 다른 렌더러와 같다.
//   question: 문제(그림 등), answer: [정답 보기]를 누르면 보여 줄 내용, explanation: 선택

import { registerRenderer } from "./registry.js";
import { renderRichText } from "../ui/richtext.js";

export function render(question, container, onAnswer) {
  container.innerHTML = "";

  const qText = document.createElement("div");
  qText.className = "question-text";
  renderRichText(qText, question.question);
  container.appendChild(qText);

  const revealBtn = document.createElement("button");
  revealBtn.type = "button";
  revealBtn.className = "selfcheck-reveal";
  revealBtn.textContent = "다 그렸으면 정답 보기";
  container.appendChild(revealBtn);

  // 정답을 본 뒤에 누르는 [맞았다] [틀렸다] 버튼 영역
  const judge = document.createElement("div");
  judge.className = "selfcheck-judge";
  judge.hidden = true;

  const answerBox = document.createElement("div");
  answerBox.className = "selfcheck-answer";

  const okBtn = document.createElement("button");
  okBtn.type = "button";
  okBtn.className = "selfcheck-ok";
  okBtn.textContent = "1 맞게 그렸다";

  const ngBtn = document.createElement("button");
  ngBtn.type = "button";
  ngBtn.className = "selfcheck-ng";
  ngBtn.textContent = "2 틀린 곳이 있다";

  const resultLine = document.createElement("p");
  resultLine.className = "short-result";
  resultLine.hidden = true;

  const btnRow = document.createElement("div");
  btnRow.className = "selfcheck-buttons";
  btnRow.append(okBtn, ngBtn);
  judge.append(answerBox, btnRow, resultLine);
  container.appendChild(judge);

  let revealed = false;

  function reveal() {
    if (revealed) return;
    revealed = true;
    revealBtn.hidden = true;
    renderRichText(answerBox, question.answer);
    if (question.explanation) {
      const exp = document.createElement("p");
      exp.className = "explanation";
      renderRichText(exp, question.explanation);
      answerBox.appendChild(exp);
    }
    judge.hidden = false;
  }

  // 한 번 고른 뒤에도 다시 누르면 바꿀 수 있다(다음으로 넘어가기 전까지). 엔진에는 마지막 값이 들어간다.
  function decide(correct) {
    if (!revealed) return;
    okBtn.classList.toggle("chosen", correct);
    ngBtn.classList.toggle("chosen", !correct);
    resultLine.hidden = false;
    resultLine.className = correct ? "short-result correct" : "short-result wrong";
    resultLine.textContent = correct ? "맞음으로 기록 (Enter: 다음)" : "틀림으로 기록 (Enter: 다음)";
    onAnswer({ correct, response: correct ? "자가채점: 맞음" : "자가채점: 틀림" });
  }

  revealBtn.addEventListener("click", reveal);
  okBtn.addEventListener("click", () => decide(true));
  ngBtn.addEventListener("click", () => decide(false));

  // 키보드: 정답 보기 전 Space/Enter → 정답 보기, 본 뒤 1/2 → 맞음/틀림.
  // 이 문제 화면이 사라지면(다음 문제) 스스로 리스너를 뗀다.
  function onKey(e) {
    if (!container.isConnected || !container.contains(qText)) {
      document.removeEventListener("keydown", onKey);
      return;
    }
    if (!revealed && (e.key === " " || e.key === "Enter")) {
      e.preventDefault();
      reveal();
    } else if (revealed && e.key === "1") {
      decide(true);
    } else if (revealed && e.key === "2") {
      decide(false);
    }
  }
  document.addEventListener("keydown", onKey);
}

registerRenderer("selfcheck", render);

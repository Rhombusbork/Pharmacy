// 주관식 렌더러. mcq.js와 같은 모양(render(question, container, onAnswer))을 따른다.

import { registerRenderer } from "./registry.js";
import { renderRichText } from "../ui/richtext.js";

// 그리스 문자 → 알파벳 (Gsα = gsa, β-제거 = b-제거). μ는 u로(μm = um), 아래 isCorrect에서 m도 인정.
const GREEK = {
  α: "a", β: "b", γ: "g", δ: "d", ε: "e", ϵ: "e", ζ: "z", η: "h", θ: "th", ι: "i", κ: "k",
  λ: "l", μ: "u", ν: "n", ξ: "x", ο: "o", π: "p", ρ: "r", σ: "s", ς: "s", τ: "t", υ: "u",
  φ: "ph", ϕ: "ph", χ: "ch", ψ: "ps", ω: "w",
};

// 비교 전 정규화: 공백 제거 → NFKC(위·아래 첨자 ⁺ ₂ → + 2, µ → μ) → 소문자 → 그리스 문자 → 알파벳 → 빼기·대시 기호 통일
function normalize(s, mu = "u") {
  return s.trim().replace(/\s+/g, "").normalize("NFKC").toLowerCase()
    .replace(/[α-ωϵϕ]/g, (c) => (c === "μ" ? mu : GREEK[c] ?? c))
    .replace(/[−–—‐]/g, "-");
}

// 키워드 끝의 어미·조사를 떼어 "줄기"만 남긴다(커진다 → 커, 높고 → 높, 단량체를 → 단량체).
// 어미(다·고·며 꼴)는 한 글자까지 남기고, 조사(이·가·를 …)는 명사가 잘리지 않게 두 글자 이상 남을 때만 뗀다.
const VERB_END = ["되어야", "해야", "아야", "어야", "된다", "한다", "진다", "는다", "하다", "되다", "이다", "하고", "되고", "하며", "해서", "이며", "이고", "다", "고", "며", "함", "됨", "짐"];
const PARTICLE = ["으로", "에서", "까지", "부터", "에게", "은", "는", "이", "가", "을", "를", "에", "의", "로", "도", "와", "과"];
function stem(k) {
  for (const e of VERB_END) if (k.length - e.length >= 1 && k.endsWith(e)) return k.slice(0, -e.length);
  for (const e of PARTICLE) if (k.length - e.length >= 2 && k.endsWith(e)) return k.slice(0, -e.length);
  return k;
}

// 키워드 하나가 답 안에 들어 있나 (μ는 u·m 둘 다)
function hasKeyword(normInput, k) {
  return ["u", "m"].some((mu) => {
    const nk = normalize(k, mu);
    return nk === "" || normInput.includes(stem(nk));
  });
}

// 채점: 순서·조사·동사 꼴은 보지 않고 핵심어만 본다.
// - 문제에 keywords가 있으면: 키워드가 답에 모두 들어 있으면 정답.
// - 없으면: 정답(배열이면 그중 하나)의 줄기가 답에 들어 있으면 정답.
function isCorrect(input, answer, keywords) {
  const normInput = normalize(input);
  if (normInput === "") return false;
  if (Array.isArray(keywords) && keywords.length) return keywords.every((k) => hasKeyword(normInput, k));
  const candidates = Array.isArray(answer) ? answer : [answer];
  return candidates.some((a) => hasKeyword(normInput, String(a)));
}

// question: 문제 객체(전역 ID qid 포함), container: 그릴 DOM 요소
// onAnswer: 사용자가 답을 확정하면 호출 → { correct, response }. "맞은 걸로 처리"를 누르면 다시 호출된다.
export function render(question, container, onAnswer) {
  container.innerHTML = "";

  const qText = document.createElement("p");
  qText.className = "question-text";
  renderRichText(qText, question.question);
  container.appendChild(qText);

  const form = document.createElement("form");
  form.className = "short-form";

  const input = document.createElement("input");
  input.type = "text";
  input.className = "short-input";
  input.autocomplete = "off";
  form.appendChild(input);

  const submitBtn = document.createElement("button");
  submitBtn.type = "submit";
  submitBtn.textContent = "제출";
  form.appendChild(submitBtn);

  container.appendChild(form);
  input.focus();

  let answered = false;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (answered) return;
    answered = true;

    const response = input.value;
    const correct = isCorrect(response, question.answer, question.keywords);

    input.disabled = true;
    submitBtn.disabled = true;

    const resultLine = document.createElement("p");
    resultLine.className = correct ? "short-result correct" : "short-result wrong";
    resultLine.textContent = correct ? "정답입니다." : "오답입니다.";
    container.appendChild(resultLine);

    if (!correct) {
      const answers = Array.isArray(question.answer) ? question.answer : [question.answer];
      const ansLine = document.createElement("p");
      ansLine.className = "short-answer";
      renderRichText(ansLine, `정답: ${answers[0]}`); // 첫 번째가 대표 정답(나머지는 표기만 다른 인정 답)
      container.appendChild(ansLine);

      const fixBtn = document.createElement("button");
      fixBtn.type = "button";
      fixBtn.className = "fix-correct-btn";
      fixBtn.textContent = "맞은 걸로 처리";
      fixBtn.addEventListener("click", () => {
        fixBtn.disabled = true;
        resultLine.textContent = "정답으로 정정됨";
        resultLine.className = "short-result correct";
        onAnswer({ correct: true, response });
      });
      container.appendChild(fixBtn);
    }

    if (question.explanation) {
      const exp = document.createElement("p");
      exp.className = "explanation";
      renderRichText(exp, question.explanation);
      container.appendChild(exp);
    }

    onAnswer({ correct, response });
  });
}

registerRenderer("short", render);

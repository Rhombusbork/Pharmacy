// 주관식 렌더러. mcq.js와 같은 모양(render(question, container, onAnswer))을 따른다.

import { registerRenderer } from "./registry.js";
import { renderRichText } from "../ui/richtext.js";
import { SYNONYM_GROUPS } from "./synonyms.js";

// 그리스 문자 → 알파벳 (Gsα = gsa, β-제거 = b-제거). μ는 u로(μm = um), 아래 isCorrect에서 m도 인정.
const GREEK = {
  α: "a", β: "b", γ: "g", δ: "d", ε: "e", ϵ: "e", ζ: "z", η: "h", θ: "th", ι: "i", κ: "k",
  λ: "l", μ: "u", ν: "n", ξ: "x", ο: "o", π: "p", ρ: "r", σ: "s", ς: "s", τ: "t", υ: "u",
  φ: "ph", ϕ: "ph", χ: "ch", ψ: "ps", ω: "w",
};

// 비교 전 정규화: 공백 제거 → NFKC(위·아래 첨자 ⁺ ₂ → + 2, µ → μ) → 소문자 → 그리스 문자 → 알파벳 → 빼기·대시 기호 통일 → 프라임(′)·둥근 따옴표를 ' 로
function normalize(s, mu = "u") {
  return s.trim().replace(/\s+/g, "").normalize("NFKC").toLowerCase()
    .replace(/[α-ωϵϕ]/g, (c) => (c === "μ" ? mu : GREEK[c] ?? c))
    .replace(/[−–—‐]/g, "-")
    .replace(/-/g, "") // 하이픈·빼기 무시: caspase-3 = caspase3, Bcl-2 = Bcl2, Cl⁻이 = Cl-이 (전하 −도 같이 무시)
    .replace(/[′’‘`´]/g, "'");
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

// 같은 뜻 다른 표기(synonyms.js): 핵심어(괄호 부분을 뺀 것도)가 묶음에 있으면 묶음의 다른 이름도 인정.
const SYN = new Map();
for (const g of SYNONYM_GROUPS) for (const n of g) {
  const key = normalize(n);
  SYN.set(key, [...new Set([...(SYN.get(key) || []), ...g])]);
}
function variants(k) {
  const out = [k, k.replace(/\s*\([^()]*\)/g, "")]; // 괄호 부분은 안 써도 됨: 내인성(안) = 내인성
  for (const t of [k, k.replace(/\s*\([^()]*\)/g, "")]) for (const n of SYN.get(normalize(t)) || []) out.push(n);
  return [...new Set(out)];
}

// 키워드 하나가 답 안에 들어 있나 (μ는 u·m 둘 다, 같은 뜻 다른 표기도)
function hasKeyword(normInput, k) {
  // "A + B"(띄어 쓴 +)는 A와 B 둘 다 있어야 한다. (n+1, Na⁺처럼 붙은 +는 그대로)
  // "A, B, C"(쉼표 목록 하나가 굵은 핵심어)는 쉼표 덩어리마다 따로 본다(모두 필요, 덩어리 안은 낱말 절반 규칙).
  const parts = k.split(/\s+\+\s+|,\s+/);
  if (parts.length > 1) return parts.every((p) => hasKeyword(normInput, p));
  return variants(k).some((v) => hasOne(normInput, v));
}

// 여러 낱말 키워드("GTPase 활성이 멈춰")는 낱말별로 본다: 한 글자 낱말(B 소단위의 B)은 꼭 있어야 하고,
// 두 글자 이상 낱말은 절반(올림) 이상 있으면 된다. 붙여 쓴 그대로 있어도 맞다.
function hasOne(normInput, k) {
  return ["u", "m"].some((mu) => {
    const nk = normalize(k, mu);
    if (nk === "" || normInput.includes(stem(nk))) return true;
    // 낱말은 공백·/·로 나눈다(Bax/Bak = Bax Bak). 낱말마다 같은 뜻 다른 표기도 인정(미토콘드리아 = mitochondria).
    // +·→ 같은 기호만 있는 낱말은 뺀다(세라마이드 + 포스포콜린 = 세라마이드와 포스포콜린).
    const raw = k.trim().split(/[\s/·]+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
    if (raw.length < 2) return false;
    const has = (w) => [w, ...(SYN.get(normalize(w)) || [])].some((v) => normInput.includes(stem(normalize(v, mu))));
    const one = raw.filter((w) => stem(normalize(w, mu)).length === 1 && !/^[가-힣]$/.test(w)), long = raw.filter((w) => stem(normalize(w, mu)).length > 1); // 한글 한 글자(든·및)는 세지 않는다
    return one.every(has) && long.filter(has).length >= Math.ceil(long.length / 2);
  });
}

// 핵심어가 "이름+번호"(caspase-8, M3, CDK4)인데 답에 같은 이름+다른 번호만 있으면 true.
function wrongNumber(spacedInput, k) {
  const m = normalize(k).match(/^(.*[a-z가-힣])-?(\d+)$/);
  if (!m || m[1].length < 1) return false;
  const re = new RegExp("(?<![a-z])" + m[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[-\\s]?(\\d+)", "g");
  return [...spacedInput.matchAll(re)].some((x) => x[1] !== m[2]);
}

// 정답 문자열이 "핵심어 · 핵심어 · …" 꼴의 긴 답(족보 서술형)이면 "·"로 나눈 덩어리를 자동 키워드로 쓴다.
// 덩어리 하나는 그 안 낱말(두 글자 이상, 기호 제외)의 절반 이상이 답에 있으면 맞은 것으로 본다.
const STOP = new Set(["vs", "및", "또는", "등"]);
function autoChunks(answer) {
  const a = String(answer);
  if (!a.includes("·") && a.replace(/\s/g, "").length <= 25) return null;
  return a.split("·").map((c) => c.trim()).filter(Boolean).map((text) => {
    const words = text.split(/[\s,/()[\]\-]+/).map((w) => w.replace(/[^0-9A-Za-z가-힣α-ωΑ-Ω'′+]/g, ""));
    return { text, words: [...new Set(words.filter((w) => w.length >= 2 && !STOP.has(w.toLowerCase())))] };
  }).filter((c) => c.words.length);
}

// 채점: 순서·조사·동사 꼴은 보지 않고 핵심어만 본다. { correct, missing } 를 돌려준다.
// - keywords가 있으면: minKeywords개(없으면 전부) 이상 들어 있으면 정답. (정련 덱 순수 질문은 4개 이상이면 60%)
// - 없고 정답이 긴 핵심어 목록이면: "·" 덩어리의 절반(내림) 이상이 들어 있으면 정답.
// - 그 밖에는: 정답(배열이면 그중 하나)의 줄기가 답에 들어 있으면 정답.
function grade(input, question) {
  const normInput = normalize(input);
  if (normInput === "") return { correct: false, missing: [] };
  const answers = Array.isArray(question.answer) ? question.answer : [question.answer];
  const kws = Array.isArray(question.keywords) && question.keywords.length ? question.keywords : null;
  if (kws) {
    const need = question.minKeywords ?? kws.length;
    const missing = kws.filter((k) => !hasKeyword(normInput, k));
    // 번호만 다른 틀린 답(caspase-8 자리에 caspase-9, M3 자리에 M2)을 쓰면 핵심어 수가 넘어도 오답.
    const wrong = missing.filter((k) => wrongNumber(input.normalize("NFKC").toLowerCase(), k));
    return { correct: !wrong.length && kws.length - missing.length >= need, missing, wrong };
  }
  const chunks = autoChunks(answers[0]);
  if (chunks && chunks.length) {
    const missing = chunks.filter((c) => c.words.filter((w) => hasKeyword(normInput, w)).length < Math.ceil(c.words.length / 2)).map((c) => c.text);
    return { correct: chunks.length - missing.length >= Math.max(1, Math.floor(chunks.length / 2)), missing };
  }
  return { correct: answers.some((a) => hasKeyword(normInput, String(a))), missing: [] };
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
    const { correct, missing, wrong = [] } = grade(response, question);

    input.disabled = true;
    submitBtn.disabled = true;

    const resultLine = document.createElement("p");
    resultLine.className = correct ? "short-result correct" : "short-result wrong";
    resultLine.textContent = correct ? "정답입니다." : "오답입니다.";
    container.appendChild(resultLine);

    // 핵심어 채점이면 빠진 핵심어를 보여 준다(정답이어도 일부가 빠졌으면 알려 줌)
    if (wrong.length) {
      const wLine = document.createElement("p");
      wLine.className = "short-answer";
      wLine.textContent = `번호가 틀림: ${wrong.join(", ")} 자리에 다른 번호를 씀`;
      container.appendChild(wLine);
    }
    if (missing.length) {
      const missLine = document.createElement("p");
      missLine.className = "short-answer";
      missLine.textContent = `빠진 핵심어: ${missing.join(", ")}`;
      container.appendChild(missLine);
    }

    if (!correct) {
      const answers = Array.isArray(question.answer) ? question.answer : [question.answer];
      const ansLine = document.createElement("p");
      ansLine.className = "short-answer";
      renderRichText(ansLine, `정답: ${answers[0]}`); // 첫 번째가 대표 정답(나머지는 표기만 다른 인정 답)
      container.appendChild(ansLine);

      const fixBtn = document.createElement("button");
      fixBtn.type = "button";
      fixBtn.className = "fix-correct-btn";
      fixBtn.textContent = "맞은 걸로 처리 (Shift+Enter)";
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

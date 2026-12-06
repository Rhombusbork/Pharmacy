// 퀴즈 진행·결과 수집만 담당한다. 문제 유형은 전혀 모른다(유형별 처리는 renderers가 한다).
// 덱 파일 구조도 모른다 — 입력은 오로지 "문제 배열"과 "세션 식별자(source)"뿐이다.

import { recordAnswer } from "./storage.js";

function shuffledIndices(n) {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// questions: 문제 배열(각 항목은 최소한 id를 가짐), source: 세션 출처 식별자(예: deckId)
// options.shuffle: true면 섞어서(기본), false면 배열 순서 그대로 낸다.
// 문제마다 전역 ID(`${source}/${id}`)를 붙여서 돌려준다.
export function createQuizSession(questions, source, { shuffle = true } = {}) {
  const withGlobalId = questions.map((q) => ({ ...q, qid: `${source}/${q.id}` }));
  let order = shuffle ? shuffledIndices(withGlobalId.length) : withGlobalId.map((_, i) => i);
  let shuffled = shuffle;
  let pos = 0;
  const results = [];

  return {
    total: withGlobalId.length,

    get shuffled() {
      return shuffled;
    },

    // 지금 문제는 그대로 두고, 아직 안 나온 문제만 섞거나(true) 원래 순서로 되돌린다(false).
    setShuffled(on) {
      const rest = order.slice(pos + 1);
      if (on) {
        const idx = shuffledIndices(rest.length);
        order = [...order.slice(0, pos + 1), ...idx.map((i) => rest[i])];
      } else {
        order = [...order.slice(0, pos + 1), ...rest.sort((a, b) => a - b)];
      }
      shuffled = on;
    },

    get currentIndex() {
      return pos;
    },

    current() {
      return withGlobalId[order[pos]];
    },

    isFinished() {
      return pos >= withGlobalId.length;
    },

    // answer: 렌더러가 onAnswer로 넘기는 값 { correct, response }
    submitAnswer(answer) {
      const q = withGlobalId[order[pos]];
      results.push({ qid: q.qid, correct: answer.correct, response: answer.response });
      pos += 1;
      recordAnswer(q.qid, answer.correct);
    },

    getResults() {
      return results;
    },
  };
}

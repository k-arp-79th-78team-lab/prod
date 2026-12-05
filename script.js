import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.16.0/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js';

const firebaseConfig = {
  apiKey: 'AIzaSyC5i2GrXI1CF33SON2TZPAn7qT4SuG28xc',
  authDomain: 'karp-79th-78team.com',
  projectId: 'k-arp-79th-78team-c140d',
  storageBucket: 'k-arp-79th-78team-c140d.firebasestorage.app',
  messagingSenderId: '903991667651',
  appId: '1:903991667651:web:ce3c14fa655fd234062b76'
};

const auth = getAuth(initializeApp(firebaseConfig));

function getAuthenticatedUser() {
  return new Promise((resolve, reject) => {
    let unsubscribe = () => {};
    unsubscribe = onAuthStateChanged(
      auth,
      (user) => {
        unsubscribe();
        resolve(user);
      },
      reject
    );
  });
}

const MIN_PID = 1;
const MAX_PID = 900;
const QUESTIONS = [
  {
    id: 1,
    text: '鍵',
    correct: 'リムペク', //ここで実際の問題文と正解を入れる
    // 問題1の選択肢プール（正解を含める）
    choicePool: ['リムペク', 'リムロン', 'リムサモ', 'ボリムロン', 'ガルペク', 'ピロペク', 'ミノラ']
  },
  {
    id: 2,
    text: '食事',
    correct: 'テルサモ',
    // 問題2の選択肢プール（正解を含める）
    choicePool: ['テルサモ', 'テルロン', 'テルペク', 'ボルテロン', 'メボサモ', 'ゲネサモ', 'ベルカ']
  },
  {
    id: 3,
    text: '眼鏡',
    correct: 'ガルペク',
    // 問題3の選択肢プール（正解を含める）
    choicePool: ['ガルペク', 'ガルロン', 'ガルサモ', 'ボルガロン', 'リムペク', 'ピロペク', 'サピノ']
  },
  {
    id: 4,
    text: '破壊する',
    correct: 'ヴォピロロン',
    // 問題4の選択肢プール（正解を含める）
    choicePool: ['ヴォピロロン', 'ピロロン', 'ピロサモ', 'ピロペク', 'ボリムロン', 'ボカモロン', 'モルナ']
  },
  {
    id: 5,
    text: '太陽',
    correct: 'ポラム', //ここで実際の問題文と正解を入れる
    // 問題5の選択肢プール（正解を含める）
    choicePool: ['ポラム', 'ポラムティ', 'ギテル', 'ヌボク', 'モルナ', 'テルロン']
  },
  {
    id: 6,
    text: '起きる',
    correct: 'ボパニロン', //ここで実際の問題文と正解を入れる
    // 問題6の選択肢プール（正解を含める）
    choicePool: ['ボパニロン', 'パニロン', 'パニサモ', 'ボメボロン', 'ボガルロン', 'テルロン', 'ヌボク']
  },
  {
    id: 7,
    text: '木漏れ日',
    correct: 'ポラムティ', //ここで実際の問題文と正解を入れる
    // 問題7の選択肢プール（正解を含める）
    choicePool: ['ポラムティ', 'ベルカティ', 'ギテルティ', 'ヌボクティ', 'ハルムティ']
  },
  {
    id: 8,
    text: '誤解する',
    correct: 'ボラポロン', //ここで実際の問題文と正解を入れる
    // 問題8の選択肢プール（正解を含める）
    choicePool: ['ボラポロン', 'ラポロン', 'ラポサモ', 'ボキネロン', 'ボドロミン', 'ツネロン', 'ドルカ']
  },
  {
    id: 9,
    text: '食べる',
    correct: 'テルロン', //ここで実際の問題文と正解を入れる
    // 問題9の選択肢プール（正解を含める）
    choicePool: ['テルロン', 'テルサモ', 'テルペク', 'ボルテロン', 'メボロン', 'ガルロン', 'ポラム']
  },
  {
    id: 10,
    text: 'ランナー',
    correct: 'メボペク', //ここで実際の問題文と正解を入れる
    // 問題10の選択肢プール（正解を含める）
    choicePool: ['メボペク', 'メボロン', 'メボサモ', 'ボルメボロン', 'タナペク', 'ガルペク', 'ハルム']
  },
];

let participantId = null;
let learnType = null;
let answerType = null;
let condition = null;
let quiz = [];
let results = [];
let startTimes = {};
let testStart = null;
let choiceHandlersBound = false;
let pidIsComposing = false;
let choiceShuffleSeed = 'fixed';

let pidInputArea = null;
let pidInput = null;
let pidSubmit = null;
let startButton = null;
let quizDiv = null;
let finishButton = null;
let conditionStatus = null;
let orientationWarning = null;

function getApiUrl(path) {
  const configuredBase = (window.__APP_API_BASE_URL__ || '').trim().replace(/\/$/, '');
  if (configuredBase) {
    return `${configuredBase}${path.startsWith('/') ? path : `/${path}`}`;
  }
  return path.startsWith('/') ? path : `/${path}`;
}

function getAppUrl(path) {
  return new URL(path, document.baseURI).href;
}

async function loadChoiceShuffleSeed() {
  const response = await fetch(getApiUrl('/choice-settings'));
  const data = await response.json();
  if (!response.ok || typeof data.shuffleSeed !== 'string' || !data.shuffleSeed) {
    throw new Error(data.message || `選択肢設定を取得できませんでした: ${response.status}`);
  }
  return data.shuffleSeed;
}

function normalizePid(value) {
  if (typeof value !== 'string') {
    return '';
  }

  return value
    .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
    .trim();
}

function normalizePidInput(input) {
  if (!input || !input.value) {
    return;
  }

  const normalized = normalizePid(input.value);
  if (normalized === input.value) {
    return;
  }

  const start = input.selectionStart;
  const end = input.selectionEnd;
  input.value = normalized;
  if (start !== null && end !== null) {
    input.setSelectionRange(start, end);
  }
}

function isValidPid(value) {
  const normalized = normalizePid(value);
  const number = Number(normalized);
  return normalized !== '' && Number.isFinite(number) && number >= MIN_PID && number <= MAX_PID;
}

function getConditionFormID(pid) { //条件を決める
  const id = Number(pid);
  if (id >= 1 && id <= 49) return { learnType: 'analog', answerType: 'analog' }; //1~100は試験用のpid
  if (id >= 50 && id <= 99) return { learnType: 'digital', answerType: 'digital' };
  if (id >= 100 && id <= 199) return { learnType: 'analog', answerType: 'analog' }; //ここからが本番用
  if (id >= 200 && id <= 299) return { learnType: 'digital', answerType: 'digital' };
  return null;
}

function setParticipantFromPid(pid) {
  const normalized = normalizePid(pid);
  const conditionInfo = getConditionFormID(normalized);
  if (!conditionInfo) {
    alert('無効な参加者IDです。1〜900の数字を指定してください。');
    showState('pid');
    return false;
  }

  participantId = normalized;
  learnType = conditionInfo.learnType;
  answerType = conditionInfo.answerType;
  condition = `${conditionInfo.learnType}_learn_${conditionInfo.answerType}_answer`;
  return true;
}

function setVisible(element, visible) {
  if (!element) {
    return;
  }
  element.classList.toggle('hidden', !visible);
}

function showState(stateName) {
  document.body.classList.toggle('quiz-active', stateName === 'quiz');
  setVisible(pidInputArea, stateName === 'pid');
  setVisible(startButton, stateName === 'start');
  setVisible(quizDiv, stateName === 'quiz');
  setVisible(finishButton, stateName === 'quiz' || stateName === 'finish');
  setVisible(orientationWarning, stateName !== 'quiz' && stateName !== 'finish');

  if (stateName === 'pid') {
    pidInput?.focus();
  }
}

function updateConditionStatus() {
  if (!conditionStatus) {
    return;
  }

  if (!participantId || !learnType || !answerType) {
    conditionStatus.textContent = 'ログイン後に割り当てられた参加者IDを読み込みます。';
    return;
  }

  if (answerType === 'analog') {
    conditionStatus.textContent = `割り当て済みID ${participantId} の条件: analog（回答開始後は終了画面へ進みます）。`;
    return;
  }

  if (answerType === 'digital') {
    conditionStatus.textContent = `割り当て済みID ${participantId} の条件: digital（回答開始後に問題が表示されます）。`;
  }
}

function submitPid(value) {
  if (!isValidPid(value)) {
    alert('有効な参加者IDを入力してください（1〜900の数字）。');
    return;
  }

  const normalized = normalizePid(value);
  window.location.assign(`?pid=${encodeURIComponent(normalized)}`);
}

function bindPidSubmit() {
  if (!pidInput || !pidSubmit) {
    console.warn('PID input or submit button was not found.');
    return;
  }

  pidInput.addEventListener('compositionstart', () => {
    pidIsComposing = true;
  });

  pidInput.addEventListener('compositionend', () => {
    pidIsComposing = false;
    normalizePidInput(pidInput);
  });

  pidInput.addEventListener('input', () => {
    if (!pidIsComposing) {
      normalizePidInput(pidInput);
    }
  });

  pidInput.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') {
      return;
    }
    event.preventDefault();
    submitPid(pidInput.value);
  });

  pidSubmit.addEventListener('click', (event) => {
    event.preventDefault();
    submitPid(pidInput.value);
  });
}

function shuffle(array, seed) {
  const copy = [...array];
  let state = 2166136261;
  for (const character of seed) {
    state ^= character.charCodeAt(0);
    state = Math.imul(state, 16777619);
  }
  if (state === 0) {
    state = 1;
  }

  const random = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };

  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateChoices(question) {
  const seed = `${choiceShuffleSeed}:${question.id}`;
  const pool = [...new Set(question.choicePool)];
  const distractors = shuffle(pool.filter((choice) => choice !== question.correct), `${seed}:pool`)
    .slice(0, 3);
  return shuffle([question.correct, ...distractors], `${seed}:order`);
}

function initializeQuiz() {
  startTimes = {};
  quiz = QUESTIONS.map((question) => ({
    id: question.id,
    text: question.text,
    correct: question.correct,
    choices: generateChoices(question)
  }));
}

function renderQuestions() {
  if (!quizDiv) {
    return;
  }

  if (!quiz.length) {
    initializeQuiz();
  }

  quizDiv.innerHTML = '';
  quiz.forEach((question, index) => {
    startTimes[question.id] = Date.now();

    const questionBlock = document.createElement('div');
    questionBlock.className = 'question-block';
    questionBlock.innerHTML = `
      <h3>問題 ${index + 1}: ${question.text}</h3>
      <div class="choices-row">
        ${question.choices
          .map(
            (choice) => `
            <div class="choicebox" data-qid="${question.id}" data-value="${choice}" tabindex="0" role="button" aria-pressed="false">
              <span class="checkFrame"></span>
              <span class="choiceText">${choice}</span>
            </div>`
          )
          .join('')}
      </div>
    `;

    quizDiv.appendChild(questionBlock);
  });

  setupChoiceHandlers();
}

function handleChoiceClick(button) {
  if (button.classList.contains('disabled')) {
    return;
  }

  const qid = Number(button.dataset.qid);
  const value = button.dataset.value;
  const question = quiz.find((item) => item.id === qid);
  const elapsedSeconds = (Date.now() - startTimes[qid]) / 1000;
  const isCorrect = question ? value === question.correct : false;

  results.push({
    id: qid,
    text: question ? question.text : '',
    correctAnswer: question ? question.correct : '',
    participantAnswer: value,
    correct: isCorrect,
    timeSec: elapsedSeconds
  });

  const questionBlock = button.closest('.question-block');
  if (!questionBlock) {
    return;
  }

  questionBlock.querySelectorAll('.choicebox').forEach((choiceItem) => {
    choiceItem.style.pointerEvents = 'none';
    choiceItem.classList.add('disabled');
    choiceItem.setAttribute('aria-pressed', 'true');
  });
}

function setupChoiceHandlers() {
  if (!quizDiv || choiceHandlersBound) {
    return;
  }

  choiceHandlersBound = true;

  quizDiv.addEventListener('click', (event) => {
    const button = event.target.closest ? event.target.closest('.choicebox') : null;
    if (!button) {
      return;
    }
    handleChoiceClick(button);
  });

  quizDiv.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    const button = event.target.closest ? event.target.closest('.choicebox') : null;
    if (!button) {
      return;
    }

    event.preventDefault();
    handleChoiceClick(button);
  });
}

async function finishSession() {
  if (!participantId || !learnType || !answerType) {
    alert('参加者情報が不足しています。ページをリロードしてください。');
    return;
  }

  if (!testStart) {
    testStart = Date.now();
  }

  const displayName = Array.from((localStorage.getItem('googleDisplayName') || '').trim())[0] || '';
  localStorage.setItem('googleDisplayName', displayName);
  const payload = {
    participantId,
    displayName,
    learnType,
    answerType,
    condition,
    totalTimeSec: (Date.now() - testStart) / 1000,
    totalCorrect: results.filter((item) => item.correct).length,
    questions: results,
    timestamp: new Date().toISOString()
  };

  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      throw new Error('ログイン状態を確認できません。再度ログインしてください。');
    }

    const idToken = await user.getIdToken();
    const response = await fetch(getApiUrl('/submit'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${idToken}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const result = await response.json();
      throw new Error(result.message || `送信に失敗しました: ${response.status}`);
    }

    window.location.assign(getAppUrl('/finish'));
  } catch (error) {
    console.error(`送信エラー: ${error.message || error}`);
    alert(error.message || '回答の送信に失敗しました。');
  }
}

function parsePidFromUrl() {
  return normalizePid(new URLSearchParams(window.location.search).get('pid') || '');
}

function initPage() {
  pidInputArea = document.getElementById('pid-input-area');
  pidInput = document.getElementById('pid');
  pidSubmit = document.getElementById('pid-submit');
  startButton = document.getElementById('start');
  quizDiv = document.getElementById('quiz');
  finishButton = document.getElementById('finish');
  conditionStatus = document.getElementById('condition-status');
  orientationWarning = document.getElementById('orientation-warning');

  const hasPidFlow = Boolean(pidInputArea || pidInput || pidSubmit);

  if (hasPidFlow) {
    bindPidSubmit();
  }

  if (startButton) {
    startButton.addEventListener('click', async () => {
      const pidFromUrl = parsePidFromUrl();
      if (pidFromUrl && setParticipantFromPid(pidFromUrl)) {
        participantId = normalizePid(pidFromUrl);
      } else if (hasPidFlow && (!answerType || !participantId || !learnType)) {
        alert('参加者IDを先に入力してください。');
        return;
      } else if (!hasPidFlow && (!answerType || !participantId || !learnType)) {
        alert('参加者IDが設定されていません。ログインし直してください。');
        return;
      }

      updateConditionStatus();

      if (answerType === 'digital') {
        try {
          choiceShuffleSeed = await loadChoiceShuffleSeed();
        } catch (error) {
          alert(error.message || '選択肢設定を取得できませんでした。');
          return;
        }
      }

      results = [];
      testStart = Date.now();
      initializeQuiz();

      if (answerType === 'analog') {
        showState('finish');
        return;
      }

      showState('quiz');
      renderQuestions();
    });
  }

  if (finishButton) {
    finishButton.addEventListener('click', finishSession);
  }

  if (hasPidFlow) {
    const pidFromUrl = parsePidFromUrl();
    if (pidFromUrl && setParticipantFromPid(pidFromUrl)) {
      showState('start');
    } else {
      showState('pid');
    }
    return;
  }

  const pidFromUrl = parsePidFromUrl();
  if (pidFromUrl && setParticipantFromPid(pidFromUrl)) {
    updateConditionStatus();
    showState('start');
  } else {
    updateConditionStatus();
    showState('start');
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPage);
} else {
  initPage();
}

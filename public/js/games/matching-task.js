import { shuffle, isCorrect } from './quiz-logic.js';

const ROUND = 4;
const MAX_SCORE = 10;
let Q = [];
let A = [];
let answersById = new Map();

function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function btn(label, cls, fn) { const b = el('button', 'btn ' + cls, label); b.type = 'button'; b.addEventListener('click', fn); return b; }
function pick() {
  return shuffle(Q).slice(0, ROUND);
}


/** Монтує гру «Знайди відповідність» у переданий контейнер. */
export function mount(root) {
  let panel = el('div', 'panel');
  root.appendChild(panel);
  panel.appendChild(el('p', 'hint', 'Завантажуємо пари для гри…'));

  fetch(new URL('../../data/matching-task.json', import.meta.url), { credentials: 'same-origin' })
    .then((response) => {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then((data) => {
      if (!data || !Array.isArray(data.questions) || !Array.isArray(data.answers)) {
        throw new Error('Некоректні дані гри «Знайди відповідність».');
      }
      Q = data.questions;
      A = data.answers;
      answersById = new Map(A.map(answer => [answer.answerId, answer]));
      intro();
    })
    .catch((error) => {
      console.error('Не вдалося завантажити дані гри «Знайди відповідність»:', error);
      panel.textContent = '';
      panel.appendChild(el('p', 'q-text', 'Не вдалося завантажити гру. Оновіть сторінку й спробуйте ще раз.'));
    });

  function intro() {
    panel.textContent = '';
    panel.append(
      el('p', 'q-text', 'Поєднуй імена, події та дати. Розгадай, як творилася Гетьманщина.'),
      el('p', 'hint', 'У базі ' + ROUND + ' пари на раунд. Починаєш із ' + MAX_SCORE + ' балів; кожна помилка забирає один бал.'),
      btn('Start', 'btn--accent', play)
    );
  }
  function play() {
    panel.textContent = '';
    let questions = pick();
    let currentAnswers = questions.map(question => answersById.get(question.correctAnswerId));
    let answers = shuffle(currentAnswers);
    let score = 0;
    let mistakes = 0;
    let answersCount = 0;
    let selectedQuestionId = null;
    let matchedQuestionIds = new Set();
    let matchedAnswerIds = new Set();

    function selectQuestion(question, questionEl) {
      if (matchedQuestionIds.has(question.questionId)) return;
      selectedQuestionId = question.questionId;
      panel.querySelectorAll('.matching-question').forEach(el => el.classList.remove('matching-is-selected'));
      questionEl.classList.add('matching-is-selected');
    }

    function selectAnswer(answer, answerEl) {
      if (!selectedQuestionId || matchedAnswerIds.has(answer.answerId)) return;

      let question = questions.find(item => item.questionId === selectedQuestionId);
      answersCount++;
      let answersCountLabel = panel.querySelector('.matching-answers-count');
      if (answersCountLabel) answersCountLabel.textContent = 'Відповідей: ' + answersCount;

      if (isCorrect(question, answer)) {
        score++;
        matchedQuestionIds.add(question.questionId);
        matchedAnswerIds.add(answer.answerId);
        let questionEl = panel.querySelector(`[data-question-id="${question.questionId}"]`);
        questionEl.classList.add('matching-is-matched');
        questionEl.disabled = true;
        answerEl.classList.add('matching-is-matched');
        answerEl.disabled = true;
        selectedQuestionId = null;
        let progressFill = panel.querySelector('.bar i');
        if (progressFill) progressFill.style.width = (matchedQuestionIds.size / ROUND * 100) + '%';
        let progressLabel = panel.querySelector('.matching-progress-count');
        if (progressLabel) progressLabel.textContent = 'Прогрес ' + matchedQuestionIds.size + ' / ' + ROUND;

        if (matchedQuestionIds.size === ROUND) {
          finish();
        }
      } else {
        mistakes++;
        answerEl.classList.add('matching-is-wrong');
        setTimeout(() => { answerEl.classList.remove('matching-is-wrong'); }, 500);
        let mistakesLabel = panel.querySelector('.matching-mistakes-count');
        if (mistakesLabel) mistakesLabel.textContent = 'Помилки: ' + mistakes;
        let pointsLabel = panel.querySelector('.matching-points-count');
        if (pointsLabel) pointsLabel.textContent = 'Бали: ' + Math.max(0, MAX_SCORE - mistakes);
      }
    }

    function finish() {
      const points = Math.max(0, MAX_SCORE - mistakes);
      panel.textContent = '';
      const status = el('p', 'hint', 'Зберігаємо результат…');
      panel.append(
        el('p', 'big', points + ' / ' + MAX_SCORE),
        el('p', 'q-text', points === MAX_SCORE ? 'Бездоганно: жодної помилки.' : points >= 7 ? 'Добре знаєш історію.' : 'Варто повторити матеріал. Спробуй ще раз.'),
        el('p', 'matching-review__result', mistakes === 0 ? 'Ідеальний результат' : 'Були помилки: ' + mistakes),
        status
      );

      let review = el('div', 'matching-review');
      review.append(el('h3', null, 'Правильні відповіді та джерела'));

      questions.forEach(question => {
        let answer = answersById.get(question.correctAnswerId);
        let item = el('div', 'matching-review__item');
        item.append(
          el('p', 'matching-review__pair', question.question + ' — ' + answer.answer),
          el('p', 'matching-review__source', question.source || 'Джерело не вказано')
        );
        review.appendChild(item);
      });

      panel.append(review, btn('Грати ще', 'btn--accent', play));

      api.saveResult({ game: 'matching-task', score: points, total: MAX_SCORE }).then(() => {
        status.textContent = 'Результат збережено у твоєму профілі.';
      }).catch((e) => {
        if (e.status === 401) {
          status.textContent = 'Увійди в акаунт, щоб зберігати результати. ';
          let login = el('a', 'link', 'Увійти');
          login.href = 'auth.html#login';
          status.appendChild(login);
        } else {
          status.textContent = 'Результат не збережено — сервер недоступний.';
        }
      });
    }

    function ask() {
      panel.textContent = '';
      let bar = el('div', 'bar'), fill = el('i'); fill.style.width = (matchedQuestionIds.size / ROUND * 100) + '%'; bar.appendChild(fill);
      let meta = el('div', 'q-meta');
      let mistakesLabel = el('span', 'matching-mistakes-count', 'Помилки: ' + mistakes);
      let progressLabel = el('span', 'matching-progress-count', 'Прогрес ' + matchedQuestionIds.size + ' / ' + ROUND);

      meta.append(
        progressLabel,
        mistakesLabel
      );
      let answersGrid = el('div', 'answers matching-answers');
      questions.forEach((question) => {
        let questionEl = btn(question.question, 'matching-question');
        questionEl.dataset.questionId = question.questionId;
        questionEl.addEventListener('click', () => selectQuestion(question, questionEl));
        answersGrid.appendChild(questionEl);
      });
      answers.forEach((answer) => {
        let answerEl = btn(answer.answer, 'matching-answer');
        answerEl.dataset.answerId = answer.answerId;
        answerEl.addEventListener('click', () => selectAnswer(answer, answerEl));
        answersGrid.appendChild(answerEl);
      });
      panel.append(bar, meta, el('p', 'q-text'), answersGrid);

    }
    ask();
  }
}

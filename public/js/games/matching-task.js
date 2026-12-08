import { shuffle, isCorrect } from './quiz-logic.js';

const ROUND = 4;
const MAX_SCORE = 10;
const DATA_URL = new URL('../../data/matching-task.json', import.meta.url);

function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function btn(label, cls, fn) { var b = el('button', 'btn ' + cls, label); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; }

function externalLink(url) {
    try {
        const parsed = new URL(url);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null;
    } catch (error) {
        return null;
    }
}

// Дані з public/data/matching-task.json: запитання, відповіді, правильні пари без повторів
function isValidData(data) {
    if (!data || !Array.isArray(data.questions) || !Array.isArray(data.answers)) return false;
    if (data.questions.length < ROUND) return false;
    const answerIds = new Set();
    for (const a of data.answers) {
        if (!a || a.Answerid == null || typeof a.answer !== 'string' || !a.answer.trim()) return false;
        answerIds.add(a.Answerid);
    }
    const used = new Set();
    for (const q of data.questions) {
        if (!q || q.Questionid == null || typeof q.question !== 'string' || !q.question.trim()) return false;
        if (!answerIds.has(q.correctAnswerId) || used.has(q.correctAnswerId)) return false;
        used.add(q.correctAnswerId);
    }
    return true;
}

function sourcesElement(question) {
    const box = el('p', 'matching-review__source');
    const sources = Array.isArray(question.sources) ? question.sources.filter((s) => s && s.title) : [];
    if (!sources.length) {
        box.textContent = 'Джерело не вказано';
        return box;
    }
    box.append(el('span', null, 'Джерела: '));
    sources.forEach((source, index) => {
        if (index) box.append(el('span', null, ' · '));
        const url = externalLink(source.url);
        if (url) {
            const link = el('a', 'link', source.title);
            link.href = url;
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
            box.append(link);
        } else {
            box.append(el('span', null, source.title));
        }
    });
    return box;
}

/** Монтує гру «Знайди відповідність» у переданий контейнер. */
export function mount(root) {
    let panel = el('div', 'panel');
    root.appendChild(panel);
    panel.appendChild(el('p', 'hint', 'Завантажуємо запитання…'));

    fetch(DATA_URL, { credentials: 'same-origin' })
        .then((response) => {
            if (!response.ok) throw new Error('HTTP ' + response.status);
            return response.json();
        })
        .then((data) => {
            if (!isValidData(data)) throw new Error('bad data');
            start(data.questions, data.answers);
        })
        .catch((error) => {
            console.error('Не вдалося завантажити запитання «Знайди відповідність»:', error);
            panel.textContent = '';
            panel.appendChild(el('p', 'q-text', 'Не вдалося завантажити запитання. Оновіть сторінку й спробуйте ще раз.'));
        });

    function start(Q, A) {
        const answersById = new Map(A.map(answer => [answer.Answerid, answer]));

        function pick() {
            return shuffle(Q).slice(0, ROUND);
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

        function intro() {
            panel.textContent = '';
            panel.append(
                el('p', 'q-text', 'Поєднуй імена, події та дати. Розгадай, як творилася Гетьманщина.'),
                el('p', 'hint', 'У базі ' + Q.length + ' пар, у раунді — ' + ROUND + '. Починаєш із ' + MAX_SCORE + ' балів; кожна помилка забирає один бал.'),
                btn('Start', 'btn--accent', play)
            );
        }

        function play() {
            panel.textContent = '';
            let questions = pick();
            let currentAnswers = questions.map(question => answersById.get(question.correctAnswerId));
            let answers = shuffle(currentAnswers);
            let mistakes = 0;
            let selectedQuestionId = null;
            let matchedQuestionIds = new Set();
            let matchedAnswerIds = new Set();

            function selectQuestion(question, questionEl) {
                if (matchedQuestionIds.has(question.Questionid)) return;
                selectedQuestionId = question.Questionid;
                panel.querySelectorAll('.matching-question').forEach(el => el.classList.remove('matching-is-selected'));
                questionEl.classList.add('matching-is-selected');
            }

            function selectAnswer(answer, answerEl) {
                if (selectedQuestionId == null || matchedAnswerIds.has(answer.Answerid)) return;

                let question = questions.find(item => item.Questionid === selectedQuestionId);

                if (isCorrect(question, answer)) {
                    matchedQuestionIds.add(question.Questionid);
                    matchedAnswerIds.add(answer.Answerid);
                    let questionEl = panel.querySelector(`[data-question-id="${question.Questionid}"]`);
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
                        sourcesElement(question)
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
                meta.append(progressLabel, mistakesLabel);

                let answersGrid = el('div', 'answers matching-answers');
                questions.forEach((question) => {
                    let questionEl = btn(question.question, 'matching-question');
                    questionEl.dataset.questionId = question.Questionid;
                    questionEl.addEventListener('click', () => selectQuestion(question, questionEl));
                    answersGrid.appendChild(questionEl);
                });
                answers.forEach((answer) => {
                    let answerEl = btn(answer.answer, 'matching-answer');
                    answerEl.dataset.answerId = answer.Answerid;
                    answerEl.addEventListener('click', () => selectAnswer(answer, answerEl));
                    answersGrid.appendChild(answerEl);
                });
                panel.append(bar, meta, el('p', 'q-text'), answersGrid);
            }
            ask();
        }

        intro();
    }
}

import { shuffle } from './quiz-logic.js';

const ROUNDS = 3, PER = 5, MAX = ROUNDS * PER;
// [YYYYMMDD для сортування, подія, дата]
const EV = [
  [19170317, 'Створення Центральної Ради', '17 березня 1917'],
  [19170623, 'І Універсал Центральної Ради', '23 червня 1917'],
  [19170716, 'ІІ Універсал Центральної Ради', '16 липня 1917'],
  [19171120, 'ІІІ Універсал: проголошення УНР', '20 листопада 1917'],
  [19180122, 'IV Універсал: незалежність УНР', '22 січня 1918'],
  [19180129, 'Бій під Крутами', '29 січня 1918'],
  [19180209, 'Мирний договір УНР у Брест-Литовську', '9 лютого 1918'],
  [19180429, 'Гетьманський переворот Скоропадського', '29 квітня 1918'],
  [19181101, 'Проголошення ЗУНР у Львові', '1 листопада 1918'],
  [19181214, 'Зречення Скоропадського, Директорія в Києві', '14 грудня 1918'],
  [19190122, 'Акт Злуки УНР і ЗУНР', '22 січня 1919'],
  [19200421, 'Договір Петлюри з Пілсудським', '21 квітня 1920'],
  [19210318, 'Ризький мирний договір', '18 березня 1921']
];
function el(tag, cls, text) {
  let e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
}
function btn(label, cls, fn) {
  let b = el('button', 'btn ' + cls, label);
  b.type = 'button';
  b.addEventListener('click', fn);
  return b;
}
function sample(n) {
  return shuffle(EV).slice(0, n);
}

/** Монтує гру «Хронологічний виклик» у переданий контейнер. */
export function mount(root) {
  let panel = el('div', 'panel');
  root.appendChild(panel);

  function intro() {
    panel.textContent = '';
    panel.append(
      el('p', 'q-text', 'Натискай події від найранішої до найпізнішої.'),
      el('p', 'hint', ROUNDS + ' раунди по ' + PER + ' подій Української революції 1917–1921 років. Кожна помилка забирає один бал.'),
      btn('Почати', 'btn--accent', play)
    );
  }

  function play() {
    let round = 0, mistakes = 0;

    function nextRound() {
      let evs = sample(PER), order = evs.slice().sort((a, b) => { return a[0] - b[0]; }), next = 0;
      panel.textContent = '';
      let bar = el('div', 'bar'), fill = el('i'); fill.style.width = (round / ROUNDS * 100) + '%'; bar.appendChild(fill);
      let meta = el('div', 'q-meta'), mLabel = el('span', null, 'Помилки: ' + mistakes);
      meta.append(el('span', null, 'Раунд ' + (round + 1) + ' / ' + ROUNDS), mLabel);
      let list = el('div', 'events');
      evs.forEach((ev) => {
        let b = el('button', 'event'); b.type = 'button'; b.appendChild(el('span', null, ev[1]));
        b.addEventListener('click', () => {
          if (ev === order[next]) {
            b.classList.add('done'); b.disabled = true; b.appendChild(el('span', 'ev-date', ev[2])); next++;
            if (next === PER) done();
          } else {
            mistakes++; mLabel.textContent = 'Помилки: ' + mistakes;
            b.classList.add('wrong');
            setTimeout(() => { b.classList.remove('wrong'); }, 500);
          }
        });
        list.appendChild(b);
      });
      panel.append(bar, meta, list);
    }

    function done() {
      let last = round === ROUNDS - 1;
      let nb = btn(last ? 'Результат' : 'Наступний раунд', 'btn--accent', () => { round++; last ? finish() : nextRound(); });
      nb.style.marginTop = '16px'; panel.appendChild(nb); nb.focus();
    }

    function finish() {
      let score = Math.max(0, MAX - mistakes);
      panel.textContent = '';
      let status = el('p', 'hint', 'Зберігаємо результат…');
      panel.append(
        el('p', 'big', score + ' / ' + MAX),
        el('p', 'q-text', mistakes === 0 ? 'Бездоганно: жодної помилки.' : mistakes <= 5 ? 'Добре знаєш хронологію.' : 'Варто повторити дати. Спробуй ще раз.'),
        status, btn('Грати ще', 'btn--accent', play)
      );
      api.saveResult({ game: 'chronology', score: score, total: MAX }).then(() => {
        status.textContent = 'Результат збережено у твоєму профілі.';
      }).catch((e) => {
        if (e.status === 401) {
          status.textContent = 'Увійди в акаунт, щоб зберігати результати. ';
          let a = el('a', 'link', 'Увійти'); a.href = 'auth.html#login'; status.appendChild(a);
        } else status.textContent = 'Результат не збережено — сервер недоступний.';
      });
    }
    nextRound();
  }
  intro();
}

document.getElementById('year') && (document.getElementById('year').textContent = new Date().getFullYear());

document.querySelectorAll('img').forEach(function (img) {
  img.addEventListener('error', function () { img.classList.add('is-missing'); });
  if (img.complete && img.naturalWidth === 0) img.classList.add('is-missing');
});

document.querySelectorAll('.epochs__list li').forEach(function (li) {
  li.querySelector('button').addEventListener('click', function () {
    document.querySelectorAll('.epochs__list li').forEach(function (x) { x.classList.remove('is-active'); });
    li.classList.add('is-active');
  });
});

// Якщо користувач увійшов — замінюємо кнопки в хедері на ім’я та «Вийти»
const box = document.getElementById('authActions');
window.currentUserPromise = window.api ? api.me() : Promise.resolve({ user: null });

if (box && window.api) {
  window.currentUserPromise.then(function (d) {
    if (!d || !d.user) return;
    box.textContent = '';
    const s = document.createElement('a'); s.className = 'user'; s.textContent = d.user.username;
    s.href = '/profile.html';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn--ghost'; b.textContent = 'Вийти';
    b.onclick = function () { api.logout().then(function () { location.reload(); }); };
    box.append(s, b);
    const profileParams = new URLSearchParams(window.location.search);
    if (!profileParams.get('user') && !profileParams.get('username')) showStats(d.stats);
  }).catch(function () { });
}

// Реальна статистика в блоці «Результати» (лише для користувача, що увійшов)
function showStats(st) {
  if (!st) return;

  const games = document.getElementById('statGames');
  const pct = document.getElementById('statPct');
  const kinds = document.getElementById('statKinds');
  const kindsLabel = document.getElementById('statKindsLabel');
  const progressLabel = document.getElementById('progLabel');
  const resultsCta = document.getElementById('resultsCta');

  if (games) games.textContent = st.games;
  if (pct) pct.textContent = st.correctPct + '%';
  if (kinds) kinds.textContent = st.kinds;
  if (kindsLabel) kindsLabel.textContent = 'різних ігор';
  if (progressLabel) progressLabel.textContent = 'Твій профіль';
  if (resultsCta) resultsCta.hidden = true;

  document.querySelectorAll('[data-example]').forEach(function (element) {
    element.hidden = true;
  });
}

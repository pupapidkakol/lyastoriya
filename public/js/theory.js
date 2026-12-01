// Сторінка теорії: усі тексти, дати, джерела й зображення беруться з data/theory(1).json.
(function () {
  var DATA_URL = 'data/theory(1).json';
  var root = document.getElementById('theoryRoot');
  var toc = document.getElementById('theoryToc');

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function isHttp(u) { return typeof u === 'string' && /^https?:\/\//i.test(u); }
  function link(title, url) {
    if (!isHttp(url)) return document.createTextNode(title);
    var a = el('a', null, title);
    a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer';
    return a;
  }

  function renderList(list) {
    var box = el('div', 'theory-block');
    if (list.title) box.appendChild(el('h3', null, list.title));
    var ul = el('ul', 'theory-list');
    (list.items || []).forEach(function (t) { ul.appendChild(el('li', null, t)); });
    box.appendChild(ul);
    return box;
  }

  function renderText(s) {
    var wrap = el('div', 'theory-text');
    var lists = (s.lists || []).slice();
    (s.paragraphs || []).forEach(function (p) {
      wrap.appendChild(el('p', null, p));
      // абзац, що закінчується двокрапкою, одразу веде до списку
      if (/:\s*$/.test(p) && lists.length) wrap.appendChild(renderList(lists.shift()));
    });
    lists.forEach(function (l) { wrap.appendChild(renderList(l)); });
    return wrap;
  }

  function renderFigure(s) {
    var im = s.image;
    if (!im || !im.file) return null;
    var fig = el('figure', 'theory-fig');
    var img = el('img');
    img.src = 'images/' + encodeURIComponent(im.file);
    img.alt = s.title;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.addEventListener('error', function () { fig.hidden = true; });
    fig.appendChild(img);
    var cap = el('figcaption');
    cap.appendChild(link(im.title || im.file, im.url));
    var extra = [im.author, im.license].filter(Boolean).join(' · ');
    if (extra) cap.appendChild(document.createTextNode(' — ' + extra));
    fig.appendChild(cap);
    return fig;
  }

  function renderTimeline(s) {
    if (!s.timeline || !s.timeline.length) return null;
    var box = el('div', 'theory-block');
    box.appendChild(el('h3', null, 'Хронологія'));
    var ol = el('ol', 'theory-timeline');
    s.timeline.forEach(function (t) {
      var li = el('li');
      li.append(el('span', 'tl__d', t.date), el('span', 'tl__e', t.event));
      ol.appendChild(li);
    });
    box.appendChild(ol);
    return box;
  }

  function renderSources(s) {
    if (!s.sources || !s.sources.length) return null;
    var box = el('div', 'theory-sources');
    box.appendChild(el('p', 'label', 'Джерела'));
    var ul = el('ul');
    s.sources.forEach(function (src) {
      var li = el('li');
      li.appendChild(link(src.title, src.url));
      ul.appendChild(li);
    });
    box.appendChild(ul);
    return box;
  }

  function renderSection(s) {
    var art = el('article', 'theory-article');
    art.id = s.id;
    art.append(el('p', 'label', pad(s.order) + ' / ' + s.period), el('h2', null, s.title));
    [renderFigure(s), renderText(s), renderTimeline(s), renderSources(s)].forEach(function (n) { if (n) art.appendChild(n); });
    return art;
  }

  function renderToc(s) {
    var li = el('li'); li.dataset.id = s.id;
    var a = el('a'); a.href = '#' + s.id;
    a.append(el('span', 'toc__n', pad(s.order)), el('span', 'toc__t', s.title), el('span', 'toc__p', s.period));
    li.appendChild(a);
    return li;
  }

  function spy() {
    if (!('IntersectionObserver' in window)) return;
    var items = {};
    toc.querySelectorAll('li').forEach(function (li) { items[li.dataset.id] = li; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(items).forEach(function (k) { items[k].classList.remove('is-current'); });
        if (items[en.target.id]) items[en.target.id].classList.add('is-current');
      });
    }, { rootMargin: '-20% 0px -65% 0px' });
    root.querySelectorAll('.theory-article').forEach(function (a) { io.observe(a); });
  }

  function render(d) {
    var sections = (d.sections || []).slice().sort(function (a, b) { return a.order - b.order; });
    document.title = 'Теорія: ' + d.topic + ' — ЛяСторія';
    document.getElementById('theoryTitle').textContent = d.topic;
    document.getElementById('theoryLabel').textContent = 'Теорія / ' + d.topic;
    root.textContent = ''; toc.textContent = '';
    sections.forEach(function (s) { root.appendChild(renderSection(s)); toc.appendChild(renderToc(s)); });
    spy();
    if (location.hash) {
      var t = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (t) t.scrollIntoView();
    }
  }

  fetch(DATA_URL)
    .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
    .then(render)
    .catch(function () {
      root.textContent = '';
      root.appendChild(el('p', 'theory-status', 'Не вдалося завантажити теорію. Спробуй оновити сторінку.'));
    });
})();

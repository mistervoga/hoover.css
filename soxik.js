/*! soxik.js | Apache-2.0
   Behavior for soxik.css. No jQuery, no build step.
   Components: data-sx="name". For HTML added later: Soxik.init(element).
   Events: soxik:change, soxik:move, soxik:send, soxik:done (they bubble, data is in event.detail). */
(() => {
  const doc = document, root = doc.documentElement;
  const lang = root.lang || navigator.language || 'en';
  const text = lang.startsWith('de') ? {
    close: 'Schließen', search: 'Suchen', prev: 'Zurück', next: 'Weiter', none: 'Keine Treffer', of: 'von',
    start: 'Start', pause: 'Pause', reset: 'Zurücksetzen', done: 'Zeit abgelaufen', remove: 'Entfernen',
    copied: 'Kopiert', copyFail: 'Kopieren nicht möglich. Bitte Text markieren und selbst kopieren.',
    left: 'Nach links verschieben', right: 'Nach rechts verschieben',
  } : {
    close: 'Close', search: 'Search', prev: 'Back', next: 'Next', none: 'No results', of: 'of',
    start: 'Start', pause: 'Pause', reset: 'Reset', done: 'Time is up', remove: 'Remove',
    copied: 'Copied', copyFail: 'Could not copy. Select the text and copy it yourself.',
    left: 'Move left', right: 'Move right',
  };

  const $ = (s, el = doc) => el.querySelector(s);
  const $$ = (s, el = doc) => [...el.querySelectorAll(s)];
  let ids = 0;
  const id = el => el.id ||= `sx-${++ids}`;
  /* h('button', {className: 'btn', onclick}, 'Text'): text always becomes a text node, never HTML */
  const h = (tag, props = {}, ...kids) => {
    const el = doc.createElement(tag);
    for (const [k, v] of Object.entries(props)) k in el ? el[k] = v : el.setAttribute(k, v);
    el.append(...kids);
    return el;
  };
  const btn = (label, onclick, cls = '', props = {}) => h('button', { type: 'button', className: `btn ${cls}`, onclick, ...props }, label);
  const iconBtn = (icon, label, onclick, cls = 'btn-ghost btn-s') => btn(icon, onclick, `btn-icon ${cls}`, { ariaLabel: label });
  const emit = (el, name, detail) => el.dispatchEvent(new CustomEvent(`soxik:${name}`, { bubbles: true, detail }));
  /* Storage can be blocked or full. Everything keeps working, it just isn't remembered */
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} },
  };

  /* ───────── Dates ───────── */
  const iso = d => `${String(d.getFullYear()).padStart(4, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const day = (y, m, d) => new Date(y, m, d, 12); // noon, so daylight saving changes never shift the day
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return day(y, m - 1, d) };
  const compare = (a, b) => a !== '' && b !== '' && isFinite(a) && isFinite(b) ? a - b : a.localeCompare(b, lang, { numeric: true });
  const clock = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  /* ───────── Toast ───────── */
  let toasts;
  function toast(message, { tone = 'primary', time = 5000 } = {}) {
    toasts ??= doc.body.appendChild(h('div', { className: 'toasts', popover: 'manual', role: 'status' }));
    // Showing it again lifts the stack above a dialog opened in the meantime
    if (toasts.matches(':popover-open')) toasts.hidePopover();
    toasts.showPopover();
    const close = () => { el.remove(); if (!toasts.childElementCount && toasts.matches(':popover-open')) toasts.hidePopover() };
    const el = h('div', { className: `toast toast-${tone}` }, h('span', {}, message),
      h('button', { type: 'button', className: 'close', ariaLabel: text.close, onclick: close }));
    toasts.append(el);
    if (time) {
      let t = setTimeout(close, time);
      el.onmouseenter = () => clearTimeout(t);
      el.onmouseleave = () => t = setTimeout(close, time);
    }
    return close;
  }

  function message(chat, content, own = false) {
    const log = $('.chat-log', chat);
    log.append(h('div', { className: `bubble ${own ? 'bubble-primary' : ''}` }, content));
    log.scrollTop = log.scrollHeight;
  }

  function theme(value) {
    root.dataset.theme = value;
    store.set('soxik-theme', value);
  }

  /* ───────── Components ───────── */
  const components = {
    tabs(el) {
      const list = $('.tab-list', el), tabs = [...list.children];
      const panels = [...el.children].filter(c => c !== list);
      list.role = 'tablist';
      const select = (i, focus) => {
        tabs.forEach((t, n) => { t.ariaSelected = n === i; t.tabIndex = n === i ? 0 : -1; panels[n].hidden = n !== i });
        if (focus) tabs[i].focus();
        emit(el, 'change', { index: i });
      };
      tabs.forEach((t, i) => {
        t.type = 'button'; t.role = 'tab'; t.setAttribute('aria-controls', id(panels[i]));
        panels[i].role = 'tabpanel'; panels[i].setAttribute('aria-labelledby', id(t));
        t.onclick = () => select(i);
      });
      list.onkeydown = e => {
        const i = tabs.indexOf(doc.activeElement), n = tabs.length;
        const to = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
        if (to !== undefined) { e.preventDefault(); select(to, true) }
      };
      select(Math.max(0, tabs.findIndex(t => t.ariaSelected === 'true')));
    },

    /* Adds arrow keys. Opening, closing and Esc come from the popover attribute */
    menu(el) {
      const items = () => $$('a, button:not(:disabled)', el);
      el.addEventListener('toggle', e => e.newState === 'open' && items()[0]?.focus());
      el.onclick = e => e.target.closest('a, button') && el.hidePopover();
      el.onkeydown = e => {
        const all = items(), i = all.indexOf(doc.activeElement), n = all.length;
        const to = { ArrowDown: (i + 1) % n, ArrowUp: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
        if (to !== undefined) { e.preventDefault(); all[to]?.focus() }
      };
    },

    carousel(el) {
      const track = $('.carousel-track', el), slides = [...track.children];
      const step = () => slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : 1;
      const at = () => Math.round(track.scrollLeft / step());
      const go = d => {
        const max = track.scrollWidth - track.clientWidth;
        const x = d > 0 && track.scrollLeft >= max - 2 ? 0 : d < 0 && track.scrollLeft <= 2 ? max : (at() + d) * step();
        track.scrollTo({ left: x, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      };
      const out = h('span', { className: 'end' });
      const show = () => out.textContent = `${at() + 1} ${text.of} ${slides.length}`;
      track.tabIndex = 0; track.role = 'group';
      track.addEventListener('scroll', show, { passive: true });
      el.append(h('div', { className: 'carousel-nav' },
        iconBtn('←', text.prev, () => go(-1), 'btn-secondary'), iconBtn('→', text.next, () => go(1), 'btn-secondary'), out));
      show();
    },

    /* <table data-sx="table" data-page="5" data-search>. <td data-value="1200"> sets the sort value */
    table(el) {
      const body = el.tBodies[0], rows = [...body.rows], size = +el.dataset.page || Infinity;
      const wrap = el.closest('.table-wrap') || el;
      const val = (r, i) => r.cells[i].dataset.value ?? r.cells[i].textContent.trim();
      let page = 0, query = '';
      const info = h('span', { role: 'status' });
      const prev = btn(text.prev, () => { page--; draw() }, 'btn-s'), next = btn(text.next, () => { page++; draw() }, 'btn-s');
      const draw = () => {
        const hits = rows.filter(r => r.textContent.toLocaleLowerCase(lang).includes(query));
        const pages = Math.max(1, Math.ceil(hits.length / size));
        page = Math.min(Math.max(page, 0), pages - 1);
        body.replaceChildren(...hits.slice(page * size, (page + 1) * size || undefined));
        info.textContent = hits.length ? `${page + 1} ${text.of} ${pages}` : text.none;
        prev.disabled = page === 0; next.disabled = page === pages - 1;
      };
      [...el.tHead.rows[0].cells].forEach((th, i) => {
        if ('nosort' in th.dataset) return;
        const b = h('button', { type: 'button' }, ...th.childNodes);
        b.onclick = () => {
          const dir = th.ariaSort === 'ascending' ? -1 : 1;
          for (const c of th.parentNode.cells) c.removeAttribute('aria-sort');
          th.ariaSort = dir === 1 ? 'ascending' : 'descending';
          rows.sort((a, z) => dir * compare(val(a, i), val(z, i)));
          page = 0; draw();
        };
        th.append(b);
      });
      if ('search' in el.dataset) wrap.before(h('input', {
        type: 'search', className: 'input table-search', placeholder: text.search, ariaLabel: text.search,
        oninput() { query = this.value.trim().toLocaleLowerCase(lang); page = 0; draw() },
      }));
      if (size < Infinity || 'search' in el.dataset) wrap.after(h('div', { className: 'pagination table-pager' }, prev, next, info));
      draw();
    },

    /* <input data-sx="tags" name="topics" value="a, b">. Submits one field per entry */
    tags(input) {
      const { name } = input, box = h('div', { className: 'input tags' });
      const start = input.value.split(',');
      input.removeAttribute('name'); input.value = ''; input.className = '';
      input.before(box); box.append(input);
      const values = () => $$('.chip', box).map(c => c.dataset.value);
      const add = raw => {
        const v = raw.trim();
        if (!v || values().includes(v)) return;
        const chip = h('span', { className: 'chip' }, v, h('input', { type: 'hidden', name, value: v }),
          h('button', { type: 'button', className: 'close', ariaLabel: `${text.remove}: ${v}`, onclick() { chip.remove(); input.focus(); emit(input, 'change', values()) } }));
        chip.dataset.value = v;
        input.before(chip);
      };
      const commit = () => { input.value.split(',').forEach(add); input.value = ''; emit(input, 'change', values()) };
      start.forEach(add);
      box.onclick = e => e.target === box && input.focus();
      input.onblur = () => input.value && commit();
      input.onkeydown = e => {
        if (e.isComposing) return;
        if (e.key === ',' || (e.key === 'Enter' && input.value)) { e.preventDefault(); commit() }
        if (e.key === 'Backspace' && !input.value) { $$('.chip', box).at(-1)?.remove(); emit(input, 'change', values()) }
      };
    },

    /* The file input covers the area invisibly and accepts drops natively */
    dropzone(el) {
      const input = $('input', el), out = el.appendChild(h('output'));
      const over = on => () => el.classList.toggle('over', on);
      el.addEventListener('dragenter', over(true));
      for (const t of ['dragleave', 'drop']) el.addEventListener(t, over(false));
      const size = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });
      input.addEventListener('change', () => out.replaceChildren(...[...input.files].map(f => h('div', {}, `${f.name}, ${size.format(f.size / 1024)} KB`))));
    },

    spy(nav) {
      const links = new Map($$('a[href^="#"]', nav).map(a => [doc.getElementById(a.hash.slice(1)), a]));
      links.delete(null);
      const io = new IntersectionObserver(entries => entries.forEach(e => {
        if (!e.isIntersecting) return;
        links.forEach(a => a.removeAttribute('aria-current'));
        links.get(e.target).setAttribute('aria-current', 'true');
      }), { rootMargin: '-25% 0px -75%' });
      links.forEach((_, s) => io.observe(s));
    },

    /* <div data-sx="calendar" data-value="2027-01-31" data-events='{"2027-01-31":"Deadline"}'> */
    calendar(el) {
      const events = JSON.parse(el.dataset.events || '{}');
      let value = el.dataset.value || '', cur = value ? parse(value) : new Date();
      const first = new Intl.Locale(lang).getWeekInfo?.().firstDay ?? 1;
      const fmt = o => new Intl.DateTimeFormat(lang, o);
      const title = h('h4', { ariaLive: 'polite' }), grid = h('table'), out = h('output');
      const move = (y, m, d) => { cur = day(y, m, d); draw() };
      const month = n => { // Jan 31 + 1 month = last day of February
        const y = cur.getFullYear(), m = cur.getMonth() + n;
        move(y, m, Math.min(cur.getDate(), day(y, m + 1, 0).getDate()));
      };
      const pick = d => { cur = d; value = el.dataset.value = iso(d); draw(true); emit(el, 'change', { value }) };
      const draw = focus => {
        const y = cur.getFullYear(), m = cur.getMonth(), today = iso(new Date());
        title.textContent = fmt({ month: 'long', year: 'numeric' }).format(cur);
        const lead = (day(y, m, 1).getDay() - first + 7) % 7, days = day(y, m + 1, 0).getDate();
        const head = h('tr', {}, ...Array.from({ length: 7 }, (_, i) => h('th', { scope: 'col' }, fmt({ weekday: 'short' }).format(day(2024, 0, first + i)))));
        const rows = [];
        for (let i = 0; i < lead + days; i++) {
          if (i % 7 === 0) rows.push(h('tr'));
          const td = rows.at(-1).appendChild(h('td'));
          if (i < lead) continue;
          const d = day(y, m, i - lead + 1), key = iso(d);
          td.append(h('button', {
            type: 'button', tabIndex: key === iso(cur) ? 0 : -1, onclick: () => pick(d), ariaPressed: String(key === value),
            className: `${key === today ? 'today' : ''} ${events[key] ? 'event' : ''}`,
            ariaLabel: fmt({ dateStyle: 'full' }).format(d) + (events[key] ? `: ${events[key]}` : ''),
          }, d.getDate()));
        }
        grid.replaceChildren(h('thead', {}, head), h('tbody', {}, ...rows));
        out.textContent = value ? fmt({ dateStyle: 'long' }).format(parse(value)) + (events[value] ? `: ${events[value]}` : '') : '';
        if (focus) $('[tabindex="0"]', grid).focus();
      };
      grid.onkeydown = e => {
        const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
        if (n) cur = day(cur.getFullYear(), cur.getMonth(), cur.getDate() + n);
        else if (e.key === 'PageUp') month(-1);
        else if (e.key === 'PageDown') month(1);
        else return;
        e.preventDefault(); draw(true);
      };
      el.append(h('div', { className: 'widget-title' }, title, h('div', { className: 'cluster', style: '--gap:0' },
        iconBtn('←', text.prev, () => month(-1)), iconBtn('→', text.next, () => month(1)))), grid, out);
      draw();
    },

    /* <div class="timer" data-sx="timer" data-seconds="300"> */
    timer(el) {
      const total = +el.dataset.seconds || 60;
      let left = total * 1000, end = 0, tick;
      const face = h('div', { className: 'timer-face', role: 'timer' });
      const stop = () => { clearInterval(tick); tick = 0 };
      const draw = () => {
        if (tick) left = Math.max(0, end - Date.now());
        if (tick && !left) { stop(); toast(text.done); emit(el, 'done') }
        face.textContent = clock(Math.ceil(left / 1000));
        face.style.setProperty('--p', left / total / 1000);
        go.textContent = tick ? text.pause : text.start;
      };
      const go = btn('', () => {
        if (tick) { draw(); stop() }
        else { left ||= total * 1000; end = Date.now() + left; tick = setInterval(draw, 200) }
        draw();
      }, 'btn-secondary');
      el.append(face, h('div', { className: 'cluster' }, go, btn(text.reset, () => { stop(); left = total * 1000; draw() }, 'btn-outline')));
      draw();
    },

    /* <div class="todo" data-sx="todo" data-key="shopping"><form>…<input>…</form><ul></ul></div> */
    todo(el) {
      const form = $('form', el), input = $('input', form), list = $('ul', el), bar = $('progress', el), key = el.dataset.key && `soxik-todo-${el.dataset.key}`;
      const saved = key && store.get(key);
      let items = Array.isArray(saved) ? saved : $$('li', list).map(li => ({ text: li.textContent.trim(), done: 'done' in li.dataset }));
      const draw = () => {
        list.replaceChildren(...items.map(it => h('li', {},
          h('label', { className: 'check' }, h('input', { type: 'checkbox', checked: it.done, onchange() { it.done = this.checked; save() } }), h('span', {}, it.text)),
          h('button', { type: 'button', className: 'close', ariaLabel: `${text.remove}: ${it.text}`, onclick() { items = items.filter(x => x !== it); draw(); save(); input.focus() } }))));
        progress();
      };
      const progress = () => { if (bar) { bar.max = items.length || 1; bar.value = items.filter(i => i.done).length } };
      const save = () => { if (key) store.set(key, items); progress(); emit(el, 'change', items) };
      form.onsubmit = e => {
        e.preventDefault();
        const t = input.value.trim();
        if (t) { items.push({ text: t, done: false }); input.value = ''; draw(); save() }
      };
      draw();
    },

    /* Drag with a mouse, arrow buttons for keyboard and touch */
    kanban(el) {
      const lists = $$('.kanban-list', el);
      let drag;
      const update = () => lists.forEach((l, i) => {
        const count = $('.badge', l.parentNode);
        if (count) count.textContent = l.children.length;
        for (const card of l.children) {
          const [a, b] = $$('.kanban-move > button', card);
          a.disabled = i === 0; b.disabled = i === lists.length - 1;
        }
      });
      const place = (card, list, before = null) => {
        list.insertBefore(card, before); update();
        emit(el, 'move', { card, column: lists.indexOf(list), index: [...list.children].indexOf(card) });
      };
      const shift = (card, d, b) => {
        place(card, lists[lists.indexOf(card.parentNode) + d]);
        (b.disabled ? $('.kanban-move > button:enabled', card) : b).focus();
        card.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      };
      $$('.kanban-card', el).forEach(card => {
        card.draggable = true;
        card.ondragstart = e => { drag = card; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); card.classList.add('drag') };
        card.ondragend = () => { drag = null; card.classList.remove('drag'); $$('.over', el).forEach(c => c.classList.remove('over')) };
        card.append(h('div', { className: 'kanban-move' },
          iconBtn('←', text.left, e => shift(card, -1, e.currentTarget)), iconBtn('→', text.right, e => shift(card, 1, e.currentTarget))));
      });
      lists.forEach(list => {
        const col = list.parentNode;
        col.ondragover = e => { if (drag) { e.preventDefault(); col.classList.add('over') } };
        col.ondragleave = e => col.contains(e.relatedTarget) || col.classList.remove('over');
        col.ondrop = e => {
          if (!drag) return;
          e.preventDefault();
          place(drag, list, [...list.children].find(c => c !== drag && e.clientY < c.getBoundingClientRect().top + c.offsetHeight / 2));
        };
      });
      update();
    },

    chat(el) {
      const form = $('form', el), input = $('input, textarea', form), log = $('.chat-log', el);
      log.role = 'log'; log.tabIndex = 0;
      form.onsubmit = e => {
        e.preventDefault();
        const t = input.value.trim();
        if (!t) return;
        message(el, t, true); input.value = '';
        emit(el, 'send', { text: t });
      };
      log.scrollTop = log.scrollHeight;
    },

    /* <form class="wizard" data-sx="wizard"> with one <fieldset><legend> per step */
    wizard(form) {
      const sets = $$(':scope > fieldset', form), foot = $('.modal-foot, .card-foot', form), submit = $('[type=submit]', foot);
      const steps = h('ol', { className: 'steps' }, ...sets.map(s => h('li', {}, $('legend', s).textContent)));
      const back = btn(text.prev, () => show(at - 1), 'btn-outline'), fwd = btn(text.next, () => show(at + 1), 'btn-primary');
      let at = 0;
      form.noValidate = true; // hidden required fields would otherwise block submitting silently
      const valid = () => { const bad = $(':invalid:not(fieldset)', sets[at]); bad?.reportValidity(); return !bad };
      const show = (i, focus = true) => {
        if (i > at && !valid()) return;
        at = i;
        sets.forEach((s, n) => s.hidden = n !== at);
        [...steps.children].forEach((li, n) => { li.classList.toggle('done', n < at); n === at ? li.setAttribute('aria-current', 'step') : li.removeAttribute('aria-current') });
        back.hidden = at === 0; fwd.hidden = at === sets.length - 1; submit.hidden = !fwd.hidden;
        if (focus) $('input, select, textarea', sets[at])?.focus();
      };
      form.addEventListener('submit', e => {
        const last = at === sets.length - 1;
        if (last && valid()) return;
        e.preventDefault(); e.stopImmediatePropagation();
        if (!last) show(at + 1);
      }, true);
      form.addEventListener('reset', () => { at = 0; show(0, false) });
      form.prepend(steps); submit.before(back, fwd);
      show(0, false);
    },

    /* <dialog class="palette" data-sx="palette"> opens with Ctrl/⌘ + K */
    palette(el) {
      const input = $('input', el), items = $$('.menu-items > *', el);
      const none = $('.menu-items', el).appendChild(h('p', { hidden: true }, text.none));
      let active;
      const shown = () => items.filter(i => !i.hidden);
      const mark = it => { active?.classList.remove('active'); active = it; it?.classList.add('active'); it?.scrollIntoView({ block: 'nearest' });
        it ? input.setAttribute('aria-activedescendant', id(it)) : input.removeAttribute('aria-activedescendant') };
      const filter = () => {
        const q = input.value.trim().toLocaleLowerCase(lang);
        items.forEach(i => i.hidden = !i.textContent.toLocaleLowerCase(lang).includes(q));
        none.hidden = shown().length > 0; mark(shown()[0]);
      };
      input.role = 'combobox'; input.ariaExpanded = 'true'; input.setAttribute('aria-controls', id($('.menu-items', el)));
      $('.menu-items', el).role = 'listbox'; items.forEach(i => { i.role = 'option'; i.tabIndex = -1 });
      input.oninput = filter;
      input.onkeydown = e => {
        const all = shown(), i = all.indexOf(active), n = all.length;
        if (e.key === 'ArrowDown') mark(all[(i + 1) % n]);
        else if (e.key === 'ArrowUp') mark(all[(i - 1 + n) % n]);
        else if (e.key === 'Enter') active?.click();
        else return;
        e.preventDefault();
      };
      el.addEventListener('click', e => items.some(i => i.contains(e.target)) && el.close());
      el.addEventListener('close', () => { input.value = ''; filter() });
      doc.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); el.open ? el.close() : el.showModal() }
      });
      filter();
    },
  };

  /* ───────── Small actions via attributes ───────── */
  const actions = {
    toggle(b, sel) { b.ariaExpanded = String($(sel).classList.toggle('open')) },
    dismiss(b, sel) { b.closest(sel || '.alert').remove() },
    async copy(b, sel) {
      const src = $(sel);
      try { await navigator.clipboard.writeText(src.value ?? src.textContent); toast(text.copied) }
      catch { toast(text.copyFail, { tone: 'warning' }) }
    },
    step(b, n) {
      const input = $('input', b.parentNode);
      n < 0 ? input.stepDown() : input.stepUp();
      for (const t of ['input', 'change']) input.dispatchEvent(new Event(t, { bubbles: true }));
    },
    reveal(b) { const i = $('input', b.parentNode), on = i.type === 'password'; i.type = on ? 'text' : 'password'; b.ariaPressed = String(on) },
    toast(b, msg) { toast(msg, { tone: b.dataset.tone }) },
    themeToggle() { theme(getComputedStyle(root).colorScheme === 'dark' || (!root.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches) ? 'light' : 'dark') },
  };
  const selector = Object.keys(actions).map(a => `[data-${a.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}]`).join();
  doc.addEventListener('click', e => {
    const b = e.target.closest(selector);
    if (b) for (const a in actions) if (a in b.dataset) actions[a](b, b.dataset[a]);
  });

  /* Older browsers without command/commandfor */
  if (!('command' in HTMLButtonElement.prototype)) doc.addEventListener('click', e => {
    const b = e.target.closest('button[commandfor]'), d = b && doc.getElementById(b.getAttribute('commandfor'));
    if (d) b.getAttribute('command') === 'show-modal' ? d.showModal() : d.close();
  });

  const ready = new WeakSet();
  function init(scope = doc) {
    const all = $$('[data-sx]', scope);
    if (scope.dataset?.sx) all.unshift(scope);
    for (const el of all) {
      if (ready.has(el)) continue;
      ready.add(el);
      // One broken element must not take the others down
      try { components[el.dataset.sx](el) } catch (err) { console.error(`soxik: "${el.dataset.sx}"`, el, err) }
    }
  }

  const saved = store.get('soxik-theme');
  if (saved === 'light' || saved === 'dark') root.dataset.theme = saved;
  window.Soxik = { init, toast, message, theme, components, text };
  // Deferred scripts after this one can still register components and labels.
  // "load" covers async loading after DOMContentLoaded; init skips what already runs.
  if (doc.readyState === 'complete') init();
  else {
    doc.addEventListener('DOMContentLoaded', () => init());
    addEventListener('load', () => init());
  }
})();

/* ==========================================================================
   My Beautiful Faraway — ядро справочника
   ========================================================================== */
(function () {
  "use strict";

  var MBF = window.MBF;
  var ACH = MBF.ACH;
  var NAV = MBF.NAV;
  var NAV_MAP = MBF.NAV_MAP;
  var KEY = "mbf.guide.v1";
  var SITE = "My Beautiful Faraway";
  var FULL = "My Beautiful Faraway, Please Don't Be Cruel to Me";

  var $ = function (s, root) { return (root || document).querySelector(s); };
  var $$ = function (s, root) { return Array.prototype.slice.call((root || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; });
  };
  var scene = function (n) { return "assets/img/swiss/" + n + ".jpg"; };
  var achById = {};
  ACH.forEach(function (a) { achById[a.id] = a; });

  /* ------------------------------------------------------------------------
     Состояние и прогресс
     ------------------------------------------------------------------------ */
  function loadState() {
    var base = { ach: {}, feathers: {}, memories: {}, spoilers: false };
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || "{}");
      return {
        ach: raw.ach || {}, feathers: raw.feathers || {}, memories: raw.memories || {},
        spoilers: !!raw.spoilers
      };
    } catch (e) { return base; }
  }
  var state = loadState();
  function saveState() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* приватный режим */ }
  }
  function counts() {
    var a = ACH.filter(function (x) { return state.ach[x.id]; }).length;
    var f = MBF.FEATHERS.filter(function (x) { return state.feathers[x.id]; }).length;
    var m = MBF.MEMORIES.filter(function (x) { return state.memories[x.id]; }).length;
    return { a: a, f: f, m: m, total: a + f + m, max: ACH.length + MBF.FEATHERS.length + MBF.MEMORIES.length };
  }
  function updateProgress() {
    var c = counts();
    var fill = $("#topProgressFill");
    var label = $("#topProgressLabel");
    if (fill) fill.style.width = Math.round((c.total / c.max) * 100) + "%";
    if (label) label.textContent = c.total + "/" + c.max;
  }

  /* ------------------------------------------------------------------------
     Общие строительные блоки разметки
     ------------------------------------------------------------------------ */
  var UI = {};
  UI.esc = esc;
  UI.scene = scene;
  UI.chip = function (text, cls) { return '<span class="chip ' + (cls || "") + '">' + text + "</span>"; };

  UI.secret = function (label, body, cls) {
    return '<div class="secret ' + (cls || "") + '">' +
      '<button class="secret__toggle" type="button" aria-expanded="false"><span>' + label + '</span><span class="secret__ico" aria-hidden="true"></span></button>' +
      '<div class="secret__body">' + body + "</div></div>";
  };

  UI.answer = function (label, value, copyValue) {
    var plain = copyValue || String(value).replace(/<[^>]+>/g, "");
    return '<div class="answer"><span class="answer__label">' + label + '</span><span class="answer__value">' + value + '</span>' +
      '<button class="copybtn" type="button" data-copy="' + esc(plain) + '">копировать</button></div>';
  };

  UI.ribbon = function (items) {
    return '<div class="code-ribbon" aria-label="Последовательность">' + items.map(function (v) { return "<span>" + v + "</span>"; }).join("") + "</div>";
  };

  UI.featherIcon = '<svg class="feather-item__ico" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M53 7C34 9 17 21 13 42c-1 6 0 11 2 15 4-15 13-25 27-35-12 12-19 23-23 35 13-4 27-16 33-34 1-5 1-11 1-16z"/><path d="M18 51 46 18"/></svg>';

  UI.pager = function (routeId) {
    var i = NAV.findIndex(function (n) { return n.id === routeId; });
    var prev = i > 0 ? NAV[i - 1] : NAV[NAV.length - 1];
    var next = i < NAV.length - 1 ? NAV[i + 1] : NAV[0];
    return '<nav class="pager" aria-label="Соседние разделы">' +
      '<a href="#/' + prev.id + '"><small>← Предыдущий раздел · ' + prev.num + '</small><b>' + prev.title + '</b></a>' +
      '<a href="#/' + next.id + '"><small>Следующий раздел · ' + next.num + ' →</small><b>' + next.title + '</b></a></nav>' +
      '<div class="pager-top"><button class="link-arrow" type="button" data-action="to-top">Наверх ↑</button></div>';
  };

  // Фигурка-модель для заголовка раздела: 01–09
  var MASCOTS = {
    "01": { id: "church", name: "церковь" },
    "02": { id: "key", name: "ключ" },
    "03": { id: "safe", name: "сейф" },
    "04": { id: "door", name: "дверь" },
    "05": { id: "crow", name: "ворон" },
    "06": { id: "feather", name: "перо" },
    "07": { id: "clock", name: "часы" },
    "08": { id: "radio", name: "радио" },
    "09": { id: "tv", name: "телевизор" }
  };
  UI.mascot = function (num, cls) {
    var m = MASCOTS[num];
    if (!m) return "";
    return '<span class="page-head__mascot' + (cls ? " " + cls : "") + '" aria-hidden="true">' +
      '<svg viewBox="0 0 64 64" focusable="false"><use href="#mbf-m-' + m.id + '"></use></svg>' +
      '<span class="mascot__tag">Модель ' + num + " · " + m.name + "</span></span>";
  };

  UI.pageHead = function (num, kicker, title, lead, meta) {
    return '<header class="page-head">' +
      '<div class="page-head__bar">' +
        '<nav class="crumbs" aria-label="Навигация по разделу"><a href="#/">Главная</a><span aria-hidden="true">/</span><span>' + kicker + '</span></nav>' +
        '<span class="eyebrow">Раздел ' + num + ' из 09</span>' +
      '</div>' +
      '<h1>' + title + '</h1>' + (lead ? '<p class="lead">' + lead + '</p>' : '') +
      UI.mascot(num) +
      (meta && meta.length ? '<div class="meta-row">' + meta.join("") + '</div>' : "") + '</header>';
  };

  UI.side = function () {
    return '<aside class="side" aria-label="Содержание страницы">' +
      '<div class="side__box side__box--toc">' +
        '<button class="side__title side__toggle" type="button" aria-expanded="true" aria-controls="tocList"><span>На этой странице</span><i class="side__ico" aria-hidden="true"></i></button>' +
        '<ul class="toc" id="tocList"></ul>' +
      '</div>' +
      '<div class="side__box side__help"><b>Что-то не сходится?</b>Все ответы собраны в разделе «Головоломки» — с пояснениями и копированием кодов.' +
      '<br><a class="link-arrow" href="#/puzzles">К головоломкам</a></div></aside>';
  };

  UI.layout = function (inner) {
    return '<div class="layout-doc"><div class="layout-doc__main">' + inner + "</div>" + UI.side() + "</div>";
  };

  UI.diagramStep = function (small, name, presses) {
    return '<div class="diagram__step"><small>' + small + "</small><b>" + name + "</b><span>" + presses + "</span></div>";
  };

  /* ------------------------------------------------------------------------
     Верхняя навигация и мобильное меню
     ------------------------------------------------------------------------ */
  function buildNav() {
    var bar = $("#sectionbar");
    if (bar) {
      bar.innerHTML = NAV.map(function (n) {
        return '<a href="#/' + n.id + '" data-nav="' + n.id + '"><span>' + n.num + "</span>" + n.title + "</a>";
      }).join("");
    }
    var drawer = $("#drawerNav");
    if (drawer) {
      drawer.innerHTML = NAV.map(function (n) {
        return '<a href="#/' + n.id + '" data-nav="' + n.id + '"><small>' + n.num + "</small><span><b>" + n.title + "</b><i>" + n.sub + "</i></span></a>";
      }).join("");
    }
  }
  function setActiveNav(route) {
    $$("[data-nav]").forEach(function (a) {
      var on = a.getAttribute("data-nav") === route;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }

  /* ------------------------------------------------------------------------
     Роутер
     ------------------------------------------------------------------------ */
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, "");
    var qi = h.indexOf("?");
    var pathPart = qi >= 0 ? h.slice(0, qi) : h;
    var queryPart = qi >= 0 ? h.slice(qi + 1) : "";
    var segs = pathPart.split("/").filter(Boolean).map(function (s) { return decodeURIComponent(s); });
    return { route: segs[0] || "home", sub: segs[1] || "", params: new URLSearchParams(queryPart) };
  }

  var currentRoute = "home";
  var spyObserver = null;

  function renderRoute(initial) {
    var r = parseHash();
    var route = r.route;
    if (route === "home" || route === "") route = "home";
    if (!NAV_MAP[route] && route !== "home") {
      currentRoute = "404";
      renderPage(MBF.PAGES.notfound(r), "404", "Раздел не найден — " + SITE);
      setActiveNav("404");
      refreshCounters();
      syncChrome();
      return;
    }
    currentRoute = route;
    var nav = NAV_MAP[route];
    if (route === "home") {
      renderPage(MBF.PAGES.home(), "home", FULL + " — неофициальный справочник");
    } else {
      var out = MBF.PAGES[route](r);
      renderPage(typeof out === "string" ? out : out.html, route, nav.title + " — " + SITE);
    }
    setActiveNav(route);
    applySecrets();
    setupToc();
    refreshCounters();
    syncChrome();

    // Прокрутка и подсветка цели
    var target = null;
    var sub = r.sub;
    var to = r.params.get("to");
    var p = r.params.get("p");
    var m = r.params.get("m");
    if (route === "walkthrough" && sub) target = document.getElementById(sub);
    else if (to) {
      target = document.getElementById(to);
      if (target && target.tagName === "DETAILS") target.open = true;
    } else if (p) {
      target = document.getElementById(p);
      if (target) {
        $$(".secret", target).forEach(function (s) { openSecret(s, true); });
      }
    } else if (m) {
      target = document.getElementById(m);
    }
    if (target) {
      window.requestAnimationFrame(function () {
        window.setTimeout(function () {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          target.classList.add("is-flash");
          window.setTimeout(function () { target.classList.remove("is-flash"); }, 2400);
          if (route === "walkthrough") markPill(target.id);
        }, 60);
      });
    } else {
      window.scrollTo(0, 0);
    }
  }

  function renderPage(html, route, title) {
    var main = $("#main");
    main.className = route === "home" ? "page page--wide home" : "page";
    main.innerHTML = html;
    document.title = title;
    document.body.setAttribute("data-route", route);
    if (spyObserver) { spyObserver.disconnect(); spyObserver = null; }
  }

  /* ------------------------------------------------------------------------
     Оглавление и подсветка активного раздела
     ------------------------------------------------------------------------ */
  function setupToc() {
    var list = $("#tocList");
    if (!list) return;
    var box = list.closest(".side__box");
    var heads = $$("[data-toc]", $("#main"));
    if (heads.length < 2) {
      var aside = list.closest(".side");
      var layout = list.closest(".layout-doc");
      if (aside) aside.classList.add("side--no-toc");
      if (layout) layout.classList.add("layout-doc--plain");
      if (box) box.style.display = "none";
      return;
    }
    list.innerHTML = heads.map(function (el) {
      var cls = "toc--" + el.tagName.toLowerCase();
      return '<li><a href="javascript:void(0)" class="' + cls + '" data-toc-link="' + el.id + '">' + el.getAttribute("data-toc") + "</a></li>";
    }).join("");
    var toggle = box ? $(".side__toggle", box) : null;
    if (toggle && box) {
      if (window.matchMedia && window.matchMedia("(max-width: 760px)").matches) {
        box.classList.add("is-collapsed");
        toggle.setAttribute("aria-expanded", "false");
      }
      toggle.addEventListener("click", function () {
        var collapsed = box.classList.toggle("is-collapsed");
        toggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
      });
    }
    if ("IntersectionObserver" in window) {
      spyObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            $$("[data-toc-link]", list).forEach(function (a) {
              a.classList.toggle("is-active", a.getAttribute("data-toc-link") === en.target.id);
            });
          }
        });
      }, { rootMargin: "-90px 0px -68% 0px", threshold: 0 });
      heads.forEach(function (h) { spyObserver.observe(h); });
    }
    list.addEventListener("click", function (e) {
      var a = e.target.closest("[data-toc-link]");
      if (!a) return;
      var el = document.getElementById(a.getAttribute("data-toc-link"));
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* ------------------------------------------------------------------------
     Секреты и спойлеры
     ------------------------------------------------------------------------ */
  function openSecret(secretEl, open) {
    secretEl.classList.toggle("is-open", open);
    var btn = $(".secret__toggle", secretEl);
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  function applySecrets() {
    if (state.spoilers) {
      $$(".secret").forEach(function (s) { openSecret(s, true); });
    }
    syncSpoilerBtn();
  }
  function syncSpoilerBtn() {
    var btn = $('[data-action="spoilers"]');
    var label = $("#spoilersLabel");
    if (btn) {
      btn.classList.toggle("is-on", state.spoilers);
      btn.setAttribute("aria-pressed", state.spoilers ? "true" : "false");
      btn.title = state.spoilers ? "Скрыть все решения" : "Показать все решения";
    }
    if (label) label.textContent = state.spoilers ? "Спойлеры: видны" : "Спойлеры: скрыты";
  }
  function toggleAllSpoilers() {
    var anyClosed = $$(".secret").some(function (s) { return !s.classList.contains("is-open"); });
    var open = anyClosed;
    state.spoilers = open;
    saveState();
    $$(".secret").forEach(function (s) { openSecret(s, open); });
    syncSpoilerBtn();
    toast(open ? "Все решения раскрыты" : "Решения снова скрыты");
  }

  /* ------------------------------------------------------------------------
     Всплывающие уведомления
     ------------------------------------------------------------------------ */
  var toastTimer = null;
  function toast(msg) {
    var t = $("#toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { t.classList.remove("is-show"); }, 1900);
  }

  /* ------------------------------------------------------------------------
     Копирование
     ------------------------------------------------------------------------ */
  function copyText(text, btn) {
    function done() {
      if (btn) {
        var old = btn.textContent;
        btn.textContent = "скопировано";
        btn.classList.add("is-done");
        window.setTimeout(function () { btn.textContent = old; btn.classList.remove("is-done"); }, 1600);
      }
      toast("Скопировано: " + text);
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); done(); } catch (e) { toast("Не удалось скопировать"); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else fallback();
  }

  /* ------------------------------------------------------------------------
     Лайтбокс
     ------------------------------------------------------------------------ */
  var lbItems = [];
  var lbIndex = 0;
  function collectLightboxItems() {
    lbItems = MBF.GALLERY.map(function (g) { return { src: g.src, title: g.title, text: g.text }; });
    MBF.CLOCKS.forEach(function (c) {
      lbItems.push({ src: c.full || c.src, title: c.title, text: c.text });
    });
  }
  function openLightbox(index) {
    lbIndex = (index + lbItems.length) % lbItems.length;
    var item = lbItems[lbIndex];
    var img = $("#lbImg"), title = $("#lbTitle"), text = $("#lbText"), count = $("#lbCount");
    img.src = item.src; img.alt = item.title;
    title.textContent = item.title; text.textContent = item.text;
    count.textContent = ("0" + (lbIndex + 1)).slice(-2) + " / " + ("0" + lbItems.length).slice(-2);
    var box = $("#lightbox");
    box.classList.add("is-open");
    box.setAttribute("aria-hidden", "false");
    document.documentElement.style.overflow = "hidden";
  }
  function closeLightbox() {
    var box = $("#lightbox");
    box.classList.remove("is-open");
    box.setAttribute("aria-hidden", "true");
    document.documentElement.style.overflow = "";
  }
  function stepLightbox(d) { openLightbox(lbIndex + d); }

  /* ------------------------------------------------------------------------
     Поиск
     ------------------------------------------------------------------------ */
  var searchIndex = -1;
  function openSearch() {
    var m = $("#searchModal");
    m.classList.add("is-open");
    m.setAttribute("aria-hidden", "false");
    var input = $("#searchInput");
    input.value = "";
    renderSearch("");
    window.setTimeout(function () { input.focus(); }, 40);
  }
  function closeSearch() {
    var m = $("#searchModal");
    m.classList.remove("is-open");
    m.setAttribute("aria-hidden", "true");
  }
  function searchEntries(q) {
    q = q.trim().toLowerCase();
    if (!q) return MBF.SEARCH.slice(0, 9);
    var tokens = q.split(/\s+/).filter(Boolean);
    var res = MBF.SEARCH.filter(function (e) {
      var hay = (e.t + " " + e.d + " " + e.s).toLowerCase();
      return tokens.every(function (t) { return hay.indexOf(t) >= 0; });
    });
    res.sort(function (a, b) {
      var at = a.t.toLowerCase().indexOf(tokens[0]) === 0 ? 0 : 1;
      var bt = b.t.toLowerCase().indexOf(tokens[0]) === 0 ? 0 : 1;
      return at - bt;
    });
    return res.slice(0, 12);
  }
  function renderSearch(q) {
    var box = $("#searchResults");
    var res = searchEntries(q);
    searchIndex = -1;
    if (!res.length) {
      box.innerHTML = '<div class="search-empty">Ничего не нашлось. Попробуйте «орган», «часы», «колыбельная» или «Фея».</div>';
      return;
    }
    box.innerHTML = res.map(function (e, i) {
      return '<button class="search-result" type="button" data-search-idx="' + MBF.SEARCH.indexOf(e) + '">' +
        "<small>" + e.s + "</small><span>" + e.t + "<i>" + e.d + "</i></span></button>";
    }).join("");
  }
  function goSearch(idx) {
    var e = MBF.SEARCH[idx];
    if (!e) return;
    closeSearch();
    var hash;
    if (e.r === "puzzles" && e.a && /^p-/.test(e.a)) hash = "#/puzzles?p=" + encodeURIComponent(e.a);
    else hash = "#/" + e.r + (e.a ? "?to=" + encodeURIComponent(e.a) : "");
    if (location.hash === hash) renderRoute();
    else location.hash = hash;
  }

  /* ------------------------------------------------------------------------
     Фоновый гул (WebAudio, без внешних файлов)
     ------------------------------------------------------------------------ */
  var ambient = { ctx: null, master: null, on: false };
  function ensureAmbient() {
    if (ambient.ctx) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    var ctx = new AC();
    var master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // Низкий гул телевизора
    var o1 = ctx.createOscillator(); o1.type = "sine"; o1.frequency.value = 50;
    var g1 = ctx.createGain(); g1.gain.value = 0.05;
    o1.connect(g1); g1.connect(master); o1.start();

    var o2 = ctx.createOscillator(); o2.type = "triangle"; o2.frequency.value = 100;
    var g2 = ctx.createGain(); g2.gain.value = 0.014;
    o2.connect(g2); g2.connect(master); o2.start();

    var o3 = ctx.createOscillator(); o3.type = "sine"; o3.frequency.value = 150.5;
    var g3 = ctx.createGain(); g3.gain.value = 0.006;
    o3.connect(g3); g3.connect(master); o3.start();

    // Шум-«статика»
    var len = Math.floor(ctx.sampleRate * 3);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var data = buf.getChannelData(0);
    var last = 0;
    for (var i = 0; i < len; i++) {
      var white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    var noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
    var lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900;
    var gn = ctx.createGain(); gn.gain.value = 0.18;
    noise.connect(lp); lp.connect(gn); gn.connect(master); noise.start();

    // Медленное «дыхание» гула
    var lfo = ctx.createOscillator(); lfo.type = "sine"; lfo.frequency.value = 0.13;
    var lg = ctx.createGain(); lg.gain.value = 0.012;
    lfo.connect(lg); lg.connect(g1.gain); lfo.start();

    ambient.ctx = ctx; ambient.master = master;
  }
  function syncAmbientBtn() {
    var btn = $('[data-action="ambient"]');
    var label = $("#ambientLabel");
    if (btn) {
      btn.classList.toggle("is-on", ambient.on);
      btn.setAttribute("aria-pressed", ambient.on ? "true" : "false");
    }
    if (label) label.textContent = ambient.on ? "Звук: вкл" : "Звук: выкл";
  }
  function toggleAmbient() {
    ensureAmbient();
    if (!ambient.ctx) { toast("Браузер не поддерживает WebAudio"); return; }
    if (ambient.ctx.state === "suspended") ambient.ctx.resume();
    ambient.on = !ambient.on;
    var now = ambient.ctx.currentTime;
    ambient.master.gain.cancelScheduledValues(now);
    ambient.master.gain.setValueAtTime(ambient.master.gain.value, now);
    ambient.master.gain.linearRampToValueAtTime(ambient.on ? 0.55 : 0, now + 0.9);
    syncAmbientBtn();
    toast(ambient.on ? "Гул старого телевизора включён" : "Звук выключен");
  }

  /* ------------------------------------------------------------------------
     Мобильное меню
     ------------------------------------------------------------------------ */
  function setDrawer(open) {
    var d = $("#drawer");
    if (!d) return;
    d.classList.toggle("is-open", open);
    d.setAttribute("aria-hidden", open ? "false" : "true");
    var btn = $('[data-action="menu"]');
    if (btn) btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      var first = $(".drawer__nav a", d);
      if (first) window.setTimeout(function () { first.focus(); }, 80);
    }
  }

  /* ------------------------------------------------------------------------
     Тема оформления: светлая и тёмная
     ------------------------------------------------------------------------ */
  var THEME_KEY = "mbf.theme";
  var THEME_META = {
    light: { label: "светлая", color: "#f5f0e6" },
    dark: { label: "тёмная", color: "#12110f" }
  };
  function currentTheme() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }
  function applyTheme(theme, announce) {
    if (theme !== "dark") theme = "light";
    var info = THEME_META[theme];
    document.documentElement.setAttribute("data-theme", theme);
    var meta = document.getElementById("metaThemeColor");
    if (meta) meta.setAttribute("content", info.color);
    $$("[data-theme-label]").forEach(function (el) { el.textContent = "Тема: " + info.label; });
    $$('[data-action="theme"]').forEach(function (btn) {
      btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      btn.title = "Сейчас " + info.label + " тема. Переключить ( T )";
    });
    if (announce) toast("Тема: " + info.label);
  }
  function toggleTheme() {
    var next = currentTheme() === "dark" ? "light" : "dark";
    try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* приватный режим */ }
    applyTheme(next, true);
  }
  function initTheme() {
    applyTheme(currentTheme(), false);
    if (!window.matchMedia) return;
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onChange = function () {
      var saved = "";
      try { saved = localStorage.getItem(THEME_KEY) || ""; } catch (e) {}
      if (saved !== "light" && saved !== "dark") applyTheme(mq.matches ? "dark" : "light", false);
    };
    if (mq.addEventListener) mq.addEventListener("change", onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  /* ------------------------------------------------------------------------
     Делегирование событий
     ------------------------------------------------------------------------ */
  document.addEventListener("click", function (e) {
    var t = e.target;

    var copyBtn = t.closest(".copybtn");
    if (copyBtn) { copyText(copyBtn.getAttribute("data-copy"), copyBtn); return; }

    var secretBtn = t.closest(".secret__toggle");
    if (secretBtn) {
      var sec = secretBtn.closest(".secret");
      openSecret(sec, !sec.classList.contains("is-open"));
      return;
    }

    var lbBtn = t.closest("[data-lb]");
    if (lbBtn) {
      var act = lbBtn.getAttribute("data-lb");
      if (act === "close") closeLightbox();
      else if (act === "prev") stepLightbox(-1);
      else if (act === "next") stepLightbox(1);
      return;
    }
    var gal = t.closest("[data-gallery]");
    if (gal) { openLightbox(parseInt(gal.getAttribute("data-gallery"), 10)); return; }

    var galClock = t.closest("[data-gallery-clock]");
    if (galClock) {
      openLightbox(MBF.GALLERY.length + parseInt(galClock.getAttribute("data-gallery-clock"), 10));
      return;
    }

    var sres = t.closest(".search-result");
    if (sres) { goSearch(parseInt(sres.getAttribute("data-search-idx"), 10)); return; }

    var actionEl = t.closest("[data-action]");
    if (actionEl) {
      var action = actionEl.getAttribute("data-action");
      if (action === "search") openSearch();
      else if (action === "close-search") closeSearch();
      else if (action === "spoilers") toggleAllSpoilers();
      else if (action === "ambient") toggleAmbient();
      else if (action === "theme") toggleTheme();
      else if (action === "menu") setDrawer(true);
      else if (action === "close-drawer") setDrawer(false);
      else if (action === "to-top") { window.scrollTo(0, 0); }
      else if (action === "reset-ach") {
        if (window.confirm("Сбросить все отметки о достижениях, перьях и воспоминаниях?")) {
          state.ach = {}; state.feathers = {}; state.memories = {};
          saveState();
          renderRoute();
          toast("Отметки сброшены");
        }
      }
      return;
    }

    var footerLink = t.closest(".footer a[href^='#/'], .brand, .drawer__nav a, .pager a");
    if (footerLink) {
      setDrawer(false);
    }
  });

  // Переключатели-чекбоксы
  document.addEventListener("change", function (e) {
    var el = e.target;
    if (el.matches("input[data-ach]")) {
      var id = el.getAttribute("data-ach");
      state.ach[id] = el.checked;
      saveState();
      var card = el.closest(".ach");
      if (card) card.classList.toggle("is-done", el.checked);
      refreshCounters();
    } else if (el.matches("input[data-feather]")) {
      var fid = el.getAttribute("data-feather");
      state.feathers[fid] = el.checked;
      saveState();
      var fi = el.closest(".feather-item");
      if (fi) fi.classList.toggle("is-done", el.checked);
      refreshCounters();
    } else if (el.matches("input[data-memory]")) {
      var mid = el.getAttribute("data-memory");
      state.memories[mid] = el.checked;
      saveState();
      var mi = el.closest(".mem-item");
      if (mi) mi.classList.toggle("is-done", el.checked);
      refreshCounters();
    }
  });

  function refreshCounters() {
    var c = counts();
    $$("[data-count-ach]").forEach(function (el) { el.textContent = c.a; });
    $$("[data-count-total]").forEach(function (el) { el.textContent = c.total; });
    $$("[data-count-feathers]").forEach(function (el) { el.textContent = c.f; });
    $$("[data-count-memories]").forEach(function (el) { el.textContent = c.m; });
    $$("[data-bar-ach]").forEach(function (el) { el.style.width = Math.round((c.a / ACH.length) * 100) + "%"; });
    $$("[data-bar-total]").forEach(function (el) { el.style.width = Math.round((c.total / c.max) * 100) + "%"; });
    $$("[data-bar-feathers]").forEach(function (el) { el.style.width = Math.round((c.f / MBF.FEATHERS.length) * 100) + "%"; });
    $$("[data-bar-memories]").forEach(function (el) { el.style.width = Math.round((c.m / MBF.MEMORIES.length) * 100) + "%"; });
    updateProgress();
  }
  UI.refreshCounters = refreshCounters;

  // Пилюли глав в прохождении
  function markPill(id) {
    $$(".chapter-pills .pill").forEach(function (p) { p.classList.toggle("is-active", p.getAttribute("data-target") === id); });
  }
  document.addEventListener("click", function (e) {
    var pill = e.target.closest(".chapter-pills .pill");
    if (!pill) return;
    var target = document.getElementById(pill.getAttribute("data-target"));
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      markPill(pill.getAttribute("data-target"));
    }
  });

  // Поиск: ввод и клавиатура
  var searchInput = $("#searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", function () { renderSearch(searchInput.value); });
    searchInput.addEventListener("keydown", function (e) {
      var items = $$(".search-result", $("#searchResults"));
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!items.length) return;
        searchIndex += e.key === "ArrowDown" ? 1 : -1;
        if (searchIndex < 0) searchIndex = items.length - 1;
        if (searchIndex >= items.length) searchIndex = 0;
        items.forEach(function (it, i) { it.classList.toggle("is-sel", i === searchIndex); });
        items[searchIndex].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (searchIndex >= 0 && items[searchIndex]) items[searchIndex].click();
        else if (items[0]) items[0].click();
      }
    });
  }

  // Фон поиска и лайтбокса
  $("#searchModal").addEventListener("mousedown", function (e) { if (e.target === this) closeSearch(); });
  $("#lightbox").addEventListener("mousedown", function (e) { if (e.target === this) closeLightbox(); });

  // Горячие клавиши
  document.addEventListener("keydown", function (e) {
    var tag = (e.target && e.target.tagName) || "";
    var typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable);

    if ($("#lightbox").classList.contains("is-open")) {
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") stepLightbox(-1);
      else if (e.key === "ArrowRight") stepLightbox(1);
      return;
    }
    if ($("#searchModal").classList.contains("is-open")) {
      if (e.key === "Escape") { closeSearch(); return; }
      if (typing) return;
    }
    if (e.key === "Escape") { setDrawer(false); return; }
    if (typing) return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault(); openSearch(); return;
    }
    if (e.key === "/") { e.preventDefault(); openSearch(); return; }
    if (!e.ctrlKey && !e.metaKey && !e.altKey && (e.key === "t" || e.key === "T" || e.key === "е" || e.key === "Е")) {
      toggleTheme(); return;
    }
    if (currentRoute === "home" && e.key >= "1" && e.key <= "9" && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var n = NAV[parseInt(e.key, 10) - 1];
      if (n) location.hash = "#/" + n.id;
    }
  });

  window.addEventListener("hashchange", function () { setDrawer(false); renderRoute(); });

  /* ------------------------------------------------------------------------
     Старт
     ------------------------------------------------------------------------ */
  // Высота закреплённой шапки (панель + строка разделов) для отступов якорей
  function syncChrome() {
    var top = $("#topbar"), bar = $("#sectionbar");
    var h = (top ? top.offsetHeight : 0) +
      (bar && window.getComputedStyle(bar).display !== "none" ? bar.offsetHeight : 0);
    document.documentElement.style.setProperty("--chrome-h", h + "px");
  }
  window.addEventListener("resize", syncChrome);
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
    document.fonts.ready.then(syncChrome);
  }

  MBF.UI = UI;
  MBF.collectLightboxItems = collectLightboxItems;
  collectLightboxItems();
  buildNav();
  syncChrome();
  syncSpoilerBtn();
  syncAmbientBtn();
  initTheme();
  // верхний прогресс
  var tools = $(".topbar__tools");
  if (tools) {
    var prog = document.createElement("div");
    prog.className = "progress";
    prog.title = "Отмечено достижений, перьев и воспоминаний";
    prog.innerHTML = '<span class="progress__lbl">Отмечено</span><span id="topProgressLabel">0/29</span><span class="progress__bar"><i id="topProgressFill"></i></span>';
    tools.appendChild(prog);
  }
  updateProgress();

  // Страницы подключаются после ядра (им нужен MBF.UI), поэтому первый рендер — здесь.
  MBF.boot = function () { renderRoute(true); };
})();

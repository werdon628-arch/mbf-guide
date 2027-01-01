/* ==========================================================================
   Страницы: главная и быстрый старт
   ========================================================================== */
(function () {
  "use strict";
  var MBF = window.MBF;
  var U = MBF.UI;
  MBF.PAGES = MBF.PAGES || {};

  /* ------------------------------------------------------------------------
     ГЛАВНАЯ
     ------------------------------------------------------------------------ */
  MBF.PAGES.home = function () {
    var drops = [12, 40, 22, 54, 16, 34, 46, 24, 58];

    function pad2(n) { return ("0" + n).slice(-2); }

    function tv(n, i) {
      var src = "assets/img/swiss/ch-" + pad2(i + 1) + ".jpg";
      return '<a class="wtv" href="#/' + n.id + '" style="--drop:' + drops[i] + 'px" aria-label="Раздел ' + n.num + ' — ' + n.title + ': ' + n.desc + '">' +
        '<span class="wtv__wire" aria-hidden="true"></span>' +
        '<span class="wtv__set">' +
          '<span class="wtv__screen">' +
            '<img src="' + src + '" alt="" loading="lazy">' +
            '<span class="wtv__ch" aria-hidden="true">' + n.num + '</span>' +
          '</span>' +
          '<span class="wtv__panel" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>' +
        '</span>' +
        '<span class="wtv__label"><b>' + n.num + '</b>' + n.tv + '<small>' + n.sub + '</small></span>' +
      '</a>';
    }

    /* Шапка-плакат: оригинальное название игры, намеренно не по центру, с чёрной плашкой и вертикальной лентой */
    var mast =
      '<section class="mast" aria-label="О справочнике">' +
        '<div class="mast__bar">' +
          '<span class="eyebrow">Неофициальный справочник · издание 2026</span>' +
          '<span class="eyebrow">RU · 9 разделов · 29 отметок</span>' +
        '</div>' +
        '<div class="mast__grid">' +
          '<div class="mast__title">' +
            '<h1 lang="en"><span class="mast__l1">My Beautiful</span><span class="mast__l2">Faraway</span></h1>' +
            '<p class="mast__sub" lang="en">please don\'t be <em>cruel to me</em></p>' +
            '<p class="mast__note"><b>Справочник игрока</b>Прохождение, коды, финалы, коллекции и архив — в девяти разделах.</p>' +
          '</div>' +
          '<aside class="mast__side">' +
            '<svg class="mast__crow" viewBox="0 0 64 64" aria-hidden="true"><use href="#mbf-m-crow"></use></svg>' +
            '<div class="mast__black">' +
              '<span class="eyebrow">Карточка игры · Steam</span>' +
              '<p class="mast__game">Игра о том, как идти дальше, когда прошлое звонит из-под дерева.</p>' +
              '<dl class="mast__facts">' +
                '<div><dt>Разработчик</dt><dd>arch1t3ct</dd></div>' +
                '<div><dt>Выход</dt><dd>13.10.2026</dd></div>' +
                '<div><dt>Объём</dt><dd>3 ч · 6+ ч на 100%</dd></div>' +
              '</dl>' +
            '</div>' +
            '<div class="mast__actions">' +
              '<a class="btn" href="#/start">Начать с быстрого старта</a>' +
              '<a class="btn btn--ghost" href="#/puzzles">Сразу к решениям</a>' +
            '</div>' +
          '</aside>' +
          '<div class="mast__rail" aria-hidden="true"><span lang="en">Please Don\'t Be Cruel to Me · 2026</span></div>' +
        '</div>' +
        '<div class="mast__tape" aria-label="Ключевые числа">' +
          '<span><b>3</b> концовки</span>' +
          '<span><b>18</b> достижений</span>' +
          '<span><b>6</b> воспоминаний</span>' +
          '<span><b>5</b> перьев</span>' +
          '<span><b>15</b> головоломок</span>' +
        '</div>' +
      '</section>';

    /* Содержание: стена телевизоров */
    var wall =
      '<section class="wall" id="channels" aria-label="Содержание справочника">' +
        '<div class="wall__head">' +
          '<h2><span class="eyebrow">Содержание · 01—09</span>Девять разделов</h2>' +
          '<p>Стена телевизоров — это оглавление: каждый экран ведёт в свой раздел. Только то, что помогает пройти игру и ничего не пропустить.</p>' +
          '<span class="wall__stamp" aria-hidden="true">09</span>' +
        '</div>' +
        '<div class="wall__slab">' +
          '<div class="wall__intro">' +
            '<span class="eyebrow">Пульт</span>' +
            '<p>Девять экранов висят на одном кабеле. Нажмите на экран с нужной темой или выберите раздел по номеру.</p>' +
            '<p class="wall__hint"><kbd>1</kbd>–<kbd>9</kbd> — открыть раздел. <kbd>/</kbd> — поиск. <kbd>T</kbd> — сменить тему.</p>' +
            '<span class="wall__count">09<small>разделов</small></span>' +
          '</div>' +
          '<div class="wall__grid">' + MBF.NAV.map(tv).join("") + '</div>' +
        '</div>' +
      '</section>';

    /* Модельная полка: девять фигурок-разделов и три экспоната вне разделов */
    var shelfItems = [
      ["start", "church", "церковь", "Быстрый старт"],
      ["walkthrough", "key", "ключ", "Прохождение"],
      ["puzzles", "safe", "сейф", "Головоломки"],
      ["endings", "door", "дверь", "Концовки"],
      ["characters", "crow", "ворон", "Персонажи"],
      ["collectibles", "feather", "перо", "Память и перья"],
      ["achievements", "clock", "часы", "Достижения"],
      ["archive", "radio", "радио", "Архив и лор"],
      ["gallery", "tv", "телевизор", "Галерея"]
    ];
    var freeItems = [
      ["tower", "антенна", "на холме"],
      ["house", "панельный дом", "в небе"],
      ["swing", "качели", "на болоте"]
    ];
    var shelf =
      '<section class="shelf" id="models" aria-label="Модельный ряд">' +
        '<header class="shelf__head">' +
          '<span class="eyebrow">Модельный ряд · 12 экспонатов</span>' +
          '<h2 class="shelf__ttl">Вещи, по которым узнают игру</h2>' +
          '<p class="shelf__lead">Девять фигурок ведут в разделы справочника, ещё три просто стоят на полке — как предметы, из которых собрана игра.</p>' +
        '</header>' +
        '<div class="shelf__grid">' +
          shelfItems.map(function (m, i) {
            return '<a class="mdl" href="#/' + m[0] + '">' +
              '<span class="mdl__slot">' +
                '<span class="mdl__no" aria-hidden="true">' + pad2(i + 1) + '</span>' +
                '<svg class="mdl__fig" viewBox="0 0 64 64" aria-hidden="true"><use href="#mbf-m-' + m[1] + '"></use></svg>' +
              '</span>' +
              '<span class="mdl__name"><small>' + m[2] + '</small><b>' + m[3] + '</b></span>' +
            '</a>';
          }).join("") +
          '<p class="shelf__note"><b>Вне разделов</b>Антенна на холме, панельный дом в небе и качели на болоте — три модели без маршрута, просто экспонаты.</p>' +
          freeItems.map(function (m, i) {
            return '<div class="mdl mdl--free mdl--f' + (i + 1) + '">' +
              '<span class="mdl__slot">' +
                '<span class="mdl__no" aria-hidden="true">—</span>' +
                '<svg class="mdl__fig" viewBox="0 0 64 64" aria-hidden="true"><use href="#mbf-m-' + m[0] + '"></use></svg>' +
              '</span>' +
              '<span class="mdl__name"><small>' + m[1] + '</small><b>' + m[2] + '</b></span>' +
            '</div>';
          }).join("") +
        '</div>' +
      '</section>';

    /* Досье */
    var about =
      '<section class="hsec" id="about">' +
        '<header class="hsec__head">' +
          '<span class="hsec__num" aria-hidden="true">01</span>' +
          '<div class="hsec__ttl"><span class="eyebrow">Досье</span><h2>Тихая игра о том, что не отпускает</h2></div>' +
          '<p class="hsec__lead">Короткое приключение от первого лица, в котором церковь, панельки, болото и парящий замок оказываются одной историей.</p>' +
        '</header>' +
        '<div class="about">' +
          '<div class="about__copy">' +
            '<p class="dropcap">Вы выходите из церкви — и оказываетесь в городе, где телефон звонит из-под дерева, ворон говорит человеческим голосом, а в квартирах не закрываются краны. Дальше будет лес с Феей, бар с картами и коктейлями, болото, вокзал, сон с панельными домами в небе и замок, где всё устроено наоборот. И всё это время кто-то будет спрашивать, готовы ли вы идти дальше.</p>' +
            '<p>Игра сделана в эстетике начала 2000-х: кадр 4:3, приглушённая палитра, зерно, лесенки и долгие планы. Здесь нет спешки и почти нет прыжков-испугов — только медленное движение по комнатам памяти, где каждая мелочь что-то значит. Прохождение занимает около трёх часов, но на все концовки, перья и достижения уйдёт в два-три раза больше.</p>' +
            '<p>Этот справочник — не пересказ сюжета ради пересказа. Здесь собраны маршруты, точные последовательности для головоломок (включая те, что заставляют сверяться со скриншотами), подсказки для коллекций и бережные пояснения к финалам. Ответы спрятаны под спойлеры: открывайте их, только когда действительно застряли.</p>' +
          '</div>' +
          '<aside class="about__card">' +
            '<dl class="facts">' +
              '<dt>Название</dt><dd>My Beautiful Faraway, Please Don\'t Be Cruel to Me</dd>' +
              '<dt>Разработчик</dt><dd>arch1t3ct</dd>' +
              '<dt>Выход</dt><dd>13 октября 2026</dd>' +
              '<dt>Платформы</dt><dd>Windows · macOS · Linux</dd>' +
              '<dt>Жанр</dt><dd>Приключение · прогулка · головоломки</dd>' +
              '<dt>Языки</dt><dd>Русский поддерживается</dd>' +
              '<dt>Цена на старте</dt><dd>$7,69 (−30% от $10,99)</dd>' +
              '<dt>Длина</dt><dd>~3 часа первое прохождение · 6+ часов на 100%</dd>' +
            '</dl>' +
            '<div class="score"><b>256</b><span>рекомендаций Steam<br>на декабрь 2026</span></div>' +
          '</aside>' +
          '<figure class="about__plate">' +
            '<img src="assets/img/swiss/plate-bridge.jpg" alt="Мост через туман — кадр из игры без людей" loading="lazy">' +
            '<figcaption><span>Съёмка 01</span><b>Мост через туман</b><i>Ч/б · зерно</i></figcaption>' +
          '</figure>' +
        '</div>' +
      '</section>';

    /* Маршрут */
    var route =
      '<section class="hsec" id="route">' +
        '<header class="hsec__head">' +
          '<span class="hsec__num" aria-hidden="true">02</span>' +
          '<div class="hsec__ttl"><span class="eyebrow">Маршрут</span><h2>Как пройти всё за два захода</h2></div>' +
          '<p class="hsec__lead">Игра не даёт выбрать все концовки за одно прохождение. Вот порядок, при котором вы увидите максимум и ничего не потеряете.</p>' +
        '</header>' +
        '<div class="plan">' +
          '<article class="plan__row">' +
            '<div class="plan__no" aria-hidden="true">01</div>' +
            '<div class="plan__when">Шаг 1 · главы I–II</div>' +
            '<div class="plan__body"><h3>Дойти до развилки</h3><p>Церковь, город, лес, бар, вокзал, сон и замок. Соберите по пути перья 1–5, пульт с болота и сделайте резервную копию сохранения перед финальным выбором в замке.</p></div>' +
            '<a class="plan__link" href="#/walkthrough/c2">Глава II · Замок →</a>' +
          '</article>' +
          '<article class="plan__row plan__row--dark">' +
            '<div class="plan__no" aria-hidden="true">02</div>' +
            '<div class="plan__when">Шаг 2 · маршруты B и C</div>' +
            '<div class="plan__body"><h3>«Я хочу найти ответы»</h3><p>Больница, кладбище, шесть воспоминаний. На одном сохранении получаются обе концовки: «Отрицание» (гроб) и «Запустение» (дверь с цепями). Это ядро истории.</p></div>' +
            '<a class="plan__link" href="#/walkthrough/c3bc">Маршрут B/C →</a>' +
          '</article>' +
          '<article class="plan__row">' +
            '<div class="plan__no" aria-hidden="true">03</div>' +
            '<div class="plan__when">Шаг 3 · маршрут A</div>' +
            '<div class="plan__body"><h3>«Я готов идти дальше»</h3><p>Загрузите сохранение до развилки и выберите путь к часам. Три загадки с часами, три ключа, сиреневый переключатель — и концовка «Принятие».</p></div>' +
            '<a class="plan__link" href="#/walkthrough/c3a">Маршрут A →</a>' +
          '</article>' +
        '</div>' +
        '<div class="meter">' +
          '<div class="meter__num"><span data-count-total>0</span><i>/ 29</i></div>' +
          '<div class="meter__txt">' +
            '<b>Ваш прогресс</b>' +
            '<p>Отмечено <strong><span data-count-total>0</span> из 29</strong> пунктов: достижения, перья и воспоминания. Отметки хранятся в этом браузере.</p>' +
            '<span class="progress__bar"><i data-bar-total style="width:0%"></i></span>' +
          '</div>' +
          '<div class="meter__act">' +
            '<a class="btn btn--ghost btn--sm" href="#/achievements">Достижения</a>' +
            '<a class="btn btn--sm" href="#/collectibles">Коллекции</a>' +
          '</div>' +
        '</div>' +
      '</section>';

    /* Скорая помощь */
    var helps = [
      ["p-organ", "Пролог · церковь", "Код органа"],
      ["p-valves", "Глава I · квартиры", "Вентили и вода"],
      ["p-cocktail", "Глава I · бар", "Коктейль Механика"],
      ["p-tv", "Глава I · квартиры", "Телевизор пары"],
      ["p-radio", "Глава I · вокзал", "Радио и цвета"],
      ["p-safe", "Глава II · замок", "Код сейфа"],
      ["p-clock1", "Маршрут A · часовня", "Часы: 3 решения"],
      ["p-house", "Глава II · домик у входа", "Рычаги и книги"]
    ];
    var helpSection =
      '<section class="hsec" id="help">' +
        '<header class="hsec__head">' +
          '<span class="hsec__num" aria-hidden="true">03</span>' +
          '<div class="hsec__ttl"><span class="eyebrow">Скорая помощь</span><h2>Застряли? Ответ уже готов</h2></div>' +
          '<p class="hsec__lead">Восемь мест, где чаще всего застревают. Решение откроется только после нажатия — без случайных спойлеров.</p>' +
        '</header>' +
        '<div class="index-list">' + helps.map(function (h, i) {
          return '<a class="index-row" href="#/puzzles?p=' + h[0] + '">' +
            '<span class="index-row__n">' + pad2(i + 1) + '</span>' +
            '<span class="index-row__ch">' + h[1] + '</span>' +
            '<b class="index-row__t">' + h[2] + '</b>' +
            '<span class="index-row__go">Открыть →</span>' +
          '</a>';
        }).join("") + '</div>' +
      '</section>';

    /* Кадры */
    var picks = [1, 5, 8, 3];
    var look =
      '<section class="hsec" id="look">' +
        '<header class="hsec__head">' +
          '<span class="hsec__num" aria-hidden="true">04</span>' +
          '<div class="hsec__ttl"><span class="eyebrow">Взглянуть</span><h2>Кадры из игры</h2></div>' +
          '<p class="hsec__lead">Чёрно-белые кадры в 4:3 с зерном: парящие дома, зал с телевизорами, антенная станция и часы в траве. Без людей в кадре — только места.</p>' +
        '</header>' +
        '<div class="strip">' + picks.map(function (gi, k) {
          var g = MBF.GALLERY[gi];
          return '<a class="strip__item strip__item--' + (k + 1) + '" href="#/gallery">' +
            '<img src="' + g.src + '" alt="' + g.title + '" loading="lazy">' +
            '<figcaption><span>' + g.tag + '</span><b>' + g.title + '</b></figcaption>' +
          '</a>';
        }).join("") + '</div>' +
        '<div class="btn-row">' +
          '<a class="btn btn--ghost" href="#/gallery">Вся галерея · 10 кадров + 3 подсказки</a>' +
          '<a class="btn btn--ghost" href="#/archive">Записки и лор</a>' +
          '<a class="btn btn--ghost" href="#/characters">Персонажи</a>' +
        '</div>' +
      '</section>';

    var outro =
      '<section class="outro" aria-label="Цитата об игре">' +
        '<span class="outro__tag">Цитата · об игре</span>' +
        '<blockquote>Ощущение, будто вспоминаешь не собственное прошлое, а чей-то сон о нём.</blockquote>' +
        '<cite>ixbt.games — рецензия на игру</cite>' +
      '</section>';

    return mast + wall + shelf + about + route + helpSection + look + outro;
  };

  /* ------------------------------------------------------------------------
     БЫСТРЫЙ СТАРТ
     ------------------------------------------------------------------------ */
  MBF.PAGES.start = function () {
    var html = U.pageHead("01", "быстрый старт",
      "Сначала <em>это</em>, потом церковь",
      "Всё, что стоит знать до первого шага: сколько игра длится, в каком порядке идти, что легко пропустить и как не потерять сохранение.",
      [U.chip("~3 ч первое прохождение"), U.chip("6+ ч на 100%", "chip--amber"), U.chip("3 концовки"), U.chip("18 достижений")]);

    var inner =
      '<div class="content">' +
        '<section class="section" id="s-about" data-toc="Что это за игра">' +
          '<h2><span class="idx">01</span>Что это за игра</h2>' +
          '<p><strong>My Beautiful Faraway, Please Don\'t Be Cruel to Me</strong> — приключение от первого лица с медленным исследованием, разговорами и головоломками. Вы идёте по цепочке мест: церковь → город и квартиры → лес с Феей → бар → вокзал → сон с парящими панельными домами → замок. В замке история разветвляется на три финала, и один из маршрутов (A) уводит в отдельную локацию с часами, а два других (B и C) — в больницу, на кладбище и к двери с цепями.</p>' +
          '<p>Тон игры — тихий и печальный. Здесь говорят о хрупкости существования, сожалениях и необходимости отпустить. Прямых ответов на вопрос «что происходит на самом деле» игра не даёт: сон, смерть, последний путь или примирение с прошлым — каждый читает по-своему. Если вам тяжело от медленного темпа и редких головоломок «на догадку» — этот справочник как раз для вас.</p>' +
          '<div class="grid grid--3">' +
            '<div class="panel panel--tight"><div class="side__title">Темп</div><p class="mini">Неспешный. Основное время занимает ходьба, осмотр и разговоры; паркур простой, но требует внимания.</p></div>' +
            '<div class="panel panel--tight"><div class="side__title">Сложность</div><p class="mini">Низкая, кроме двух мест: телевизор Спорящей пары и рычаги в домике у входа. Для них есть отдельные карточки.</p></div>' +
            '<div class="panel panel--tight"><div class="side__title">Хоррор</div><p class="mini">Почти нет. Один момент с «подглядывающим» мужем за дверью — внезапный, но не страшный. В остальном — меланхолия.</p></div>' +
          '</div>' +
          '<div class="note note--lore"><b class="note__label">Откуда название</b><p>Название игры — <span lang="en">My Beautiful Faraway, Please Don\'t Be Cruel to Me</span> — калька с первой строки песни «Прекрасное далёко»: «Прекрасное далёко, не будь ко мне жестоко». В песне это обращение к светлому будущему; у arch1t3ct «далёко» оказывается местом, куда герой не торопится, а «жестокость» — не угроза извне, а необходимость отпустить.</p></div>' +
        '</section>' +

        '<section class="section" id="s-order" data-toc="Порядок прохождения">' +
          '<h2><span class="idx">02</span>Порядок прохождения и 100%</h2>' +
          '<p>Ключевая особенность: <strong>концовки A и B/C несовместимы в одном прохождении</strong>. В замке вы выбираете одну ветку. B и C при этом прекрасно уживаются на одном сохранении: после концовки B вы возвращаетесь к сохранению и добираете C. Поэтому оптимальный план такой:</p>' +
          '<ol class="steps">' +
            '<li><strong>Пролог и глава I.</strong> Церковь, город, квартиры, болото, лес, бар, вокзал. По пути возьмите оба первых пера, пульт на болоте и не забудьте про записки. <a href="#/walkthrough/c1">Глава I →</a></li>' +
            '<li><strong>Глава II до финального выбора.</strong> Крыши, диск, пила, замок, сейф, четыре механизма. Соберите перья 3–5. Перед разговором с Девой под деревом <strong>сделайте копию сохранения</strong>. <a href="#/walkthrough/c2">Глава II →</a></li>' +
            '<li><strong>Сначала маршруты B и C.</strong> Ответьте «Я хочу найти ответы». Больница, паркур, книги, двери пустоты, домик с рычагами, шесть воспоминаний, колыбельная. Концовка B — гроб на кладбище. После неё загрузите сохранение (не начинайте новую игру!) и получите концовку C у двери с цепями. <a href="#/walkthrough/c3bc">Маршрут B/C →</a></li>' +
            '<li><strong>Затем маршрут A.</strong> Загрузите копию сохранения до развилки и ответьте «Я готов идти дальше». Три загадки с часами, прожекторы, три ключа, сиреневый переключатель — концовка A. <a href="#/walkthrough/c3a">Маршрут A →</a></li>' +
            '<li><strong>Добор коллекций.</strong> Если какое-то перо или воспоминание пропущено, на маршрутах B/C можно вернуться в старые локации. На маршруте A возврата в главы I–II уже нет. Сверьтесь с <a href="#/collectibles">чек-листом коллекций</a>.</li>' +
            '<li><strong>Проверьте достижения.</strong> После всех концовок, перьев и воспоминаний откроется «Архивариус». Отмечайте прогресс на странице <a href="#/achievements">достижений</a>.</li>' +
          '</ol>' +
          '<div class="note note--warn"><b class="note__label">Главное правило</b><p>После титров не начинайте новую игру, если хотите сохранить прогресс: выбирайте загрузку последнего сохранения. Для маршрута A нужна отдельная резервная копия сохранения, сделанная до финального выбора в замке, — иначе маршрут A придётся проходить новым прохождением.</p></div>' +
        '</section>' +

        '<section class="section" id="s-missable" data-toc="Что легко пропустить">' +
          '<h2><span class="idx">03</span>Что легко пропустить</h2>' +
          '<div class="grid grid--2">' +
            '<div class="panel panel--tight"><h4>Пять перьев</h4><p class="mini">Два в главе I (лес и болото) и три в главе II (крыши, мини-лабиринт, замок). На маршруте A они уже недоступны. <a href="#/collectibles?to=feathers">Где искать →</a></p></div>' +
            '<div class="panel panel--tight"><h4>Шесть воспоминаний</h4><p class="mini">Три из них требуют вернуться в локации главы I (болото, квартиры, бар) уже после начала главы II. Без них не будет ни «Очищения», ни концовок B и C. <a href="#/collectibles?to=memories">Список →</a></p></div>' +
            '<div class="panel panel--tight"><h4>Пульт от телевизора</h4><p class="mini">Лежит на качелях на болоте. Без него не получится починить телевизор Спорящей пары и получить билет на поезд. <a href="#/puzzles?p=p-tv">Загадка с ТВ →</a></p></div>' +
            '<div class="panel panel--tight"><h4>Обе половины колыбельной</h4><p class="mini">Одна — на кладбище за деревом с телефоном, вторая — в больнице на первом этаже у левой двери. Без них не получится финальное воспоминание «Любовь».</p></div>' +
            '<div class="panel panel--tight"><h4>Диалоги Девы</h4><p class="mini">Все реплики Девы нужно выслушивать до конца: иначе на кладбище не зазвонит телефон, а в больнице не появится последнее воспоминание.</p></div>' +
            '<div class="panel panel--tight"><h4>Записки и книги</h4><p class="mini">Они автоматически попадают в журнал и содержат все подсказки: от вентилей до высоты теней. Полный список — в <a href="#/archive">архиве</a>.</p></div>' +
          '</div>' +
        '</section>' +

        '<section class="section" id="s-problems" data-toc="Технические советы">' +
          '<h2><span class="idx">04</span>Технические советы</h2>' +
          '<div class="note note--warn"><b class="note__label">Если небо чёрное или текстуры «плывут»</b><p>В Steam откройте свойства игры → «Параметры запуска» и добавьте <code>--rendering-method gl_compatibility</code>. Этот параметр переключает рендер на совместимый режим и лечит чёрное небо, разрывы и часть проблем с загрузкой.</p></div>' +
          '<ul class="checklist">' +
            '<li><strong>Платформы и управление:</strong> Windows, macOS и Linux; полная поддержка геймпада, облачные сохранения Steam.</li>' +
            '<li><strong>Язык:</strong> русский поддерживается — интерфейс и субтитры можно включить в настройках.</li>' +
            '<li><strong>Сохранения:</strong> если боитесь потерять прогресс, копируйте папку сохранений вручную перед финальным выбором в замке.</li>' +
            '<li><strong>Если загадка «не срабатывает»:</strong> подойдите к радио/двери/рычагу ещё раз, проверьте, что все диалоги выслушаны до конца, а предметы взяты (журнал подскажет).</li>' +
            '<li><strong>Цена и системные требования</strong> могли измениться после выхода — актуальные указаны в <a href="https://store.steampowered.com/app/4516190/My_Beautiful_Faraway_Please_Dont_Be_Cruel_To_Me/" target="_blank" rel="noopener noreferrer">Steam</a>.</li>' +
          '</ul>' +
        '</section>' +

        '<section class="section" id="s-tips" data-toc="Полезные привычки">' +
          '<h2><span class="idx">05</span>Полезные привычки</h2>' +
          '<ul class="checklist checklist--ok">' +
            '<li><strong>Смотрите на скамейки.</strong> Перья, записки и важные предметы почти всегда лежат на скамейках, столах и в укромных углах.</li>' +
            '<li><strong>Читайте журнал.</strong> Записки и ноты попадают туда автоматически; многие загадки решаются по ним, а не по памяти.</li>' +
            '<li><strong>Делайте скриншоты подсказок.</strong> Цвета, символы на телевизорах, тени книг и положения переключателей — всё это проще сверить, чем запоминать.</li>' +
            '<li><strong>Говорите со всеми до конца.</strong> Особенно с Девой, Феей и Механиком: некоторые события запускаются только после полного диалога.</li>' +
            '<li><strong>Не бойтесь возвращаться.</strong> В главе II открываются возвраты в болото, квартиры и бар — именно там дозакрываются воспоминания.</li>' +
            '<li><strong>Пользуйтесь спойлерами с умом.</strong> В шапке сайта есть переключатель «Спойлеры», а в карточках головоломок ответы скрыты до нажатия.</li>' +
          '</ul>' +
        '</section>' +
      '</div>' + U.pager("start");

    return html + U.layout(inner);
  };
})();

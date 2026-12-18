const $ = (s) => document.querySelector(s),
  view = $("#view"),
  esc = (x) =>
    String(x ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;"),
  join = (a, f) => a.map(f).join(""),
  link = (url, t) =>
    '<a target="_blank" rel="noopener" href="' +
    esc(url) +
    '">' +
    esc(t) +
    "</a>",
  go = (k, t, style = "") =>
    '<a class="btn ' + style + '" href="#' + k + '">' + t + "</a>",
  box = (t, b) => "<details><summary>" + t + "</summary>" + b + "</details>",
  check = (k, t) =>
    '<label><input type="checkbox" data-check="' + k + '"> ' + t + "</label>",
  btn = (t, f, cls = "") =>
    '<button class="' + cls + '" onclick="' + f + '">' + t + "</button>";
const { rows, mods, kz } = db,
  letters = Object.keys(mods),
  names = [
    "Планирование",
    "Самолёт с ДВС",
    "Самолёт с ЭД",
    "Мультироторный БВС",
    "Обслуживание и ремонт",
    "Обработка ДЗЗ",
  ],
  mins = [150, 150, 90, 60, 90, 150],
  cuts = [559, 607, 652, 695, 733, 743, 755],
  excerpt = (a, b) =>
    join(kz.slice(a - 559, b - 558), (s) =>
      s.trim() ? "<p>" + esc(s) + "</p>" : "",
    ),
  excel = "sources/05-Критерии-оценки.xlsx",
  doc = "sources/04-Конкурсное-задание.docx";
const nav = {
  home: "Подготовка",
  diag: "Диагностика",
  modules: "Модули А–Е",
  rules: "Правила и СТОП",
  docs: "Документы",
  ...(token
    ? {
        library: "Библиотека",
        trial: "Соревнование",
        reports: "Мои работы",
        attempt: "Текущая работа",
      }
    : {}),
  ...(window.sky ? { sky: "Небосвод" } : {}),
  ...(window.radio ? { radio: "Радиообмен" } : {}),
  ...(window.lab ? { lab: "Metashape", geo: "Геодезия" } : {}),
  equip: "БВС и Planner",
  maint: "Техобслуживание",
  matrix: "Матрица оценки",
  exam: "Пробный экзамен",
  review: "Разбор ошибок",
  coach: "С инструктором",
  sources: "Источники",
};
let state = { results: {}, marks: {}, checks: {}, fields: {}, history: [] },
  page,
  param;
try {
  Object.assign(state, JSON.parse(localStorage.getItem("greg-aviation-pages-v1")));
} catch {}
function save() {
  sync();
  try {
    localStorage.setItem("greg-aviation-pages-v1", JSON.stringify(state));
  } catch {
    $("footer").innerText =
      "Хранилище недоступно. Прогресс только до закрытия страницы.";
  }
}
const Q = questions.concat(
    (window.eqQuestions || []).map(([m, ...rest]) => [
      m == "Д" && !/Lite/i.test(rest[0]) ? "maint" : "equip",
      ...rest,
    ]),
    more,
  ),
  ids = Q.map((q, i) => i),
  wrong = () => ids.filter((i) => state.results[i] === false),
  right = () => ids.filter((i) => state.results[i] === true),
  diag = [
    0,
    1,
    2,
    3,
    4,
    5,
    6,
    7,
    8,
    9,
    ...ids.filter((i) => /lite|лайт/i.test(Q[i][1])).slice(0, 2),
  ];
function tick() {
  if ($("#mockbar")) $("#mockbar").innerText = mockBanner();
  let left = Math.ceil(
    (Date.parse("2026-12-21T08:00:00+03:00") - Date.now()) / 60000,
  );
  $("#time").textContent =
    left > 0
      ? "До 21 декабря, 08:00 МСК ≈ " +
        Math.floor(left / 60) +
        " ч " +
        (left % 60) +
        " мин"
      : "Ориентир 21 декабря наступил";
  let c = $("#clock");
  if (c) {
    let sec = Math.max(0, Math.ceil((+c.dataset.until - Date.now()) / 1000));
    c.innerText = sec
      ? Math.floor(sec / 60) +
        " мин " +
        String(sec % 60).padStart(2, "0") +
        " с"
      : "Время вышло · дальнейшая работа вне зачёта";
  }
}
setInterval(tick, 1000);
const clock = (t) => '<strong id="clock" data-until="' + t + '"></strong>',
  sum = (a) =>
    (a.reduce((s, x) => s + Math.round(x.v * 100), 0) / 100).toLocaleString(
      "ru",
    );
function topic(x) {
  return x.t === "С" && x.m !== "Е"
    ? "radio"
    : x.m === "А" && x.n >= 48
      ? "docs"
      : x.m === "Д"
        ? "maint"
        : x.m === "Е"
          ? "lab"
          : x.k === "Г1" || x.k === "В1"
            ? "geo"
            : "equip";
}
function modules() {
  return (
    '<div class="grid">' +
    join(
      letters,
      (m, i) =>
        '<a class="tile" href="#modules/' +
        m +
        '"><div class="line"><b>' +
        m +
        "　" +
        names[i] +
        "</b><span>" +
        mods[m][1] +
        " б.</span></div><p>" +
        mins[i] +
        " мин · " +
        (i === 1 ? "вариативный" : "инвариант") +
        "</p><small>Проверено по чек-листу " +
        rows.filter((x) => x.m === m && state.marks[x.n] == 2).length +
        " из " +
        rows.filter((x) => x.m === m).length +
        "　→</small></a>",
    ) +
    "</div>"
  );
}
function modulePage(m) {
  let i = letters.indexOf(m);
  return (
    go("modules", "← Все модули") +
    "<h2>" +
    m +
    " · " +
    mods[m][0] +
    "</h2><p>КЗ §1.5.2 · " +
    mins[i] +
    " мин · " +
    mods[m][1] +
    " баллов. Только разбор на бумаге. Никаких реальных отправок, запусков или ремонта.</p>" +
    join(
      [...new Set(rows.filter((x) => x.m === m).map(topic))].filter(
        (t) => nav[t],
      ),
      (t) => go(t, nav[t]),
    ) +
    go("matrix/" + m, "Критерии") +
    box(
      "Оригинал задания · читать как условия конкурса",
      excerpt(cuts[i], cuts[i + 1] - 1),
    ) +
    "<h2>Проверка по этапам</h2>" +
    join([...new Set(rows.filter((x) => x.m === m).map((x) => x.k))], (k) => {
      let set = rows.filter((x) => x.k === k);
      return box(
        k + " · " + set[0].title + " · " + sum(set) + " б.",
        join(set, criterion),
      );
    })
  );
}
function criterion(x) {
  let t = topic(x),
    expert =
      "БВГД".includes(x.m) ||
      x.t === "С" ||
      [54, 55, 69, 70, 88, 90].includes(x.n),
    status = state.marks[x.n] || 0;
  return (
    '<details><summary><span class="tag">' +
    x.k +
    " / " +
    x.n +
    " · " +
    (x.t || "?") +
    " · " +
    x.v +
    " б.</span>　" +
    esc(x.d) +
    "</summary><small>Лист «Критерии оценки» · " +
    x.title +
    " · профзадача " +
    x.h +
    "</small>" +
    exercise(x) +
    "<p>Методика Excel · " +
    esc(
      x.f ||
        (x.scale.length
          ? "судейская шкала"
          : "отдельное описание отсутствует, сверяй формулировку аспекта и приложение 4"),
    ) +
    " " +
    esc(x.g) +
    "</p>" +
    join(
      x.scale,
      ([n, l, s]) => "<p>" + n + " · <b>" + l + "</b> " + esc(s) + "</p>",
    ) +
    "<p>Практика · " +
    (expert
      ? "проговори этап и предъяви доказательство инструктору"
      : "воспроизведи результат без подсказки и сверь с условием") +
    ". Потенциальный риск до " +
    x.v +
    " б. " +
    (nav[t] ? go(t, nav[t]) : go("modules/" + x.m, "Задание")) +
    '</p><select aria-label="Самооценка ' +
    x.n +
    '" onchange="state.marks[' +
    x.n +
    ']=+this.value;save()">' +
    join(
      ["Не проверено", "Есть ошибка", "Проверено на практике"],
      (a, i) =>
        '<option value="' +
        i +
        '" ' +
        (i === status ? "selected" : "") +
        ">" +
        a +
        "</option>",
    ) +
    "</select></details>"
  );
}
function filter() {
  let a = rows.filter(
    (x) =>
      (!$("#mod").value || x.m === $("#mod").value) &&
      (!$("#un").checked || state.marks[x.n] !== 2) &&
      [x.n, x.d, x.f, x.title, x.k, x.t]
        .join(" ")
        .toLowerCase()
        .includes($("#find").value.toLowerCase()),
  );
  $("#list").innerHTML =
    "<p>" + a.length + " аспектов · " + sum(a) + " б.</p>" + join(a, criterion);
}
function matrix() {
  return (
    box("Радиообмен и второй язык", radioScore()) +
    "<p>364 аспекта · 100 баллов · " +
    link(excel, "Оригинал Excel") +
    "</p>" +
    box(
      "Как читать матрицу и шкалы",
      "<p>Лист «Критерии оценки», столбцы A–I. Код модуля и номер подкритерия объединены для поиска. После черты — строка Excel. И — 358 измеримых, обычно максимум или ноль, при заданных градациях см. методику. С — 5 судейских с уровнями 0–3. У ORGN/ в строке 84 тип пуст, вес 0,2 учтён. Сумма сверена с I433. Руководство § «Схема оценки» рекомендует иную численность аспектов и указывает предел 200, здесь сохранён весь Excel.</p>" +
        join(db.skills, ([a, b]) => "<p>" + a + " " + (b || "") + "</p>"),
    ) +
    '<select id="mod" onchange="filter()" aria-label="Модуль"><option value="">Все модули</option>' +
    join(
      letters,
      (m) =>
        "<option " + (param === m ? "selected" : "") + ">" + m + "</option>",
    ) +
    '</select><input id="find" placeholder="Поиск по номеру, названию, методике" oninput="filter()"><label><input id="un" type="checkbox" onchange="filter()"> Без практического подтверждения</label><div id="list"></div>'
  );
}
function startQuiz(type) {
  let a =
    type === "diag"
      ? diag
      : type === "review"
        ? wrong()
        : type === "exam"
          ? integrated()
          : ids.filter((i) => Q[i][0] === type);
  if (!a.length) return;
  if (
    state.quiz &&
    state.quiz.p < state.quiz.a.length &&
    !confirm(
      "Заменить текущую попытку новой? Отвеченные вопросы сохранятся в статистике.",
    )
  )
    return;
  state.quiz = {
    a,
    type,
    p: 0,
    count: 0,
    until: Date.now() + a.length * 45000,
  };
  save();
  location.hash = "quiz";
  render();
}
function priority() {
  return ids.slice().sort((i, j) => rank(j) - rank(i));
}
function rank(i) {
  return (
    (state.results[i] === false ? 100 : state.results[i] ? 0 : 50) +
    ({ rules: 10, docs: 9, radio: 8, geo: 7, lab: 6 }[Q[i][0]] || 3)
  );
}
function quiz() {
  let s = state.quiz;
  if (!s) return go("diag", "К диагностике");
  let i = s.a[s.p],
    q = Q[i];
  if (!q) {
    return (
      "<article><h2>Верно " +
      s.count +
      " из " +
      s.a.length +
      "</h2><p>Учебная попытка · " +
      (s.late ? "с превышением времени" : "в пределах времени") +
      "</p>" +
      go("review", "Разбор") +
      go("home", "Дальше", "primary") +
      scorecard(s) +
      "</article>"
    );
  }
  let choices = s.order || [0, 1, 2];
  if (!s.order) {
    for (let j = choices.length - 1; j; j--) {
      let k = Math.floor(Math.random() * (j + 1));
      [choices[j], choices[k]] = [choices[k], choices[j]];
    }
    s.order = choices;
    save();
  }
  let done = s.pick != null;
  return (
    '<article><div class="line">Вопрос ' +
    (s.p + 1) +
    " / " +
    s.a.length +
    clock(s.until) +
    '</div><progress value="' +
    s.p +
    '" max="' +
    s.a.length +
    '"></progress><h2>' +
    q[1] +
    "</h2>" +
    (q[5] != null ? listen(q[5]) : "") +
    join(
      choices,
      (j) =>
        '<button class="ans ' +
        (done ? (j === 0 ? "ok" : s.pick === j ? "bad" : "") : "") +
        '" ' +
        (done ? "disabled" : "") +
        ' onclick="answer(' +
        j +
        ')">' +
        esc(q[2][j]) +
        "</button>",
    ) +
    (done
      ? "<p><b>" +
        (s.pick === 0 ? "Верно" : "Ответ — " + esc(q[2][0])) +
        "</b></p><p>" +
        q[3] +
        "</p>" +
        (/^(https|sources|practice)/.test(q[4])
          ? link(q[4], "Источник")
          : link(q[4].startsWith("Excel") ? excel : doc, q[4])) +
        "<br>" +
        btn("Дальше →", "advance()", "primary")
      : "") +
    "</article>"
  );
}
function answer(j) {
  let s = state.quiz;
  if (s.pick != null) return;
  s.pick = j;
  (s.answers ??= {})[s.a[s.p]] = j;
  state.results[s.a[s.p]] = j === 0;
  if (j === 0) s.count++;
  s.late = !!s.late || Date.now() > s.until;
  save();
  render();
}
function advance() {
  let s = state.quiz;
  s.p++;
  delete s.pick;
  delete s.order;
  if (s.p === s.a.length)
    state.history.push({ ...s, date: new Date().toLocaleString("ru") });
  save();
  render();
}
function launch(t, label = "Начать тренировку") {
  return btn(label, "startQuiz('" + t + "')", "primary");
}
const rules =
  "<article><h2>Две остановки в каждом из Б, В, Г</h2><p><b>Первая</b> · в Б после заправки, В после карты ГНСС, Г после карты автопилота. До питания и даже до запроса подключения АКБ.</p><p><b>Вторая</b> · после осмотров готовности, до доклада о начале ИВП. Запрос запуска или включение двигателей уже могут означать пропуск.</p><p>Остановись, подними руку, объяви «СТОП», убедись, что эксперты заметили. Время останавливают эксперты. Выходи по команде без носителей и оборудования. При пропуске обнуляются соответствующие подкритерии до точки. Точный состав уточни до старта.</p><small>По КЗ §1.5.2, §2 · действия с техникой только с инструктором.</small></article>" +
  box("Сдача, фиксация и помощь экспертов", excerpt(782, 803)) +
  box("Форма и запреты", excerpt(804, 813)) +
  box("Оригинал §2 · РП, СТОП, погода и выдача данных", excerpt(755, 782));
function docs() {
  return (
    "<article><h2>С чего начать</h2><p>Сначала определи территорию и местный бланк заявления (3,1). В представлении сверь режим, дни, ограничения и ответственных (3). В FPL проверь совпадение района, времени и высот с исходными данными (3,8).</p><p>Учебная работа только локально. Excel 54, 69, 88 проверяет файлы в папке «на отправку». Решение принимают эксперты. Уточни вложенность папки.</p>" +
    btn(
      "К пяти бланкам",
      "document.getElementById(&quot;f0&quot;).scrollIntoView()",
      "primary",
    ) +
    btn("Проверить теорию", "startQuiz('docs')") +
    "</article>" +
    (window.law || "") +
    (window.forms ? formUI() : "") +
    join(["А5", "А6", "А7"], (k) =>
      box(
        k + " · " + rows.find((x) => x.k === k).title,
        join(
          rows.filter((x) => x.k === k),
          criterion,
        ),
      ),
    )
  );
}
function home() {
  let next = nextBlock();
  return (
    '<section class="hero"><svg viewBox="0 0 400 240" aria-hidden="true"><defs><pattern id="g" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#3b4149"/></pattern></defs><rect width="400" height="240" fill="url(#g)"/><g fill="none" stroke="#565b61"><circle cx="200" cy="120" r="95"/><circle cx="200" cy="120" r="65" stroke-dasharray="4 5"/><path d="M0 120H400M200 0V240"/></g><g transform="rotate(24 200 120)" stroke="#ff9b61" fill="#513b30"><path d="M200 44L375 142L364 162L225 123L211 150H189L175 123L36 162L25 142Z"/><path d="M200 44L184 94L190 145H210L216 94Z M35 147L168 98L176 120 M365 147L232 98L224 120 M160 155H240" fill="#25272a"/><path d="M49 129L64 153M351 129L336 153" stroke-width="7"/></g></svg><div><small>Следующий шаг</small><h2>' +
    nav[next] +
    "</h2><p>" +
    (next === "diag"
      ? "Проверь документы, точки СТОП и технику за " +
        Math.ceil(diag.length * 0.75) +
        " минут."
      : "По результатам ответов и приоритетам подготовки.") +
    "</p>" +
    go(next, "Перейти →", "primary") +
    '</div></section><article><div class="line"><strong>' +
    right().length +
    " из " +
    Q.length +
    ' верно</strong><a href="#review">Ошибки · ' +
    wrong().length +
    "</a><span>Попытки · " +
    state.history.length +
    '</span></div><progress value="' +
    right().length +
    '" max="' +
    Q.length +
    '"></progress><small>Последние ответы · не прогноз баллов. ' +
    [...new Set(wrong().map((i) => nav[Q[i][0]]))].join(", ") +
    "</small>" +
    (service ? practicalSummary() : savedPractice()) +
    "</article>" +
    (window.plan ? plan() : "") +
    "<h2>Модули чемпионата</h2>" +
    modules()
  );
}
function sources() {
  return (
    "<article>Татарстан · региональные изменения, ИЛ, приложения 2 и 3 не подтверждены. ФИРПО требует вход для загрузки. КЗ и Excel из переданных файлов, приложения 1, 4–12 из локального архива 08 с руководством 2027, ТЗ без отдельного года. Радиопример 2024 только для сравнения. Предыдущая спецификация отдельно не найдена.</article>" +
    join(db.files, (f) => "<p>" + link(f, f.split("/").pop()) + "</p>") +
    box(
      "ФИРПО · комплект 2027",
      link("https://esim.firpo.ru/d/r/2027", "Каталог") +
        join(db.links, ([u, t]) => "<p>" + link(u, t) + "</p>"),
    ) +
    unresolved() +
    extraSources()
  );
}
function render() {
  [page, param] = decodeURIComponent(location.hash.slice(1)).split("/");
  if (!Object.hasOwn(nav, page) && page !== "quiz") page = "home";
  if (service && state.work?.mock) page = "attempt";
  const locked = service && state.work?.mock;

  $("nav").innerHTML = join(
    Object.entries(nav).filter(([k]) =>
      locked ? k === "attempt" : k !== "attempt" || state.work,
    ),
    ([k, t]) =>
      '<a class="' +
      (page === k ? "active " : "") +
      (["rules", "matrix", "coach"].includes(k) ? " sep" : "") +
      '" href="#' +
      k +
      '">' +
      t +
      "</a>",
  );
  let s = state.quiz;
  let pages = {
    home: () =>
      (service
        ? go("docs", "Практикум", "primary") +
          go("library", "Оригиналы") +
          go("reports", "Мои работы")
        : "<p>Для Word, Finder и проверки файлов открой GREG AVIATION.command в папке проекта.</p>") +
      controls() +
      home(),
    quiz,
    matrix,
    docs: () => (service ? taskPage("A", docs) : docs()),
    library,
    trial: () =>
      taskPage(Object.keys(workTasks).includes(param) ? param : "A", docs),
    reports,
    attempt: live,
    radio: radioPage,
    lab: () =>
      service ? taskPage("E", () => launch("lab") + lab) : launch("lab") + lab,
    geo: () => launch("geo") + geo,
    modules: () => (letters.includes(param) ? modulePage(param) : modules()),
    rules: () => launch("rules") + rules,
    diag: () =>
      "<article><h2>" +
      diag.length +
      " вопросов · 45 секунд на вопрос в среднем</h2><p>Без подсказок. Ответы разбираются сразу. Таймер общий, после лимита можно закончить с отметкой о превышении. Новая тренировка заменит незавершённую.</p>" +
      launch("diag", "Начать диагностику") +
      "</article>",
    review: () =>
      join(
        pendingForms(),
        ([f, i]) =>
          "<p>" +
          go("docs", f.title) +
          " · " +
          state.fields["score" + i] +
          "</p>",
      ) +
      (wrong().length
        ? launch("review", "Повторить ошибки")
        : "<p>Нет текущих ошибок в тестах.</p>") +
      join(wrong(), (i) =>
        box(
          Q[i][1],
          Q[i][2][0] +
            " · " +
            Q[i][3] +
            " " +
            link(
              /^(https|sources|practice)/.test(Q[i][4])
                ? Q[i][4]
                : Q[i][4].startsWith("Excel")
                  ? excel
                  : doc,
              "Источник",
            ) +
            " " +
            go(Q[i][0], "Повторить тему"),
        ),
      ) +
      join(state.history.slice().reverse(), (a) =>
        box(
          a.date +
            " · " +
            (nav[a.type] || a.type) +
            " · " +
            a.count +
            "/" +
            a.a.length +
            (a.late ? " · превышение времени" : ""),
          scorecard(a) || "Сохранён общий результат.",
        ),
      ) +
      practiceReview(),
    exam: () =>
      launch("exam", "24 вопроса · 18 мин") + (window.mock ? mock() : ""),
    coach: () =>
      window.coach + notes("coach") ||
      "Уточни региональный вариант Б, оба СТОП, порядок учебной сдачи документов и шкалу радиообмена.",
    sources,
    equip: () =>
      service
        ? taskPage("P", () => launch("equip") + equipment)
        : launch("equip") + equipment,
    maint: () =>
      service
        ? taskPage("D", () => launch("maint") + maintenance)
        : launch("maint") + maintenance,
  };
  compactNav();
  view.innerHTML =
    (state.mockEnd && page !== "exam"
      ? '<a class="btn" id="mockbar" href="#exam"></a>'
      : "") +
    "<h1>" +
    (page === "home" ? "План подготовки" : nav[page] || "Тренировка") +
    "</h1>" +
    (page !== "quiz" && s && s.p < s.a.length
      ? go("quiz", "Продолжить попытку →")
      : "") +
    (pages[page] ? pages[page]() : window[page] || "");
  if (locked) {
    $("nav").innerHTML = "<a href='#attempt'>Текущая работа</a>";
    view.querySelectorAll("a[href]").forEach((a) => a.remove());
  }
  if (service && !locked) {
    view.insertAdjacentHTML("beforeend", drillNotes());
    if (state.work && page !== "attempt")
      view.insertAdjacentHTML(
        "afterbegin",
        go("attempt", "Вернуться к работе →", "primary"),
      );
    if (page === "review")
      view.insertAdjacentHTML("afterbegin", go("reports", "Самопроверка работ"));
    if (page === "exam")
      view.insertAdjacentHTML(
        "afterbegin",
        go("trial", "Пробное соревнование", "primary"),
      );
    if (page === "radio")
      view.insertAdjacentHTML("beforeend", card(findAsset("радиообмена.docx")));
    if (page === "geo")
      view.insertAdjacentHTML(
        "afterbegin",
        folder("photo", "Снимки") +
          folder("dataset", "Проекты и измерения") +
          go("lab", "Практикум Е"),
      );
    if (page === "reports" || page === "attempt") {
      
      const w = page === "reports" ? state.runs?.[reportIndex()] : state.work;
      if (w?.report && $("#report"))
        $("#report").innerHTML = reportHTML(w.report);
    }
  }
  $("footer").innerHTML="Веб-версия · прогресс хранится в этом браузере. "+(locked?"":btn("Скачать прогресс","exportLearning()"));
  if (
    page === "library" ||
    page === "docs" ||
    page === "lab" ||
    page === "maint" ||
    page === "equip"
  )
    document.querySelectorAll(".record").forEach((el) => {
      if (el.parentElement.tagName === "ARTICLE") el.classList.add("subcard");
    });
  if (page === "matrix") filter();
  if (!locked && !["home", "quiz"].includes(page))
    view.insertAdjacentHTML("beforeend", legend());
  if (page === "exam") view.insertAdjacentHTML("beforeend", notes("exam"));
  document.querySelectorAll("[data-check]").forEach((el) => {
    el.checked = !!state.checks[el.dataset.check];
    el.onchange = () => {
      state.checks[el.dataset.check] = el.checked;
      save();
    };
  });
  tick();
  window.scrollTo(0, 0);
}
onhashchange = () => {
  if (!token || service) render();
};
boot();

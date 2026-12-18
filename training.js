function formUI() {
  return (
    "<h2>Заполнение по полям</h2><p>Учебные фрагменты. Регистр и лишние пробелы не учитываются. Используй формат карточки, кириллица и латиница различаются. Таймер стартует по кнопке.</p>" +
    join(
      forms,
      (f, i) =>
        '<article id="f' +
        i +
        '"><div class="line"><h3>' +
        f.title +
        "</h3><span>" +
        (state.fields["score" + i] || f.minutes + " мин") +
        "</span></div><p>" +
        f.scenario +
        "</p>" +
        btn("Открыть бланк", "startForm(" + i + ")") +
        '<div class="blank"></div></article>',
    )
  );
}
function startForm(i, reset = false) {
  let f = forms[i],
    id = "f" + i,
    area = $("#" + id + " .blank");
  if ($("#clock")) $("#clock").remove();
  if (reset) {
    f.fields.forEach((_, j) => delete state.fields[id + "-" + j]);
    delete state.fields["score" + i];
    delete state.fields["timer" + i];
    $("#" + id + " span").innerText = f.minutes + " мин";
  }
  let end = (state.fields["timer" + i] ??= Date.now() + 60000 * f.minutes);
  save();
  area.innerHTML =
    clock(end) +
    join(f.fields, ([label], j) => {
      let key = id + "-" + j;
      return (
        "<label>" +
        esc(label) +
        '<input autocomplete="off" data-key="' +
        key +
        '" value="' +
        esc(state.fields[key]) +
        '" oninput="state.fields[this.dataset.key]=this.value;save();this.nextSibling.textContent=\'\'"><small></small></label>'
      );
    }) +
    btn("Проверить поля", "gradeForm(" + i + ")", "primary") +
    btn("Чистый бланк", "startForm(" + i + ",true)") +
    "<p>" +
    link(f.source, "Источник разбора") +
    "</p>";
  tick();
}
function gradeForm(i) {
  let score = 0,
    norm = (x) => x.trim().replace(/\s+/g, " ").toUpperCase(),
    f = forms[i];
  document.querySelectorAll("#f" + i + " input").forEach((el, j) => {
    let [, expected, why] = f.fields[j],
      ok = norm(el.value) === norm(expected);
    score += +ok;
    el.nextSibling.className = ok ? "ok" : "bad";
    el.nextSibling.innerText =
      (ok ? "Верно. " : "Ключ — " + expected + ". ") + why;
  });
  let result =
    score +
    " / " +
    f.fields.length +
    (Date.now() > state.fields["timer" + i] ? " · вне времени" : " · в срок");
  state.fields["score" + i] = result;
  $("#f" + i + " span").innerText = result;
  save();
  $("#f" + i).scrollIntoView();
}
function plan() {
  let slot = state.slot || "",
    d = slot.slice(8, 10),
    target =
      priority()
        .filter((i) => !state.results[i])
        .map((i) => nav[Q[i][0]])
        .find(Boolean) || "Практический прогон";
  return (
    "<h2>18–20 декабря</h2><article><p>Ближайший блок по ответам — <b>" +
    target +
    '</b>. Работай по 45 минут с перерывами 10–15 минут. Пропущенные блоки сокращай за счёт уже проверенных тем. Сон 22:30–07:00, перед стартом сдвинь подъём под дорогу. 08:00 МСК — расчётный ориентир, уточни время регистрации.</p><label>Занятие с инструктором · МСК<input type="datetime-local" min="2026-12-18T00:00" max="2026-12-20T23:59" value="' +
    esc(slot) +
    '" onchange="state.slot=this.value;save();render()"></label>' +
    join(
      [
        [
          "18",
          "Диагностика, СТОП и выгрузка файлов. 2 блока на А5–А7, затем 30 мин радио и 20 мин исправлений.",
        ],
        [
          "19",
          "09:00 документы без подсказок, 10:30 Planner и проверка имён. 13:00–15:30 полигон Е. 16:00 ведомости, 17:00 репетиция Б–Г без техники, 19:00 слабые темы.",
        ],
        [
          "20",
          "09:00 комплексная проба 150 мин. После обеда 2 блока на ошибки, 16:00 повтор А и радио. 18:00 контроль сдачи и сбор формы. Закончить к 20:00.",
        ],
      ],
      ([day, t]) =>
        "<p><b>" +
        day +
        " декабря</b> · " +
        (d === day
          ? "<strong>" +
            slot.slice(11) +
            " — инструктор, резерв 90 мин.</strong> Сначала оборудование, точки остановки и РП. Сдвинь пересекающееся занятие на ближайшее свободное окно, замени самостоятельный повтор. "
          : "") +
        t +
        "</p>",
    ) +
    go("coach", "На занятие") +
    go("exam", "К пробе") +
    "</article>"
  );
}
window.coach =
  "<article><h2>90 минут с инструктором</h2><p>Учебный план. Действия с оборудованием, ремонт и связь только под контролем специалиста по действующим РЛЭ и инструкции площадки.</p>" +
  [
    "0–10 мин · Уточнить время регистрации, вариант Б в Татарстане, состав ИЛ, роль 101-Lite и выдачу СИЗ. Получить инструктаж по ОТ.",
    "10–30 · Показать без запуска границы обеих точек Б, В, Г. Какие номера подкритериев снимаются при пропуске? Какая помощь разрешена после Д−2?",
    "30–45 · РП играет эксперта. Запросить образец 2027, позывные, порядок докладов и оценку дикции. Как переводят уровень 2 в долю балла, какой язык считается международным?",
    "45–60 · Указать узлы 101-Lite на учебном образце, проверить по РЛЭ с наставником. Отдельно разобрать отличия 701, 201 и 401 и безопасное прекращение работы.",
    "60–70 · Где брать бланк и имитацию ответа органа? Допустим ли FPL, какой путь сдачи и способ подтверждения без реальной отправки?",
    "70–80 · Сверить зону, высоты, роль базы, точности и единицы Е390/420, контрольные точки, формат горизонталей, путь PDF и имя Г273.",
    "80–90 · Ведомости 11–12, куда вписать налёт, чем фотографировать и как распечатать. Получить одну конкретную правку по каждому слабому модулю.",
  ]
    .map(
      (t, i) =>
        '<label><input type="checkbox" data-check="coach' +
        i +
        '"> ' +
        t +
        "</label>",
    )
    .join("") +
  "<p>Основа — КЗ §1.5.2 и §2, лист «Критерии оценки», приложения 4–12. Это вопросы, не утверждённые решения.</p></article>";
function mock() {
  let a = [
    [
      "А",
      35,
      "За 25 минут заполни три черновика из практикума А5–А7. Затем назови 3 комплекта метео, KML и ПЗ. Проверь папку, сравни время UTC и высоты.",
    ],
    [
      "Б",
      15,
      "На бумаге отметь обе остановки, разыграй диалог с РП, перечисли результаты АФС, привязку и паспорт. Никаких запусков.",
    ],
    [
      "В",
      15,
      "Проговори роль базы, два СТОП, структуру Photo и GNSS_log. Отдельно отметь наблюдения базы.",
    ],
    [
      "Г",
      10,
      "Запиши имя проекта с оговоркой о конфликте, зону, формат координат, две паузы и путь данных.",
    ],
    [
      "Д",
      20,
      "По вымышленному дефекту из раздела ТО составь записи 11 и 12, не утверждая фактический ремонт. Проверь фото, заключение и налёт.",
    ],
    [
      "Е",
      55,
      "На копии Start.psx расставь маркеры, проверь независимые ошибки, создай поверхность, орто, модель и отчёт. Отметь, что осталось недоступным.",
    ],
  ];
  return (
    "<article><h2>Сокращённая проба · 150 минут</h2><p>Полное КЗ занимает 11 ч 30 мин за три дня. Здесь настольная репетиция с проектом Е. Не передавай файлы, не используй аппаратуру. Время общее, этапы отсчитывай по остатку. После каждого сравни результат с указанными строками, отметь ошибки в матрице.</p>" +
    (state.mockEnd
      ? clock(state.mockEnd) + " " + btn("Завершить", "finishMock()")
      : btn(
          "Запустить 150 минут",
          "state.mockEnd=Date.now()+9000000;save();render()",
          "primary",
        )) +
    join(
      a,
      ([m, time, t], i) =>
        check("mock" + m, m + " · " + time + " мин · " + t) +
        " " +
        go(
          "matrix/" + m,
          "Excel " +
            mods[m][2] +
            "–" +
            (i === 5 ? 432 : mods[letters[i + 1]][2] - 1),
        ),
    ) +
    link("practice/A5-A7.txt", "Листы А5–А7") +
    " · " +
    link("practice/README.txt", "Как открыть Start.psx") +
    "</article>" +
    box(
      "Перед выходом · по КЗ §2",
      join(
        [
          "Сверить место, время и форму с организатором.",
          "Оставить записи, шаблоны, личные устройства и носители за площадкой.",
          "Уточнить Д−2, СИЗ, разрешённые сайты, выдачу исходников и носителей.",
          "Мысленно повторить два СТОП, дождаться экспертов, выход без оборудования.",
          "Перед окончанием проверить имена, путь, открытие файлов, сохранение и закрытие программ.",
        ],
        (t, i) => check("final" + i, t),
      ),
    )
  );
}
function finishMock() {
  state.lastMock = Date.now();
  state.mockEnd = 0;
  save();
  location.hash = "review";
}
function extraSources() {
  let d = document.createElement("div");
  d.innerHTML = equipment + maintenance + lab + geo;
  let all = new Map([
    ...lawSources.map(([t, u]) => [u, t]),
    [fap, "Росавиация · приказ 414"],
    [copy414, "Приказ 414 · текстовая копия"],
    [
      "https://proskills.tatar/skill/id/282",
      "Татарстан · карточка компетенции",
    ],
    ...Array.from(d.querySelectorAll('a[href^="http"]'), (a) => [
      a.href,
      a.textContent,
    ]),
  ]);
  return (
    "<h2>Справочники и нормативные материалы</h2>" +
    join([...all], ([u, t]) => "<p>" + link(u, t) + "</p>")
  );
}
function unresolved() {
  return (
    "<article><h2>Открытые вопросы</h2><p>До выхода на площадку сверь с главным экспертом региональный пакет и реальные ограничения. Здесь нет подтверждения действующих на 21 декабря местных запретов, полной истории изменений права, комплектации, инструктажа по охране труда и примера РП 2027.</p><p>Разночтения — SHR/FPL и DER/DEP в А, имя проекта Г, папка отчёта и единицы точности в Е, путь подтверждения отправки, шкала судейской оценки. Не переноси географию типового ТЗ на Татарстан.</p>" +
    go("coach", "Список для эксперта") +
    "</article>"
  );
}
function notes(k) {
  return (
    "<label>Мои выводы и вопросы инструктору<textarea oninput=\"state.fields['note-" +
    k +
    "']=this.value;save()\">" +
    esc(state.fields["note-" + k]) +
    "</textarea></label>"
  );
}
function practiceReview() {
  let pending = rows
      .filter((x) => state.marks[x.n] === 1)
      .sort((a, b) => b.v - a.v),
    untested = rows.filter((x) => !state.marks[x.n]).sort((a, b) => b.v - a.v);
  return (
    "<h2>Практика по матрице</h2><p>С ошибками · " +
    pending.length +
    "　Без проверки · " +
    untested.length +
    ". Сначала ошибки, затем непроверенные аспекты с наибольшим весом.</p>" +
    join([...pending, ...untested].slice(0, 6), criterion) +
    notes("review")
  );
}
const evidence = {
  А1: "Покажи в СПО и ГИС основу, систему координат и рельеф. Сверь исходные настройки с карточкой ТЗ.",
  А2: "Найди в папке А скриншот метео, KML и ПЗ 701. Проверь метки, подъезд и расчёт времени.",
  А3: "Предъяви метео, KML и ПЗ 201. Сравни требования съёмки ТЗ с параметрами учебного проекта.",
  А4: "Предъяви метео, KML и ПЗ 401. Покажи основные и резервные метки и путь подъезда.",
  А5: "Заполни копии заявлений для каждого органа. Пересчитай файлы в учебной папке «на отправку».",
  А6: "Предъяви черновик представления. Сопоставь тип режима, адресата, дни, время и ограничения.",
  А7: "Предъяви черновик FPL. Построчно сверь индексы, район, дату UTC и высоты с представлением.",
  Б1: "Найди экспорт актуального ПЗ 701 и объясни, какие исходные данные изменились.",
  В1: "Опиши наблюдения базы и запись высоты антенны. Покажи инструктору место выгрузки файлов.",
  В2: "Предъяви актуальное ПЗ 201 и отметь изменения после уточнения метео.",
  Г1: "Покажи проект, зону и TXT четырёх маркеров. Найди расхождение имени проекта в КЗ и Excel.",
  Г2: "Найди актуальное ПЗ 401 и проверь путь в папке Г.",
  Д1: "На учебном фото укажи узел и наблюдаемый признак. Сопоставь название с НТД.",
  Д2: "Заполни ведомость 11. Сопоставь дефект, рекомендацию, фото и заключение.",
  Д3: "На условном примере заполни ведомость 12. Раздели рекомендацию и подтверждение выполненной работы.",
  Д4: "Проверь СИЗ, сохранность учебного образца и качество подтверждающих фотографий.",
  Е1: "Открой копию учебного проекта. Покажи соответствующий этап, отчёт, поверхность и ортофотоплан. Расхождения с ТЗ отметь отдельно.",
  Е2: "Покажи в копии проекта параметры камер, геометрию, текстуру, экспорт модели и PDF.",
};
function exercise(x) {
  let t = topic(x);
  let task =
    evidence[x.k] ||
    (t === "radio"
      ? "Запиши смысл ответа РП и произнеси вслух. Попроси оценить полноту, паузы и дикцию по шкале."
      : x.h === 7
        ? "Назови опасность на этом этапе и найди требование в инструкции площадки вместе с наставником."
        : "Покажи на схеме этап «" +
          x.title +
          "». Назови проверяемое действие и признак его завершения. Отметь место относительно СТОП. Практический показ только с инструктором.");
  return "<p><b>Учебная проверка</b> · " + esc(task) + "</p>";
}
function savedPractice() {
  let errors = rows.filter((x) => state.marks[x.n] === 1),
    marked = rows.filter((x) => state.marks[x.n] === 2),
    formsDone = forms.filter((f, i) => state.fields["score" + i]);
  return (
    "<p>Самопроверка · " +
    marked.length +
    " из 364 аспектов. " +
    go("review", "Исправить · " + errors.length) +
    " Бланки · " +
    formsDone.length +
    " из 5 проверены.</p>" +
    join(forms, (f, i) =>
      state.fields["score" + i]
        ? "<small>" +
          f.title +
          " · " +
          state.fields["score" + i] +
          "</small><br>"
        : "",
    )
  );
}
function integrated() {
  const all = priority(),
    pick = all.filter((i) => state.results[i] === false).slice(0, 12);
  for (let t of ["rules", "docs", "radio", "equip", "maint", "lab", "geo"])
    for (let i of all.filter((i) => Q[i][0] === t).slice(0, 2))
      if (!pick.includes(i)) pick.push(i);
  return [...new Set([...pick, ...all])].slice(0, 24);
}
function legend() {
  return "<small>КЗ и Excel — конкурсные условия. Ссылки на руководства — материалы изготовителей. Пояснения — выводы по источникам. Все задачи и таймеры учебные. Неясности и очные процедуры сверяй с наставником.</small>";
}
function scorecard(s) {
  if (!s.answers) return "";
  let areas = [...new Set(s.a.map((i) => Q[i][0]))];
  return (
    "<h3>Разбор по темам</h3>" +
    join(areas, (k) => {
      let items = s.a.filter((i) => Q[i][0] === k),
        bad = items.filter((i) => s.answers[i] !== 0);
      return (
        "<p>" +
        go(k, nav[k]) +
        "　" +
        (items.length - bad.length) +
        " из " +
        items.length +
        "</p>" +
        join(bad, (i) =>
          box(
            Q[i][1],
            "<p>Твой ответ · " +
              esc(Q[i][2][s.answers[i]]) +
              "</p><p>Ключ · " +
              esc(Q[i][2][0]) +
              "</p><p>" +
              Q[i][3] +
              "</p>" +
              questionRef(i),
          ),
        )
      );
    })
  );
}
function questionRef(i) {
  let s = Q[i][4];
  return /^(https|sources|practice)/.test(s)
    ? link(s, "Источник")
    : link(s.startsWith("Excel") ? excel : doc, s);
}
function nextBlock() {
  let err = rows
      .filter((x) => state.marks[x.n] === 1)
      .sort((a, b) => b.v - a.v)[0],
    blank = forms.findIndex(
      (f, i) => !state.fields["score" + i]?.startsWith(f.fields.length + " /"),
    );
  if (!state.history.some((s) => s.type === "diag")) return "diag";
  if (wrong().length) return "review";
  if (err) return topic(err);
  if (service) {
    if (state.work) return "attempt";
    for (let k of ["A", "E", "D", "P"]) {
      const attempt = state.runs?.find((w) => w.k === k);
      if (!attempt) return target(k);
      if (attempt.report?.some((x) => x.ok === false))
        return "reports";
      if (
        k === "A" &&
        ids.some((i) => Q[i][0] === "radio" && !state.results[i])
      )
        return "radio";
    }
  } else if (blank >= 0) return "docs";
  return (
    ["radio", "geo", "lab", "rules", "equip", "maint", "docs"].find((t) =>
      ids.some((i) => Q[i][0] === t && !state.results[i]),
    ) || "exam"
  );
}
function pendingForms() {
  return forms
    .map((f, i) => [f, i])
    .filter(
      ([f, i]) =>
        state.fields["score" + i] &&
        !state.fields["score" + i].startsWith(f.fields.length + " /"),
    );
}
function mockBanner() {
  let s = Math.ceil((state.mockEnd - Date.now()) / 1000);
  return s > 0
    ? "Проба · " + Math.floor(s / 60) + " мин " + (s % 60) + " с"
    : "Проба · время вышло";
}
function compactNav() {
  let a = $("nav a.active");
  if (a && innerWidth <= 850) $("nav").scrollLeft = a.offsetLeft - 30;
}

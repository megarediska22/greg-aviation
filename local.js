const token = ['http:','https:'].includes(location.protocol);
const service = {assets:db.files,refs:{
"Geoscan 201":"https://download.geoscan.ru/site-files/201/Geoscan_201_Manual.pdf",
"Geoscan 401":"https://download.geoscan.ru/site-files/401/Geoscan_401_Manual.pdf",
"Geoscan 701":"https://download.geoscan.ru/site-files/701/Geoscan_701_Manual.pdf",
"Geoscan Lite":"https://download.geoscan.ru/site-files/lite/Geoscan_Lite_Manual.pdf",
"Planner 2.8":"https://download.geoscan.ru/site-files/planner/GCS_2.8_plane.pdf",
"Metashape Pro 2.3":"https://www.agisoft.com/pdf/metashape-pro_2_3_en.pdf",
"Табель 15":"https://favt.gov.ru/public/materials/5/1/a/b/c/51abca095d8245a94bf746db041dc592.pdf",
"Режимы 110":"https://favt.gov.ru/public/materials/f/d/1/7/1/fd171dac75890adc7154a250fef3fec1.pdf",
"Связь 414":"https://favt.gov.ru/public/materials/7/9/0/0/5/790057cb81525ebb81b742690eb83d6b.pdf"
}
};
const portal='https://esim.firpo.ru/d/r/2027'
const localOnly='Только в приложении на Mac доступны запуск Word и Metashape, Finder, локальные файлы и автоматическая проверка папок. Здесь доступны задания, таймеры и самопроверка.'
function sync(){}
function boot(){render()}
function controls(){return '<p class="muted">'+localOnly+'</p>'}
function folder(){return ''}
function picker(){return ''}
function findAsset(w){return db.files.find(k=>k.includes(w))}
function card(k){
 if(!k)return ''
 const name=k.split('/').pop()
 if(k.includes('радиообмена'))return '<article>Архивный пример 2024 года доступен только локально. '+go('radio','Учебное аудирование')+'</article>'
 return '<article class="record"><small>'+esc(k.includes('/08/')?'08 · Приложения':'Региональный этап 2027')+'</small><h3>'+esc(name)+'</h3>'+link(portal,'Открыть комплект на ФИРПО ↗')+'</article>'
}
function library(){
 return '<article><h2>Оригиналы на ФИРПО</h2><p>В каталоге 2027 найди «Внешнее пилотирование и эксплуатация беспилотных воздушных судов». Задание — 04, критерии — 05. Бланки и ТЗ находятся в «Других документах», пакет 08. Каталог открыт, для скачивания ФИРПО может запросить вход.</p>'+link(portal,'Перейти в каталог 2027 ↗')+'</article>'+join(db.files.filter(x=>!x.endsWith('.txt')),k=>card(k))+box('Руководства и правила',join(Object.entries(service.refs),([t,u])=>'<p>'+link(u,t)+'</p>'))+unresolved()+controls()
}
function workTools(k,exam){return exam?'':taskAssets(k,false)}
function webLinks(){
 const fix=a=>{
 const href=a.getAttribute('href')||''
 if(href.startsWith('#'))return
 if(href.startsWith('practice/')||href.includes('радиообмена.docx')||decodeURI(href).includes('радиообмена.docx')){
 let span=document.createElement('span');span.className='muted';span.textContent=a.textContent+' · локальный материал';a.replaceWith(span);return}
 if(href.startsWith('sources/')||href.includes('esim.firpo.ru/download_files/')){
 a.href=portal;a.title='ФИРПО → Внешнее пилотирование и эксплуатация беспилотных воздушных судов';a.textContent+=' · каталог ФИРПО'}
 if(href.includes('download.geoscan.ru/')){a.href='https://www.geoscan.ru/ru/support';a.textContent+=' · поддержка Геоскан'}
 }
 const process=node=>{if(node.nodeType!==1)return;if(node.matches('a[href]'))fix(node);node.querySelectorAll('a[href]').forEach(fix)}
 new MutationObserver(batch=>batch.forEach(r=>r.addedNodes.forEach(process))).observe(document.body,{subtree:true,childList:true})
}
webLinks()
function notice(message, error = false) {
  const n = document.querySelector("#notice");
  n.textContent = message;
  n.className = error ? "bad" : "ok";
  n.hidden = false;
  clearTimeout(n.timeout);
  if (!error) n.timeout = setTimeout(() => (n.hidden = true), 5500);
}
function exportLearning() {
  let a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(state)], { type: "application/json" }),
  );
  a.download = "GREG-AVIATION-progress.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
const workTasks = {
  A: {
    title: "Документы А5–А7",
    module: "А",
    minutes: 25,
    rows: [48, 90],
    intro:
      "Заполни в Word заявление, представление и сообщение о плане полёта. Выбери подходящий бланк из библиотеки. Если оригинал отсутствует, работай с чистым документом Word и пометь его «Учебный черновик». Никуда не отправляй.",
    scenario:
      "КАРТОЧКА УСЛОВИЙ • Все названия, документы и номера условные.\nТренировочная схема из бумаги. Условные вершины квадрата по порядку\nA 01°00′00″N 004°00′00″E, B 01°02′00″N 004°00′00″E,\nC 01°02′00″N 004°02′00″E, D 01°00′00″N 004°02′00″E.\nТВ и ТП совмещены в центре квадрата, площадка «Макет» без индекса.\nГород Лист в одноимённом округе. Весь квадрат в этом городе.\nАдминистрация города Лист применяет местное время, UTC+3.\nВладелец и заявитель — «Учебный макет», контакт 000.\nЦель — получить ортофотоплан бумажного макета методом аэросъёмки.\nОдин учтённый БВС «Образец», TEST42, заводской MAKET8, МВМ 5 кг.\nОсновной день 10.02.2027, резерв 11.02.2027, местное окно 11:15–12:45.\nВремя вылета в основной день 11:30, продолжительность 45 минут.\nНа схеме границы района работ совпадают с границами режима.\nДиапазон по заданному профилю 210–250 м AMSL, пределы режима 180–300 м AMSL.\nРазработчик, составитель и внешний пилот — PILOT, контакт 000.\nРуководитель мероприятия — LEAD, контакт 001. Это условные обозначения.\nПосле проверки А5 эксперт условно выдал «Решение Лист УЧ1».\nПо условию выбран местный режим в зоне регионального центра «Макет».\nЗадание ограничивает полёты всех, кроме указанного участника.\nПосле проверки А6 эксперт присвоил номер ограничения УЧ7.\nДругие разрешения в сценарии отсутствуют. Недостающие сведения не сочиняй.\n",
    products: ["Заявление в администрацию", "Представление", "План полёта"].map(
      (x) => [x, "docx"],
    ),
    manual: [
      "48–55 · Территория, форма администрации, оба номера, даты, точки и зона согласованы. Отдельно оцени решение эксперта.",
      "57–70 · Обоснование режима, адресат, контакты, резерв, время UTC, границы и высоты, ограничения и согласования сверены.",
      "72–90 · Тип сообщения, поля, дата UTC, длительность и район согласованы с первыми документами. Решение эксперта не подменено.",
    ],
  },
  P: {
    title: "Планирование А1–А4",
    module: "А",
    minutes: 90,
    rows: [8, 46],
    intro:
      "На Windows с установленным Planner подготовь три учебных комплекта без подключения БВС. Используй только условный полигон и метеосводку инструктора. Не загружай задания на борт. Если данных нет, отработай проверку структуры после переноса выданного учебного экспорта.",
    scenario:
      "Три типа в КЗ — 701, 201 и 401. Для тренировки нужны скриншоты метео, планы работ KML и проекты по каждому типу. Региональные параметры не выданы. Конкретную конфигурацию и безопасные данные предоставляет наставник.",
    products: [],
    manual: [
      "8–10 · Карта, система координат, рельеф, организация места.",
      "12–22, 24–34, 36–46 · Сверены условия ТЗ, основные и резервные метки, подъезд, время, ПН и границы. Каждый проект повторно открыт в Planner.",
    ],
  },
  D: {
    title: "Ведомости Д",
    module: "Д",
    minutes: 20,
    rows: [340, 376],
    intro:
      "В Word заполни обе ведомости из пакета 08. Никакого ремонта или включения оборудования. Подготовь к печати и проверь предварительный просмотр. По типовому ТЗ на площадке нужно распечатать и оформить обе.",
    scenario:
      "Бумажный пример. Учебный Геоскан 201, знак TEST42, серийный номер MAKET8, налёт 12 часов. На карточке осмотра отмечено повреждение изоляции кабеля. По условному акту наставника кабель заменён на исправный. Снимки, результат испытаний и допуск к работе не выдавались. Не придумывай подтверждений. Укажи недостающие доказательства.",
    products: [
      ["Дефектная ведомость", "docx"],
      ["Ведомость замены и ремонта элементов", "docx"],
    ],
    manual: [
      "340–358 · Термин НТД, реквизиты, наблюдение и рекомендация отделены от подтверждённого действия.",
      "360–370 · Внесена только подтверждённая замена. Не выдано фиктивного допуска. Учтены страницы, подпись, Z и фотографии.",
      "372–376 · ОТ, качество фото и реальную работу подтверждает наставник.",
    ],
  },
  E: {
    title: "Обработка Е",
    module: "Е",
    minutes: 150,
    rows: [379, 432],
    intro:
      "Создай в Metashape два проекта из синтетических снимков. Импортируй центры и координаты, проверь калибровку и контроль, выполни оптимизацию, построй поверхность, орто, горизонтали и текстурированную модель. Сохрани проекты вместе с каталогами .files.",
    scenario:
      "Локальная правая система, метры. X восток, Y север, Z вверх. Камера 1200 × 900, пиксель 0,030 мм, фокус 36 мм. На S01, S04, S09, S12 центры квадратов M1–M4 по часовой стрелке от левого верхнего, M5 внутри. Проверь 5 точек независимо от центров камер. Учебная цель до 0,05 м и 0,5 пикс. В отдельной копии сравни решение с M1–M3 как опорой и M4–M5 как контролем. Горизонтали через 0,25 м. Исходная геопривязка для МСК и KMZ отсутствует. Типовое ТЗ Е требует GeoTIFF в МСК 73-2 и KMZ, здесь только учебные TIFF и OBJ с текстурой.",
    products: [
      ["проект ортофотоплан", "psx"],
      ["проект трёхмерная модель", "psx"],
      ["ЦМР", "tif"],
      ["ортофотоплан", "tif"],
      ["3D-модель", "obj"],
      ["отчет ортофотоплан", "pdf"],
      ["отчет трёхмерная модель", "pdf"],
    ],
    manual: [
      "379–392 · Сверены координаты и оси, единицы, калибровка и невязки независимых маркеров.",
      "394–409 · Земля классифицирована, швы и выбросы проверены, экспортированы горизонтали и поверхность, отчёт читается.",
      "415–432 · Качество геометрии, фрагменты, число полигонов, текстура и повторное открытие OBJ с материалами проверены.",
    ],
  },
};
for (let [model, kind] of [
  ["701", "самолетного типа с ДВС"],
  ["201", "самолетного типа с ЭД"],
  ["401", "мультироторного типа с ЭД"],
]) {
  workTasks.P.products.push(
    [
      "Метеобстановка для " + (model === "401" ? "М" + kind.slice(1) : kind),
      "png",
    ],
    ["План работ " + kind, "kml"],
    [model + ") (ПЗ " + kind, "gcz"],
  );
}
const taskKey = () =>
  ({ docs: "A", lab: "E", maint: "D", equip: "P" })[page] || "A";
const target = (k) => ({ A: "docs", P: "equip", D: "maint", E: "lab" })[k];
function taskAssets(k, exam) {
  const match = {
    A: /Шаблон заявления|Приложение 5\..*на модуль А/,
    P: /Приложение 5\..*на модуль А/,
    D: /Приложение (11|12)\.|Приложение 9\..*на модуль Д/,
    E: /Приложение 10\..*на модуль Е|practice\/(markers|centres)\.txt/,
  }[k];
  const keys = service.assets.filter((a) => match.test(a));
  if (exam)
    return join(
      keys.filter((a) => /Шаблон|Приложение 1[12]\.|practice\//.test(a)),
      (a) => card(a, true),
    );
  return join(keys, (a) => card(a));
}
function brief(k, number) {
  let t = workTasks[k];
  return (
    "<article><h2>" +
    t.title +
    " · " +
    t.minutes +
    " мин</h2><p>" +
    t.intro +
    '</p><p class="scenario">' +
    esc(t.scenario) +
    "</p></article><article><h3>Требования к сдаче · локальный практикум</h3><p>Самостоятельно создай в «Практика» папку «Конкурсант №" +
    number +
    "», внутри «Модуль " +
    t.module +
    "». Сохрани туда файлы. Используй незанятый номер, предыдущую работу не перезаписывай.</p><ul>" +
    join(
      t.products,
      ([title, ext]) =>
        "<li>Конкурсант №" + number + " (" + title + ")." + ext + "</li>",
    ) +
    "</ul>" +
    (k === "A"
      ? "<p>Внутри модуля создай «на отправку» и положи туда копии трёх документов. Файлы остаются на Mac. Это учебная трактовка вложенности. Имена по КЗ, в ТЗ есть сокращения. Формат DOCX выбран для занятия.</p>"
      : "<p>Имена и расширения для тренировки. На этапе сверяй требования регионального ТЗ.</p>") +
    "<small>Таймер учебный. На весь модуль по КЗ отведено " +
    mins[letters.indexOf(t.module)] +
    " мин.</small></article>"
  );
}
function official(k) {
  let [a, b] = workTasks[k].rows;
  return box(
    "Критерии Excel · строки " + a + "–" + b,
    join(
      rows.filter((x) => x.n >= a && x.n <= b),
      (x) =>
        "<p><b>" +
        x.k +
        " / " +
        x.n +
        " · " +
        x.v +
        " б.</b> " +
        esc(x.d) +
        "</p>",
    ),
  );
}
function manual(k, id) {
  return (
    "<article><h3>Проверить вручную</h3>" +
    join(workTasks[k].manual, (t, i) => check("practice-" + id + "-" + i, t)) +
    "<p>Формулировки для самопроверки по Excel. Статус проверяющего не присваивает конкурсные баллы.</p>" +
    go("matrix/" + workTasks[k].module, "Разобрать методику по строкам") +
    "</article>"
  );
}
function switcher(k) {
  let guide = param === "guide";
  return (
    '<div class="modes">' +
    go(target(k), "Практика", !guide ? "primary" : "") +
    go(target(k) + "/guide", "С объяснениями", guide ? "primary" : "") +
    go("trial/" + k, "Пробное соревнование") +
    "</div>"
  );
}
function taskPage(k, guide) {
  let t = workTasks[k],
    mockMode = page === "trial";
  if (param === "guide" && !mockMode)
    return (
      switcher(k) + controls() +
      workflowHelp(k) +
      workTools(k, false) +
      (k === "E"
        ? card(findAsset("Start.psx")) +
          card(findAsset("Check.psx")) +
          card(findAsset("Check.pdf"))
        : "") +
      (k === "A"
        ? box(
            "Учебный пример · неофициальный разбор",
            card(findAsset("A5-A7.txt")) +
              "<p>Образец ответа в конце листа. Заполненного официального образца А5–А7, отдельных бланков представления и FPL в пакете нет.</p>",
          ) + go("sky", "Найти адресата")
        : "") +
      guide()
    );
  return (
    (mockMode
      ? join(Object.keys(workTasks), (a) =>
          go("trial/" + a, workTasks[a].title, a === k ? "primary" : ""),
        )
      : switcher(k)) +
    "<article><h2>" +
    t.title +
    "</h2><p>" +
    (mockMode
      ? "До завершения доступны только задание, исходные материалы и формулировки критериев. Учебный таймер отмечает превышение."
      : "Работа в реальных программах. Запусти таймер перед созданием папок. Подсказки доступны отдельно.") +
    '</p><label>Номер участника<input id="candidate" inputmode="numeric" maxlength="5" value="07"></label>' +
    btn(
      "Начать · " + t.minutes + " мин",
      "beginWork('" + k + "'," + mockMode + ")",
      "primary",
    ) +
    "</article>" +
    brief(k, "___") +
    official(k) +
    (mockMode ? "" : workTools(k, false) + manual(k, k))
  );
}
function beginWork(k, mock) {
  let number = $("#candidate").value.trim();
  if (!/^\d{1,5}$/.test(number))
    return notice("Номер должен состоять из цифр", true);
  if (state.work) return notice("Заверши текущую работу", true);
  state.work = {
    k,
    mock,
    number,
    start: Date.now(),
    until: Date.now() + workTasks[k].minutes * 60000,
  };
  save();
  location.hash = "attempt";
  render();
}
function live() {
  let w = state.work;
  if (!w) return go("docs", "Практика");
  let { k, mock, number } = w;
  return (
    '<article class="line"><strong>' +
    (mock ? "Пробное соревнование" : "Практика") +
    "</strong>" +
    clock(w.until) +
    btn("Завершить попытку", "finishWork()", "primary") +
    "</article>" +
    controls()+brief(k, esc(number)) +
    official(k) +
    workTools(k, mock) +
    (mock
      ? ""
      : go(target(k) + "/guide", "Подсказки") +
        box("Проверочный список", manual(k, w.start)) +
        picker(k, number))
  );
}
function finishWork() {
  if (!confirm("Сохранить результат по времени и открыть проверку работы?"))
    return;
  let w = state.work;
  w.end = Date.now();
  (state.runs ??= []).unshift(w);
  delete state.work;
  save();
  location.hash = "reports";
  render();
}
function reportIndex() {
  return /^\d+$/.test(param || "") ? Number(param) : 0;
}
function reports() {
  const runs = state.runs || [],
    w = runs[reportIndex()];
  return (
    "<p>Нажми на завершённую попытку, чтобы открыть список самопроверки.</p>" +
    join(runs, (r, i) =>
      go(
        "reports/" + i,
        workTasks[r.k].title +
          " №" +
          esc(r.number) +
          " · " +
          new Date(r.start).toLocaleString("ru"),
      ),
    ) +
    (w
      ? "<h2>" +
        workTasks[w.k].title +
        " · " +
        (w.mock ? "соревнование" : "практика") +
        "</h2><p>Затрачено " +
        Math.ceil((w.end - w.start) / 60000) +
        " мин · " +
        (w.end > w.until ? "лимит превышен" : "в срок") +
        "</p>" +
        folder("practice", "Открыть «Практика»") +
        go(target(w.k) + "/guide", "Разбор задания") +
        picker(w.k, w.number) +
        manual(w.k, w.start) +
        notes("work-" + w.start) +
        official(w.k)
      : go("docs", "Начать работу"))
  );
}
function workflowHelp(k) {
  const content = {
    A: [
      "Выясни, кто выдаёт форму",
      "Установи границы муниципалитета в условиях задания. В «Небосводе» найди район и ограничения, а полномочия органа и бланк проверь по его официальному регламенту. Для вымышленного Листа используй приложение 5. Не авторизуйся и не начинай подачу.",
      "В Finder создай папки самостоятельно. Сравни название и состав шаблона с ТЗ. Открой рабочую копию, выбери в Word «Файл → Сохранить как» и проверь путь в Finder. Отдельно подготовь два черновика по источникам.",
      "В конце открой каждый сохранённый файл из папки модуля и сравни с копией «на отправку». Перед реальной площадкой уточни вложенность и имена.",
    ],
    P: [
      "Проверь комплект для Windows",
      "В разделе оборудования найди различия между тремя типами. На Mac подготовь перечень результатов. На Windows работай только с учебным проектом наставника.",
      "Выгрузи копии через штатный экспорт, проверь повторным открытием, перенеси их в учебный каталог на Mac. GCZ проверяется здесь как непустой файл.",
    ],
    D: [
      "Сверь ведомости с НТД",
      "Создай отдельную копию каждого бланка. Заполни только фактические данные из задания. Пустое поле отметь как вопрос инструктору.",
      "В Word проверь разрывы страниц и предварительный просмотр. По учебному ТЗ названия файлов условные. Сверь вложения и качество фото вручную.",
    ],
    E: [
      "Два уровня работы в Metashape",
      "Сначала пройди обработку с нуля по 12 кадрам. Если застрял на импорте, открой копию Start.psx. Для сверки результата доступны Check.psx и Check.pdf.",
      "В отдельной копии меняй только один параметр, например состав опоры. Сравни ошибки на одинаковых независимых точках. Сохраняй PSX вместе с его папкой и проверь, что снимки доступны после повторного открытия.",
    ],
  }[k];
  return (
    "<article><h2>" +
    content[0] +
    "</h2><ol>" +
    join(content.slice(1), (t) => "<li>" + t + "</li>") +
    "</ol>" +
    go("library", "Найти первоисточник") +
    (k === "A"
      ? go("sky", "Небосвод и адресат")
      : k === "E"
        ? go("geo", "Опора и контроль")
        : "") +
    "</article>"
  );
}
function practicalSummary() {
  let runs = state.runs || [];
  return (
    "<article><h3>Практические попытки · " +
    runs.length +
    "</h3>" +
    join(["A", "E", "D", "P"], (k) => {
      let r = runs.find((s) => s.k === k),
        bad = r?.report?.filter((x) => x.ok === false);
      return (
        "<p>" +
        go(r ? "reports/" + runs.indexOf(r) : target(k), workTasks[k].title) +
        " " +
        (!r
          ? "Ещё не проходил"
          : !bad
            ? "Самопроверка по чек-листу"
            : bad.length
              ? "Расхождений · " + bad.length
              : "Структура проверена. Сверь содержание вручную.") +
        "</p>"
      );
    }) +
    "</article>"
  );
}
function drillNotes() {
  const prompts = {
    radio: [
      "Радиообмен с наставником",
      "Эксперт меняет одну цифру в последней реплике. Без подсказки повтори исправление и попроси оценить полноту по строкам 177–180, 266–269 и 334–337. Отметь, где смешал запрос с разрешением.",
    ],
    rules: [
      "Репетиция СТОП за 60 секунд",
      "Закрой справочник. Для каждого из Б, В, Г назови действие непосредственно до и после обеих остановок. Самопроверка по §2 и разделу 1.5.2 КЗ. В журнал внеси первую ошибку.",
    ],
    coach: [
      "Покажи свои файлы наставнику",
      "Открой папку последней работы. Попроси указать одну потерю баллов, номер строки Excel и наблюдаемое исправление. Повтори этап самостоятельно.",
    ],
    geo: [
      "Сравнение двух решений",
      "В журнал внеси ошибку по каждой из M4 и M5 до и после добавления опоры. Подпиши единицы и отметь, какие точки участвовали в расчёте. Источник — практикум Е.",
    ],
  }[page];
  return prompts
    ? box(prompts[0], "<p>" + prompts[1] + "</p>" + notes("feedback-" + page))
    : "";
}

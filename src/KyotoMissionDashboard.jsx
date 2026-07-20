import { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

/* --------------------------------------------------------- persistence ----
   A tiny localStorage-backed state hook. Everything the student ticks off —
   status overrides and the chosen language — survives a page reload, which
   is what turns this from a pretty prototype into an actual tracker.        */

function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    if (typeof window === "undefined") return initial;
    try {
      const raw = window.localStorage.getItem(key);
      return raw !== null ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage full or unavailable — degrade to session-only */
    }
  }, [key, value]);

  return [value, setValue];
}

const STATUS_CYCLE = { todo: "current", current: "done", done: "todo" };

/* Resolve a translatable value. Strings pass through unchanged; { en, ru }
   pairs return the active language (falling back to English). */
const L = (v, lang) =>
  v && typeof v === "object" && !Array.isArray(v) ? v[lang] ?? v.en : v;

/* ============================================================================
   KYOTO MISSION DASHBOARD
   ----------------------------------------------------------------------------
   SINGLE SOURCE OF TRUTH — edit PLAN below as you progress.
   Every status is one of: 'done' | 'current' | 'todo'
   The readiness meter, the year rings and the spine all derive from these.
   Nothing else needs to change.
   ============================================================================ */

/* Translatable strings are { en, ru } pairs; scalars (ids, dates, statuses,
   tech stack, proper names) stay as-is. The L() helper below resolves a pair
   to the active language. */
const PLAN = {
  student: "Islombek",
  origin: { en: "Fergana", ru: "Фергана" },
  target: { en: "Kyoto, Japan", ru: "Киото, Япония" },

  years: [
    {
      id: "y1",
      grade: { en: "9th Grade", ru: "9 класс" },
      span: "2026 / 2027",
      focus: { en: "The Foundation", ru: "Фундамент" },
      thesis: {
        en: "Nothing is decided this year. Everything is set up this year.",
        ru: "В этом году ничего не решается. В этом году всё закладывается.",
      },
      months: [
        {
          id: "y1-a",
          period: "Sep – Oct 2026",
          title: { en: "Set the grade floor", ru: "Установить планку оценок" },
          detail: {
            en: "Math and Physics at 5, no exceptions. These are the marks the admissions committee will read in 2028.",
            ru: "Математика и физика на 5, без исключений. Именно эти оценки приёмная комиссия увидит в 2028 году.",
          },
          status: "current",
        },
        {
          id: "y1-b",
          period: "Nov – Dec 2026",
          title: {
            en: "IELTS baseline: grammar & vocabulary",
            ru: "База IELTS: грамматика и лексика",
          },
          detail: {
            en: "Cambridge Grammar for IELTS end to end. Build the vocabulary base before touching exam technique.",
            ru: "Cambridge Grammar for IELTS от корки до корки. Сначала набрать словарный запас, потом браться за технику экзамена.",
          },
          status: "todo",
        },
        {
          id: "y1-c",
          period: "Jan – Mar 2027",
          title: {
            en: "Writing Task 1 & 2 — two essays a week",
            ru: "Writing Task 1 и 2 — два эссе в неделю",
          },
          detail: {
            en: "Every essay reviewed, not just written. Volume without feedback moves nothing.",
            ru: "Каждое эссе разбирается, а не просто пишется. Объём без обратной связи не двигает ничего.",
          },
          status: "todo",
        },
        {
          id: "y1-d",
          period: "Apr – May 2027",
          title: {
            en: "AoPS Introduction to Algebra begins",
            ru: "Старт AoPS Introduction to Algebra",
          },
          detail: {
            en: "Olympiad-style problem solving. This is the skill the Zoom interview actually tests — not the syllabus.",
            ru: "Олимпиадное решение задач. Именно этот навык реально проверяет Zoom-интервью, а не школьная программа.",
          },
          status: "todo",
        },
        {
          id: "y1-e",
          period: "Jun – Aug 2027",
          title: {
            en: "Portfolio online + Hiragana / Katakana",
            ru: "Портфолио онлайн + хирагана / катакана",
          },
          detail: {
            en: "Every existing bot and component in a public repo with an English README. Japanese 20 min/day — to remove the fear, not to reach fluency.",
            ru: "Каждый готовый бот и компонент в публичном репозитории с английским README. Японский по 20 минут в день — чтобы убрать страх, а не достичь беглости.",
          },
          status: "current",
        },
      ],
    },
    {
      id: "y2",
      grade: { en: "10th Grade", ru: "10 класс" },
      span: "2027 / 2028",
      focus: { en: "Acceleration", ru: "Ускорение" },
      thesis: {
        en: "The year the mathematics leaves the school syllabus behind.",
        ru: "Год, когда математика выходит за пределы школьной программы.",
      },
      months: [
        {
          id: "y2-a",
          period: "Sep – Nov 2027",
          title: {
            en: "MIT OCW 18.01 — Single Variable Calculus",
            ru: "MIT OCW 18.01 — математический анализ одной переменной",
          },
          detail: {
            en: "Limits, derivatives, integrals. Paired with 8.01 Classical Mechanics from January.",
            ru: "Пределы, производные, интегралы. С января — вместе с 8.01 Classical Mechanics.",
          },
          status: "todo",
        },
        {
          id: "y2-b",
          period: "Dec 2027",
          title: {
            en: "Full IELTS mock — measure the gap to 7.0",
            ru: "Полный пробный IELTS — измерить разрыв до 7.0",
          },
          detail: {
            en: "Score each module separately. Then spend Q1 on the weakest one only.",
            ru: "Оценить каждый модуль отдельно. Затем весь первый квартал — только на самый слабый.",
          },
          status: "todo",
        },
        {
          id: "y2-c",
          period: "Jan – Mar 2028",
          title: {
            en: "Identify 3 target laboratories",
            ru: "Определить 3 целевые лаборатории",
          },
          detail: {
            en: "Graduate School of Informatics, Kyoto University. Read what they publish. Name them later in the statement of purpose.",
            ru: "Graduate School of Informatics, Киотский университет. Читать, что они публикуют. Позже назвать их в мотивационном письме.",
          },
          status: "todo",
        },
        {
          id: "y2-d",
          period: "Apr – Jun 2028",
          title: {
            en: "Sit the official IELTS — target 6.5 – 7.0",
            ru: "Сдать официальный IELTS — цель 6.5–7.0",
          },
          detail: {
            en: "First real attempt. A year of retake room left if it comes up short.",
            ru: "Первая настоящая попытка. Если не хватит — остаётся год на пересдачу.",
          },
          status: "todo",
        },
        {
          id: "y2-e",
          period: "Jul – Aug 2028",
          title: {
            en: "First draft of the statement of purpose",
            ru: "Первый черновик мотивационного письма",
          },
          detail: {
            en: "A year before submission. The first draft is always wrong — that is why it goes early.",
            ru: "За год до подачи. Первый черновик всегда плохой — поэтому он и пишется заранее.",
          },
          status: "todo",
        },
      ],
    },
    {
      id: "y3",
      grade: { en: "11th Grade", ru: "11 класс" },
      span: "2028 / 2029",
      focus: {
        en: "Execution & Application Window",
        ru: "Исполнение и окно подачи",
      },
      thesis: {
        en: "Three years convert here, or they do not convert at all.",
        ru: "Три года конвертируются здесь — или не конвертируются вообще.",
      },
      months: [
        {
          id: "y3-a",
          period: "Sep 2028",
          title: {
            en: "Request predicted grades from the school",
            ru: "Запросить у школы прогнозируемые оценки",
          },
          detail: {
            en: "Form-A or the school's own equivalent. Ask early — schools are slow and the window does not move.",
            ru: "Form-A или школьный аналог. Просить заранее — школы медлительны, а окно не сдвинется.",
          },
          status: "todo",
        },
        {
          id: "y3-b",
          period: "Oct 2028",
          title: {
            en: "Online Application System opens",
            ru: "Открывается система онлайн-подачи",
          },
          detail: {
            en: "Register the account. Assemble every document before the window opens, not during it.",
            ru: "Зарегистрировать аккаунт. Собрать все документы до открытия окна, а не во время него.",
          },
          status: "todo",
        },
        {
          id: "y3-c",
          period: "Nov 2 – Dec 3, 2028",
          title: {
            en: "KYOTO iUP APPLICATION WINDOW",
            ru: "ОКНО ПОДАЧИ KYOTO iUP",
          },
          detail: {
            en: "One month, once a year. Submit in week one. Application fee ≈ ¥9,800, non-refundable, no waivers.",
            ru: "Один месяц, раз в год. Подавать на первой неделе. Взнос ≈ ¥9 800, невозвратный, без исключений.",
          },
          status: "todo",
          critical: true,
        },
        {
          id: "y3-d",
          period: "Feb 2029",
          title: {
            en: "First screening result → post originals",
            ru: "Результат первого отбора → отправить оригиналы",
          },
          detail: {
            en: "If shortlisted: original documents by registered mail, deadline mid-March. Postal delay is your problem, not theirs.",
            ru: "Если прошёл: оригиналы документов заказным письмом, дедлайн — середина марта. Задержка почты — твоя проблема, не их.",
          },
          status: "todo",
        },
        {
          id: "y3-e",
          period: "Feb – Mar 2029",
          title: {
            en: "ZOOM TECHNICAL INTERVIEW",
            ru: "ТЕХНИЧЕСКОЕ ZOOM-ИНТЕРВЬЮ",
          },
          detail: {
            en: "Math and physics at EJU level, explained out loud in English. Plus: why Informatics, why Kyoto specifically. The single most important hour of three years.",
            ru: "Математика и физика на уровне EJU, вслух и по-английски. Плюс: почему информатика, почему именно Киото. Самый важный час за три года.",
          },
          status: "todo",
          critical: true,
        },
        {
          id: "y3-f",
          period: "Apr – Jun 2029",
          title: {
            en: "Result → MEXT Embassy as parallel track",
            ru: "Результат → посольство MEXT как параллельный трек",
          },
          detail: {
            en: "iUP result lands in April. Embassy applications open after — so the fallback costs nothing but adds ~1.5 years if taken.",
            ru: "Результат iUP приходит в апреле. Подача в посольство открывается после — так что запасной вариант ничего не стоит, но добавляет ~1,5 года, если им воспользоваться.",
          },
          status: "todo",
        },
      ],
    },
  ],

  projects: [
    {
      id: "p1",
      index: "01",
      year: { en: "9th Grade", ru: "9 класс" },
      name: "Flash Manager",
      pitch: {
        en: "A safe control surface for Android custom flashing.",
        ru: "Безопасная панель управления для кастомной прошивки Android.",
      },
      detail: {
        en: "FastAPI wraps ADB/Fastboot in a guarded API — device state checks, backup before flash, a log of every step. React dashboard for connected devices. An aiogram bot pings you when a 20-minute flash finishes.",
        ru: "FastAPI оборачивает ADB/Fastboot в защищённый API — проверка состояния устройства, бэкап перед прошивкой, лог каждого шага. React-панель для подключённых устройств. Бот на aiogram пингует, когда 20-минутная прошивка завершена.",
      },
      stack: ["Python", "FastAPI", "React", "ADB / Fastboot", "aiogram"],
      signal: {
        en: "Hardware layer → modern web interface, end to end.",
        ru: "Уровень железа → современный веб-интерфейс, от начала до конца.",
      },
      status: "current",
    },
    {
      id: "p2",
      index: "02",
      year: { en: "10th Grade", ru: "10 класс" },
      name: "Sensor Hub",
      pitch: {
        en: "A salvaged tablet becomes an IoT data server.",
        ru: "Списанный планшет становится IoT-сервером данных.",
      },
      detail: {
        en: "Termux or a light Linux on a rescued tablet. Sensors over USB-OTG or Bluetooth, a Python service streaming into SQLite/Postgres, a React dashboard charting it live.",
        ru: "Termux или лёгкий Linux на спасённом планшете. Датчики через USB-OTG или Bluetooth, Python-сервис пишет в SQLite/Postgres, React-панель строит графики в реальном времени.",
      },
      stack: ["Python", "Linux", "SQLite", "React", "Recharts"],
      signal: {
        en: "Sensor systems and data streams — the actual subject matter of the lab.",
        ru: "Сенсорные системы и потоки данных — ровно то, чем занимается лаборатория.",
      },
      status: "todo",
    },
    {
      id: "p3",
      index: "03",
      year: { en: "10th – 11th Grade", ru: "10–11 класс" },
      name: "Mi Band Telemetry",
      pitch: {
        en: "Open telemetry from a fitness tracker, read and modelled.",
        ru: "Открытая телеметрия с фитнес-браслета: считать и смоделировать.",
      },
      detail: {
        en: "Read the band over BLE with bleak, store locally, visualise in React. Then a simple model — even linear regression — over sleep and activity patterns.",
        ru: "Читать браслет по BLE через bleak, хранить локально, визуализировать в React. Затем простая модель — хоть линейная регрессия — по паттернам сна и активности.",
      },
      stack: ["Python", "bleak / BLE", "scikit-learn", "React"],
      signal: {
        en: "Data science and HCI, from your own hardware.",
        ru: "Data science и HCI на собственном железе.",
      },
      status: "todo",
    },
    {
      id: "p4",
      index: "04",
      year: { en: "11th Grade", ru: "11 класс" },
      name: "Physics Simulator",
      pitch: {
        en: "The EJU mathematics, running as an engine.",
        ru: "Математика EJU, запущенная как движок.",
      },
      detail: {
        en: "Charged particles in an electromagnetic field, or coupled pendulums. Python for the numerics, Canvas or Three.js for the render. The strongest project to submit — it makes the maths visible.",
        ru: "Заряженные частицы в электромагнитном поле или связанные маятники. Python для вычислений, Canvas или Three.js для отрисовки. Самый сильный проект для подачи — он делает математику видимой.",
      },
      stack: ["Python", "NumPy", "Canvas / Three.js", "React"],
      signal: {
        en: "The bridge between the exam preparation and the engineering. Worth more than another bot.",
        ru: "Мост между подготовкой к экзамену и инженерией. Ценнее, чем ещё один бот.",
      },
      status: "todo",
    },
  ],

  routes: {
    iup: {
      name: "Kyoto iUP",
      verdict: { en: "Primary track", ru: "Основной трек" },
      rows: [
        [
          { en: "Who selects", ru: "Кто отбирает" },
          { en: "Kyoto University, directly", ru: "Киотский университет напрямую" },
        ],
        [
          { en: "Japanese at application", ru: "Японский при подаче" },
          { en: "Not required", ru: "Не требуется" },
        ],
        [
          { en: "Format", ru: "Формат" },
          {
            en: "Documents → online interview (Zoom)",
            ru: "Документы → онлайн-интервью (Zoom)",
          },
        ],
        [
          { en: "Reaches Informatics", ru: "Поступление на Informatics" },
          { en: "Oct 2029 → Apr 2030", ru: "окт 2029 → апр 2030" },
        ],
        [
          { en: "Funding", ru: "Финансирование" },
          {
            en: "Admission fee waived, tuition waived, ¥120,000/mo during prep",
            ru: "Без вступительного взноса, без платы за обучение, ¥120 000/мес на время подготовки",
          },
        ],
        [
          { en: "Risk for CS", ru: "Риск для CS" },
          {
            en: "Low — Informatics is an official iUP destination",
            ru: "Низкий — Informatics официально входит в iUP",
          },
        ],
      ],
    },
    mext: {
      name: "MEXT Embassy Recommendation",
      verdict: { en: "Parallel fallback", ru: "Параллельный запасной" },
      rows: [
        [
          { en: "Who selects", ru: "Кто отбирает" },
          {
            en: "Embassy of Japan, Tashkent → MEXT",
            ru: "Посольство Японии, Ташкент → MEXT",
          },
        ],
        [
          { en: "Japanese at application", ru: "Японский при подаче" },
          {
            en: "Not required — but mandatory within a year",
            ru: "Не требуется — но обязателен в течение года",
          },
        ],
        [
          { en: "Format", ru: "Формат" },
          { en: "Written exams at the embassy", ru: "Письменные экзамены в посольстве" },
        ],
        [
          { en: "Reaches Informatics", ru: "Поступление на Informatics" },
          {
            en: "~2 years — one full year of language prep first",
            ru: "~2 года — сначала целый год языковой подготовки",
          },
        ],
        [
          { en: "Funding", ru: "Финансирование" },
          {
            en: "Full, after passing the embassy exam",
            ru: "Полное, после сдачи экзамена в посольстве",
          },
        ],
        [
          { en: "Risk for CS", ru: "Риск для CS" },
          {
            en: "High — the regular Informatics faculty teaches in Japanese",
            ru: "Высокий — обычный факультет Informatics преподаёт на японском",
          },
        ],
      ],
    },
  },

  sprint: {
    label: { en: "Next 90 days", ru: "Ближайшие 90 дней" },
    warning: {
      en: "Do not let these stretch. The plan starts here or it does not start.",
      ru: "Не дай этому растянуться. План начинается здесь — или не начинается вовсе.",
    },
    tasks: [
      {
        id: "s1",
        title: {
          en: "Sit an IELTS diagnostic test",
          ru: "Пройти диагностический IELTS",
        },
        detail: {
          en: "Full test, four modules scored separately. You cannot aim at 7.0 without knowing the start.",
          ru: "Полный тест, четыре модуля с раздельной оценкой. Нельзя целиться в 7.0, не зная старт.",
        },
        status: "done",
      },
      {
        id: "s2",
        title: {
          en: "Open AoPS Introduction to Algebra & MIT OCW 18.01",
          ru: "Открыть AoPS Introduction to Algebra и MIT OCW 18.01",
        },
        detail: {
          en: "3–4 hours a week, from this month. Not next term.",
          ru: "3–4 часа в неделю, с этого месяца. Не со следующей четверти.",
        },
        status: "current",
      },
      {
        id: "s3",
        title: {
          en: "Publish every existing bot and component to GitHub",
          ru: "Опубликовать все готовые боты и компоненты на GitHub",
        },
        detail: {
          en: "English README each: problem, architecture sketch, how to run, known limits. One weekend of work.",
          ru: "К каждому английский README: задача, набросок архитектуры, как запустить, известные ограничения. Работа на одни выходные.",
        },
        status: "current",
      },
      {
        id: "s4",
        title: { en: "Start the Kyoto Log", ru: "Завести «Киото-журнал»" },
        detail: {
          en: "One document. Every month: what moved on grades, English, mathematics, portfolio. Your only defence against three years blurring.",
          ru: "Один документ. Каждый месяц: что сдвинулось по оценкам, английскому, математике, портфолио. Единственная защита от того, что три года сольются в туман.",
        },
        status: "todo",
      },
    ],
  },
};

/* ---------------------------------------------------------------- i18n ---- */

const COPY = {
  en: {
    subtitle:
      "Faculty of Engineering → Informatics & Mathematical Science (Computer Science)",
    timeframe: "3 years · age 15 → 18",
    from: "From",
    to: "Target",
    readiness: "Mission readiness",
    timelineTitle: "The three years",
    timelineSub: "Expand a year to see the months. Order carries information here.",
    portfolioTitle: "Fusion portfolio",
    portfolioSub:
      "Four projects. Each one puts hardware and software in the same repository — that is the part almost no other applicant has.",
    routesTitle: "Two routes, not two equals",
    routesSub:
      "You wrote “iUP or MEXT”. They do not arrive at the same place at the same time.",
    sprintSub: "Four things. Nothing else competes with them right now.",
    done: "Completed",
    current: "In progress",
    todo: "Locked",
    stack: "Stack",
    signal: "Why it counts",
    expand: "Expand",
    collapse: "Collapse",
    cycleHint: "Click to change status",
    persistNote:
      "Progress is saved on this device automatically. Click any status — sprint, month or project — to update it.",
    reset: "Reset",
    resetConfirm: "Reset all progress to the plan defaults?",
    missionFile: "Mission file",
    hardDeadline: "hard deadline",
    footer:
      "Fergana → Kyoto · Application window opens Nov 2, 2028 · Enrolment Apr 2030",
  },
  ru: {
    subtitle:
      "Факультет инженерии → Informatics & Mathematical Science (Computer Science)",
    timeframe: "3 года · 15 → 18 лет",
    from: "Откуда",
    to: "Цель",
    readiness: "Готовность к миссии",
    timelineTitle: "Три года",
    timelineSub: "Разверни год, чтобы увидеть месяцы. Порядок здесь несёт смысл.",
    portfolioTitle: "Гибридное портфолио",
    portfolioSub:
      "Четыре проекта. В каждом железо и софт лежат в одном репозитории — этого почти ни у кого из абитуриентов нет.",
    routesTitle: "Два маршрута, но не равнозначных",
    routesSub:
      "Ты написал «iUP или MEXT». Они не приводят в одно и то же место в одно и то же время.",
    sprintSub: "Четыре пункта. Прямо сейчас ничто с ними не конкурирует.",
    done: "Сделано",
    current: "В работе",
    todo: "Заблокировано",
    stack: "Стек",
    signal: "Почему это важно",
    expand: "Развернуть",
    collapse: "Свернуть",
    cycleHint: "Нажми, чтобы сменить статус",
    persistNote:
      "Прогресс сохраняется на этом устройстве автоматически. Нажми на любой статус — спринт, месяц или проект — чтобы обновить его.",
    reset: "Сброс",
    resetConfirm: "Сбросить весь прогресс к плану по умолчанию?",
    missionFile: "Досье миссии",
    hardDeadline: "жёсткий дедлайн",
    footer:
      "Фергана → Киото · Окно подачи открывается 2 ноября 2028 · Зачисление апрель 2030",
  },
};

/* --------------------------------------------------------------- theme ---- */

const C = {
  bg: "#080B14",
  panel: "rgba(19, 25, 43, 0.62)",
  line: "rgba(94, 234, 212, 0.14)",
  teal: "#2DD4BF",
  cyan: "#22D3EE",
  indigo: "#818CF8",
  amber: "#FBBF24",
  dim: "#64748B",
};

const STATUS = {
  done: { key: "done", color: C.teal, weight: 1 },
  current: { key: "current", color: C.cyan, weight: 0.5 },
  todo: { key: "todo", color: C.dim, weight: 0 },
};

/* --------------------------------------------------------------- icons ---- */

const Ico = ({ d, size = 16, stroke = "currentColor", fill = "none" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke={stroke}
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {d}
  </svg>
);

const IconCheck = (p) => <Ico {...p} d={<polyline points="20 6 9 17 4 12" />} />;
const IconDot = (p) => <Ico {...p} d={<circle cx="12" cy="12" r="4" />} />;
const IconLock = (p) => (
  <Ico
    {...p}
    d={
      <>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      </>
    }
  />
);
const IconChevron = (p) => <Ico {...p} d={<polyline points="6 9 12 15 18 9" />} />;
const IconAlert = (p) => (
  <Ico
    {...p}
    d={
      <>
        <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </>
    }
  />
);
const IconTerminal = (p) => (
  <Ico
    {...p}
    d={
      <>
        <polyline points="4 17 10 11 4 5" />
        <line x1="12" y1="19" x2="20" y2="19" />
      </>
    }
  />
);
const IconPin = (p) => (
  <Ico
    {...p}
    d={
      <>
        <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
        <circle cx="12" cy="10" r="3" />
      </>
    }
  />
);
const IconArrow = (p) => (
  <Ico
    {...p}
    d={
      <>
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="12 5 19 12 12 19" />
      </>
    }
  />
);

const StatusGlyph = ({ status, size = 14 }) => {
  const c = STATUS[status].color;
  if (status === "done") return <IconCheck size={size} stroke={c} />;
  if (status === "current") return <IconDot size={size} stroke={c} fill={c} />;
  return <IconLock size={size} stroke={c} />;
};

/* ------------------------------------------------------------- helpers ---- */

const allNodes = (plan) => [
  ...plan.years.flatMap((y) => y.months),
  ...plan.projects,
  ...plan.sprint.tasks,
];

/* Effective status = the student's saved override, falling back to the
   PLAN default. This is the single lens every derived number looks through. */
const effStatus = (node, overrides) => overrides[node.id] || node.status;

const readiness = (nodes, overrides) => {
  const total = nodes.length;
  const earned = nodes.reduce(
    (s, n) => s + STATUS[effStatus(n, overrides)].weight,
    0
  );
  return total ? Math.round((earned / total) * 100) : 0;
};

const yearProgress = (year, overrides) => readiness(year.months, overrides);

/* ------------------------------------------------------------ fragments --- */

const Eyebrow = ({ children }) => (
  <div
    className="font-mono text-[10px] uppercase"
    style={{ letterSpacing: "0.22em", color: C.teal }}
  >
    {children}
  </div>
);

const Panel = ({ children, className = "", style = {} }) => (
  <div
    className={`rounded-xl border backdrop-blur-xl ${className}`}
    style={{
      background: C.panel,
      borderColor: C.line,
      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)",
      ...style,
    }}
  >
    {children}
  </div>
);

const StatusPill = ({ status, t }) => (
  <span
    className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase"
    style={{
      color: STATUS[status].color,
      borderColor: `${STATUS[status].color}33`,
      background: `${STATUS[status].color}0F`,
      letterSpacing: "0.12em",
    }}
  >
    <StatusGlyph status={status} size={11} />
    {t[status]}
  </span>
);

/* ------------------------------------------- signature: readiness strip --- */
/* Every node in the plan is one tick. The meter is not a number with a bar
   under it — it is the plan itself, rendered at 3px wide.                    */

const ReadinessStrip = ({ nodes, pct, label, lang, reduce }) => (
  <div className="w-full">
    <div className="mb-2 flex items-end justify-between">
      <Eyebrow>{label}</Eyebrow>
      <div className="flex items-baseline gap-1">
        <motion.span
          key={pct}
          initial={reduce ? false : { opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-mono text-2xl font-semibold tabular-nums"
          style={{ color: C.teal }}
        >
          {pct}
        </motion.span>
        <span className="font-mono text-xs" style={{ color: C.dim }}>
          %
        </span>
      </div>
    </div>

    <div className="flex h-8 items-end gap-[3px]">
      {nodes.map((n, i) => {
        const s = STATUS[n.status];
        const h = n.status === "done" ? 32 : n.status === "current" ? 22 : 10;
        return (
          <motion.div
            key={n.id}
            initial={reduce ? false : { height: 4, opacity: 0 }}
            animate={{ height: h, opacity: 1 }}
            transition={{ delay: reduce ? 0 : i * 0.018, duration: 0.4 }}
            className="flex-1 rounded-sm"
            style={{
              background: s.color,
              opacity: n.status === "todo" ? 0.28 : 1,
              boxShadow:
                n.status === "todo" ? "none" : `0 0 12px ${s.color}66`,
            }}
            title={`${L(n.title, lang) || n.name} — ${n.status}`}
          />
        );
      })}
    </div>

    <div
      className="mt-2 flex justify-between font-mono text-[10px]"
      style={{ color: C.dim, letterSpacing: "0.1em" }}
    >
      <span>SEP 2026</span>
      <span>APR 2030 · KYOTO</span>
    </div>
  </div>
);

/* ------------------------------------------------------------ sections ---- */

const Hero = ({ nodes, pct, t, lang, setLang, onReset, canReset, reduce }) => (
  <header className="relative overflow-hidden px-6 pb-10 pt-12 md:px-10 md:pt-16">
    <div
      className="pointer-events-none absolute -top-40 left-1/4 h-80 w-80 rounded-full"
      style={{ background: C.teal, filter: "blur(160px)", opacity: 0.14 }}
    />
    <div
      className="pointer-events-none absolute -top-24 right-1/4 h-72 w-72 rounded-full"
      style={{ background: C.indigo, filter: "blur(160px)", opacity: 0.12 }}
    />

    <div className="relative mx-auto max-w-5xl">
      <div className="mb-6 flex items-start justify-between gap-4">
        <Eyebrow>
          {t.missionFile} · {PLAN.student}
        </Eyebrow>
        <div className="flex items-center gap-2">
          {canReset && (
            <button
              onClick={onReset}
              className="rounded-full border px-3 py-1 font-mono text-[10px] uppercase transition-colors hover:bg-white/[0.04]"
              style={{ borderColor: C.line, color: C.dim, letterSpacing: "0.14em" }}
            >
              {t.reset}
            </button>
          )}
          <div
            className="flex overflow-hidden rounded-full border font-mono text-[10px]"
            style={{ borderColor: C.line }}
          >
            {["en", "ru"].map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className="px-3 py-1 uppercase transition-colors"
                style={{
                  letterSpacing: "0.14em",
                  background: lang === l ? `${C.teal}1A` : "transparent",
                  color: lang === l ? C.teal : C.dim,
                }}
                aria-pressed={lang === l}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      <motion.h1
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-4xl font-bold leading-[0.95] tracking-tight text-white md:text-6xl"
        style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
      >
        MISSION:
        <br />
        <span style={{ color: C.teal, textShadow: `0 0 40px ${C.teal}55` }}>
          KYOTO UNIVERSITY
        </span>
      </motion.h1>

      <motion.p
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.6 }}
        className="mt-4 max-w-2xl text-sm leading-relaxed md:text-base"
        style={{ color: "#94A3B8" }}
      >
        {t.subtitle}
      </motion.p>

      <div
        className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-xs"
        style={{ color: C.dim }}
      >
        <span>{t.timeframe}</span>
        <span className="flex items-center gap-1.5">
          <IconPin size={13} stroke={C.dim} />
          {t.from}: {L(PLAN.origin, lang)}
        </span>
        <span className="flex items-center gap-1.5">
          <IconArrow size={13} stroke={C.teal} />
          <span style={{ color: C.teal }}>
            {t.to}: {L(PLAN.target, lang)}
          </span>
        </span>
      </div>

      <Panel className="mt-8 p-5 md:p-6">
        <ReadinessStrip
          nodes={nodes}
          pct={pct}
          label={t.readiness}
          lang={lang}
          reduce={reduce}
        />
      </Panel>
    </div>
  </header>
);

const MonthRow = ({ m, status, onCycle, t, lang, reduce, last }) => (
  <motion.li
    initial={reduce ? false : { opacity: 0, x: -8 }}
    animate={{ opacity: 1, x: 0 }}
    className="relative flex gap-4 pl-1"
  >
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={onCycle}
        title={`${L(m.title, lang)} — ${t[status]} · ${t.cycleHint}`}
        aria-label={`${L(m.title, lang)}: ${t[status]}. ${t.cycleHint}`}
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-transform hover:scale-110"
        style={{
          borderColor: `${STATUS[status].color}55`,
          background: `${STATUS[status].color}14`,
        }}
      >
        <StatusGlyph status={status} size={11} />
      </button>
      {!last && (
        <div
          className="w-px flex-1"
          style={{ background: `${C.line}`, minHeight: 12 }}
        />
      )}
    </div>

    <div className="pb-5">
      <div className="flex flex-wrap items-center gap-2">
        <span
          className="font-mono text-[10px] uppercase"
          style={{ color: C.dim, letterSpacing: "0.14em" }}
        >
          {m.period}
        </span>
        {m.critical && (
          <span
            className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-mono text-[9px] uppercase"
            style={{
              color: C.amber,
              background: `${C.amber}14`,
              letterSpacing: "0.14em",
            }}
          >
            <IconAlert size={10} stroke={C.amber} />
            {t.hardDeadline}
          </span>
        )}
      </div>
      <div className="mt-1 text-sm font-semibold text-slate-100">
        {L(m.title, lang)}
      </div>
      <p className="mt-1 max-w-xl text-xs leading-relaxed" style={{ color: "#8B9AB0" }}>
        {L(m.detail, lang)}
      </p>
    </div>
  </motion.li>
);

const YearCard = ({
  year,
  open,
  onToggle,
  overrides,
  onCycle,
  t,
  lang,
  reduce,
}) => {
  const pct = yearProgress(year, overrides);
  return (
    <Panel className="overflow-hidden">
      <button
        onClick={onToggle}
        aria-expanded={open}
        className="group flex w-full items-center gap-4 p-5 text-left transition-colors hover:bg-white/[0.03] md:p-6"
      >
        <div className="relative h-12 w-12 shrink-0">
          <svg viewBox="0 0 44 44" className="h-12 w-12 -rotate-90">
            <circle cx="22" cy="22" r="19" fill="none" stroke={C.line} strokeWidth="3" />
            <motion.circle
              cx="22"
              cy="22"
              r="19"
              fill="none"
              stroke={C.teal}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 19}
              initial={reduce ? false : { strokeDashoffset: 2 * Math.PI * 19 }}
              animate={{ strokeDashoffset: 2 * Math.PI * 19 * (1 - pct / 100) }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              style={{ filter: `drop-shadow(0 0 6px ${C.teal}88)` }}
            />
          </svg>
          <span
            className="absolute inset-0 flex items-center justify-center font-mono text-[10px] tabular-nums"
            style={{ color: C.teal }}
          >
            {pct}%
          </span>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <span
              className="text-lg font-semibold text-white"
              style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
            >
              {L(year.grade, lang)}
            </span>
            <span className="font-mono text-[11px]" style={{ color: C.dim }}>
              {year.span}
            </span>
          </div>
          <div className="mt-0.5 text-sm" style={{ color: C.cyan }}>
            {L(year.focus, lang)}
          </div>
          <p className="mt-1 hidden text-xs italic md:block" style={{ color: "#7A8AA0" }}>
            {L(year.thesis, lang)}
          </p>
        </div>

        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25 }}>
          <IconChevron size={18} stroke={open ? C.teal : C.dim} />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="body"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={reduce ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.32, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="border-t px-5 pt-5 md:px-6" style={{ borderColor: C.line }}>
              <ul>
                {year.months.map((m, i) => (
                  <MonthRow
                    key={m.id}
                    m={m}
                    status={effStatus(m, overrides)}
                    onCycle={() => onCycle(m.id, m.status)}
                    t={t}
                    lang={lang}
                    reduce={reduce}
                    last={i === year.months.length - 1}
                  />
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Panel>
  );
};

const ProjectCard = ({ p, status, open, onToggle, onCycle, t, lang, reduce }) => (
  <Panel className="overflow-hidden">
    <div className="flex items-start justify-between gap-3 p-5">
      <button
        onClick={onToggle}
        aria-expanded={open}
        className="-m-2 min-w-0 flex-1 rounded-lg p-2 text-left transition-colors hover:bg-white/[0.03]"
      >
        <div className="flex items-center gap-2">
          <span
            className="font-mono text-xs"
            style={{ color: STATUS[status].color }}
          >
            {p.index}
          </span>
          <span className="font-mono text-[10px]" style={{ color: C.dim }}>
            {L(p.year, lang)}
          </span>
        </div>
        <h3
          className="mt-1.5 text-base font-semibold text-white"
          style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
        >
          {p.name}
        </h3>
        <p className="mt-1 text-xs" style={{ color: "#8B9AB0" }}>
          {L(p.pitch, lang)}
        </p>
      </button>
      <button
        type="button"
        onClick={onCycle}
        title={t.cycleHint}
        aria-label={`${p.name}: ${t[status]}. ${t.cycleHint}`}
        className="shrink-0 transition-transform hover:scale-105"
      >
        <StatusPill status={status} t={t} />
      </button>
    </div>

    <AnimatePresence initial={false}>
      {open && (
        <motion.div
          initial={reduce ? false : { height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={reduce ? undefined : { height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          <div className="border-t px-5 py-4" style={{ borderColor: C.line }}>
            <p className="text-xs leading-relaxed" style={{ color: "#94A3B8" }}>
              {L(p.detail, lang)}
            </p>

            <div className="mt-4">
              <div
                className="font-mono text-[9px] uppercase"
                style={{ color: C.dim, letterSpacing: "0.16em" }}
              >
                {t.stack}
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {p.stack.map((s) => (
                  <span
                    key={s}
                    className="rounded border px-2 py-0.5 font-mono text-[10px]"
                    style={{ borderColor: C.line, color: "#9FB3C8" }}
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <div
              className="mt-4 border-l-2 pl-3"
              style={{ borderColor: `${C.cyan}66` }}
            >
              <div
                className="font-mono text-[9px] uppercase"
                style={{ color: C.cyan, letterSpacing: "0.16em" }}
              >
                {t.signal}
              </div>
              <p className="mt-1 text-xs" style={{ color: "#94A3B8" }}>
                {L(p.signal, lang)}
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  </Panel>
);

const RouteColumn = ({ route, primary, lang }) => (
  <Panel
    className="p-5 md:p-6"
    style={
      primary
        ? {
            borderColor: `${C.teal}44`,
            boxShadow: `inset 0 1px 0 rgba(255,255,255,0.04), 0 0 40px ${C.teal}14`,
          }
        : {}
    }
  >
    <div className="flex items-center justify-between gap-3">
      <h3
        className="text-lg font-semibold text-white"
        style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
      >
        {route.name}
      </h3>
      <span
        className="rounded-full px-2.5 py-0.5 font-mono text-[10px] uppercase"
        style={{
          letterSpacing: "0.12em",
          color: primary ? C.teal : C.dim,
          background: primary ? `${C.teal}14` : "rgba(148,163,184,0.08)",
        }}
      >
        {L(route.verdict, lang)}
      </span>
    </div>

    <dl className="mt-5 space-y-3">
      {route.rows.map(([k, v]) => (
        <div
          key={L(k, "en")}
          className="border-t pt-3"
          style={{ borderColor: C.line }}
        >
          <dt
            className="font-mono text-[9px] uppercase"
            style={{ color: C.dim, letterSpacing: "0.16em" }}
          >
            {L(k, lang)}
          </dt>
          <dd
            className="mt-1 text-xs leading-relaxed"
            style={{ color: primary ? "#CBD5E1" : "#8B9AB0" }}
          >
            {L(v, lang)}
          </dd>
        </div>
      ))}
    </dl>
  </Panel>
);

const SprintTracker = ({ sprint, overrides, onCycle, t, lang, reduce }) => (
  <Panel
    className="p-5 md:p-8"
    style={{
      borderColor: `${C.amber}33`,
      boxShadow: `inset 0 1px 0 rgba(255,255,255,0.04), 0 0 60px ${C.amber}0F`,
    }}
  >
    <div className="flex flex-wrap items-center gap-3">
      <IconTerminal size={16} stroke={C.amber} />
      <h2
        className="text-xl font-bold text-white md:text-2xl"
        style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
      >
        {L(sprint.label, lang)}
      </h2>
    </div>
    <p className="mt-2 text-xs" style={{ color: C.amber }}>
      {L(sprint.warning, lang)}
    </p>
    <p className="mt-1 text-xs" style={{ color: "#8B9AB0" }}>
      {t.sprintSub}
    </p>

    <ul className="mt-6 space-y-2">
      {sprint.tasks.map((task, i) => {
        const status = effStatus(task, overrides);
        return (
          <motion.li
            key={task.id}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduce ? 0 : i * 0.06 }}
          >
            <button
              onClick={() => onCycle(task.id, task.status)}
              className="group flex w-full items-start gap-3 rounded-lg border p-3 text-left transition-colors hover:bg-white/[0.03] md:p-4"
              style={{ borderColor: C.line }}
            >
              <span
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-all"
                style={{
                  borderColor:
                    status === "todo" ? `${C.dim}66` : STATUS[status].color,
                  background:
                    status === "done" ? `${C.teal}22` : "transparent",
                }}
              >
                {status !== "todo" && <StatusGlyph status={status} size={12} />}
              </span>

              <span className="min-w-0 flex-1">
                <span
                  className="block text-sm font-medium transition-colors"
                  style={{
                    color: status === "done" ? "#64748B" : "#E2E8F0",
                    textDecoration: status === "done" ? "line-through" : "none",
                  }}
                >
                  {L(task.title, lang)}
                </span>
                <span
                  className="mt-1 block text-xs leading-relaxed"
                  style={{ color: "#7A8AA0" }}
                >
                  {L(task.detail, lang)}
                </span>
              </span>

              <StatusPill status={status} t={t} />
            </button>
          </motion.li>
        );
      })}
    </ul>

    <p className="mt-5 font-mono text-[10px]" style={{ color: C.dim }}>
      {t.persistNote}
    </p>
  </Panel>
);

const SectionHead = ({ title, sub }) => (
  <div className="mb-6">
    <h2
      className="text-2xl font-bold text-white md:text-3xl"
      style={{ fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
    >
      {title}
    </h2>
    <p className="mt-2 max-w-2xl text-sm" style={{ color: "#8B9AB0" }}>
      {sub}
    </p>
  </div>
);

/* ============================================================== ROOT ====== */

export default function KyotoMissionDashboard() {
  const reduce = useReducedMotion();
  const [lang, setLang] = useLocalStorage("kyoto:lang:v1", "en");
  const [openYear, setOpenYear] = useState("y1");
  const [openProject, setOpenProject] = useState("p1");

  // Status overrides, keyed by node id, persisted to localStorage. PLAN stays
  // the default source of truth; this layer records what the student ticks off
  // and survives reloads. Empty by default → the plan shows as authored.
  const [overrides, setOverrides] = useLocalStorage("kyoto:status-overrides:v1", {});

  const cycle = useCallback(
    (id, base) =>
      setOverrides((o) => ({
        ...o,
        [id]: STATUS_CYCLE[o[id] || base],
      })),
    [setOverrides]
  );

  const t = COPY[lang];

  const resetProgress = () => {
    if (typeof window !== "undefined" && !window.confirm(t.resetConfirm)) return;
    setOverrides({});
  };

  const nodes = useMemo(
    () =>
      allNodes(PLAN).map((n) => ({ ...n, status: effStatus(n, overrides) })),
    [overrides]
  );

  const pct = useMemo(() => readiness(nodes, {}), [nodes]);

  return (
    <div className="min-h-screen w-full" style={{ background: C.bg }}>
      <style>{`
        .kyoto-root { font-family: 'Inter', system-ui, sans-serif; }
        .kyoto-root .font-mono { font-family: 'JetBrains Mono', ui-monospace, monospace; }
        .kyoto-root ::selection { background: ${C.teal}33; }
        .kyoto-root :focus-visible {
          outline: 2px solid ${C.teal};
          outline-offset: 2px;
          border-radius: 6px;
        }
        @media (prefers-reduced-motion: reduce) {
          .kyoto-root * { animation: none !important; transition: none !important; }
        }
      `}</style>

      <div
        className="kyoto-root relative"
        style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, rgba(148,163,184,0.06) 1px, transparent 0)`,
          backgroundSize: "32px 32px",
        }}
      >
        <Hero
          nodes={nodes}
          pct={pct}
          t={t}
          lang={lang}
          setLang={setLang}
          onReset={resetProgress}
          canReset={Object.keys(overrides).length > 0}
          reduce={reduce}
        />

        <main className="mx-auto max-w-5xl space-y-16 px-6 pb-24 md:px-10">
          {/* B — timeline */}
          <section>
            <SectionHead title={t.timelineTitle} sub={t.timelineSub} />
            <div className="space-y-4">
              {PLAN.years.map((y) => (
                <YearCard
                  key={y.id}
                  year={y}
                  open={openYear === y.id}
                  onToggle={() => setOpenYear(openYear === y.id ? null : y.id)}
                  overrides={overrides}
                  onCycle={cycle}
                  t={t}
                  lang={lang}
                  reduce={reduce}
                />
              ))}
            </div>
          </section>

          {/* C — portfolio */}
          <section>
            <SectionHead title={t.portfolioTitle} sub={t.portfolioSub} />
            <div className="grid gap-4 md:grid-cols-2">
              {PLAN.projects.map((p) => (
                <ProjectCard
                  key={p.id}
                  p={p}
                  status={effStatus(p, overrides)}
                  open={openProject === p.id}
                  onToggle={() =>
                    setOpenProject(openProject === p.id ? null : p.id)
                  }
                  onCycle={() => cycle(p.id, p.status)}
                  t={t}
                  lang={lang}
                  reduce={reduce}
                />
              ))}
            </div>
          </section>

          {/* D — routes */}
          <section>
            <SectionHead title={t.routesTitle} sub={t.routesSub} />
            <div className="grid gap-4 md:grid-cols-2">
              <RouteColumn route={PLAN.routes.iup} primary lang={lang} />
              <RouteColumn route={PLAN.routes.mext} lang={lang} />
            </div>
          </section>

          {/* E — 90 days */}
          <section>
            <SprintTracker
              sprint={PLAN.sprint}
              overrides={overrides}
              onCycle={cycle}
              t={t}
              lang={lang}
              reduce={reduce}
            />
          </section>

          <footer
            className="border-t pt-6 font-mono text-[10px]"
            style={{ borderColor: C.line, color: C.dim }}
          >
            {t.footer}
          </footer>
        </main>
      </div>
    </div>
  );
}

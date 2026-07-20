<div align="center">

<br>

<img src="https://img.shields.io/badge/🎯-Mission:_Kyoto_University-2DD4BF?style=for-the-badge&labelColor=080B14" alt="Mission: Kyoto University" />

<br><br>

# 🎯 Mission: Kyoto University

An interactive, bilingual (EN/RU) single-page dashboard that maps and tracks a
three-year plan from **Fergana, Uzbekistan → Kyoto University**, Faculty of
Engineering — *Informatics & Mathematical Science (Computer Science)* — built
with **React**, **Vite**, **Tailwind CSS**, and **Framer Motion**.

<br>

[![CI](https://github.com/Luck1y1337/kyoto-mission/actions/workflows/ci.yml/badge.svg)](https://github.com/Luck1y1337/kyoto-mission/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)
![React](https://img.shields.io/badge/React_18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite_5-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_3-38BDF8?style=flat-square&logo=tailwindcss&logoColor=white)
![Framer Motion](https://img.shields.io/badge/Framer_Motion_11-0055FF?style=flat-square&logo=framer&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?style=flat-square&logo=pwa&logoColor=white)

<br><br>

<a href="https://kyoto-mission.netlify.app"><img src="https://img.shields.io/badge/🚀_Live_Demo-2DD4BF?style=for-the-badge&labelColor=080B14" alt="Live Demo" /></a>

<br><br>

<a href="https://kyoto-mission.netlify.app">Live Demo</a> •
<a href="#-about-the-project">About</a> •
<a href="#-features">Features</a> •
<a href="#-how-the-plan-works">How It Works</a> •
<a href="#️-tech-stack">Tech Stack</a> •
<a href="#-project-structure">Structure</a> •
<a href="#-getting-started">Getting Started</a> •
<a href="#-deployment">Deployment</a> •
<a href="#-license">License</a>

</div>

---

## 🎯 About the Project

**Mission: Kyoto University** turns a long, easy-to-blur three-year goal into a
single screen you can read in a minute and update in a second. It lays out the
whole path — school grades, IELTS, olympiad-level mathematics, a hardware +
software portfolio, and the Kyoto **iUP** application window — as a timeline of
concrete, dated steps.

Everything derives from one source of truth: a `PLAN` object at the top of
[`src/KyotoMissionDashboard.jsx`](src/KyotoMissionDashboard.jsx). Change a
status and the readiness meter, the per-year progress rings, and the percentages
all recompute automatically. Nothing else needs editing.

---

## ✨ Features

- **📊 Live readiness meter** — every node in the plan is one tick in a strip
  that *is* the plan, rendered at 3px wide. `done = 1`, `current = 0.5`,
  `todo = 0`.
- **🗓️ Three-year timeline** — expandable year cards with animated progress
  rings and month-by-month steps, including hard-deadline markers.
- **🧩 Fusion portfolio** — four projects that each put hardware and software in
  the same repository.
- **🧭 Two application routes** — Kyoto iUP vs. MEXT Embassy, compared side by
  side.
- **⚡ 90-day sprint tracker** — the four things that matter right now.
- **💾 Progress that persists** — click any status (sprint, month, or project)
  to cycle it; changes are saved to the device via `localStorage` and survive
  reloads. A **Reset** control restores the plan defaults.
- **🌍 Fully bilingual (EN/RU)** — both the UI and all mission content; the
  language choice is remembered.
- **📱 Installable PWA** — add to your home screen and use it offline.
- **♿ Accessible & motion-aware** — keyboard focus states, ARIA labels, and full
  `prefers-reduced-motion` support.

---

## 🔧 How the Plan Works

Every item carries a `status`:

```js
status: "done"     // completed
status: "current"  // in progress
status: "todo"     // not started yet
```

**Two ways to update it:**

1. **On the page** — click a status to cycle `todo → current → done`. Saved to
   your device only; great for personal day-to-day tracking.
2. **In code** — edit the `status` field in the `PLAN` object. This becomes the
   default everyone sees on deploy.

All translatable text is stored as `{ en, ru }` pairs; dates, ids, statuses,
project names, and the tech stack are plain strings. When editing content, keep
**both** languages in sync.

---

## 🛠️ Tech Stack

| Layer      | Choice                              |
| ---------- | ----------------------------------- |
| Framework  | React 18                            |
| Build tool | Vite 5                              |
| Styling    | Tailwind CSS 3                      |
| Animation  | Framer Motion 11                    |
| Tooling    | ESLint 9 (flat config) · Prettier   |
| PWA        | Web manifest + offline service worker |
| Hosting    | Netlify                             |

---

## 📁 Project Structure

```
kyoto-mission/
├── public/
│   ├── favicon.svg              # tab icon
│   ├── icon.svg                 # PWA / app icon
│   ├── og.png / og.svg          # social preview image + source
│   ├── manifest.webmanifest     # PWA manifest
│   └── sw.js                    # offline service worker
├── src/
│   ├── KyotoMissionDashboard.jsx # the whole app + the PLAN source of truth
│   ├── main.jsx                  # entry + service-worker registration
│   └── index.css                 # Tailwind entry
├── scripts/
│   └── gen-og.mjs                # regenerate og.png from og.svg
├── .github/workflows/ci.yml      # lint + build on every push/PR
├── index.html
├── netlify.toml
└── vite.config.js
```

---

## 🚀 Getting Started

```bash
# install dependencies
npm install

# start the dev server
npm run dev

# build for production (output in dist/)
npm run build

# preview the production build
npm run preview
```

### Code quality

```bash
npm run lint      # ESLint (React + hooks)
npm run format    # Prettier
```

---

## 🌐 Deployment

The project ships with a [`netlify.toml`](netlify.toml) — Netlify picks up the
build settings automatically:

- **Build command:** `npm run build`
- **Publish directory:** `dist`

Connect the repository in Netlify (*Add new site → Import an existing project*)
and every push to `main` triggers a fresh deploy. The included GitHub Actions
workflow runs `lint` + `build` on every push and pull request.

### Install on your phone

Open the deployed site in a mobile browser → **Add to Home Screen**. It installs
as a standalone app and keeps working offline.

---

## 📄 License

Released under the [MIT License](LICENSE) — © 2026 Luck1y1337.

<div align="center">
<br>
<sub>Fergana → Kyoto · Application window opens Nov 2, 2028 · Enrolment Apr 2030</sub>
</div>

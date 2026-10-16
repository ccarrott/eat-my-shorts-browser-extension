# 1. Core Tooling (Zero Boilerplate)
- **Framework:** Use **WXT** (`wxt.dev`) with Vanilla TypeScript. 
  - *Why:* WXT auto-generates `manifest.json` for Chrome, Edge, and Firefox from the `entrypoints/` folder and handles cross-browser polyfills automatically. Do NOT write manual Webpack/Rollup configs or manually maintain multiple `manifest.json` files.
- **UI:** Vanilla HTML + CSS + TypeScript for the popup. Do NOT install React, Vue, Tailwind, or external state libraries (Redux/Zustand) for a 4-toggle menu.

# 2. Strict File Tree Contract
Keep the codebase flat and readable. Do not exceed this structure unless strictly necessary:

├── entrypoints/
│   ├── popup/               # Popup UI (4 simple toggles)
│   │   ├── index.html
│   │   ├── main.ts
│   │   └── style.css
│   ├── youtube.content.ts   # Matches *://*.youtube.com/*
│   ├── instagram.content.ts # Matches *://*.instagram.com/*
│   ├── facebook.content.ts  # Matches *://*.facebook.com/*
│   └── tiktok.content.ts    # Matches *://*.tiktok.com/*
├── utils/
│   ├── storage.ts           # Single typed wrapper for browser.storage.local
│   ├── shield.ts            # Shared Closed Shadow DOM blur + video killer + anti-tamper observer
│   └── dom.ts               # Shared CSS injector + SPA URL change listener
└── wxt.config.ts

# 3. Anti-Overengineering Principles
- **Config-Driven Platform Scripts:** Each `*.content.ts` file should be under 80 lines of code. It should simply define that platform's specific CSS selectors and URL regexes, then pass them into the shared `utils/dom.ts` and `utils/shield.ts` functions.
- **No Background Worker Unless Necessary:** Do not create a `background.ts` service worker just to pass messages. Both `popup/main.ts` and the `*.content.ts` scripts must read/write directly to `utils/storage.ts` and react via `storage.onChanged`.
- **Colocation Over Abstraction:** Do not create separate `types/`, `constants/`, or `interfaces/` folders. Keep platform selectors inside their respective `*.content.ts` file, and keep storage types inside `utils/storage.ts`.
- **No Speculative Features:** Build only the 4 platform toggles, the feed CSS hider, and the full-page anti-tamper blur. Do not invent analytics, onboarding pages, or complex settings schemas unless asked.
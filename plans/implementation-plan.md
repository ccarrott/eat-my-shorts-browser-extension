# Implementation Plan: Eat My Shorts Extension

## Goal Description
Build a lightweight, high-performance, cross-browser extension (Chrome, Edge, Firefox) using **WXT** (`wxt.dev`) and Vanilla TypeScript that completely eradicates short-form video addictions across **YouTube Shorts, Instagram Reels, Facebook Reels, and TikTok**. 

The extension adheres strictly to the architectural contracts in `.gemini/gemini.md` and `.gemini/rules.md`:
- CSS-first feed suppression (preventing flickering/layout shifts).
- Instant cross-tab toggle synchronization via `browser.storage.local` with zero background service worker overhead.
- Anti-tamper DevTools protection and instant media neutralization via a Closed Shadow DOM shield (`utils/shield.ts`).
- Specialized handling for TikTok's static-URL infinite scroll behavior.

---

## User Review Required

> [!IMPORTANT]
> **TikTok Static-URL Infinite Scroll Behavior:**
> Unlike YouTube or Instagram where browsing standard feeds is separate from short-form video players, **TikTok's entire feed ecosystem (`/`, `/explore`, `/following`, `/friends`) consists exclusively of short-form vertical videos**. Scrolling does NOT update the URL.
> 
> Therefore, when the TikTok toggle is enabled, visiting ANY of these feed routes or direct video URLs immediately locks the page with the full-page shield and continuously destroys background `<video>` and `<audio>` elements. If the user navigates to non-short routes (e.g., account settings, coin balance, terms), the shield automatically disengages.

> [!NOTE]
> **Zero Service Worker Overhead:**
> As mandated by `gemini.md` and `rules.md`, no `background.ts` service worker is generated. All state changes are broadcast via `browser.storage.onChanged` directly into content script instances in active tabs.

---

## Open Questions
None. The specifications in `gemini.md` and `rules.md` explicitly define all architecture, tech stack, and state sync constraints.

---

## Proposed Changes

```
eat my shorts/
├── entrypoints/
│   ├── popup/
│   │   ├── index.html       # Minimal 4-toggle Vanilla UI
│   │   ├── main.ts          # Direct storage binding & toggle handlers
│   │   └── style.css        # Clean, modern, lightweight styling
│   ├── youtube.content.ts   # Matches *://*.youtube.com/*
│   ├── instagram.content.ts # Matches *://*.instagram.com/*
│   ├── facebook.content.ts  # Matches *://*.facebook.com/*
│   └── tiktok.content.ts    # Matches *://*.tiktok.com/*
├── utils/
│   ├── storage.ts           # Typed wrapper for browser.storage.local & onChanged
│   ├── shield.ts            # Closed Shadow DOM blur + video destruction + anti-tamper observer
│   └── dom.ts               # Dynamic CSS injection & SPA navigation hooks
├── public/                  # Assets (platform logos)
├── package.json             # WXT + TypeScript config
├── tsconfig.json            # Strict TypeScript configuration
└── wxt.config.ts            # WXT configuration (MV3, permissions: storage)
```

---

### Project Configuration & Build System

#### [NEW] `package.json`
- Configures WXT, TypeScript, and build scripts.
- Minimal dependencies: `wxt` as devDependency, zero UI frameworks.
- Build targets: Chrome/Edge default, Firefox via `-b firefox`.

```json
{
  "name": "eat-my-shorts",
  "version": "1.0.0",
  "description": "Block short-form videos across YouTube, Instagram, Facebook, and TikTok",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "wxt",
    "dev:firefox": "wxt -b firefox",
    "build": "wxt build",
    "build:firefox": "wxt build -b firefox",
    "zip": "wxt zip",
    "zip:firefox": "wxt zip -b firefox",
    "compile": "tsc --noEmit"
  },
  "devDependencies": {
    "typescript": "^5.7.3",
    "wxt": "^0.19.28"
  }
}
```

#### [NEW] `wxt.config.ts`
- Sets up Manifest V3 configuration.
- Permissions: `["storage"]`.
- Host permissions matching YouTube, Instagram, Facebook, and TikTok.

#### [NEW] `tsconfig.json`
- Strict TypeScript configuration with WXT type references.

---

### Shared Core Utilities (`utils/`)

#### [NEW] `utils/storage.ts`
- Strongly typed storage contract for the 4 platform toggles.
- Default state: all platforms blocked (`true`).
- Reactivity: `onPlatformToggle(platform, callback)` subscribes directly to `browser.storage.onChanged` without message passing.

```ts
export interface ExtensionConfig {
  youtube: boolean;
  instagram: boolean;
  facebook: boolean;
  tiktok: boolean;
}

export const DEFAULT_CONFIG: ExtensionConfig = {
  youtube: true,
  instagram: true,
  facebook: true,
  tiktok: true,
};
```

#### [NEW] `utils/dom.ts`
- **Dynamic `<style>` Manager:** `injectStyles(id: string, css: string)` and `removeStyles(id: string)`.
  - Ensures clean DOM insertion with `[data-ems-id]` attributes.
  - No DOM reflow spam; updates only when changed.
- **Unified SPA Route Tracker:** `onUrlChange(callback: (url: URL) => void): () => void`
  - Patches `history.pushState` and `history.replaceState`.
  - Listens to `popstate`, `hashchange`, and platform-specific events like `yt-navigate-finish`.
  - Returns a teardown function for clean cleanup.

#### [NEW] `utils/shield.ts`
- **Instant Media Neutralization:**
  - Queries all `<video>` and `<audio>` elements.
  - Pauses, strips `src`, empties `<source>` child tags, calls `.load()`, and removes the elements.
  - Patches `HTMLMediaElement.prototype.play` during active lock to reject all autoplay attempts.
- **Closed Shadow DOM Overlay:**
  - Creates a container with a randomized tag name (`ems-` + 6 random chars).
  - Uses `.attachShadow({ mode: 'closed' })` to encapsulate styles completely from external CSS and adblock rules.
  - Renders a modern, glassmorphic blur shield (`backdrop-filter: blur(28px); background: rgba(10, 10, 15, 0.88)`).
  - Displays a clean attention-recovery message with an option to return back or go to the home feed.
- **Self-Healing Anti-Tamper Engine:**
  - Single `MutationObserver` on `document.documentElement` watching `childList` and `attributes` (`style`, `class`, `hidden`, `id`).
  - If a user deletes the node or toggles CSS properties in DevTools, the observer catches the mutation in microtask timing, purges corrupted nodes, and re-injects a fresh randomized shield.
  - Mutation observer on subtree node additions purges newly mounted `<video>` nodes on infinite scroll platforms (TikTok).
  - Internal guard flags (`isOperating`) eliminate recursion and guarantee 0% idle CPU usage.

---

### Platform Content Scripts (`entrypoints/*.content.ts`)

All content scripts use `defineContentScript({ matches: [...], runAt: 'document_start', main() { ... } })` to inject styles before page paint. Each script remains under 80 lines.

#### [NEW] `entrypoints/youtube.content.ts`
- **Matches:** `*://*.youtube.com/*`
- **CSS Selectors:**
  - Sidebar: `ytd-guide-entry-renderer:has(a[href^="/shorts"])`, `ytd-mini-guide-entry-renderer:has(a[href^="/shorts"])`
  - Feeds: `ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts])`, `ytd-rich-section-renderer:has(a[href^="/shorts"])`, `ytd-reel-shelf-renderer`
  - Search: `ytd-video-renderer:has(a[href^="/shorts"])`, `ytd-compact-video-renderer:has(a[href^="/shorts"])`, `ytd-grid-video-renderer:has(a[href^="/shorts"])`
- **URL Rule:** `/^\/shorts(?:\/.*)?/i` -> activates shield.

#### [NEW] `entrypoints/instagram.content.ts`
- **Matches:** `*://*.instagram.com/*`
- **CSS Selectors:**
  - Navigation: `a[href^="/reels/"]`, `div:has(> a[href^="/reels/"])`
  - Feed & Explore: `article:has(a[href*="/reel/"])`, `article:has(a[href*="/reels/"])`, `main a[href^="/reel/"]`, `main a[href^="/reels/"]`
  - Profile: `a[href$="/reels/"]`
- **URL Rule:** `/^\/(?:reels|reel)(?:\/.*)?/i` -> activates shield.

#### [NEW] `entrypoints/facebook.content.ts`
- **Matches:** `*://*.facebook.com/*`
- **CSS Selectors:**
  - Navigation: `div[role="navigation"] a[href*="/reel/"]`, `div[role="navigation"] a[href*="/reels/"]`
  - Shelves: `div[data-pagelet*="Reel"]`, `div[data-pagelet*="Shorts"]`, `div[aria-label*="Reels"]`, `div[role="feed"] > div:has(a[href*="/reel/"])`
- **URL Rule:** `/^\/(?:reel|reels)(?:\/.*)?/i` -> activates shield.

#### [NEW] `entrypoints/tiktok.content.ts`
- **Matches:** `*://*.tiktok.com/*`
- **Direct Video URL Rule:** `/^\/@[^/]+\/video\/\d+/i` -> activates shield.
- **Static-URL Feed Routes:** `/`, `/explore`, `/following`, `/friends`, `/foryou` -> activates shield & continuous video/audio killer loop.

---

### Popup User Interface (`entrypoints/popup/`)

#### [NEW] `entrypoints/popup/index.html`
- Clean semantic structure:
  - App header with title and subtitle.
  - List of 4 platform toggles (YouTube Shorts, Instagram Reels, Facebook Reels, TikTok).
  - Platform brand icons (using workspace assets `youtube-logo.png`, `instagram.png`, `facebook-logo.png`, `tiktok-logo.png`).
  - Modern toggle switch elements with accessible labels.
  - Footer notice indicating real-time sync.

#### [NEW] `entrypoints/popup/style.css`
- Modern dark-themed glassmorphism.
- Responsive toggle switches with smooth 0.2s cubic-bezier transitions.
- High-contrast accessible text and brand color accents.

#### [NEW] `entrypoints/popup/main.ts`
- Under 60 lines.
- Loads state from `getConfig()`.
- Binds `change` event listeners calling `setConfig({ [platform]: checkbox.checked })`.
- Listens to `browser.storage.onChanged` to maintain bi-directional sync if multiple popup windows are open.

---

## Verification Plan

### Automated Tests & Quality Checks
```powershell
# 1. Install dependencies
npm install

# 2. TypeScript compilation check (strict zero errors)
npm run compile

# 3. Build check for Chrome / Edge Manifest V3
npm run build

# 4. Build check for Firefox Manifest V3
npm run build:firefox
```

### Manual Verification
1. **YouTube Verification:**
   - Open `youtube.com`: Confirm Shorts tab in left sidebar is gone.
   - Confirm Shorts shelves on Home feed and search results are hidden without visual flicker.
   - Navigate directly to a Shorts link (e.g., `https://www.youtube.com/shorts/...`): Confirm full-page blur activates instantly, video pauses and is purged, no sound plays.
   - Open DevTools, select the blur container, and press `Delete`: Verify the self-healing observer immediately regenerates the shield.
2. **Instagram Verification:**
   - Open `instagram.com`: Verify Reels tab in sidebar is hidden.
   - Navigate to `/reels/` or `/reel/<id>`: Verify full-page shield activates, audio is neutralized.
3. **Facebook Verification:**
   - Open `facebook.com`: Verify Reels carousels in feed are suppressed.
   - Open a `/reel/<id>` URL: Verify full-page shield activates immediately.
4. **TikTok Verification:**
   - Open `tiktok.com` (root feed) or `/explore`: Verify shield activates immediately.
   - Verify that scrolling or background network requests do not trigger audio or video playback.
   - Navigate to `tiktok.com/@user/video/<id>`: Verify direct link is blocked.
5. **Real-Time Popup Toggle Verification:**
   - With YouTube open on a Shorts URL, click the extension icon and toggle "YouTube" off:
     - Verify shield immediately dismantles and regular content is visible without page reload.
   - Toggle "YouTube" back on:
     - Verify shield instantly reappears and video is paused.

# Eat My Shorts

A browser extension that blocks short-form video (YouTube Shorts, Instagram Reels,
Facebook Reels and TikTok) so you can use those sites without falling into the scroll.

<p align="center">
  <img src="docs/screenshots/popup.jpg" alt="Extension popup with a toggle per platform" width="380">
</p>

## What it blocks

| Platform | Where |
|---|---|
| YouTube Shorts | Feed shelves, search results and `/shorts/` URLs |
| Instagram Reels | Sidebar, feed and Explore |
| Facebook Reels | Carousels, sidebar and reel URLs |
| TikTok | Feed scrolling and direct video links |

Each platform has its own toggle, plus a master switch. Open a blocked page and you get
a full-screen shield with a way back instead of the video:

<p align="center">
  <img src="docs/screenshots/blocked-1.jpg" alt="Blocked page: Lock In or Lose Out" width="420">
  <img src="docs/screenshots/blocked-2.jpg" alt="Blocked page: Brainrot Deflected" width="420">
</p>

It only asks for the `storage` permission and access to those four sites. Nothing is
collected or sent anywhere: your toggles are stored locally in the browser.

## Run it

Needs Node.js 18+.

```bash
git clone https://github.com/ccarrott/eat-my-shorts-browser-extension.git
cd eat-my-shorts-browser-extension
npm install

npm run dev            # Chrome/Edge with live reload
npm run dev:firefox    # Firefox
```

To load a production build by hand:

```bash
npm run build          # → .output/chrome-mv3/  (load unpacked from chrome://extensions)
npm run build:firefox  # → .output/firefox-mv3/ (load from about:debugging)
npm run zip:firefox    # packaged zip for addons.mozilla.org
```

## How it works

Built with [WXT](https://wxt.dev) and TypeScript, Manifest V3.

```
entrypoints/
  youtube.content.ts    per-site content scripts: hide short-form entry points
  instagram.content.ts
  facebook.content.ts
  tiktok.content.ts
  popup/                the toggle panel
utils/
  shield.ts             the full-screen "blocked" overlay
  dom.ts                selector helpers that survive the sites' layout changes
  storage.ts            per-platform settings in browser storage
plans/                  design notes, platform matrix and store-publishing guide
```

The content scripts watch the page as it changes (these sites are single-page apps),
hide Shorts/Reels shelves as they appear, and put up the shield if you land on a
short-form URL directly.

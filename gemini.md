# Project Goal
 Cross-browser Manifest V3 extension (Chrome, Edge, Firefox) blocking YouTube Shorts, Instagram Reels, TikTok, and Facebook Reels across feeds, search, and direct URLs.

# 1. Stack & Architecture
- **Stack:** Strict TypeScript, Vanilla HTML/CSS for Popup (no heavy UI frameworks), `webextension-polyfill` (`browser.*` namespace).
- **Zero-Background State Sync:** Do NOT use background service workers or message passing for toggle state. Store config in `browser.storage.local`. Content scripts must listen directly to `browser.storage.onChanged` to apply/remove blocks instantaneously without page reloads.
- **File Structure:** Isolate platform logic (`src/content/youtube.ts`, `instagram.ts`, `facebook.ts`, `tiktok.ts`) sharing a common `antiTamper.ts` utility.

# 2. Blocking & SPA Strategy
- **CSS-First Feed Hiding:** Do not use JS loops to hide feed elements (causes visual flickering and lag). Inject dynamic `<style>` tags with `[data-extension-block] { display: none !important; }` targeting platform-specific structural selectors, ARIA labels, and `href*="/shorts/"` or `href*="/reel/"` attributes.
- **SPA Navigation Detection:** Content scripts only load once on YouTube, Instagram, and Facebook. You must detect URL changes via:
  - YouTube: `yt-navigate-finish` event.
  - Instagram/FB/TikTok: Monkey-patch `history.pushState` / `replaceState` and listen to `popstate`, or check `location.href` inside a throttled observer.

# 3. Full-Page Block & Anti-Tamper Spec (For Direct `/shorts/*`, `/reels/*`, or TikTok URLs)
When a user navigates directly to a blocked video URL, execute all 4 steps simultaneously:
1. **Media Neutralization:** Query all `<video>` and `<audio>` elements, call `.pause()`, strip the `src` attribute, call `.load()`, and `.remove()` the node so nothing plays behind the blur.
2. **Closed Shadow DOM Overlay:** Inject a full-viewport blur overlay hosted inside a ` element.attachShadow({ mode: 'closed' })` container so styles are isolated.
3. **Randomized Identifiers:** Generate random strings for the host element's tag/ID/class on every injection to prevent users from blocking the overlay via uBlock Origin or saved scripts.
4. **Self-Healing DOM Observer:** Attach a dedicated `MutationObserver` to `document.documentElement` watching `childList` and `attributes`. If the overlay host is removed or its `style` attribute is modified via DevTools, immediately destroy the mutated node and re-inject a fresh overlay.
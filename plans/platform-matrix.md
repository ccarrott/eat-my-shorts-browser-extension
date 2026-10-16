# Platform Selectors & Edge Case Matrix

This document provides the complete technical breakdown of DOM targets, navigation events, URL matchers, and platform-specific behaviors for YouTube, Instagram, Facebook, and TikTok.

---

## 1. YouTube Shorts (`entrypoints/youtube.content.ts`)

| Feature | Pattern / Selector | Purpose |
| :--- | :--- | :--- |
| **Direct URL Match** | `/^\/shorts(?:\/([a-zA-Z0-9_-]+))?/i` | Intercept direct Shorts navigation |
| **Sidebar Guide (Desktop)** | `ytd-guide-entry-renderer:has(a[href^="/shorts"])` | Hides Shorts button in expandable navigation drawer |
| **Sidebar Mini Guide (Desktop)** | `ytd-mini-guide-entry-renderer:has(a[href^="/shorts"])` | Hides Shorts icon in collapsed left rail |
| **Guide Sub-sections** | `ytd-guide-section-renderer:has(a[href^="/shorts"])` | Catches Shorts entries in secondary guide sections |
| **Home Feed Shelves** | `ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts])`<br>`ytd-rich-section-renderer:has(a[href^="/shorts"])`<br>`ytd-reel-shelf-renderer` | Hides the horizontal Shorts carousel on the home feed |
| **Search Results Shelves** | `ytd-reel-shelf-renderer` | Removes Shorts shelves returned in search queries |
| **Search Individual Shorts** | `ytd-video-renderer:has(a[href^="/shorts"])`<br>`ytd-compact-video-renderer:has(a[href^="/shorts"])`<br>`ytd-grid-video-renderer:has(a[href^="/shorts"])` | Eliminates standalone Shorts videos styled as regular results |
| **Channel Page Shorts Tab** | `yt-tab-shape[tab-title="Shorts"]`<br>`a[role="tab"][href*="/shorts"]` | Hides the dedicated Shorts tab on creator channels |
| **Mobile Web Pivot Bar** | `ytm-pivot-bar-item-renderer:has(div[text="Shorts"])` | Responsive/mobile view bottom bar tab |
| **SPA Event** | `window.addEventListener('yt-navigate-finish', ...)` | Triggers instant URL re-evaluation without DOM polling |

---

## 2. Instagram Reels (`entrypoints/instagram.content.ts`)

| Feature | Pattern / Selector | Purpose |
| :--- | :--- | :--- |
| **Direct URL Match** | `/^\/(?:reels|reel)\/([a-zA-Z0-9_-]+)/i` | Detects direct Reels permalinks and `/reels/` tab |
| **Sidebar Navigation Link** | `a[href^="/reels/"]`<br>`div:has(> a[href^="/reels/"])` | Completely removes the Reels icon from desktop left dock |
| **Feed Reels / Carousels** | `article:has(a[href*="/reel/"])`<br>`article:has(a[href*="/reels/"])` | Suppresses video posts identified as Reels in main feed |
| **Explore Grid Reels** | `main a[href^="/reel/"]`<br>`main a[href^="/reels/"]` | Hides short video tiles inside the Explore grid |
| **Profile Reels Tab** | `a[href$="/reels/"]` | Suppresses Reels category tab on profile pages |
| **SPA Event** | Patched `history.pushState` / `replaceState` + `popstate` | Reacts to React client-side transitions |

---

## 3. Facebook Reels (`entrypoints/facebook.content.ts`)

| Feature | Pattern / Selector | Purpose |
| :--- | :--- | :--- |
| **Direct URL Match** | `/^\/(?:reel|reels)(?:\/([a-zA-Z0-9_-]+))?/i` | Detects `/reel/*` and `/reels/*` permalink routes |
| **Left Sidebar Shortcuts** | `div[role="navigation"] a[href*="/reel/"]`<br>`div[role="navigation"] a[href*="/reels/"]` | Hides Reels shortcuts in left navigation bar |
| **Home Feed Shelves** | `div[data-pagelet*="Reel"]`<br>`div[data-pagelet*="Shorts"]`<br>`div[aria-label*="Reels"]` | Hides Reels & Short Videos carousels in home feed |
| **Feed Containers** | `div[role="feed"] > div:has(a[href*="/reel/"])`<br>`div[role="feed"] > div:has(a[href*="/reels/"])` | Fallback selector for dynamic feed post wrappers |
| **Watch Page Reels** | `a[href*="/watch/reels"]`<br>`a[href*="facebook.com/reel/"]` | Hides dedicated Reels entry points in Facebook Watch |
| **SPA Event** | Patched `history.pushState` / `replaceState` + `popstate` | Handles Facebook Relay/React client routing |

---

## 4. TikTok (`entrypoints/tiktok.content.ts`) — The Static-URL Challenge

### The Problem
On TikTok:
1. Feeds (`/`, `/explore`, `/following`, `/friends`) do **not** update the browser URL when a user scrolls to the next video.
2. The page continuously requests and mounts new `<video>` nodes with autoplay into the DOM.
3. Every single video in the feed is a short-form vertical video.

### The Solution Strategy
1. **Feed Route Whitelist / Blacklist:**
   ```ts
   const DIRECT_VIDEO_REGEX = /^\/@[^/]+\/video\/\d+/i;
   const STATIC_FEED_ROUTES = /^(?:\/$|\/(?:explore|following|friends|foryou)(?:\/|$))/i;
   ```
2. **Immediate Lock On Entry:**
   If `STATIC_FEED_ROUTES.test(location.pathname)` or `DIRECT_VIDEO_REGEX.test(location.pathname)` is true, immediately mount `activateShield()`.
3. **Continuous Background Purging:**
   The shield activates an active DOM mutation observer targeting `video, audio`. As TikTok’s infinite scroll scripts insert new elements into the background DOM:
   - Elements are immediately paused.
   - `muted = true` is set.
   - `src` attribute and all `<source>` children are removed.
   - `.load()` is invoked to release media buffers.
   - The element is removed from the DOM.
4. **Prototype Trap:**
   `HTMLMediaElement.prototype.play` is trapped while the shield is active, returning a rejected promise to ensure not even one audio frame leaks through before the DOM node is removed.
5. **Legitimate Page Exemption:**
   If the user navigates to `/about`, settings, or policy pages, the shield deactivates cleanly.

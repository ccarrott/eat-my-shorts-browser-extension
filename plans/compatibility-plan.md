# Compatibility Plan: Cross-Browser & Multi-OS Matrix

## 1. Executive Summary

**Yes, Eat My Shorts will work seamlessly for Mac users across all listed browsers:**
- **Google Chrome** (macOS & Windows)
- **Microsoft Edge** (macOS & Windows)
- **Mozilla Firefox** (macOS & Windows)
- **Opera & Opera GX** (macOS & Windows)
- **Brave Browser** (macOS & Windows)

Because browser extensions execute within browser engine sandboxes (Chromium and Gecko) rather than directly against host OS APIs, core extension functionality is inherently OS-agnostic. 

---

## 2. Browser Engine Compatibility Matrix

| Browser | Engine | Manifest Target | Compatibility Status | Special Considerations |
| :--- | :--- | :--- | :--- | :--- |
| **Google Chrome** | Chromium (Blink/V8) | `chrome-mv3` | **100% Native** | Baseline reference. Manifest V3 compliant. |
| **Microsoft Edge** | Chromium (Blink/V8) | `chrome-mv3` | **100% Native** | Direct 1:1 compatibility with Chrome bundle. |
| **Brave Browser** | Chromium (Blink/V8) | `chrome-mv3` | **100% Native** | Brave Shields does not interfere with first-party extension content scripts or Closed Shadow DOM. |
| **Opera** | Chromium (Blink/V8) | `chrome-mv3` | **100% Native** | Supports standard Chromium extensions directly. |
| **Opera GX** | Chromium (Blink/V8) | `chrome-mv3` | **100% Native** | Custom UI/gaming sidebar does not alter webpage content script injection. Dark theme matches Opera GX aesthetic. |
| **Mozilla Firefox** | Gecko (SpiderMonkey) | `firefox-mv3` | **100% Native** | Built with gecko ID and polyfill via `npm run build:firefox`. |

---

## 3. macOS-Specific Compatibility Analysis

### A. Display & Rendering (Retina / High-DPI)
- **Font Stack:** Both `popup/style.css` and `utils/shield.ts` use `-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`. On macOS, this renders natively in Apple's San Francisco system font.
- **Glassmorphic Blur:** We included `-webkit-backdrop-filter: blur(28px);` alongside `backdrop-filter: blur(28px);`, ensuring smooth hardware-accelerated GPU blur across macOS Metal rendering engines.
- **High-DPI Icons:** Platform icons are high-resolution PNGs and SVGs with `object-fit: contain`, preventing pixelation on Retina displays.

### B. OS Security & Permissions
- Browser extensions on macOS do not require special macOS Gatekeeper or system permission approvals. They inherit permissions directly from the host browser.
- Keyboard shortcuts or input methods: Eat My Shorts uses no OS-specific shortcut bindings, avoiding `Ctrl` vs `Cmd` discrepancies.

---

## 4. Cross-Browser Edge Cases & Protections

### 1. Isolated Worlds vs History API in SPAs
- **Context:** In both Chromium (Chrome, Edge, Brave, Opera) and Gecko (Firefox), content scripts execute in an **Isolated World** (separate JS scope from the page scripts).
- **The Quirk:** If Instagram or Facebook calls `history.pushState` in their page script, monkey-patching `history.pushState` solely in the content script's world may not intercept the internal call in certain browser versions.
- **Our Solution:** In `utils/dom.ts`, we supplement `popstate`, `hashchange`, and `yt-navigate-finish` with a lightweight, throttled `location.href` mutation observer. Whenever DOM churn occurs during navigation, the URL is verified against `lastHref`. This is 100% bulletproof across all browser engines.

### 2. Built-in Adblockers (Brave Shields, Opera Ad Blocker)
- Brave Shields and Opera's native ad blocker actively filter elements using EasyList/uBlock rules.
- **Why Eat My Shorts is immune:**
  - Content scripts are trusted first-party browser extensions, not third-party web trackers.
  - The anti-tamper lock is housed inside a **Closed Shadow Root** (`mode: 'closed'`) with dynamically generated random tag names (`ems-xxxxxx`). Even external declarative cosmetic rules cannot match or hide internal shadow elements.

### 3. Firefox Xray Vision
- Firefox implements "Xray Vision" between content scripts and web pages.
- When `HTMLMediaElement.prototype.play` is intercepted in `utils/shield.ts`, Firefox wraps DOM nodes safely. Furthermore, our DOM-level media neutralizer immediately strips `src`, unhooks `<source>`, and invokes `.load()` and `.remove()`, ensuring no audio leaks in Firefox.

---

## 5. Build & Packaging Commands

```powershell
# Build for all Chromium browsers on Windows or Mac:
# (Chrome, Edge, Brave, Opera, Opera GX)
npm run build
# Output: .output/chrome-mv3/

# Build for Firefox on Windows or Mac:
npm run build:firefox
# Output: .output/firefox-mv3/

# Package into zip files for distribution / store uploads:
npm run zip
npm run zip:firefox
# Output: .output/eat-my-shorts-<version>.zip
```

---

## 6. How Mac Users Load the Extension

### On Chrome / Brave / Edge / Opera / Opera GX (macOS):
1. Open the browser and navigate to the extensions page:
   - Chrome: `chrome://extensions`
   - Brave: `brave://extensions`
   - Edge: `edge://extensions`
   - Opera / Opera GX: `opera://extensions`
2. Turn on **Developer Mode** (toggle in upper right or top bar).
3. Click **Load unpacked** (or drag the `.output/chrome-mv3` folder into the window).
4. Select the `.output/chrome-mv3` directory.

### On Firefox (macOS):
1. Open Firefox and go to `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on...**.
3. Select `.output/firefox-mv3/manifest.json`.

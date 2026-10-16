# Store Publishing Guide: Eat My Shorts

This guide walks you through publishing **Eat My Shorts** to all 4 major extension marketplaces:
1. **Chrome Web Store** (also distributes to **Brave** users automatically)
2. **Microsoft Edge Add-ons**
3. **Firefox Browser Add-ons (AMO)**
4. **Opera Add-ons**

---

## 1. Your Upload-Ready Packages

Both distribution bundles have already been compiled and zipped in your workspace:

| Target Store | Upload Package Location | Format |
| :--- | :--- | :--- |
| **Chrome Web Store** | [`.output/eat-my-shorts-1.0.0-chrome.zip`](file:///s:/%21Everything/Code/browser%20extensions/eat%20my%20shorts/.output/eat-my-shorts-1.0.0-chrome.zip) | Manifest V3 (Chrome) |
| **Microsoft Edge Add-ons** | [`.output/eat-my-shorts-1.0.0-chrome.zip`](file:///s:/%21Everything/Code/browser%20extensions/eat%20my%20shorts/.output/eat-my-shorts-1.0.0-chrome.zip) | Manifest V3 (Chromium) |
| **Opera Add-ons** | [`.output/eat-my-shorts-1.0.0-chrome.zip`](file:///s:/%21Everything/Code/browser%20extensions/eat%20my%20shorts/.output/eat-my-shorts-1.0.0-chrome.zip) | Manifest V3 (Chromium) |
| **Firefox Add-ons (AMO)** | [`.output/eat-my-shorts-1.0.0-firefox.zip`](file:///s:/%21Everything/Code/browser%20extensions/eat%20my%20shorts/.output/eat-my-shorts-1.0.0-firefox.zip) | Manifest V3 (Gecko) |

*(Firefox source zip is also ready at [`.output/eat-my-shorts-1.0.0-sources.zip`](file:///s:/%21Everything/Code/browser%20extensions/eat%20my%20shorts/.output/eat-my-shorts-1.0.0-sources.zip) if Mozilla reviewers request source verification).*

---

## 2. Store-by-Store Submission Walkthrough

---

### A. Chrome Web Store (Covers Google Chrome & Brave)
> Brave users install directly from the Chrome Web Store without a separate submission.

1. **Sign Up:** Go to the [Chrome Developer Dashboard](https://chrome.google.com/webstore/devconsole).
2. **Fee:** Pay the one-time Google developer registration fee ($5 USD).
3. **Upload:** Click **New Item** and upload [`.output/eat-my-shorts-1.0.0-chrome.zip`](file:///s:/%21Everything/Code/browser%20extensions/eat%20my%20shorts/.output/eat-my-shorts-1.0.0-chrome.zip).
4. **Listing Details:**
   - **Category:** `Productivity`
   - **Icon:** Use [`public/icon-128.png`](file:///s:/%21Everything/Code/browser%20extensions/eat%20my%20shorts/public/icon-128.png)
   - **Screenshots:** Take 1–2 screenshots (1280×800 or 640×400) showing the popup and the blocked shield screen.
5. **Privacy Tab:**
   - **Single Purpose:** *"Block short-form vertical videos across YouTube, Instagram, Facebook, and TikTok to eliminate infinite scroll distractions."*
   - **Permission Justification (`storage`):** *"Used strictly to save user toggle preferences locally on the device."*
   - **Data Collection:** Check **"I do not collect or use user data"**.
6. **Submit:** Click **Submit for Review** (approval takes 1–3 business days).

---

### B. Microsoft Edge Add-ons
1. **Sign Up:** Go to the [Microsoft Partner Center](https://partner.microsoft.com/dashboard/microsoftedge).
2. **Fee:** **FREE** (No registration fee).
3. **Option 1 (One-Click Chrome Import):**
   - In Partner Center, you can link your Chrome Web Store listing. Once Chrome approves your extension, Edge can import and publish it with one click.
4. **Option 2 (Direct Upload):**
   - Click **Create new extension**.
   - Upload [`.output/eat-my-shorts-1.0.0-chrome.zip`](file:///s:/%21Everything/Code/browser%20extensions/eat%20my%20shorts/.output/eat-my-shorts-1.0.0-chrome.zip).
   - Fill in description, category (`Productivity`), icon ([`public/icon-128.png`](file:///s:/%21Everything/Code/browser%20extensions/eat%20my%20shorts/public/icon-128.png)), and screenshots.
5. **Submit:** Click **Publish** (approval takes 1–2 business days).

---

### C. Add-ons for Firefox (Mozilla AMO)
1. **Sign Up:** Go to the [Firefox Add-on Developer Hub](https://addons.mozilla.org/developers/).
2. **Fee:** **FREE** (No registration fee).
3. **Upload:**
   - Click **Submit a New Add-on**.
   - Select **"On this site"** (distribution through addons.mozilla.org).
   - Upload [`.output/eat-my-shorts-1.0.0-firefox.zip`](file:///s:/%21Everything/Code/browser%20extensions/eat%20my%20shorts/.output/eat-my-shorts-1.0.0-firefox.zip).
4. **Source Code Prompt:**
   - If asked: *"Does your extension use minified, concatenated, or bundled code?"* -> Select **Yes**.
   - Upload [`.output/eat-my-shorts-1.0.0-sources.zip`](file:///s:/%21Everything/Code/browser%20extensions/eat%20my%20shorts/.output/eat-my-shorts-1.0.0-sources.zip).
   - Instructions note: *"Run 'npm install' and 'npm run build:firefox' to produce the output bundle."*
5. **Listing Details:**
   - Category: `Appearance` or `Photos, Music & Videos` / `General`.
   - Add screenshots and description.
6. **Submit:** Automated linter runs immediately; approval takes 12–48 hours.

---

### D. Opera Add-ons
1. **Sign Up:** Go to the [Opera Addons Developer Portal](https://addons.opera.com/developer/).
2. **Fee:** **FREE** (No registration fee).
3. **Upload:** Click **Add new application** and upload [`.output/eat-my-shorts-1.0.0-chrome.zip`](file:///s:/%21Everything/Code/browser%20extensions/eat%20my%20shorts/.output/eat-my-shorts-1.0.0-chrome.zip).
4. **Listing Details:** Category: `Productivity`. Add icon and screenshots.
5. **Submit:** Approval takes 2–4 business days.

---

## 3. Copy-Paste Store Listing Content

### Extension Title
```
Eat My Shorts - Short-Form Video Blocker
```

### Short Summary (under 132 characters)
```
Block YouTube Shorts, Instagram Reels, Facebook Reels, and TikTok. Lock in, eliminate infinite scroll, and take back your attention span.
```

### Full Description
```
Lock in or lose out.

Eat My Shorts is a fast, lightweight, distraction-free extension that eliminates short-form video addictions across your favorite platforms:

🚫 YouTube Shorts: Hides Shorts shelves from your home feed, search results, and sidebar; blocks direct /shorts/ video URLs.
🚫 Instagram Reels: Hides Reels from the sidebar dock, feed posts, and Explore grid; blocks direct /reels/ permalinks.
🚫 Facebook Reels: Suppresses Reels carousels, feed shelves, and navigation tabs; blocks direct /reel/ links.
🚫 TikTok: Neutralizes direct video links and locks static-URL infinite scroll feeds, keeping your background completely silent.

KEY FEATURES:
✨ Instant Cross-Tab Sync: Toggle platforms on or off in real time without refreshing your tabs.
⚡ 0% Idle CPU: Pure CSS-first blocking with zero lag, zero visual flickering, and zero battery drain.
🌙 Dark & Light Themes: Clean, neutral zinc aesthetics with built-in theme switching.
🛡️ Anti-Tamper Focus Lock: A witty, motivating focus screen prevents mindless scrolling and silences all background media.
🔒 100% Private: All preferences are stored strictly on your local machine. No tracking, no analytics, no data collection.
```

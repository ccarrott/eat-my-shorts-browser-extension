import { defineContentScript } from 'wxt/sandbox';
import { injectStyles, removeStyles, onUrlChange } from '@/utils/dom';
import { activateShield, deactivateShield } from '@/utils/shield';
import { getConfig, onPlatformToggle } from '@/utils/storage';

const PLATFORM_ID = 'youtube';
const SHORTS_URL_REGEX = /^\/shorts(?:\/|$)/i;

const YOUTUBE_CSS = `
  /* Flatten grid row wrappers so videos pack seamlessly without empty gaps */
  ytd-rich-grid-row, #contents.ytd-rich-grid-row, ytd-rich-grid-row > #contents {
    display: contents !important;
  }
  /* Sidebar entry in full & mini guide (target ONLY Shorts, preserving Home) */
  ytd-guide-entry-renderer:has(a[title*="Shorts" i]),
  ytd-guide-entry-renderer:has(a[href*="/shorts"]),
  ytd-guide-entry-renderer:has(a[href*="shorts"]),
  ytd-guide-entry-renderer:has([aria-label*="Shorts" i]),
  ytd-guide-entry-renderer:has(yt-formatted-string[title*="Shorts" i]),
  ytd-mini-guide-entry-renderer:has(a[title*="Shorts" i]),
  ytd-mini-guide-entry-renderer:has(a[href*="/shorts"]),
  ytd-mini-guide-entry-renderer:has(a[href*="shorts"]),
  ytd-mini-guide-entry-renderer:has([aria-label*="Shorts" i]),
  ytd-mini-guide-entry-renderer[title*="Shorts" i],
  ytd-mini-guide-entry-renderer[aria-label*="Shorts" i],
  /* Home feed & subscriptions shelves / carousels */
  ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts]),
  ytd-rich-section-renderer:has(ytd-reel-shelf-renderer),
  ytd-rich-shelf-renderer[is-shorts],
  ytd-reel-shelf-renderer,
  /* Search results & grid cards for Shorts */
  ytd-video-renderer:has(a[href*="/shorts"]),
  ytd-compact-video-renderer:has(a[href*="/shorts"]),
  ytd-grid-video-renderer:has(a[href*="/shorts"]),
  ytd-rich-item-renderer:has(a[href*="/shorts"]),
  /* Channel page Shorts tabs */
  yt-tab-shape[tab-title="Shorts"],
  yt-tab-shape[tab-title*="Shorts" i],
  a[role="tab"][href*="/shorts"],
  tp-yt-paper-tab:has([title*="Shorts" i]) {
    display: none !important;
  }
`;

export default defineContentScript({
  matches: ['*://*.youtube.com/*'],
  runAt: 'document_start',
  async main() {
    let isEnabled = (await getConfig()).youtube;

    const evaluateRoute = () => {
      if (!isEnabled) {
        deactivateShield();
        removeStyles(PLATFORM_ID);
        window.dispatchEvent(new Event('resize'));
        return;
      }

      injectStyles(PLATFORM_ID, YOUTUBE_CSS);
      window.dispatchEvent(new Event('resize'));

      if (SHORTS_URL_REGEX.test(location.pathname)) {
        activateShield('YouTube Shorts');
      } else {
        deactivateShield();
      }
    };

    evaluateRoute();
    onUrlChange(() => evaluateRoute());

    onPlatformToggle(PLATFORM_ID, (enabled) => {
      isEnabled = enabled;
      evaluateRoute();
    });
  },
});

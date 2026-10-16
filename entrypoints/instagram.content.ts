import { defineContentScript } from 'wxt/sandbox';
import { injectStyles, removeStyles, onUrlChange } from '@/utils/dom';
import { activateShield, deactivateShield } from '@/utils/shield';
import { getConfig, onPlatformToggle } from '@/utils/storage';

const PLATFORM_ID = 'instagram';
const REELS_URL_REGEX = /^\/(?:reels|reel)(?:\/|$)/i;

const INSTAGRAM_CSS = `
  a[href^="/reels/"],
  a[href="/reels/"],
  div:has(> a[href^="/reels/"]),
  article:has(a[href*="/reel/"]),
  article:has(a[href*="/reels/"]),
  main a[href^="/reel/"],
  main a[href^="/reels/"],
  a[href$="/reels/"] {
    display: none !important;
  }
`;

export default defineContentScript({
  matches: ['*://*.instagram.com/*'],
  runAt: 'document_start',
  async main() {
    let isEnabled = (await getConfig()).instagram;

    const evaluateRoute = () => {
      if (!isEnabled) {
        deactivateShield();
        removeStyles(PLATFORM_ID);
        return;
      }

      injectStyles(PLATFORM_ID, INSTAGRAM_CSS);

      if (REELS_URL_REGEX.test(location.pathname)) {
        activateShield('Instagram Reels');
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

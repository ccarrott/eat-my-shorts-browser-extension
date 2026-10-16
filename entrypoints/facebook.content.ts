import { defineContentScript } from 'wxt/sandbox';
import { injectStyles, removeStyles, onUrlChange } from '@/utils/dom';
import { activateShield, deactivateShield } from '@/utils/shield';
import { getConfig, onPlatformToggle } from '@/utils/storage';

const PLATFORM_ID = 'facebook';
const REELS_URL_REGEX = /^\/(?:reel|reels)(?:\/|$)/i;

const FACEBOOK_CSS = `
  div[role="navigation"] a[href*="/reel/"],
  div[role="navigation"] a[href*="/reels/"],
  div[data-pagelet*="Reel"],
  div[data-pagelet*="Shorts"],
  div[aria-label*="Reels"],
  div[role="feed"] > div:has(a[href*="/reel/"]),
  div[role="feed"] > div:has(a[href*="/reels/"]),
  a[href*="/watch/reels"],
  a[href*="facebook.com/reel/"] {
    display: none !important;
  }
`;

export default defineContentScript({
  matches: ['*://*.facebook.com/*'],
  runAt: 'document_start',
  async main() {
    let isEnabled = (await getConfig()).facebook;

    const evaluateRoute = () => {
      if (!isEnabled) {
        deactivateShield();
        removeStyles(PLATFORM_ID);
        return;
      }

      injectStyles(PLATFORM_ID, FACEBOOK_CSS);

      if (REELS_URL_REGEX.test(location.pathname)) {
        activateShield('Facebook Reels');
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

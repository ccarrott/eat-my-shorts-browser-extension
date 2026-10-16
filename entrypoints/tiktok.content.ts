import { defineContentScript } from 'wxt/sandbox';
import { injectStyles, removeStyles, onUrlChange } from '@/utils/dom';
import { activateShield, deactivateShield } from '@/utils/shield';
import { getConfig, onPlatformToggle } from '@/utils/storage';

const PLATFORM_ID = 'tiktok';

function isBlockedTikTokRoute(pathname: string): boolean {
  const isDirectVideo = /^\/@[^/]+\/video\/\d+/i.test(pathname) || /^\/(?:v|t)\/\w+/i.test(pathname);
  const isFeedRoute = /^(?:\/$|\/(?:explore|following|friends|foryou)(?:\/|$))/i.test(pathname);
  return isDirectVideo || isFeedRoute;
}

const TIKTOK_CSS = `
  /* Suppress video containers before first frame renders */
  [data-e2e="recommend-list-item-container"],
  [data-e2e="feed-video"] {
    opacity: 0 !important;
  }
`;

export default defineContentScript({
  matches: ['*://*.tiktok.com/*'],
  runAt: 'document_start',
  async main() {
    let isEnabled = (await getConfig()).tiktok;

    const evaluateRoute = () => {
      if (!isEnabled) {
        deactivateShield();
        removeStyles(PLATFORM_ID);
        return;
      }

      injectStyles(PLATFORM_ID, TIKTOK_CSS);

      if (isBlockedTikTokRoute(location.pathname)) {
        activateShield('TikTok');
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

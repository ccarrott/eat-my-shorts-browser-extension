import { defineConfig } from 'wxt';

export default defineConfig({
  manifestVersion: 3,
  manifest: {
    name: 'Eat My Shorts',
    description: 'Block short-form videos across YouTube Shorts, Instagram Reels, Facebook Reels, and TikTok.',
    permissions: ['storage'],
    host_permissions: [
      '*://*.youtube.com/*',
      '*://*.instagram.com/*',
      '*://*.facebook.com/*',
      '*://*.tiktok.com/*',
    ],
    browser_specific_settings: {
      gecko: {
        id: 'eat-my-shorts@extension',
        strict_min_version: '109.0',
        data_collection_permissions: {
          required: ['none'],
        },
      } as any,
    },
    icons: {
      16: 'icon-16.png',
      32: 'icon-32.png',
      48: 'icon-48.png',
      128: 'icon-128.png',
    },
    action: {
      default_title: 'Eat My Shorts',
      default_popup: 'popup.html',
      default_icon: {
        16: 'icon-16.png',
        32: 'icon-32.png',
        48: 'icon-48.png',
        128: 'icon-128.png',
      },
    },
    web_accessible_resources: [
      {
        resources: ['eat-my-short-logo.png'],
        matches: [
          '*://*.youtube.com/*',
          '*://*.instagram.com/*',
          '*://*.facebook.com/*',
          '*://*.tiktok.com/*',
        ],
      },
    ],
  },
});

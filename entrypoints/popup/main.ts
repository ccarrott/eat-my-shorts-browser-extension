import { getConfig, setConfig, ExtensionConfig } from '@/utils/storage';

const platformKeys: (keyof Omit<ExtensionConfig, 'theme'>)[] = [
  'youtube',
  'instagram',
  'facebook',
  'tiktok',
];

function updateMasterState(config: ExtensionConfig) {
  const masterInput = document.getElementById('toggle-master') as HTMLInputElement | null;
  if (!masterInput) return;
  const allChecked = platformKeys.every((p) => config[p]);
  masterInput.checked = allChecked;
}

function applyTheme(theme: 'dark' | 'light') {
  document.documentElement.setAttribute('data-theme', theme);
  const themeBtn = document.getElementById('theme-btn');
  const sun = document.getElementById('theme-sun');
  const moon = document.getElementById('theme-moon');
  if (sun && moon) {
    sun.style.display = theme === 'dark' ? 'block' : 'none';
    moon.style.display = theme === 'dark' ? 'none' : 'block';
  }
  if (themeBtn) {
    themeBtn.setAttribute('title', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
}

async function initPopup() {
  let config = await getConfig();

  // Apply theme
  const currentTheme = config.theme || 'dark';
  applyTheme(currentTheme);

  const themeBtn = document.getElementById('theme-btn');
  themeBtn?.addEventListener('click', async () => {
    const active = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(active);
    await setConfig({ theme: active });
  });

  // Donate / Support with Paystack (Link to be configured once provided)
  const donateBtn = document.getElementById('donate-btn');
  donateBtn?.addEventListener('click', () => {
    const paystackUrl = '';
    if (!paystackUrl) return;
    if (typeof browser !== 'undefined' && browser.tabs) {
      browser.tabs.create({ url: paystackUrl });
    } else if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url: paystackUrl });
    } else {
      window.open(paystackUrl, '_blank');
    }
  });

  // Apply platform checkboxes
  for (const platform of platformKeys) {
    const input = document.getElementById(`toggle-${platform}`) as HTMLInputElement | null;
    if (input) {
      input.checked = config[platform];
      input.addEventListener('change', async () => {
        await setConfig({ [platform]: input.checked });
        config[platform] = input.checked;
        updateMasterState(config);
      });
    }
  }

  // Master toggle
  const masterInput = document.getElementById('toggle-master') as HTMLInputElement | null;
  if (masterInput) {
    updateMasterState(config);
    masterInput.addEventListener('change', async () => {
      const isChecked = masterInput.checked;
      const updates: Partial<ExtensionConfig> = {};
      for (const platform of platformKeys) {
        updates[platform] = isChecked;
        const input = document.getElementById(`toggle-${platform}`) as HTMLInputElement | null;
        if (input) input.checked = isChecked;
        config[platform] = isChecked;
      }
      await setConfig(updates);
    });
  }

  // Cross-tab / external sync
  const storageApi = typeof browser !== 'undefined' ? browser.storage : chrome?.storage;
  if (storageApi?.onChanged) {
    storageApi.onChanged.addListener((changes: Record<string, any>, area: string) => {
      if (area === 'local' && changes.ems_config) {
        const updated = changes.ems_config.newValue as ExtensionConfig;
        if (updated) {
          config = updated;
          if (updated.theme) applyTheme(updated.theme);
          for (const platform of platformKeys) {
            const input = document.getElementById(`toggle-${platform}`) as HTMLInputElement | null;
            if (input && input.checked !== updated[platform]) {
              input.checked = updated[platform];
            }
          }
          updateMasterState(updated);
        }
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', initPopup);

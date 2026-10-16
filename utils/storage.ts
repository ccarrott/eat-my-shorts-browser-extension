export interface ExtensionConfig {
  youtube: boolean;
  instagram: boolean;
  facebook: boolean;
  tiktok: boolean;
  theme: 'dark' | 'light';
}

export const DEFAULT_CONFIG: ExtensionConfig = {
  youtube: true,
  instagram: true,
  facebook: true,
  tiktok: true,
  theme: 'dark',
};

const STORAGE_KEY = 'ems_config';

function getStorageApi() {
  if (typeof browser !== 'undefined' && browser.storage?.local) {
    return browser.storage;
  }
  if (typeof chrome !== 'undefined' && chrome.storage?.local) {
    return chrome.storage;
  }
  return null;
}

export async function getConfig(): Promise<ExtensionConfig> {
  const api = getStorageApi();
  if (!api) return DEFAULT_CONFIG;

  try {
    const res = await new Promise<Record<string, any>>((resolve) => {
      const result = api.local.get([STORAGE_KEY], (items: any) => resolve(items || {}));
      if (result instanceof Promise) {
        result.then(resolve).catch(() => resolve({}));
      }
    });
    return {
      ...DEFAULT_CONFIG,
      ...(res[STORAGE_KEY] || {}),
    };
  } catch {
    return DEFAULT_CONFIG;
  }
}

export async function setConfig(partial: Partial<ExtensionConfig>): Promise<void> {
  const api = getStorageApi();
  if (!api) return;

  const current = await getConfig();
  const updated: ExtensionConfig = { ...current, ...partial };
  await new Promise<void>((resolve) => {
    const result = api.local.set({ [STORAGE_KEY]: updated }, () => resolve());
    if (result instanceof Promise) {
      result.then(resolve).catch(() => resolve());
    }
  });
}

export function onPlatformToggle(
  platform: keyof Omit<ExtensionConfig, 'theme'>,
  callback: (enabled: boolean) => void
): () => void {
  const api = getStorageApi();
  if (!api || !api.onChanged) return () => {};

  const listener = (changes: Record<string, any>, areaName: string) => {
    if (areaName === 'local' && changes[STORAGE_KEY]) {
      const oldVal = (changes[STORAGE_KEY].oldValue as ExtensionConfig)?.[platform] ?? DEFAULT_CONFIG[platform];
      const newVal = (changes[STORAGE_KEY].newValue as ExtensionConfig)?.[platform] ?? DEFAULT_CONFIG[platform];
      if (oldVal !== newVal) {
        callback(newVal);
      }
    }
  };

  api.onChanged.addListener(listener);
  return () => {
    api.onChanged.removeListener(listener);
  };
}

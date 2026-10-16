export function injectStyles(id: string, css: string): void {
  const existing = document.querySelector<HTMLStyleElement>(`style[data-extension-block="${id}"]`);
  if (existing) {
    if (existing.textContent !== css) {
      existing.textContent = css;
    }
    return;
  }

  const style = document.createElement('style');
  style.setAttribute('data-extension-block', id);
  style.textContent = css;

  const target = document.head || document.documentElement;
  if (target) {
    target.appendChild(style);
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      (document.head || document.documentElement).appendChild(style);
    }, { once: true });
  }
}

export function removeStyles(id: string): void {
  const existing = document.querySelector<HTMLStyleElement>(`style[data-extension-block="${id}"]`);
  if (existing) {
    existing.remove();
  }
}

type UrlCallback = (url: URL) => void;

let historyPatched = false;

function patchHistory() {
  if (historyPatched || typeof window === 'undefined') return;
  historyPatched = true;

  const wrapMethod = (method: 'pushState' | 'replaceState') => {
    const original = history[method];
    return function (this: History, ...args: Parameters<History['pushState']>) {
      const result = original.apply(this, args);
      window.dispatchEvent(new Event('ems-location-changed'));
      return result;
    };
  };

  history.pushState = wrapMethod('pushState');
  history.replaceState = wrapMethod('replaceState');
}

export function onUrlChange(callback: UrlCallback): () => void {
  patchHistory();

  let lastHref = location.href;

  const checkUrl = () => {
    const currentHref = location.href;
    if (currentHref !== lastHref) {
      lastHref = currentHref;
      try {
        callback(new URL(currentHref));
      } catch {}
    }
  };

  window.addEventListener('popstate', checkUrl);
  window.addEventListener('hashchange', checkUrl);
  window.addEventListener('ems-location-changed', checkUrl);
  window.addEventListener('yt-navigate-finish', checkUrl);

  // Throttled observer to catch SPA navigations across isolated browser worlds
  let throttleTimer: number | null = null;
  const throttledCheck = () => {
    if (throttleTimer !== null) return;
    throttleTimer = window.setTimeout(() => {
      throttleTimer = null;
      checkUrl();
    }, 150);
  };

  const navObserver = new MutationObserver(() => throttledCheck());
  const observeTarget = document.head || document.documentElement;
  if (observeTarget) {
    navObserver.observe(observeTarget, { childList: true, subtree: true });
  }

  return () => {
    window.removeEventListener('popstate', checkUrl);
    window.removeEventListener('hashchange', checkUrl);
    window.removeEventListener('ems-location-changed', checkUrl);
    window.removeEventListener('yt-navigate-finish', checkUrl);
    navObserver.disconnect();
    if (throttleTimer !== null) {
      clearTimeout(throttleTimer);
    }
  };
}

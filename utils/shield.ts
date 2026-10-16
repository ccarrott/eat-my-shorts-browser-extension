let activeShieldHost: HTMLElement | null = null;
let outerObserver: MutationObserver | null = null;
let mediaObserver: MutationObserver | null = null;
let watchdogTimer: number | null = null;
let isOperating = false;
let isShieldActive = false;
let currentPlatform = 'Shorts';

let originalPlay: typeof HTMLMediaElement.prototype.play | null = null;
let captureListenersAttached = false;

interface ShieldAlert {
  title: string;
  desc: string;
}

const SHIELD_ALERTS: ShieldAlert[] = [
  {
    title: 'Brainrot Deflected',
    desc: 'Your dopamine receptors thank you. Go read a chapter, build something, or stare at a wall—literally anything is better than this.',
  },
  {
    title: 'Nice Try, Algorithm',
    desc: 'You were about to lose 45 minutes to an AI voice reading Reddit posts over Minecraft parkour. Not today.',
  },
  {
    title: 'Subway Surfers Not Found',
    desc: 'There is no split-screen mobile gameplay playing underneath this video to hold your attention. Return to reality.',
  },
  {
    title: 'Lock In or Lose Out',
    desc: 'The competition is outworking you while you are one swipe away from learning how kinetic sand is sliced. Return to greatness.',
  },
  {
    title: 'Dopamine Heist Prevented',
    desc: 'The pocket slot machine just came up empty. Take the win, hydrate, and walk away.',
  },
  {
    title: 'Attention Span Secured',
    desc: 'Your ancestors survived ice ages and predators so you could resist 7-second looping videos. Act like it.',
  },
  {
    title: 'Infinite Scroll Severed',
    desc: 'There is no prize at the bottom of the feed. Step away from the glass rectangle and go touch some grass.',
  },
];

function getRandomAlert(): ShieldAlert {
  const index = Math.floor(Math.random() * SHIELD_ALERTS.length);
  return SHIELD_ALERTS[index];
}

export function killMediaElement(media: HTMLMediaElement): void {
  try {
    media.muted = true;
    media.volume = 0;
    media.pause();
    media.currentTime = 0;
    media.removeAttribute('src');
    media.src = '';
    media.querySelectorAll('source').forEach((source) => source.remove());

    try {
      Object.defineProperty(media, 'muted', { value: true, writable: false, configurable: true });
    } catch {}
    try {
      Object.defineProperty(media, 'volume', { value: 0, writable: false, configurable: true });
    } catch {}
    try {
      Object.defineProperty(media, 'play', {
        value: () => {
          try { media.pause(); media.muted = true; } catch {}
          return Promise.reject(new Error('Playback blocked by Eat My Shorts'));
        },
        writable: false,
        configurable: true,
      });
    } catch {}

    try { media.load(); } catch {}
    try { media.remove(); } catch {}
  } catch {}
}

const MEDIA_EVENTS = ['play', 'playing', 'timeupdate', 'loadedmetadata', 'canplay', 'volumechange'];

function attachCaptureListeners() {
  if (captureListenersAttached || typeof window === 'undefined') return;
  captureListenersAttached = true;

  const captureHandler = (e: Event) => {
    if (!isShieldActive) return;
    if (e.target instanceof HTMLMediaElement) {
      killMediaElement(e.target);
    }
  };

  MEDIA_EVENTS.forEach((evt) => {
    window.addEventListener(evt, captureHandler, true); // true = CAPTURE PHASE
  });
}

function enableMediaTrap() {
  attachCaptureListeners();

  if (originalPlay || typeof HTMLMediaElement === 'undefined') return;
  originalPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
    if (isShieldActive) {
      killMediaElement(this);
      return Promise.reject(new Error('Playback blocked by Eat My Shorts'));
    }
    return originalPlay!.apply(this);
  };
}

function disableMediaTrap() {
  if (originalPlay && typeof HTMLMediaElement !== 'undefined') {
    HTMLMediaElement.prototype.play = originalPlay;
    originalPlay = null;
  }
}

export function neutralizeMedia(root: Node = document): void {
  if (!isShieldActive) return;

  if (root instanceof HTMLMediaElement) {
    killMediaElement(root);
    return;
  }

  if (root instanceof Element || root instanceof DocumentFragment || root instanceof Document) {
    root.querySelectorAll<HTMLMediaElement>('video, audio').forEach((media) => {
      killMediaElement(media);
    });

    if (root instanceof Element && root.shadowRoot) {
      neutralizeMedia(root.shadowRoot);
    }
  }
}

const MEDIA_KILL_STYLE_ID = 'ems-media-kill-style';

function injectMediaKillStyle() {
  if (document.getElementById(MEDIA_KILL_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = MEDIA_KILL_STYLE_ID;
  style.textContent = `
    video, audio, .html5-main-video, ytd-player, ytd-shorts-player, [data-e2e="feed-video"] {
      display: none !important;
      visibility: hidden !important;
      pointer-events: none !important;
      opacity: 0 !important;
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}

function removeMediaKillStyle() {
  const style = document.getElementById(MEDIA_KILL_STYLE_ID);
  if (style) style.remove();
}

function startWatchdog() {
  stopWatchdog();
  watchdogTimer = window.setInterval(() => {
    if (!isShieldActive) {
      stopWatchdog();
      return;
    }
    neutralizeMedia(document);
  }, 250);
}

function stopWatchdog() {
  if (watchdogTimer !== null) {
    clearInterval(watchdogTimer);
    watchdogTimer = null;
  }
}

function getRandomId(): string {
  return 'ems-' + Math.random().toString(36).slice(2, 8);
}

function getLogoUrl(): string {
  try {
    const runtime = typeof browser !== 'undefined' ? browser.runtime : chrome?.runtime;
    return runtime?.getURL('/eat-my-short-logo.png') || '/eat-my-short-logo.png';
  } catch {
    return '/eat-my-short-logo.png';
  }
}

function createShieldElement(): HTMLElement {
  const host = document.createElement(getRandomId());
  host.style.cssText = 'all: initial !important; position: fixed !important; inset: 0 !important; z-index: 2147483647 !important; pointer-events: auto !important;';

  const shadow = host.attachShadow({ mode: 'closed' });
  const alert = getRandomAlert();
  const logoUrl = getLogoUrl();

  const style = document.createElement('style');
  style.textContent = `
    :host {
      all: initial !important;
      position: fixed !important;
      inset: 0 !important;
      z-index: 2147483647 !important;
      width: 100vw !important;
      height: 100vh !important;
    }
    .ems-backdrop {
      width: 100%;
      height: 100%;
      background: rgba(8, 8, 10, 0.94);
      backdrop-filter: blur(28px);
      -webkit-backdrop-filter: blur(28px);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #fafafa;
      padding: 24px;
      box-sizing: border-box;
      user-select: none;
    }
    .ems-card {
      background: #121215;
      border: 1px solid #27272a;
      border-radius: 24px;
      padding: 44px 36px;
      max-width: 440px;
      width: 100%;
      text-align: center;
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.75);
      animation: ems-fade-in 0.25s ease-out;
    }
    @keyframes ems-fade-in {
      from { opacity: 0; transform: scale(0.96); }
      to { opacity: 1; transform: scale(1); }
    }
    .ems-logo {
      width: 96px;
      height: 96px;
      object-fit: contain;
      margin: 0 auto 24px auto;
      display: block;
      border-radius: 20px;
      filter: drop-shadow(0 10px 24px rgba(0, 0, 0, 0.5));
    }
    .ems-title {
      font-size: 24px;
      font-weight: 700;
      letter-spacing: -0.02em;
      margin: 0 0 12px 0;
      color: #fafafa;
    }
    .ems-desc {
      font-size: 14px;
      line-height: 1.55;
      color: #a1a1aa;
      margin: 0 0 32px 0;
    }
    .ems-actions {
      display: flex;
      gap: 12px;
      justify-content: center;
    }
    .ems-btn {
      appearance: none;
      border: none;
      border-radius: 12px;
      padding: 12px 20px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.15s ease;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      text-decoration: none;
    }
    .ems-btn-primary {
      background: #2563eb;
      color: #ffffff;
      flex: 1;
    }
    .ems-btn-primary:hover {
      background: #1d4ed8;
    }
    .ems-btn-secondary {
      background: #27272a;
      color: #e4e4e7;
      flex: 1;
    }
    .ems-btn-secondary:hover {
      background: #3f3f46;
    }
  `;

  const container = document.createElement('div');
  container.className = 'ems-backdrop';

  const card = document.createElement('div');
  card.className = 'ems-card';

  const img = document.createElement('img');
  img.src = logoUrl;
  img.alt = 'Eat My Shorts';
  img.className = 'ems-logo';

  const title = document.createElement('h1');
  title.className = 'ems-title';
  title.textContent = alert.title;

  const desc = document.createElement('p');
  desc.className = 'ems-desc';
  desc.textContent = alert.desc;

  const actions = document.createElement('div');
  actions.className = 'ems-actions';

  const backBtn = document.createElement('button');
  backBtn.className = 'ems-btn ems-btn-secondary';
  backBtn.id = 'ems-btn-back';
  backBtn.textContent = 'Go Back';
  backBtn.addEventListener('click', () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = '/';
    }
  });

  const homeBtn = document.createElement('button');
  homeBtn.className = 'ems-btn ems-btn-primary';
  homeBtn.id = 'ems-btn-home';
  homeBtn.textContent = 'Home Feed';
  homeBtn.addEventListener('click', () => {
    window.location.href = '/';
  });

  actions.appendChild(backBtn);
  actions.appendChild(homeBtn);
  card.appendChild(img);
  card.appendChild(title);
  card.appendChild(desc);
  card.appendChild(actions);
  container.appendChild(card);

  shadow.appendChild(style);
  shadow.appendChild(container);

  return host;
}

function injectShieldNode() {
  neutralizeMedia(document);

  const host = createShieldElement();
  activeShieldHost = host;

  const target = document.documentElement;
  if (target) {
    target.appendChild(host);
  } else {
    document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.appendChild(host);
    }, { once: true });
  }
}

function setupObservers() {
  if (outerObserver) outerObserver.disconnect();
  if (mediaObserver) mediaObserver.disconnect();

  outerObserver = new MutationObserver((mutations) => {
    if (isOperating || !isShieldActive) return;

    let needsHealing = false;

    if (activeShieldHost && !activeShieldHost.isConnected) {
      needsHealing = true;
    }

    for (const mutation of mutations) {
      if (mutation.type === 'attributes' && mutation.target === activeShieldHost) {
        needsHealing = true;
        break;
      }
    }

    if (needsHealing) {
      isOperating = true;
      try {
        if (activeShieldHost) {
          activeShieldHost.remove();
        }
      } catch {}
      injectShieldNode();
      isOperating = false;
    }
  });

  mediaObserver = new MutationObserver((mutations) => {
    if (!isShieldActive) return;
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node instanceof HTMLElement) {
          if (node.tagName === 'VIDEO' || node.tagName === 'AUDIO') {
            killMediaElement(node as HTMLMediaElement);
          } else {
            neutralizeMedia(node);
          }
        }
      }
    }
  });

  const root = document.documentElement;
  if (root) {
    outerObserver.observe(root, {
      childList: true,
      attributes: true,
      attributeFilter: ['style', 'hidden', 'class', 'id'],
      subtree: false,
    });

    mediaObserver.observe(root, {
      childList: true,
      subtree: true,
    });
  }
}

export function activateShield(platform: string = 'Shorts'): void {
  if (isShieldActive && activeShieldHost?.isConnected) {
    return;
  }

  isShieldActive = true;
  currentPlatform = platform;

  enableMediaTrap();
  injectMediaKillStyle();
  neutralizeMedia(document);
  startWatchdog();

  isOperating = true;
  injectShieldNode();
  setupObservers();
  isOperating = false;
}

export function deactivateShield(): void {
  if (!isShieldActive) return;

  isShieldActive = false;
  disableMediaTrap();
  stopWatchdog();
  removeMediaKillStyle();

  if (outerObserver) {
    outerObserver.disconnect();
    outerObserver = null;
  }

  if (mediaObserver) {
    mediaObserver.disconnect();
    mediaObserver = null;
  }

  isOperating = true;
  if (activeShieldHost) {
    activeShieldHost.remove();
    activeShieldHost = null;
  }
  isOperating = false;
}

export function isShieldCurrentlyActive(): boolean {
  return isShieldActive;
}

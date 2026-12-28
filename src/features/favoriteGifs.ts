import { GM_xmlhttpRequest, unsafeWindow } from '$';
import { saveFavoriteGifs, saveSettings, state } from '@/state/store';
import type { FavoriteGif } from '@/typings';
import { confirmModal } from '@/ui/modal';
import { h, isVisible, sleep, svgIcon, toast, waitForDom } from '@/utils/dom';
import { deleteGifBlob, getGifBlob, putGifBlob } from '@/utils/gifDb';
import { getActiveComposerTextbox, onMessages } from '@/utils/messengerDom';

export interface DetectedGif {
  url: string;
  previewUrl: string;
  label: string;
}

let lastGifTriggerAt = 0;
let activeGifDialog: HTMLElement | null = null;
let favTabActive = false;
let favFilterQuery = '';
let sendingGifId = '';
let gifRenderGuard = false;
let badgeScanTimer = 0;
const objectUrlCache = new Map<string, string>();

const GIPHY_ID_RE =
  /(?:media\d*\.giphy\.com|i\.giphy\.com)\/media\/(?:v1\.[^/]+\/)?([A-Za-z0-9_-]{6,})/i;
const GIPHY_PAGE_RE = /giphy\.com\/gifs\/(?:[^/?#]+-)?([A-Za-z0-9]{6,})(?:[/?#]|$)/i;

function unwrapSafeImageUrl(raw: string): string {
  try {
    const u = new URL(raw, location.origin);
    if (
      u.hostname.includes('fbcdn.net') ||
      u.hostname.includes('facebook.com') ||
      u.pathname.includes('safe_image.php')
    ) {
      const inner = u.searchParams.get('url') || u.searchParams.get('u');
      if (inner && /^https?:\/\//i.test(inner)) return inner;
    }
  } catch {
    /* ignore */
  }
  return raw;
}

export function normalizeGifUrl(rawUrl: string): { url: string; previewUrl: string } | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || !/^https?:\/\//i.test(trimmed)) return null;
  const unwrapped = unwrapSafeImageUrl(trimmed);

  // Convert any GIPHY URL (static preview, webp, mp4, or page link) into permanent animated GIPHY GIF URLs
  const giphyMatch = unwrapped.match(GIPHY_ID_RE) || unwrapped.match(GIPHY_PAGE_RE);
  if (giphyMatch) {
    const gid = giphyMatch[1];
    return {
      url: `https://media.giphy.com/media/${gid}/giphy.gif`,
      previewUrl: `https://media.giphy.com/media/${gid}/200w.gif`,
    };
  }

  return { url: unwrapped, previewUrl: unwrapped };
}

function getGifCanonicalKey(url: string): string {
  const norm = normalizeGifUrl(url);
  if (!norm) return url.trim();
  const clean = norm.url;
  // Strip volatile query tokens on fbcdn URLs when deduplicating (keep path)
  try {
    const u = new URL(clean);
    if (u.hostname.includes('fbcdn.net') || u.hostname.includes('fbsbx.com')) {
      return `${u.origin}${u.pathname}`;
    }
  } catch {
    /* ignore */
  }
  return clean;
}

export function findFavoriteGifByUrl(rawUrl: string): FavoriteGif | undefined {
  const key = getGifCanonicalKey(rawUrl);
  return state.favoriteGifs.find(
    (g) => getGifCanonicalKey(g.url) === key || getGifCanonicalKey(g.previewUrl) === key,
  );
}

interface RawReactNode extends HTMLElement {
  wrappedJSObject?: RawReactNode;
  [key: string]: unknown;
}

interface ReactFiberLike {
  memoizedProps?: Record<string, unknown>;
  return?: ReactFiberLike | null;
}

function extractGifFromFiber(el: HTMLElement | null): DetectedGif | null {
  if (!el) return null;
  try {
    const rawEl = ((el as RawReactNode).wrappedJSObject || el) as RawReactNode;
    const fiberKey = Object.keys(rawEl).find(
      (k) => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$'),
    );
    let fiber = (fiberKey ? rawEl[fiberKey] : null) as ReactFiberLike | null;
    let foundUrl = '';
    let foundLabel = '';

    const scanObj = (obj: unknown, depth: number): void => {
      if (!obj || typeof obj !== 'object' || depth > 2) return;
      const rec = obj as Record<string, unknown>;
      for (const k of [
        'gifUrl',
        'gif_url',
        'originalUrl',
        'original_url',
        'url',
        'uri',
        'src',
        'previewUrl',
        'preview_url',
        'playableUrl',
        'playable_url',
      ]) {
        const v = rec[k];
        if (typeof v === 'string' && /^https?:\/\//i.test(v)) {
          if (/(giphy|tenor|\.gif\b|animated)/i.test(v)) {
            foundUrl = v;
            break;
          }
          if (!foundUrl && /(fbcdn|fbsbx|\.webp\b|\.mp4\b)/i.test(v)) {
            foundUrl = v;
          }
        }
      }
      if (!foundLabel) {
        for (const lk of ['title', 'alt', 'description', 'accessibilityLabel', 'label']) {
          const v = rec[lk];
          if (typeof v === 'string' && v.trim() && v.length < 120) {
            foundLabel = v.trim();
            break;
          }
        }
      }
      if (depth < 2 && !foundUrl) {
        for (const nk of ['gif', 'media', 'attachment', 'item', 'data', 'image', 'preview']) {
          if (rec[nk] && typeof rec[nk] === 'object') scanObj(rec[nk], depth + 1);
        }
      }
    };

    let hops = 0;
    while (fiber && hops < 12 && !foundUrl) {
      scanObj(fiber.memoizedProps, 0);
      fiber = fiber.return || null;
      hops++;
    }

    if (foundUrl) {
      const norm = normalizeGifUrl(foundUrl);
      if (norm) return { ...norm, label: foundLabel };
    }
  } catch {
    /* ignore cross-realm errors */
  }
  return null;
}

function extractGifFromElement(container: HTMLElement): DetectedGif | null {
  const img = container.matches('img')
    ? (container as HTMLImageElement)
    : container.querySelector<HTMLImageElement>('img[src]');
  const video = container.matches('video')
    ? (container as HTMLVideoElement)
    : container.querySelector<HTMLVideoElement>('video');

  const rawSrc =
    img?.currentSrc ||
    img?.getAttribute('src') ||
    video?.currentSrc ||
    video?.getAttribute('src') ||
    video?.querySelector('source')?.getAttribute('src') ||
    '';

  const fiberInfo = extractGifFromFiber(container) || extractGifFromFiber(img || video);
  const rawLabel =
    (img?.getAttribute('alt') || '').trim() ||
    (container.getAttribute('aria-label') || '').trim() ||
    fiberInfo?.label ||
    '';
  const label = rawLabel.replace(/^(?:send\s+)?gif:\s*/i, '').trim();

  // Prefer permanent GIPHY/Tenor URL from Fiber over expiring fbcdn URL
  if (fiberInfo && /(giphy|tenor)/i.test(fiberInfo.url)) {
    return { ...fiberInfo, label: label || fiberInfo.label };
  }
  if (rawSrc && /^https?:\/\//i.test(rawSrc)) {
    const norm = normalizeGifUrl(rawSrc);
    if (norm) return { ...norm, label };
  }
  if (fiberInfo) return { ...fiberInfo, label: label || fiberInfo.label };
  return null;
}

// Detect whether a chat message contains a GIF (GIPHY/Tenor badge, .gif URL, or GIF aria-label)
export function detectMessageGif(msgEl: HTMLElement | null): DetectedGif | null {
  if (!msgEl) return null;
  const media =
    msgEl.querySelector<HTMLImageElement>('img[src]') ||
    msgEl.querySelector<HTMLVideoElement>('video');
  if (!media) return null;

  // Ignore tiny emojis / reaction icons / small avatars
  const r = media.getBoundingClientRect();
  if (r.width < 64 || r.height < 64) return null;

  const txt = (msgEl.textContent || '').toLowerCase();
  const msgLbl = (msgEl.getAttribute('aria-label') || '').toLowerCase();
  const alt = (media.getAttribute('alt') || '').toLowerCase();
  const src = (
    media.getAttribute('src') ||
    media.querySelector('source')?.getAttribute('src') ||
    ''
  ).toLowerCase();

  const looksLikeGif =
    /\b(giphy|tenor)\b/.test(txt) ||
    /\bgif\b/.test(msgLbl) ||
    /\bgif\b/.test(alt) ||
    /(giphy|tenor|\.gif(?:[?#]|$)|animated)/i.test(src) ||
    (media.tagName.toLowerCase() === 'video' && (media as HTMLVideoElement).loop);

  if (!looksLikeGif) return null;

  const detected = extractGifFromElement(msgEl);
  if (!detected) return null;
  // Clean up noisy "GIPHY" / sender prefixes in label
  detected.label = detected.label
    .replace(/^open photo$/i, '')
    .replace(/^giphy$/i, '')
    .trim();
  return detected;
}

function sniffMimeAndExt(blob: Blob, bytes: Uint8Array, url: string): { mime: string; ext: string } {
  // Check magic bytes first for accuracy
  if (
    bytes.length >= 6 &&
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38
  ) {
    return { mime: 'image/gif', ext: 'gif' };
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: 'image/webp', ext: 'webp' };
  }
  if (bytes.length >= 8 && bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70) {
    return { mime: 'video/mp4', ext: 'mp4' };
  }
  if (blob.type && blob.type !== 'application/octet-stream') {
    if (blob.type.includes('gif')) return { mime: 'image/gif', ext: 'gif' };
    if (blob.type.includes('webp')) return { mime: 'image/webp', ext: 'webp' };
    if (blob.type.includes('mp4')) return { mime: 'video/mp4', ext: 'mp4' };
    if (blob.type.includes('png')) return { mime: 'image/png', ext: 'png' };
  }
  if (/\.webp(?:[?#]|$)/i.test(url)) return { mime: 'image/webp', ext: 'webp' };
  if (/\.mp4(?:[?#]|$)/i.test(url)) return { mime: 'video/mp4', ext: 'mp4' };
  return { mime: 'image/gif', ext: 'gif' };
}

function fetchBlobViaGM(url: string): Promise<Blob> {
  return new Promise((resolve, reject) => {
    if (typeof GM_xmlhttpRequest === 'function') {
      GM_xmlhttpRequest({
        method: 'GET',
        url,
        responseType: 'blob',
        onload: (res) => {
          if (res.status >= 200 && res.status < 300 && res.response instanceof Blob && res.response.size > 0) {
            resolve(res.response);
          } else {
            reject(new Error(`HTTP ${res.status}`));
          }
        },
        onerror: () => reject(new Error('Network error fetching GIF')),
        ontimeout: () => reject(new Error('Timed out fetching GIF')),
      });
    } else {
      fetch(url)
        .then((r) => {
          if (!r.ok) throw new Error(`HTTP ${r.status}`);
          return r.blob();
        })
        .then(resolve, reject);
    }
  });
}

async function cacheGifBlobInBackground(gif: FavoriteGif): Promise<void> {
  try {
    const blob = await fetchBlobViaGM(gif.url);
    const saved = await putGifBlob(gif.id, blob);
    if (saved) {
      gif.hasBlob = true;
      saveFavoriteGifs(false);
    }
  } catch {
    /* non-fatal; URL will still be used */
  }
}

export function addFavoriteGif(info: DetectedGif): FavoriteGif | null {
  const norm = normalizeGifUrl(info.url);
  if (!norm) {
    toast('Invalid GIF URL');
    return null;
  }
  const existing = findFavoriteGifByUrl(norm.url);
  if (existing) {
    toast('GIF is already in Favorites ★');
    return existing;
  }
  const item: FavoriteGif = {
    id: 'gif_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    url: norm.url,
    previewUrl: info.previewUrl ? normalizeGifUrl(info.previewUrl)?.previewUrl || norm.previewUrl : norm.previewUrl,
    label: (info.label || '').trim().slice(0, 80),
    addedAt: Date.now(),
  };
  state.favoriteGifs.unshift(item);
  saveFavoriteGifs();
  void cacheGifBlobInBackground(item);
  refreshActiveGifDialog();
  toast('Saved GIF to Favorites ★');
  return item;
}

export function removeFavoriteGif(id: string, confirmFirst = true, onDone?: () => void): void {
  const target = state.favoriteGifs.find((g) => g.id === id);
  if (!target) return;
  const doRemove = () => {
    state.favoriteGifs = state.favoriteGifs.filter((g) => g.id !== id);
    saveFavoriteGifs();
    void deleteGifBlob(id);
    const cachedUrl = objectUrlCache.get(id);
    if (cachedUrl) {
      URL.revokeObjectURL(cachedUrl);
      objectUrlCache.delete(id);
    }
    refreshActiveGifDialog();
    onDone?.();
    toast('Removed GIF from Favorites');
  };
  if (!confirmFirst) {
    doRemove();
    return;
  }
  confirmModal({
    title: 'Remove Favorite GIF?',
    message: target.label
      ? `Remove "${target.label}" from your favorite GIFs?`
      : 'Remove this GIF from your favorites?',
    confirmLabel: 'Remove',
    onConfirm: doRemove,
  });
}

export function toggleFavoriteGif(info: DetectedGif, onDone?: () => void): boolean {
  const existing = findFavoriteGifByUrl(info.url);
  if (existing) {
    removeFavoriteGif(existing.id, true, onDone);
    return false;
  }
  addFavoriteGif(info);
  onDone?.();
  return true;
}

function moveFavoriteGifToTop(id: string): void {
  const idx = state.favoriteGifs.findIndex((g) => g.id === id);
  if (idx <= 0) return;
  const [item] = state.favoriteGifs.splice(idx, 1);
  state.favoriteGifs.unshift(item);
  saveFavoriteGifs();
  refreshActiveGifDialog();
}

function dismissGifDialog(dlg: HTMLElement | null): void {
  if (!dlg || !dlg.isConnected) return;
  const esc = {
    key: 'Escape',
    code: 'Escape',
    keyCode: 27,
    which: 27,
    bubbles: true,
    cancelable: true,
  };
  dlg.dispatchEvent(new KeyboardEvent('keydown', esc));
  dlg.dispatchEvent(new KeyboardEvent('keyup', esc));
  // Fallback: click the native GIF toggle button if still expanded
  const gifBtn = document.querySelector<HTMLElement>(
    '[role="main"] [role="button"][aria-label*="GIF" i][aria-expanded="true"]',
  );
  if (gifBtn && dlg.isConnected) {
    gifBtn.click();
  }
}

function attachFileToComposer(file: File): boolean {
  const tb = getActiveComposerTextbox();
  const main = document.querySelector<HTMLElement>('[role="main"]');
  const dt = new DataTransfer();
  dt.items.add(file);

  // 1. Primary: synthetic paste event on Messenger's Lexical composer textbox
  if (tb) {
    try {
      tb.focus();
      const pasteEv = new ClipboardEvent('paste', {
        bubbles: true,
        cancelable: true,
        clipboardData: dt,
      });
      tb.dispatchEvent(pasteEv);
      return true;
    } catch {
      /* fallback below */
    }
  }

  // 2. Fallback: native hidden <input type="file"> inside composer
  const fileInput = main?.querySelector<HTMLInputElement>('input[type="file"]');
  if (fileInput) {
    try {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'files')?.set;
      if (setter) setter.call(fileInput, dt.files);
      else fileInput.files = dt.files;
      fileInput.dispatchEvent(new Event('change', { bubbles: true }));
      return true;
    } catch {
      /* fallback below */
    }
  }

  // 3. Fallback: synthetic drop onto composer
  if (tb) {
    try {
      tb.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }));
      return true;
    } catch {
      /* ignore */
    }
  }
  return false;
}

function triggerComposerSend(): boolean {
  const main = document.querySelector('[role="main"]');
  const sendBtn = main?.querySelector<HTMLElement>(
    '[role="button"][aria-label="Press enter to send"], [role="button"][aria-label="Send"]',
  );
  if (sendBtn && isVisible(sendBtn)) {
    sendBtn.click();
    return true;
  }
  const tb = getActiveComposerTextbox();
  if (tb) {
    const win =
      (typeof unsafeWindow !== 'undefined' ? (unsafeWindow as Window) : null) ||
      document.defaultView ||
      undefined;
    tb.focus();
    const opts: KeyboardEventInit = {
      key: 'Enter',
      code: 'Enter',
      keyCode: 13,
      which: 13,
      bubbles: true,
      cancelable: true,
      view: win,
    };
    tb.dispatchEvent(new KeyboardEvent('keydown', opts));
    tb.dispatchEvent(new KeyboardEvent('keyup', opts));
    return true;
  }
  return false;
}

async function sendFavoriteGif(gif: FavoriteGif, dlg: HTMLElement | null): Promise<void> {
  if (sendingGifId) return;
  const tb = getActiveComposerTextbox();
  if (!tb) {
    toast('Open a conversation first');
    return;
  }

  sendingGifId = gif.id;
  refreshActiveGifDialog();

  try {
    let blob = await getGifBlob(gif.id);
    if (!blob) {
      blob = await fetchBlobViaGM(gif.url);
      void putGifBlob(gif.id, blob).then((ok) => {
        if (ok) {
          gif.hasBlob = true;
          saveFavoriteGifs(false);
        }
      });
    }

    const head = new Uint8Array(await blob.slice(0, 16).arrayBuffer());
    const { mime, ext } = sniffMimeAndExt(blob, head, gif.url);
    const typedBlob = blob.type === mime ? blob : new Blob([blob], { type: mime });
    const file = new File([typedBlob], `favorite.${ext}`, { type: mime });

    dismissGifDialog(dlg);
    await sleep(60);

    // Count existing attachment remove buttons before pasting so we can detect when Messenger finishes staging
    const countRemoveAttachmentBtns = () =>
      document.querySelectorAll(
        '[role="main"] [role="button"][aria-label*="Remove attachment" i], [role="main"] [role="button"][aria-label*="Remove file" i], [role="main"] [role="button"][aria-label="Remove"]',
      ).length;
    const beforeAttachments = countRemoveAttachmentBtns();

    const attached = attachFileToComposer(file);
    if (!attached) {
      toast('Could not attach GIF to composer');
      return;
    }

    // If paste didn't stage an attachment within 280ms, try the hidden <input type="file"> fallback
    const hasSendReady = () => {
      if (countRemoveAttachmentBtns() > beforeAttachments) return true;
      const sendBtn = document.querySelector<HTMLElement>(
        '[role="main"] [role="button"][aria-label="Press enter to send"], [role="main"] [role="button"][aria-label="Send"]',
      );
      return Boolean(sendBtn && isVisible(sendBtn));
    };

    let ready = await waitForDom(hasSendReady, 320, 40);
    if (!ready) {
      const fileInput = document.querySelector<HTMLInputElement>('[role="main"] input[type="file"]');
      if (fileInput) {
        const dt = new DataTransfer();
        dt.items.add(file);
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'files')?.set;
        if (setter) setter.call(fileInput, dt.files);
        else fileInput.files = dt.files;
        fileInput.dispatchEvent(new Event('change', { bubbles: true }));
      }
      ready = await waitForDom(hasSendReady, 2200, 50);
    }

    if (state.settings.favGifAutoSend && ready) {
      await sleep(90);
      triggerComposerSend();
    } else if (!state.settings.favGifAutoSend) {
      toast('GIF staged in composer — press Enter to send');
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    toast(`Failed to send GIF (${msg})`);
  } finally {
    sendingGifId = '';
    refreshActiveGifDialog();
  }
}

async function resolvePreviewSrc(gif: FavoriteGif, imgEl: HTMLImageElement): Promise<void> {
  const existingObj = objectUrlCache.get(gif.id);
  if (existingObj) {
    imgEl.src = existingObj;
    return;
  }
  const blob = await getGifBlob(gif.id);
  if (blob && imgEl.isConnected) {
    const objUrl = URL.createObjectURL(blob);
    objectUrlCache.set(gif.id, objUrl);
    imgEl.src = objUrl;
  }
}

function buildFavoritesPanel(dlg: HTMLElement): HTMLElement {
  const q = favFilterQuery.trim().toLowerCase();
  const filtered = q
    ? state.favoriteGifs.filter(
        (g) => g.label.toLowerCase().includes(q) || g.url.toLowerCase().includes(q),
      )
    : state.favoriteGifs;

  const input = h('input', {
    class: 'mg-gif-input',
    type: 'text',
    placeholder: 'Filter favorites or paste GIF URL…',
    value: favFilterQuery,
    onInput: (e: Event) => {
      favFilterQuery = (e.target as HTMLInputElement).value;
      renderFavoritesGridOnly(panel, dlg);
    },
  });

  const handleAddUrl = () => {
    const raw = input.value.trim();
    if (!/^https?:\/\//i.test(raw)) {
      toast('Paste a direct GIF / GIPHY / Tenor URL to add');
      return;
    }
    const added = addFavoriteGif({ url: raw, previewUrl: raw, label: '' });
    if (added) {
      favFilterQuery = '';
      input.value = '';
      refreshActiveGifDialog();
    }
  };

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && /^https?:\/\//i.test(input.value.trim())) {
      e.preventDefault();
      handleAddUrl();
    }
  });

  const addBtn = h(
    'button',
    {
      type: 'button',
      class: 'mg-gif-add-btn',
      title: 'Add GIF from pasted URL',
      onClick: handleAddUrl,
    },
    svgIcon('plus', 14),
  );

  const gridWrap = h('div', { class: 'mg-gif-grid-wrap', dataset: { mgGifGrid: '1' } });

  const autoSendCheck = h('input', {
    type: 'checkbox',
    checked: state.settings.favGifAutoSend ? true : null,
    onChange: (e: Event) => {
      state.settings.favGifAutoSend = (e.target as HTMLInputElement).checked;
      saveSettings();
    },
  });

  const panel = h(
    'div',
    { class: 'mg-gif-fav-panel', dataset: { mgGifFavPanel: '1', mgGifUi: '1' } },
    h('div', { class: 'mg-gif-search-row' }, input, addBtn),
    gridWrap,
    h(
      'div',
      { class: 'mg-gif-foot' },
      h('label', { class: 'mg-gif-foot-chk' }, autoSendCheck, h('span', {}, 'Send immediately')),
      h('small', {}, `${state.favoriteGifs.length} saved`),
    ),
  );

  renderGridItems(gridWrap, filtered, dlg);
  return panel;
}

function renderFavoritesGridOnly(panel: HTMLElement, dlg: HTMLElement): void {
  const gridWrap = panel.querySelector<HTMLElement>('[data-mg-gif-grid="1"]');
  if (!gridWrap) return;
  const q = favFilterQuery.trim().toLowerCase();
  const filtered = q
    ? state.favoriteGifs.filter(
        (g) => g.label.toLowerCase().includes(q) || g.url.toLowerCase().includes(q),
      )
    : state.favoriteGifs;
  renderGridItems(gridWrap, filtered, dlg);
}

function renderGridItems(gridWrap: HTMLElement, items: FavoriteGif[], dlg: HTMLElement): void {
  if (!items.length) {
    gridWrap.replaceChildren(
      h(
        'div',
        { class: 'mg-gif-empty' },
        svgIcon('star', 24),
        h(
          'strong',
          {},
          state.favoriteGifs.length ? 'No matching GIFs' : 'No favorite GIFs yet',
        ),
        h(
          'small',
          {},
          state.favoriteGifs.length
            ? 'Try a different filter or paste a GIF URL and click +.'
            : 'Click ★ on any GIF in Search or hover a GIF in chat to save it here.',
        ),
      ),
    );
    return;
  }

  const grid = h(
    'div',
    { class: 'mg-gif-grid' },
    items.map((gif, idx) => {
      const cachedObj = objectUrlCache.get(gif.id);
      const isFbcdn = /(fbcdn\.net|fbsbx\.com)/i.test(gif.previewUrl || gif.url);
      const img = h('img', {
        class: 'mg-gif-thumb',
        src: cachedObj || gif.previewUrl || gif.url,
        alt: gif.label || 'Favorite GIF',
        loading: 'lazy',
      });

      if (isFbcdn && !cachedObj) {
        void resolvePreviewSrc(gif, img);
      }
      img.addEventListener('error', () => {
        if (img.dataset.mgFallbackTried) return;
        img.dataset.mgFallbackTried = '1';
        void resolvePreviewSrc(gif, img);
      });

      const isSending = sendingGifId === gif.id;
      const tile = h(
        'div',
        {
          class: `mg-gif-tile${isSending ? ' mg-gif-sending' : ''}`,
          title: gif.label || 'Click to send GIF',
          onClick: () => {
            void sendFavoriteGif(gif, dlg);
          },
        },
        img,
        h(
          'div',
          { class: 'mg-gif-tile-actions' },
          idx > 0
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'mg-gif-tile-btn',
                  title: 'Move to top',
                  onClick: (e: MouseEvent) => {
                    e.preventDefault();
                    e.stopPropagation();
                    moveFavoriteGifToTop(gif.id);
                  },
                },
                svgIcon('up', 12),
              )
            : null,
          h(
            'button',
            {
              type: 'button',
              class: 'mg-gif-tile-btn mg-gif-tile-rm',
              title: 'Remove from Favorites',
              onClick: (e: MouseEvent) => {
                e.preventDefault();
                e.stopPropagation();
                removeFavoriteGif(gif.id, true);
              },
            },
            svgIcon('close', 12),
          ),
        ),
        isSending ? h('div', { class: 'mg-gif-busy' }, 'Sending…') : null,
      );
      return tile;
    }),
  );

  gridWrap.replaceChildren(grid);
}

// Overlay a ★ Favorite button onto every native GIF tile inside Messenger's Search tab
function injectStarBadgesOnNativeGifs(dlg: HTMLElement): void {
  if (!dlg.isConnected || favTabActive) return;
  gifRenderGuard = true;
  try {
    const mediaEls = dlg.querySelectorAll<HTMLElement>('img[src], video');
    for (const media of mediaEls) {
      if (media.closest('[data-mg-gif-ui="1"]')) continue;
      const r = media.getBoundingClientRect();
      // Skip tiny icons / GIPHY logo badges
      if (r.width < 48 || r.height < 40) continue;

      const tile =
        media.closest<HTMLElement>('[role="button"], [role="option"], [role="gridcell"]') ||
        media.parentElement;
      if (!tile || tile === dlg || tile.dataset.mgGifHost === '1') continue;

      const detected = extractGifFromElement(tile);
      if (!detected) continue;

      const alreadyFav = Boolean(findFavoriteGifByUrl(detected.url));
      const favKey = alreadyFav ? '1' : '0';
      let badge = tile.querySelector<HTMLButtonElement>(':scope > .mg-gif-star-badge');
      if (!badge) {
        if (getComputedStyle(tile).position === 'static') {
          tile.style.position = 'relative';
        }
        badge = h('button', {
          type: 'button',
          class: 'mg-gif-star-badge',
          dataset: { mgGifUi: '1' },
          onClick: (e: MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            const cur = extractGifFromElement(tile) || detected;
            toggleFavoriteGif(cur);
          },
          onPointerdown: (e: PointerEvent) => {
            e.stopPropagation();
          },
          onMousedown: (e: MouseEvent) => {
            e.stopPropagation();
          },
        });
        tile.append(badge);
      }

      // Only mutate DOM when star state actually changed (prevents observer thrashing!)
      if (badge.dataset.mgStarred !== favKey) {
        badge.dataset.mgStarred = favKey;
        badge.classList.toggle('mg-gif-starred', alreadyFav);
        badge.title = alreadyFav ? 'Remove from Favorite GIFs' : 'Save to Favorite GIFs';
        badge.replaceChildren(svgIcon(alreadyFav ? 'starFilled' : 'star', 13));
      }
    }
  } finally {
    gifRenderGuard = false;
  }
}

function scheduleStarBadgeScan(dlg: HTMLElement): void {
  window.clearTimeout(badgeScanTimer);
  badgeScanTimer = window.setTimeout(() => {
    if (dlg.isConnected && !favTabActive) injectStarBadgesOnNativeGifs(dlg);
  }, 180);
}

function findGifCardHost(dlg: HTMLElement): { host: HTMLElement; anchor: Element | null } {
  const searchInp = dlg.querySelector<HTMLInputElement>(
    'input[role="searchbox"], input[type="search"], input[type="text"]',
  );
  if (searchInp) {
    // Live Messenger GIF dialog (274x352): Depth 3 is the 52px search header row inside Depth 4
    // (274x352 flex column containing [searchRow, scrollGrid, footer] inside the rounded overflow:hidden card).
    let row: HTMLElement = searchInp;
    while (row.parentElement && row.parentElement !== dlg) {
      const parent = row.parentElement;
      const pr = parent.getBoundingClientRect();
      const rr = row.getBoundingClientRect();
      if (pr.height >= rr.height + 120 && parent.children.length >= 2) {
        return { host: parent, anchor: row };
      }
      row = parent;
    }
  }
  // Fallback: descend through single-child wrappers to reach the inner rounded card
  let host: HTMLElement = dlg;
  for (let i = 0; i < 4; i++) {
    if (host.children.length === 1 && host.firstElementChild instanceof HTMLElement) {
      const child = host.firstElementChild;
      if (child.getBoundingClientRect().width >= 220) {
        host = child;
        continue;
      }
    }
    break;
  }
  return { host, anchor: host.firstElementChild };
}

function isMessengerGifDialog(el: HTMLElement): boolean {
  if (el.classList.contains('mg-modal') || el.classList.contains('mg-drawer')) return false;
  const lbl = (el.getAttribute('aria-label') || '').toLowerCase();
  if (lbl.includes('emoji') && !lbl.includes('gif')) return false;
  if (lbl.includes('gif')) return true;

  const searchInp = el.querySelector<HTMLInputElement>(
    'input[role="searchbox"], input[type="search"], input[type="text"]',
  );
  const ph = (searchInp?.getAttribute('placeholder') || '').toLowerCase();
  const il = (searchInp?.getAttribute('aria-label') || '').toLowerCase();
  if (ph.includes('gif') || il.includes('gif')) return true;

  // Fallback: opened right after clicking Messenger's GIF button in the composer
  if (Date.now() - lastGifTriggerAt < 2500) {
    const hasSearch = Boolean(searchInp);
    const hasGiphyText = /\b(giphy|tenor)\b/i.test(el.textContent || '');
    const hasMedia = Boolean(el.querySelector('img[src], video'));
    if ((hasSearch && (hasGiphyText || hasMedia)) || hasGiphyText) return true;
  }
  return false;
}

function renderGifDialogChrome(dlg: HTMLElement): void {
  if (!dlg.isConnected || !state.settings.enabled || !onMessages()) return;
  activeGifDialog = dlg;
  gifRenderGuard = true;
  try {
    let host = dlg.querySelector<HTMLElement>('[data-mg-gif-host="1"]');
    let anchor: Element | null = null;
    if (!host) {
      const found = findGifCardHost(dlg);
      host = found.host;
      anchor = found.anchor;
      host.dataset.mgGifHost = '1';
    }
    dlg.dataset.mgGifReady = '1';

    let tabBar = host.querySelector<HTMLElement>(':scope > [data-mg-gif-tabs="1"]');
    if (!tabBar) {
      tabBar = h('div', { class: 'mg-gif-tabs', dataset: { mgGifTabs: '1', mgGifUi: '1' } });
      if (anchor && anchor.parentElement === host) host.insertBefore(tabBar, anchor);
      else host.insertBefore(tabBar, host.firstChild);
    }

    const seg = h(
      'div',
      { class: 'mg-gif-seg' },
      h(
        'button',
        {
          type: 'button',
          class: `mg-gif-tab${!favTabActive ? ' mg-gif-tab-on' : ''}`,
          onClick: (e: MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            if (!favTabActive) return;
            favTabActive = false;
            renderGifDialogChrome(dlg);
          },
        },
        svgIcon('search', 13),
        h('span', {}, 'GIFs'),
      ),
      h(
        'button',
        {
          type: 'button',
          class: `mg-gif-tab${favTabActive ? ' mg-gif-tab-on' : ''}`,
          onClick: (e: MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            if (favTabActive) return;
            favTabActive = true;
            renderGifDialogChrome(dlg);
          },
        },
        svgIcon(favTabActive ? 'starFilled' : 'star', 13),
        h('span', {}, state.favoriteGifs.length ? `Favorites (${state.favoriteGifs.length})` : 'Favorites'),
      ),
    );

    tabBar.replaceChildren(seg);
    host.classList.toggle('mg-gif-fav-mode', favTabActive);

    const oldPanel = host.querySelector<HTMLElement>(':scope > [data-mg-gif-fav-panel="1"]');
    if (favTabActive) {
      const newPanel = buildFavoritesPanel(dlg);
      if (oldPanel) oldPanel.replaceWith(newPanel);
      else tabBar.insertAdjacentElement('afterend', newPanel);
    } else {
      oldPanel?.remove();
    }
  } finally {
    gifRenderGuard = false;
  }

  if (!favTabActive) {
    scheduleStarBadgeScan(dlg);
  }
}

export function refreshActiveGifDialog(): void {
  if (activeGifDialog && activeGifDialog.isConnected) {
    renderGifDialogChrome(activeGifDialog);
  }
}

export function tryEnhanceGifDialog(addedNode: Element): void {
  if (gifRenderGuard || !state.settings.enabled || !onMessages()) return;
  if (addedNode.closest?.('[data-mg-gif-ui="1"]')) return;

  const enclosing = addedNode.closest?.<HTMLElement>('[role="dialog"]');
  if (enclosing) {
    if (enclosing.dataset.mgGifReady === '1') {
      // Already initialized — only scan for new GIF media tiles (debounced, zero chrome rebuild!)
      if (!favTabActive && (addedNode.matches?.('img, video') || addedNode.querySelector?.('img, video'))) {
        scheduleStarBadgeScan(enclosing);
      }
      return;
    }
    if (isMessengerGifDialog(enclosing)) {
      renderGifDialogChrome(enclosing);
    }
    return;
  }

  const dialogs = addedNode.querySelectorAll<HTMLElement>('[role="dialog"]');
  for (const dlg of dialogs) {
    if (dlg.dataset.mgGifReady === '1') continue;
    if (isMessengerGifDialog(dlg)) {
      renderGifDialogChrome(dlg);
    }
  }
}

const NATIVE_COMPOSER_POPOVER_BTN_SEL =
  '[role="main"] [role="button"][aria-expanded="true"][aria-haspopup="dialog"], [role="main"] [role="button"][aria-expanded="true"][aria-haspopup="menu"]';

function getOpenNativeComposerTriggers(except?: Element | null): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>(NATIVE_COMPOSER_POPOVER_BTN_SEL)].filter(
    (btn) => {
      if (except && (btn === except || btn.contains(except))) return false;
      // Only target composer triggers (never message-row "More actions for ..." buttons inside [role="log"])
      if (btn.closest('[role="log"]')) return false;
      const lbl = (btn.getAttribute('aria-label') || '').toLowerCase();
      return /(gif|sticker|emoji|more actions)/i.test(lbl);
    },
  );
}

export function closeNativeComposerPopovers(except?: Element | null): void {
  const openBtns = getOpenNativeComposerTriggers(except);
  for (const btn of openBtns) {
    if (btn.isConnected && btn.getAttribute('aria-expanded') === 'true') {
      btn.click();
    }
  }
}

export function initFavoriteGifs(): void {
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!onMessages() || !state.settings.enabled) return;
      const targetEl = e.target as Element | null;
      if (!targetEl) return;

      // Ignore clicks inside our confirmation modal or settings drawer
      if (targetEl.closest('.mg-modal-backdrop, .mg-drawer-backdrop')) return;

      const gifTrigger = targetEl.closest<HTMLElement>('[role="button"][aria-label*="GIF" i]');
      if (gifTrigger) {
        lastGifTriggerAt = Date.now();
        window.setTimeout(() => {
          document.querySelectorAll<HTMLElement>('[role="dialog"]').forEach((dlg) => {
            if (dlg.dataset.mgGifReady !== '1' && isVisible(dlg) && isMessengerGifDialog(dlg)) {
              renderGifDialogChrome(dlg);
            }
          });
        }, 160);
      }

      // If clicking inside an open native popover dialog/menu or our own composer popovers, keep it open
      if (targetEl.closest('[role="dialog"], [role="menu"], .mg-snippet-popup, .mg-fmt-pop')) {
        return;
      }

      // Snapshot any ALREADY-open native composer popovers (Sticker / GIF / Emoji / + More actions),
      // excluding the specific trigger currently being clicked so its own native toggle works normally.
      const clickedNativeTrigger = !targetEl.closest('[role="log"]')
        ? targetEl.closest<HTMLElement>(
            '[role="main"] [role="button"][aria-haspopup="dialog"], [role="main"] [role="button"][aria-haspopup="menu"]',
          )
        : null;
      const prevOpenTriggers = getOpenNativeComposerTriggers(clickedNativeTrigger);
      if (prevOpenTriggers.length > 0) {
        // Wait briefly after the click: if Facebook already closed it natively, do nothing;
        // if it stayed stuck open (e.g. switching buttons or clicking outside), close it cleanly!
        window.setTimeout(() => {
          for (const btn of prevOpenTriggers) {
            if (btn.isConnected && btn.getAttribute('aria-expanded') === 'true') {
              btn.click();
            }
          }
        }, 50);
      }
    },
    true,
  );
}

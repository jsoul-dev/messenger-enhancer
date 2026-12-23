import { state } from '@/state/store';
import { isVisible } from '@/utils/dom';
import { getActiveComposerTextbox, onMessages } from '@/utils/messengerDom';
import { getComposerPlainText } from './formatter';

let lastEmptyExpandAt = 0;
let lastPreExpandLeft = 0;
const handledPopovers = new WeakMap<Element, number>();

export function initComposerPopoverFix(): void {
  // Detect the exact moment the user types into an empty composer (which triggers Facebook's
  // Photo/Sticker/GIF collapse animation that shifts the textbox left over ~180ms).
  document.addEventListener(
    'beforeinput',
    (e) => {
      if (!onMessages() || !state.settings.enabled) return;
      const tb = (e.target as Element | null)?.closest<HTMLElement>(
        '[role="textbox"][contenteditable="true"]',
      );
      if (!tb || !tb.closest('[role="main"]')) return;
      if (!getComposerPlainText(tb).trim()) {
        lastEmptyExpandAt = Date.now();
        lastPreExpandLeft = tb.getBoundingClientRect().left;
      }
    },
    true,
  );
}

function findPopoverLayer(listbox: HTMLElement): HTMLElement {
  let layer: HTMLElement = listbox;
  let cur: HTMLElement | null = listbox;
  const maxW = window.innerWidth * 0.85;
  const maxH = window.innerHeight * 0.85;

  while (cur && cur !== document.body && cur !== document.documentElement) {
    if (cur.id?.startsWith('mount_0_0') || cur.querySelector('[role="main"]')) break;
    const cs = getComputedStyle(cur);
    const isPositioned =
      cs.position === 'fixed' ||
      cs.position === 'absolute' ||
      (cur.style.transform !== '' && cur.style.transform !== 'none');
    if (isPositioned) {
      const r = cur.getBoundingClientRect();
      if (r.width > 0 && r.width < maxW && r.height > 0 && r.height < maxH) {
        layer = cur;
      }
    }
    cur = cur.parentElement;
  }
  return layer;
}

function getCaretLeft(tb: HTMLElement): number {
  const tbRect = tb.getBoundingClientRect();
  const sel = window.getSelection();
  if (sel && sel.rangeCount > 0 && tb.contains(sel.anchorNode)) {
    const r = sel.getRangeAt(0).getBoundingClientRect();
    if (r.width > 0 || r.height > 0) {
      return Math.max(tbRect.left, r.left - 12);
    }
  }
  return tbRect.left;
}

function isComposerTypeaheadListbox(el: HTMLElement, tb: HTMLElement): boolean {
  if (el.classList.contains('mg-snippet-popup')) return false;
  const controlsId = tb.getAttribute('aria-controls');
  if (controlsId && (el.id === controlsId || el.closest(`#${CSS.escape(controlsId)}`))) {
    return true;
  }
  const tbRect = tb.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  if (r.width === 0 || r.height === 0) return false;
  return (
    r.bottom <= tbRect.bottom + 36 &&
    r.top >= tbRect.top - 480 &&
    r.left >= Math.min(tbRect.left, lastPreExpandLeft) - 160 &&
    r.right <= tbRect.right + 280
  );
}

export function tryFixNativeComposerPopover(addedNode: Element): void {
  if (!onMessages() || !state.settings.enabled) return;

  const listbox = addedNode.matches?.('[role="listbox"]:not(.mg-snippet-popup)')
    ? (addedNode as HTMLElement)
    : addedNode.querySelector<HTMLElement>('[role="listbox"]:not(.mg-snippet-popup)') ||
      addedNode.closest<HTMLElement>('[role="listbox"]:not(.mg-snippet-popup)');
  if (!listbox) return;

  const tb = getActiveComposerTextbox();
  if (!tb || !isVisible(tb)) return;
  if (!isComposerTypeaheadListbox(listbox, tb)) return;

  const layer = findPopoverLayer(listbox);

  // If the composer was already expanded (not transitioning from empty), clear any leftover translate
  if (Date.now() - lastEmptyExpandAt > 750) {
    if (layer.style.translate) layer.style.translate = '';
    return;
  }

  // Only handle once per empty-to-expanded typing transition
  if (handledPopovers.get(listbox) === lastEmptyExpandAt) return;
  handledPopovers.set(listbox, lastEmptyExpandAt);

  // Hide the misplaced initial frame before paint while Messenger's composer expands left
  const prevOpacity = layer.style.opacity;
  const prevPointerEvents = layer.style.pointerEvents;
  layer.style.opacity = '0';
  layer.style.pointerEvents = 'none';

  const startedAt = Date.now();
  let lastLeft = tb.getBoundingClientRect().left;
  let stableFrames = 0;

  const finishAlign = () => {
    if (!layer.isConnected || !tb.isConnected) return;

    // Reset any prior offset and give Facebook's BaseContextualLayer a chance to re-anchor natively
    layer.style.translate = '';
    window.dispatchEvent(new Event('resize'));

    requestAnimationFrame(() => {
      if (!layer.isConnected || !tb.isConnected) return;
      const layerRect = layer.getBoundingClientRect();
      if (layerRect.width > 0) {
        const targetLeft = Math.max(
          12,
          Math.min(getCaretLeft(tb), window.innerWidth - layerRect.width - 12),
        );
        const deltaX = Math.round(targetLeft - layerRect.left);
        if (Math.abs(deltaX) > 12) {
          layer.style.translate = `${deltaX}px 0px`;
        }
      }
      layer.style.opacity = prevOpacity;
      layer.style.pointerEvents = prevPointerEvents;
    });
  };

  const waitForExpand = () => {
    if (!layer.isConnected || !tb.isConnected) return;
    const elapsed = Date.now() - startedAt;
    const curLeft = tb.getBoundingClientRect().left;

    if (Math.abs(curLeft - lastLeft) < 0.5) {
      stableFrames++;
    } else {
      stableFrames = 0;
      lastLeft = curLeft;
    }

    // Wait at least 160ms for Messenger's collapse transition to settle, and 2 stable frames (max 320ms)
    if ((elapsed >= 160 && stableFrames >= 2) || elapsed >= 320) {
      finishAlign();
    } else {
      requestAnimationFrame(waitForExpand);
    }
  };

  requestAnimationFrame(waitForExpand);
}

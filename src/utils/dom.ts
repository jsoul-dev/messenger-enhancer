const SVG_NS = 'http://www.w3.org/2000/svg';

export type HChild = Node | string | number | boolean | null | undefined | HChild[];

export interface HAttrs {
  class?: string;
  style?: Partial<CSSStyleDeclaration> & Record<string, string | undefined>;
  dataset?: Record<string, string | undefined>;
  [key: string]: unknown;
}

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs?: HAttrs,
  ...children: HChild[]
): HTMLElementTagNameMap[K];
export function h(tag: string, attrs?: HAttrs, ...children: HChild[]): HTMLElement;
export function h(tag: string, attrs: HAttrs = {}, ...children: HChild[]): HTMLElement {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') {
      el.className = String(v);
    } else if (k === 'style' && typeof v === 'object') {
      for (const [sk, sv] of Object.entries(v as Record<string, string | undefined>)) {
        if (sv === undefined) continue;
        if (sk.startsWith('--')) el.style.setProperty(sk, sv);
        else (el.style as unknown as Record<string, string>)[sk] = sv;
      }
    } else if (k === 'dataset' && typeof v === 'object') {
      Object.assign(el.dataset, v);
    } else if (k.startsWith('on') && typeof v === 'function') {
      el.addEventListener(k.slice(2).toLowerCase(), v as EventListener);
    } else {
      el.setAttribute(k, v === true ? '' : String(v));
    }
  }
  const appendChild = (ch: HChild) => {
    if (Array.isArray(ch)) {
      for (const item of ch) appendChild(item);
      return;
    }
    if (ch == null || ch === false) return;
    el.append(ch instanceof Node ? ch : document.createTextNode(String(ch)));
  };
  for (const ch of children) appendChild(ch);
  return el;
}

export function svgIcon(name: string, size = 18): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');

  const draw = (tag: string, attrs: Record<string, string | number>) => {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    svg.append(node);
  };

  switch (name) {
    case 'brand':
      svg.setAttribute('viewBox', '0 0 256 256');
      svg.setAttribute('fill', 'currentColor');
      svg.setAttribute('stroke', 'none');
      draw('path', {
        'fill-rule': 'evenodd',
        d: 'M20 92 C20 44 44 20 94 20 H162 C212 20 236 44 236 92 V138 C236 186 212 210 162 210 H96 C74 210 56 222 40 234 C31 240 20 234 22 222 C25 207 27 196 27 182 C27 168 20 156 20 138 Z M128 42 C138 84 158 104 200 114 C158 124 138 144 128 186 C118 144 98 124 56 114 C98 104 118 84 128 42 Z',
      });
      break;
    case 'sparkle':
      draw('path', {
        d: 'M12 3l1.9 5.3L19 10.2l-5.1 1.9L12 17.5l-1.9-5.4L5 10.2l5.1-1.9L12 3z',
      });
      draw('path', { d: 'M19 3v3M20.5 4.5h-3M5 17v2.5M6.25 18.25h-2.5' });
      break;
    case 'pin':
      draw('path', { d: 'M12 17v5' });
      draw('path', {
        d: 'M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z',
      });
      break;
    case 'pinFilled':
      draw('path', { d: 'M12 17v5' });
      draw('path', {
        d: 'M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z',
        fill: 'currentColor',
      });
      break;
    case 'sidebar':
      draw('rect', { x: 3, y: 4, width: 18, height: 16, rx: 3 });
      draw('path', { d: 'M9 4v16' });
      break;
    case 'collapseLeft':
      draw('path', { d: 'M15 18l-6-6 6-6' });
      break;
    case 'expandRight':
      draw('path', { d: 'M9 18l6-6-6-6' });
      break;
    case 'tabs':
      draw('rect', { x: 3, y: 5, width: 18, height: 14, rx: 3 });
      draw('path', { d: 'M3 10h18M9 5v5M15 5v5' });
      break;
    case 'info':
      draw('rect', { x: 3, y: 4, width: 18, height: 16, rx: 3 });
      draw('path', { d: 'M15 4v16' });
      break;
    case 'zen':
      draw('path', {
        d: 'M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3',
      });
      break;
    case 'eyeOff':
      draw('path', {
        d: 'M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94',
      });
      draw('path', {
        d: 'M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19',
      });
      draw('path', { d: 'M1 1l22 22' });
      break;
    case 'search':
      draw('circle', { cx: 11, cy: 11, r: 7 });
      draw('path', { d: 'M20 20l-3.5-3.5' });
      break;
    case 'cloud':
      draw('path', { d: 'M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z' });
      break;
    case 'close':
      draw('path', { d: 'M18 6L6 18M6 6l12 12' });
      break;
    case 'up':
      draw('path', { d: 'M18 15l-6-6-6 6' });
      break;
    case 'down':
      draw('path', { d: 'M6 9l6 6 6-6' });
      break;
    case 'trash':
      draw('path', { d: 'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6' });
      break;
    case 'folder':
      draw('path', {
        d: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
      });
      break;
    case 'note':
      draw('path', {
        d: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z',
      });
      draw('path', { d: 'M14 3v6h6M8 13h8M8 17h5' });
      break;
    case 'edit':
      draw('path', { d: 'M12 20h9' });
      draw('path', { d: 'M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z' });
      break;
    case 'bolt':
      draw('path', { d: 'M13 2L3 14h7l-1 8 10-12h-7l1-8z' });
      break;
    case 'plus':
      draw('path', { d: 'M12 5v14M5 12h14' });
      break;
    case 'check':
      draw('path', { d: 'M20 6L9 17l-5-5' });
      break;
    case 'copy':
      draw('rect', { x: 9, y: 9, width: 13, height: 13, rx: 2 });
      draw('path', { d: 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1' });
      break;
    case 'forward':
      draw('polyline', { points: '15 17 20 12 15 7' });
      draw('path', { d: 'M4 18v-2a4 4 0 0 1 4-4h12' });
      break;
    case 'reply':
      draw('polyline', { points: '9 17 4 12 9 7' });
      draw('path', { d: 'M20 18v-2a4 4 0 0 0-4-4H4' });
      break;
    case 'star':
      draw('polygon', {
        points: '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2',
      });
      break;
    case 'starFilled':
      draw('polygon', {
        points: '12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2',
        fill: 'currentColor',
      });
      break;
    case 'refresh':
      draw('path', { d: 'M21 12a9 9 0 1 1-2.64-6.36' });
      draw('polyline', { points: '21 3 21 9 15 9' });
      break;
    default:
      draw('circle', { cx: 12, cy: 12, r: 8 });
  }
  return svg;
}

export function isVisible(el: Element | null | undefined): el is HTMLElement {
  if (!el || !el.isConnected) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
}

export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

export async function waitForDom<T>(
  fn: () => T | null | undefined,
  timeoutMs = 2200,
  intervalMs = 60,
): Promise<T | null> {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    const val = fn();
    if (val) return val;
    await sleep(intervalMs);
  }
  return fn() || null;
}

let toastTimer = 0;

export function toast(msg: string): void {
  if (!document.body) return;
  let el = document.querySelector<HTMLElement>('.mg-toast');
  if (!el) {
    el = h('div', { class: 'mg-toast', role: 'status', 'aria-live': 'polite' });
    document.body.append(el);
  }
  el.textContent = msg;

  // Position at the top-center of the main chat card, aligned with the voice/video call header buttons
  const hdr = document.querySelector('[data-mg="chat-header"]');
  const main = document.querySelector('[role="main"]');
  if (hdr && isVisible(hdr)) {
    const r = hdr.getBoundingClientRect();
    el.style.left = `${Math.round(r.left + r.width / 2)}px`;
    el.style.top = `${Math.round(r.top + r.height / 2)}px`;
  } else if (main && isVisible(main)) {
    const r = main.getBoundingClientRect();
    el.style.left = `${Math.round(r.left + r.width / 2)}px`;
    el.style.top = `${Math.round(r.top + 36)}px`;
  } else {
    el.style.left = '50%';
    el.style.top = '88px';
  }

  el.classList.add('mg-toast-show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el!.classList.remove('mg-toast-show'), 2100);
}

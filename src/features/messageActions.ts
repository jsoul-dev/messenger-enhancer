import { unsafeWindow } from '$';
import { state } from '@/state/store';
import { h, isVisible, sleep, svgIcon, toast, waitForDom } from '@/utils/dom';
import { onMessages } from '@/utils/messengerDom';

type NativeMenuAction = 'edit' | 'unsend' | 'forward' | 'pin';

const EDIT_WINDOW_MS = 15 * 60 * 1000;
const nonEditableMsgs = new WeakSet<Element>();
let actionRunning = false;

interface RawReactNode extends HTMLElement {
  wrappedJSObject?: RawReactNode;
  [key: string]: unknown;
}

interface ReactFiberLike {
  type?: unknown;
  stateNode?: HTMLElement | null;
  memoizedProps?: Record<string, unknown>;
  return?: ReactFiberLike | null;
}

let cachedSafeEventView: Window | null | undefined;
function getSafeEventView(): Window | null {
  if (cachedSafeEventView !== undefined) return cachedSafeEventView;
  const candidates = [
    typeof unsafeWindow !== 'undefined' ? (unsafeWindow as Window) : null,
    document.defaultView,
  ];
  for (const w of candidates) {
    if (!w) continue;
    try {
      new MouseEvent('click', { view: w });
      cachedSafeEventView = w;
      return w;
    } catch {
      /* cross-realm proxy */
    }
  }
  cachedSafeEventView = null;
  return null;
}

function realClick(el: HTMLElement | null): void {
  if (!el || !el.isConnected) return;
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const init: MouseEventInit & PointerEventInit = {
    bubbles: true,
    cancelable: true,
    composed: true,
    clientX: cx,
    clientY: cy,
    screenX: cx,
    screenY: cy,
  };
  const safeView = getSafeEventView();
  if (safeView) init.view = safeView;

  const fire = (
    Ctor: typeof PointerEvent | typeof MouseEvent,
    type: string,
    extra: Partial<MouseEventInit> = {},
  ) => {
    try {
      el.dispatchEvent(new Ctor(type, { ...init, ...extra }));
    } catch {
      /* ignore */
    }
  };
  fire(PointerEvent, 'pointerover');
  fire(PointerEvent, 'pointerenter');
  fire(MouseEvent, 'mouseover');
  fire(MouseEvent, 'mouseenter');
  fire(PointerEvent, 'pointerdown', { button: 0, buttons: 1 });
  fire(MouseEvent, 'mousedown', { button: 0, buttons: 1 });
  fire(PointerEvent, 'pointerup', { button: 0, buttons: 0 });
  fire(MouseEvent, 'mouseup', { button: 0, buttons: 0 });
  try {
    el.click();
  } catch {
    fire(MouseEvent, 'click', { button: 0, detail: 1 });
  }
}

function triggerReactPress(el: HTMLElement | null): boolean {
  if (!el || !el.isConnected) return false;
  const rawEl = ((el as RawReactNode).wrappedJSObject || el) as RawReactNode;
  const makeFakeEv = (type: string) => ({
    type,
    target: rawEl,
    currentTarget: rawEl,
    bubbles: true,
    cancelable: true,
    defaultPrevented: false,
    isTrusted: true,
    button: 0,
    detail: 1,
    timeStamp: Date.now(),
    preventDefault() {
      this.defaultPrevented = true;
    },
    stopPropagation() {},
    persist() {},
    isDefaultPrevented() {
      return this.defaultPrevented;
    },
    isPropagationStopped() {
      return false;
    },
    nativeEvent: new MouseEvent('click', { bubbles: true, cancelable: true, composed: true }),
  });

  const tryProps = (props: unknown): boolean => {
    if (!props || typeof props !== 'object') return false;
    const p = props as Record<string, unknown>;
    if (p.disabled || p['aria-disabled'] === true || p['aria-disabled'] === 'true') return false;
    if (typeof p.onPress === 'function') {
      try {
        (p.onPress as (ev: unknown) => void)(makeFakeEv('press'));
        return true;
      } catch {
        /* ignore */
      }
    }
    if (typeof p.onClick === 'function') {
      try {
        (p.onClick as (ev: unknown) => void)(makeFakeEv('click'));
        return true;
      } catch {
        /* ignore */
      }
    }
    return false;
  };

  try {
    const keys = Object.keys(rawEl);
    const propsKey = keys.find((k) => k.startsWith('__reactProps$'));
    if (propsKey && tryProps(rawEl[propsKey])) return true;

    const fiberKey = keys.find(
      (k) => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$'),
    );
    let fiber = (fiberKey ? rawEl[fiberKey] : null) as ReactFiberLike | null;
    let hops = 0;
    while (fiber && hops < 14) {
      if (tryProps(fiber.memoizedProps)) return true;
      fiber = fiber.return || null;
      hops++;
    }
  } catch {
    /* ignore */
  }
  return false;
}

function isMessageTombstone(el: Element | null): boolean {
  if (!el) return false;
  const lbl = (el.getAttribute('aria-label') || '').toLowerCase();
  if (lbl.endsWith(': deleted message') || lbl.endsWith(': unsent message')) return true;
  const txt = (el.textContent || '').trim().toLowerCase();
  return (
    txt === 'you deleted a message' ||
    txt === 'you unsent a message' ||
    txt.endsWith(' unsent a message')
  );
}

function isMessageMine(
  msgEl: HTMLElement | null,
  moreBtn: HTMLElement | null,
  isMoreFirstInDom: boolean,
): boolean {
  const moreLbl = (moreBtn?.getAttribute('aria-label') || '').toLowerCase();
  if (moreLbl.includes('your message')) return true;
  if (moreLbl.includes("'s message") || moreLbl.includes('\u2019s message')) return false;
  const msgLbl = msgEl?.getAttribute('aria-label') || '';
  if (/,\s*You:/i.test(msgLbl) || /^You sent\b/i.test(msgLbl)) return true;
  // Fallback: in Messenger LTR layout, outgoing message toolbars place More (⋮) first (outer left)
  return isMoreFirstInDom;
}

function findMessageContainerFromToolbar(toolbar: HTMLElement): HTMLElement | null {
  const direct = toolbar.closest<HTMLElement>('[aria-roledescription="message"]');
  if (direct) return direct;
  const article = toolbar.closest<HTMLElement>('[role="article"]');
  if (article) {
    return article.querySelector<HTMLElement>('[aria-roledescription="message"]') || article;
  }
  const row = toolbar.closest<HTMLElement>('[role="row"]');
  if (row) {
    return row.querySelector<HTMLElement>('[aria-roledescription="message"]') || row;
  }
  return toolbar.parentElement;
}

function walkTextWithBreaks(node: Node): string {
  if (node.nodeType === 3) return node.nodeValue || '';
  if (node.nodeType !== 1) return '';
  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();
  if (tag === 'br') return '\n';
  if (tag === 'img') return el.getAttribute('alt') || '';
  if (el.getAttribute('aria-hidden') === 'true' && !el.querySelector('img[alt]')) return '';
  let out = '';
  for (const child of el.childNodes) {
    out += walkTextWithBreaks(child);
  }
  return out;
}

const META_LABEL_RE =
  /^(edited|unsent|sent(?:\s+.+)?|seen(?:\s+by\s+.+)?|delivered|sending|you replied to.+|.+ replied to.+)$/i;

function extractMessageText(msgEl: HTMLElement | null): string {
  if (!msgEl || isMessageTombstone(msgEl)) return '';
  const candidates = [...msgEl.querySelectorAll<HTMLElement>('[dir="auto"]')];
  const parts: string[] = [];

  for (const el of candidates) {
    if (!isVisible(el)) continue;
    // Skip anything inside toolbars, our actions, quoted reply buttons, reactions, headings, or link preview cards
    if (
      el.closest(
        '[role="toolbar"], .mg-msg-actions, [role="button"], [role="heading"], [role="tooltip"], [role="status"], h1, h2, h3, h4, h5, h6, abbr, a[href]',
      )
    ) {
      continue;
    }
    // Skip parent containers if a nested [dir="auto"] already holds the leaf text
    if (el.querySelector('[dir="auto"]')) continue;

    const text = walkTextWithBreaks(el).replace(/\r\n/g, '\n').trim();
    if (!text) continue;
    if (META_LABEL_RE.test(text)) continue;
    parts.push(text);
  }

  return parts.join('\n').trim();
}

function parseTimestampMs(val: unknown): number | null {
  const minMs = 1_500_000_000_000;
  const maxMs = Date.now() + 300_000;
  if (typeof val === 'number' && Number.isFinite(val)) {
    if (val > minMs && val < maxMs) return val;
    if (val > 1_500_000_000 && val < maxMs / 1000) return val * 1000;
    return null;
  }
  if (typeof val === 'bigint') {
    const n = Number(val);
    if (n > minMs && n < maxMs) return n;
    if (n > 1_500_000_000 && n < maxMs / 1000) return n * 1000;
    return null;
  }
  if (typeof val === 'string' && /^\d{10,13}$/.test(val)) {
    const n = Number(val);
    return parseTimestampMs(n);
  }
  // Meta LSDB I64 tuple: [high, low]
  if (
    Array.isArray(val) &&
    val.length === 2 &&
    typeof val[0] === 'number' &&
    typeof val[1] === 'number'
  ) {
    const ms = val[0] * 4294967296 + (val[1] >>> 0);
    if (ms > minMs && ms < maxMs) return ms;
  }
  if (val && typeof val === 'object') {
    const o = val as Record<string, unknown>;
    if (typeof o.high === 'number' && typeof o.low === 'number') {
      const ms = o.high * 4294967296 + (o.low >>> 0);
      if (ms > minMs && ms < maxMs) return ms;
    }
  }
  return null;
}

function inspectFiberEditability(el: HTMLElement | null): boolean | null {
  if (!el) return null;
  try {
    const rawEl = ((el as RawReactNode).wrappedJSObject || el) as RawReactNode;
    const fiberKey = Object.keys(rawEl).find(
      (k) => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$'),
    );
    let fiber = (fiberKey ? rawEl[fiberKey] : null) as ReactFiberLike | null;
    let foundTs: number | null = null;

    const inspectObj = (obj: unknown, depth: number): boolean | null => {
      if (!obj || typeof obj !== 'object' || depth > 2) return null;
      const rec = obj as Record<string, unknown>;
      for (const k of ['canEdit', 'isEditable', 'isMessageEditable', 'showEdit', 'allowEdit']) {
        if (typeof rec[k] === 'boolean') return rec[k] as boolean;
      }
      if (foundTs === null) {
        for (const k of [
          'timestampMs',
          'sendTimestampMs',
          'timestamp',
          'primarySortKey',
          'creationTime',
          'sentTimestamp',
        ]) {
          if (rec[k] !== undefined) {
            const parsed = parseTimestampMs(rec[k]);
            if (parsed !== null) {
              foundTs = parsed;
              break;
            }
          }
        }
      }
      if (depth < 2) {
        for (const nestedKey of ['message', 'msg', 'item', 'row', 'popoverProps', 'entry']) {
          if (rec[nestedKey] && typeof rec[nestedKey] === 'object') {
            const res = inspectObj(rec[nestedKey], depth + 1);
            if (res !== null) return res;
          }
        }
      }
      return null;
    };

    let hops = 0;
    while (fiber && hops < 24) {
      const res = inspectObj(fiber.memoizedProps, 0);
      if (res !== null) return res;
      if (foundTs !== null) {
        return Date.now() - foundTs < EDIT_WINDOW_MS;
      }
      fiber = fiber.return || null;
      hops++;
    }
  } catch {
    /* cross-origin or proxy restriction */
  }
  return null;
}

function checkDomTimestampTooOld(msgEl: HTMLElement): boolean {
  // Check relative delivery text nearby (e.g. "Sent 1h ago", "Sent 25m ago", "Sent 2d ago")
  const row = msgEl.closest<HTMLElement>('[role="row"]') || msgEl;
  const searchScope = row.parentElement || row;
  const txt = (row.textContent || '') + ' ' + (row.nextElementSibling?.textContent || '');
  const relMatch = txt.match(/\bSent\s+(\d+)\s*([mhdwy])\s+ago\b/i);
  if (relMatch) {
    const num = Number(relMatch[1]);
    const unit = relMatch[2].toLowerCase();
    if (unit !== 'm') return true;
    if (num >= 15) return true;
  }

  // Check nearest preceding date/time divider in the message list
  let prev = row.previousElementSibling;
  let steps = 0;
  while (prev && steps < 12) {
    const label = (prev.textContent || '').trim();
    if (label && label.length <= 40 && !prev.querySelector('[aria-roledescription="message"]')) {
      if (
        /\b(yesterday|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|mon|tue|wed|thu|fri|sat|sun|20\d\d)\b/i.test(
          label,
        )
      ) {
        return true;
      }
      const tm = label.match(/^(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
      if (tm) {
        let hr = Number(tm[1]);
        const min = Number(tm[2]);
        const mer = (tm[3] || '').toUpperCase();
        if (mer === 'PM' && hr < 12) hr += 12;
        if (mer === 'AM' && hr === 12) hr = 0;
        const d = new Date();
        d.setHours(hr, min, 0, 0);
        // Allow 30m margin from group header timestamp since messages in a group share one header
        if (Date.now() - d.getTime() > 30 * 60 * 1000) return true;
        break;
      }
    }
    prev = prev.previousElementSibling;
    steps++;
  }
  void searchScope;
  return false;
}

function isMessageLikelyEditable(
  msgEl: HTMLElement | null,
  moreBtn: HTMLElement | null,
  isMine: boolean,
  hasText: boolean,
): boolean {
  if (!msgEl || !isMine || !hasText || isMessageTombstone(msgEl)) return false;
  if (nonEditableMsgs.has(msgEl)) return false;

  const fromMore = inspectFiberEditability(moreBtn);
  if (fromMore !== null) return fromMore;
  const fromMsg = inspectFiberEditability(msgEl);
  if (fromMsg !== null) return fromMsg;

  if (checkDomTimestampTooOld(msgEl)) return false;
  return true;
}

async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.append(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

function matchMenuItem(item: HTMLElement, action: NativeMenuAction): boolean {
  const al = (item.getAttribute('aria-label') || '').trim().toLowerCase();
  const tx = (item.textContent || '').trim().toLowerCase();
  switch (action) {
    case 'edit':
      return al === 'edit message' || tx === 'edit' || al.startsWith('edit ');
    case 'unsend':
      return (
        al === 'unsend message' ||
        tx === 'unsend' ||
        al === 'remove message' ||
        tx === 'remove' ||
        al.startsWith('unsend ') ||
        al.startsWith('remove ')
      );
    case 'forward':
      return al === 'forward message' || tx === 'forward' || al.startsWith('forward ');
    case 'pin':
      return (
        al === 'pin message' ||
        tx === 'pin' ||
        al === 'unpin message' ||
        tx === 'unpin' ||
        al.startsWith('pin ') ||
        al.startsWith('unpin ')
      );
  }
}

function dismissStealthMenu(menuEl: Element | null, moreBtn: HTMLElement | null): void {
  if (menuEl?.isConnected) {
    const esc = {
      key: 'Escape',
      code: 'Escape',
      keyCode: 27,
      which: 27,
      bubbles: true,
      cancelable: true,
    };
    menuEl.dispatchEvent(new KeyboardEvent('keydown', esc));
    menuEl.dispatchEvent(new KeyboardEvent('keyup', esc));
  }
  if (moreBtn?.isConnected && moreBtn.getAttribute('aria-expanded') === 'true') {
    realClick(moreBtn);
  }
}

async function runNativeMenuAction(
  action: NativeMenuAction,
  moreBtn: HTMLElement,
  msgEl: HTMLElement | null,
  triggerBtn: HTMLButtonElement,
): Promise<void> {
  if (actionRunning || !moreBtn.isConnected) return;
  actionRunning = true;
  document.documentElement.classList.add('mg-msg-menu-stealth');
  const safetyTimer = window.setTimeout(() => {
    document.documentElement.classList.remove('mg-msg-menu-stealth');
  }, 1500);

  try {
    realClick(moreBtn);

    const findMenu = (): HTMLElement | null => {
      const menus = [...document.querySelectorAll<HTMLElement>('[role="menu"]')];
      return (
        menus.find((m) => isVisible(m) && m.querySelector('[role="menuitem"]') !== null) || null
      );
    };

    let menuEl = await waitForDom(findMenu, 500, 20);
    if (!menuEl) {
      triggerReactPress(moreBtn);
      menuEl = await waitForDom(findMenu, 600, 25);
    }

    if (!menuEl) {
      toast('Could not open message actions menu');
      return;
    }

    const items = [...menuEl.querySelectorAll<HTMLElement>('[role="menuitem"]')];
    const target = items.find((it) => matchMenuItem(it, action)) || null;

    if (!target) {
      dismissStealthMenu(menuEl, moreBtn);
      await sleep(40);
      if (action === 'edit') {
        if (msgEl) nonEditableMsgs.add(msgEl);
        triggerBtn.remove();
        toast('Edit is no longer available for this message');
      } else {
        const names: Record<NativeMenuAction, string> = {
          edit: 'Edit',
          unsend: 'Unsend / Remove',
          forward: 'Forward',
          pin: 'Pin',
        };
        toast(`${names[action]} is not available for this message`);
      }
      return;
    }

    realClick(target);
    await sleep(45);
    if (menuEl.isConnected && isVisible(menuEl)) {
      triggerReactPress(target);
    }
  } finally {
    window.clearTimeout(safetyTimer);
    document.documentElement.classList.remove('mg-msg-menu-stealth');
    actionRunning = false;
  }
}

function makeActionBtn(
  iconName: string,
  title: string,
  extraClass: string,
  onClick: (btn: HTMLButtonElement) => void,
): HTMLButtonElement {
  const btn = h(
    'button',
    {
      type: 'button',
      class: `mg-ma-btn${extraClass ? ' ' + extraClass : ''}`,
      title,
      'aria-label': title,
      onClick: (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onClick(btn);
      },
    },
    svgIcon(iconName, 15),
  );
  return btn;
}

function enhanceToolbar(toolbar: HTMLElement): void {
  const s = state.settings;
  const existing = toolbar.querySelector<HTMLElement>('[data-mg-msg-actions="1"]');
  const oldMoreWrap = toolbar.querySelector<HTMLElement>('[data-mg-more-wrap="1"]');

  if (!s.enabled || !s.msgQuickActions || !onMessages()) {
    existing?.remove();
    if (oldMoreWrap) delete oldMoreWrap.dataset.mgMoreWrap;
    return;
  }

  const moreBtn = toolbar.querySelector<HTMLElement>('[role="button"][aria-haspopup="menu"]');
  const msgEl = findMessageContainerFromToolbar(toolbar);

  // Locate the direct flex row inside toolbar holding More / Reply / React buttons
  let btnRow: HTMLElement = toolbar;
  let moreWrap: HTMLElement | null = null;
  if (moreBtn) {
    let cur: HTMLElement | null = moreBtn.parentElement;
    while (cur && cur !== toolbar) {
      if (cur.querySelectorAll('[role="button"]').length >= 2) {
        btnRow = cur;
        break;
      }
      cur = cur.parentElement;
    }
    let w: HTMLElement | null = moreBtn;
    while (w && w.parentElement && w.parentElement !== btnRow) {
      w = w.parentElement;
    }
    if (w && w.parentElement === btnRow) moreWrap = w;
  }

  // Determine whether More (⋮) sits at the DOM start (outgoing) or end (incoming) of btnRow
  const nativeChildren = [...btnRow.children].filter(
    (c) => !(c as HTMLElement).dataset?.mgMsgActions,
  );
  const isMoreFirstInDom = Boolean(moreWrap && nativeChildren[0] === moreWrap);
  const isMine = isMessageMine(msgEl, moreBtn, isMoreFirstInDom);
  const tombstone = isMessageTombstone(msgEl);
  const msgText = extractMessageText(msgEl);
  const hasText = msgText.length > 0;
  const canEdit = Boolean(moreBtn && isMessageLikelyEditable(msgEl, moreBtn, isMine, hasText));

  const sig = [
    s.msgActionCopy && hasText ? 'c' : '',
    s.msgActionEdit && canEdit ? 'e' : '',
    s.msgActionPin && moreBtn && !tombstone ? 'p' : '',
    s.msgActionForward && moreBtn && !tombstone ? 'f' : '',
    s.msgActionUnsend && moreBtn ? 'u' : '',
    s.msgHideMoreBtn ? 'h' : '',
    isMoreFirstInDom ? 'L' : 'R',
    isMine ? 'M' : 'O',
  ].join('|');

  if (existing && existing.dataset.mgMaSig === sig && existing.parentElement === btnRow) {
    if (moreWrap) {
      const hasPromoted = Boolean(
        moreBtn &&
          ((s.msgActionEdit && canEdit) ||
            (s.msgActionPin && !tombstone) ||
            (s.msgActionForward && !tombstone) ||
            s.msgActionUnsend),
      );
      if (s.msgHideMoreBtn && hasPromoted) moreWrap.dataset.mgMoreWrap = '1';
      else delete moreWrap.dataset.mgMoreWrap;
    }
    return;
  }

  const btns: HTMLButtonElement[] = [];
  let promotedNativeCount = 0;

  if (s.msgActionCopy && hasText) {
    btns.push(
      makeActionBtn('copy', 'Copy message text', '', (btn) => {
        const latestText = extractMessageText(msgEl) || msgText;
        if (!latestText) {
          toast('No text to copy');
          return;
        }
        void copyTextToClipboard(latestText).then((ok) => {
          if (!ok) {
            toast('Failed to copy message');
            return;
          }
          btn.classList.add('mg-ma-copied');
          btn.replaceChildren(svgIcon('check', 15));
          toast('Copied message');
          window.setTimeout(() => {
            if (!btn.isConnected) return;
            btn.classList.remove('mg-ma-copied');
            btn.replaceChildren(svgIcon('copy', 15));
          }, 1100);
        });
      }),
    );
  }

  if (moreBtn) {
    if (s.msgActionEdit && canEdit) {
      promotedNativeCount++;
      btns.push(
        makeActionBtn('edit', 'Edit message', '', (btn) => {
          void runNativeMenuAction('edit', moreBtn, msgEl, btn);
        }),
      );
    }

    if (s.msgActionPin && !tombstone) {
      promotedNativeCount++;
      btns.push(
        makeActionBtn('pin', 'Pin / unpin message', '', (btn) => {
          void runNativeMenuAction('pin', moreBtn, msgEl, btn);
        }),
      );
    }

    if (s.msgActionForward && !tombstone) {
      promotedNativeCount++;
      btns.push(
        makeActionBtn('forward', 'Forward message', '', (btn) => {
          void runNativeMenuAction('forward', moreBtn, msgEl, btn);
        }),
      );
    }

    if (s.msgActionUnsend) {
      promotedNativeCount++;
      btns.push(
        makeActionBtn('trash', isMine ? 'Unsend message' : 'Remove message', 'mg-ma-danger', (btn) => {
          void runNativeMenuAction('unsend', moreBtn, msgEl, btn);
        }),
      );
    }
  }

  // Only allow hiding the native ⋮ button when we actually promoted at least one menu action outside
  if (moreWrap) {
    if (s.msgHideMoreBtn && promotedNativeCount > 0) {
      moreWrap.dataset.mgMoreWrap = '1';
    } else {
      delete moreWrap.dataset.mgMoreWrap;
    }
  }

  if (!btns.length) {
    existing?.remove();
    return;
  }

  const group = existing || h('div', { class: 'mg-msg-actions', dataset: { mgMsgActions: '1' } });
  group.dataset.mgMaSig = sig;
  group.classList.toggle('mg-ma-start', isMoreFirstInDom);
  group.classList.toggle('mg-ma-end', !isMoreFirstInDom);
  group.replaceChildren(...btns);

  if (group.parentElement !== btnRow) {
    btnRow.append(group);
  }
}

export function tryEnhanceMessageToolbar(addedNode: Element): void {
  if (!state.settings.enabled || !state.settings.msgQuickActions || !onMessages()) return;
  if (addedNode.closest?.('[data-mg-msg-actions="1"]')) return;
  const sel = '[role="toolbar"][aria-label="Message actions"]';
  const toolbars = new Set<HTMLElement>();
  const enclosing = addedNode.closest?.<HTMLElement>(sel);
  if (enclosing) {
    toolbars.add(enclosing);
  } else {
    addedNode.querySelectorAll<HTMLElement>(sel).forEach((tb) => toolbars.add(tb));
  }
  for (const tb of toolbars) {
    enhanceToolbar(tb);
  }
}

export function refreshMessageToolbars(): void {
  const toolbars = document.querySelectorAll<HTMLElement>(
    '[role="toolbar"][aria-label="Message actions"]',
  );
  toolbars.forEach((tb) => enhanceToolbar(tb));
}

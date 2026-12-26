import { unsafeWindow } from '$';
import { hooks } from '@/state/hooks';
import { state } from '@/state/store';
import { closeModal, openModal } from '@/ui/modal';
import { h, isVisible, sleep, svgIcon, toast, waitForDom } from '@/utils/dom';
import { onMessages } from '@/utils/messengerDom';

type UnsendMode = 'everyone' | 'for_you';

let bulkBarEl: HTMLElement | null = null;
let bulkSelectMode = false;
let bulkRunning = false;
let bulkAbort = false;
let bulkProgress = { done: 0, total: 0, skipped: 0, mode: 'everyone' as UnsendMode };
const bulkSelectedIds = new Set<string>();
let bulkLastClickedId: string | null = null;
let bulkFallbackSeq = 0;

export function isBulkSelectMode(): boolean {
  return bulkSelectMode;
}

export function isBulkRunning(): boolean {
  return bulkRunning;
}

const MSG_TOOLBAR_SEL = '[role="toolbar"][aria-label="Message actions"]';

const SYSTEM_NOTICE_RE =
  /^(?:.+\s+)?(pinned a message|unpinned a message|changed the (?:chat )?theme|changed the emoji|changed the group photo|removed the group photo|named the group|changed the group name|removed the group name|set (?:your |the )?nickname|cleared (?:your |the )?nickname|added .+ to the group|removed .+ from the group|left the group|joined the group|created (?:this|the) group|started a (?:video |audio )?call|missed a (?:video |audio )?call|ended the call|the (?:video chat|audio call) ended|turned (?:on|off) disappearing messages|messages and calls are secured with end-to-end encryption)\b/i;

function hasMessageActionToolbar(el: HTMLElement): boolean {
  if (el.querySelector(MSG_TOOLBAR_SEL)) return true;
  const article = el.closest('[role="article"]');
  if (article && article.querySelector(MSG_TOOLBAR_SEL)) return true;
  const row = el.closest('[role="row"]');
  if (
    row &&
    row.querySelectorAll('[aria-roledescription="message"]').length === 1 &&
    row.querySelector(MSG_TOOLBAR_SEL)
  ) {
    return true;
  }
  return false;
}

function isSystemNotice(el: HTMLElement): boolean {
  const txt = (el.textContent || '').replace(/\s+/g, ' ').trim();
  if (!txt) return false;
  if (SYSTEM_NOTICE_RE.test(txt)) return true;
  // Also check aria-label for centered system events without a sender colon prefix
  const lbl = (el.getAttribute('aria-label') || '').trim();
  if (lbl && SYSTEM_NOTICE_RE.test(lbl)) return true;
  return false;
}

function isSelectableMessage(el: HTMLElement, logHasToolbars: boolean): boolean {
  if (!el.isConnected) return false;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return false;
  if (isSystemNotice(el)) return false;
  // Messenger pre-mounts [role="toolbar"][aria-label="Message actions"] on every real message,
  // but never on system notices (pin/unpin, theme changes, call logs, group updates, E2EE notices).
  if (logHasToolbars && !hasMessageActionToolbar(el)) return false;
  return true;
}

function getLogMessageNodes(): HTMLElement[] {
  const log = document.querySelector('[role="main"] [role="log"]');
  if (!log) return [];
  const logHasToolbars = Boolean(log.querySelector(MSG_TOOLBAR_SEL));
  return [...log.querySelectorAll<HTMLElement>('[aria-roledescription="message"]')].filter((el) =>
    isSelectableMessage(el, logHasToolbars),
  );
}

function getMessageKey(el: HTMLElement | null): string {
  if (!el) return '';
  const mid = el.getAttribute('data-message-id');
  if (mid) return mid;
  if (!el.dataset.mgMid) el.dataset.mgMid = `mg_m_${++bulkFallbackSeq}`;
  return el.dataset.mgMid;
}

function isMessageTombstone(el: Element | null): boolean {
  if (!el) return false;
  const lbl = (el.getAttribute('aria-label') || '').toLowerCase();
  if (lbl.endsWith(': deleted message') || lbl.endsWith(': unsent message')) return true;
  const txt = (el.textContent || '').trim().toLowerCase();
  return txt === 'you deleted a message' || txt === 'you unsent a message';
}

function isMessageMine(el: Element | null): boolean {
  if (!el) return false;
  const lbl = el.getAttribute('aria-label') || '';
  if (/,\s*You:/i.test(lbl)) return true;
  return Boolean(el.querySelector('[role="button"][aria-label^="More actions for your message"]'));
}

export function syncBulkSelectionClasses(): void {
  if (!bulkSelectMode) {
    document
      .querySelectorAll<HTMLElement>('.mg-msg-selected, [data-mg-selectable]')
      .forEach((el) => {
        el.classList.remove('mg-msg-selected');
        delete el.dataset.mgSelectable;
      });
    return;
  }
  const selectable = new Set(getLogMessageNodes());
  document
    .querySelectorAll<HTMLElement>('[role="log"] [aria-roledescription="message"]')
    .forEach((el) => {
      if (selectable.has(el)) {
        el.dataset.mgSelectable = '1';
        const id = getMessageKey(el);
        el.classList.toggle('mg-msg-selected', bulkSelectedIds.has(id));
      } else {
        delete el.dataset.mgSelectable;
        el.classList.remove('mg-msg-selected');
      }
    });
}

function countBulkEligibility() {
  const nodes = getLogMessageNodes();
  const byId = new Map(nodes.map((n) => [getMessageKey(n), n]));
  let total = 0;
  let everyoneEligible = 0;
  let forYouEligible = 0;
  for (const id of bulkSelectedIds) {
    const node = byId.get(id);
    if (!node) continue;
    total++;
    forYouEligible++;
    if (isMessageMine(node) && !isMessageTombstone(node)) everyoneEligible++;
  }
  return { total, everyoneEligible, forYouEligible };
}

export function positionBulkBar(): void {
  if (!bulkBarEl || bulkBarEl.hidden) return;
  const log = document.querySelector('[role="main"] [role="log"]');
  const hdr = document.querySelector('[data-mg="chat-header"]');
  if (log && isVisible(log)) {
    const lr = log.getBoundingClientRect();
    bulkBarEl.style.left = `${Math.round(lr.left + lr.width / 2)}px`;
    bulkBarEl.style.top = `${Math.max(64, Math.round(lr.top + 10))}px`;
  } else if (hdr && isVisible(hdr)) {
    const hr = hdr.getBoundingClientRect();
    bulkBarEl.style.left = `${Math.round(hr.left + hr.width / 2)}px`;
    bulkBarEl.style.top = `${Math.round(hr.bottom + 10)}px`;
  } else {
    bulkBarEl.style.left = '50%';
    bulkBarEl.style.top = '144px';
  }
}

function renderBulkBar(): void {
  if (!document.body) return;
  if (!bulkBarEl) {
    bulkBarEl = h('div', {
      class: 'mg-bulk-bar',
      hidden: true,
      role: 'toolbar',
      'aria-label': 'Bulk message unsend',
    });
    document.body.append(bulkBarEl);
  }
  if (!bulkSelectMode || !onMessages() || !state.settings.enabled) {
    bulkBarEl.hidden = true;
    return;
  }

  if (bulkRunning) {
    const pct =
      bulkProgress.total > 0 ? Math.round((bulkProgress.done / bulkProgress.total) * 100) : 0;
    bulkBarEl.replaceChildren(
      h(
        'div',
        { class: 'mg-bulk-prog' },
        h(
          'span',
          {},
          `${bulkProgress.mode === 'everyone' ? 'Unsending for everyone' : 'Removing for you'}: ${bulkProgress.done}/${bulkProgress.total}`,
        ),
        h(
          'div',
          { class: 'mg-bulk-track' },
          h('div', { class: 'mg-bulk-fill', style: { width: `${pct}%` } }),
        ),
      ),
      h(
        'button',
        {
          class: 'mg-bulk-btn mg-bulk-btn-danger',
          type: 'button',
          onClick: () => {
            bulkAbort = true;
            toast('Stopping after current message…');
          },
        },
        'Stop',
      ),
    );
  } else {
    const { total, everyoneEligible, forYouEligible } = countBulkEligibility();
    bulkBarEl.replaceChildren(
      h('span', { class: 'mg-bulk-count' }, `${total} selected`),
      h(
        'button',
        {
          class: 'mg-bulk-btn',
          type: 'button',
          title: 'Select all loaded outgoing messages (Shift+Click messages for a range)',
          onClick: () => {
            for (const el of getLogMessageNodes()) {
              if (isMessageMine(el) && !isMessageTombstone(el)) {
                bulkSelectedIds.add(getMessageKey(el));
              }
            }
            syncBulkSelectionClasses();
            renderBulkBar();
          },
        },
        'Select Mine',
      ),
      h(
        'button',
        {
          class: 'mg-bulk-btn',
          type: 'button',
          disabled: total === 0 ? true : null,
          onClick: () => {
            bulkSelectedIds.clear();
            bulkLastClickedId = null;
            syncBulkSelectionClasses();
            renderBulkBar();
          },
        },
        'Clear',
      ),
      h(
        'button',
        {
          class: 'mg-bulk-btn mg-bulk-btn-danger',
          type: 'button',
          disabled: everyoneEligible === 0 ? true : null,
          title: 'Unsend selected outgoing messages for everyone in this chat',
          onClick: () => confirmBulkUnsend('everyone', everyoneEligible),
        },
        `Unsend Everyone (${everyoneEligible})`,
      ),
      h(
        'button',
        {
          class: 'mg-bulk-btn mg-bulk-btn-accent',
          type: 'button',
          disabled: forYouEligible === 0 ? true : null,
          title: 'Remove selected messages only for you (works on any message & deleted tombstones)',
          onClick: () => confirmBulkUnsend('for_you', forYouEligible),
        },
        `Unsend for You (${forYouEligible})`,
      ),
      h(
        'button',
        {
          class: 'mg-mini-btn',
          type: 'button',
          title: 'Exit Select Mode (Esc)',
          onClick: exitBulkSelectMode,
        },
        svgIcon('close', 15),
      ),
    );
  }

  bulkBarEl.hidden = false;
  positionBulkBar();
}

export function enterBulkSelectMode(): void {
  const log = document.querySelector('[role="main"] [role="log"]');
  if (!log) {
    toast('Open a conversation first to select messages');
    return;
  }
  bulkSelectMode = true;
  bulkSelectedIds.clear();
  bulkLastClickedId = null;
  document.documentElement.classList.add('mg-select-mode');
  syncBulkSelectionClasses();
  renderBulkBar();
  hooks.mountChatNoteButton();
  hooks.mountInfoPanelActions();
  toast('Click messages to select (Shift+Click for range)');
}

export function exitBulkSelectMode(): void {
  if (bulkRunning) {
    bulkAbort = true;
    return;
  }
  bulkSelectMode = false;
  bulkSelectedIds.clear();
  bulkLastClickedId = null;
  document.documentElement.classList.remove('mg-select-mode');
  syncBulkSelectionClasses();
  if (bulkBarEl) bulkBarEl.hidden = true;
  hooks.mountChatNoteButton();
  hooks.mountInfoPanelActions();
}

export function toggleBulkSelectMode(): void {
  if (bulkSelectMode) exitBulkSelectMode();
  else enterBulkSelectMode();
}

function confirmBulkUnsend(mode: UnsendMode, count: number): void {
  if (!count || bulkRunning) return;
  const isEveryone = mode === 'everyone';
  const title = isEveryone
    ? `Unsend ${count} Message${count === 1 ? '' : 's'} for Everyone?`
    : `Unsend ${count} Message${count === 1 ? '' : 's'} for You?`;
  const desc = isEveryone
    ? `This will unsend ${count} of your selected message${count === 1 ? '' : 's'} for everyone in this chat. This cannot be undone. You can click Stop at any time while running.`
    : `This will remove ${count} selected message${count === 1 ? '' : 's'} from your devices only. Other chat members will still see them.`;

  openModal(title, [
    h('small', { style: { color: 'var(--mg-text-muted)' } }, desc),
    h(
      'div',
      { class: 'mg-btn-row' },
      h('button', { class: 'mg-btn', type: 'button', onClick: closeModal }, 'Cancel'),
      h(
        'button',
        {
          class: `mg-btn ${isEveryone ? 'mg-bulk-btn-danger' : 'mg-btn-primary'}`,
          type: 'button',
          onClick: () => {
            closeModal();
            void runBulkUnsend(mode);
          },
        },
        isEveryone ? `Unsend Everyone (${count})` : `Unsend for You (${count})`,
      ),
    ),
  ]);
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
      /* proxy or cross-realm window — try next */
    }
  }
  cachedSafeEventView = null;
  return null;
}

function deepestElementAtCenter(el: Element | null): HTMLElement | null {
  if (!el || !el.isConnected) return null;
  const r = el.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  return hit && el.contains(hit) && hit !== el ? (hit as HTMLElement) : null;
}

function makePointerInit(el: Element): MouseEventInit & PointerEventInit {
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
  return init;
}

function triggerMessageHover(msgEl: HTMLElement): void {
  const article = msgEl.closest<HTMLElement>('[role="article"]');
  const targets = [
    deepestElementAtCenter(msgEl),
    msgEl.querySelector<HTMLElement>('[dir="auto"]'),
    msgEl,
    article,
  ].filter((t, i, arr): t is HTMLElement => Boolean(t) && arr.indexOf(t) === i);
  for (const t of targets) {
    const init = makePointerInit(t);
    const fire = (Ctor: typeof PointerEvent | typeof MouseEvent, type: string) => {
      try {
        t.dispatchEvent(new Ctor(type, init));
      } catch {
        /* ignore */
      }
    };
    fire(PointerEvent, 'pointerover');
    fire(PointerEvent, 'pointerenter');
    fire(MouseEvent, 'mouseover');
    fire(MouseEvent, 'mouseenter');
    fire(PointerEvent, 'pointermove');
    fire(MouseEvent, 'mousemove');
  }
}

function realClick(el: HTMLElement | null): void {
  if (!el || !el.isConnected) return;
  const init = makePointerInit(el);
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
  fire(PointerEvent, 'pointermove');
  fire(MouseEvent, 'mousemove');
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

// Direct React Fiber / __reactProps$ fallback for Comet buttons when synthetic DOM events are ignored
function triggerReactPress(el: HTMLElement | null, stopAtEl: Element | null = null): boolean {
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
      } catch (e) {
        console.warn('[Messenger Enhancer] React onPress error:', e);
      }
    }
    if (typeof p.onClick === 'function') {
      try {
        (p.onClick as (ev: unknown) => void)(makeFakeEv('click'));
        return true;
      } catch (e) {
        console.warn('[Messenger Enhancer] React onClick error:', e);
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
    while (fiber && hops < 16) {
      if (stopAtEl && fiber.stateNode === stopAtEl) break;
      if (typeof fiber.type === 'string' && fiber.stateNode && fiber.stateNode !== rawEl) {
        if (fiber.stateNode.querySelector?.('[aria-label="Cancel"], [aria-label="Close"]')) break;
      }
      if (tryProps(fiber.memoizedProps)) return true;
      fiber = fiber.return || null;
      hops++;
    }
  } catch (e) {
    console.warn('[Messenger Enhancer] triggerReactPress inspection failed:', e);
  }
  return false;
}

function findFacebookDialog(): HTMLElement | null {
  const dialogs = [...document.querySelectorAll<HTMLElement>('[role="dialog"]')];
  return (
    dialogs.find((d) => {
      if (d.classList.contains('mg-modal') || d.classList.contains('mg-drawer')) return false;
      const confirmLike = d.querySelector(
        '[role="button"][aria-label="Remove"], [role="button"][aria-label="Unsend"], [role="button"][aria-label="Remove for you"], [role="radiogroup"]',
      );
      if (!confirmLike) return false;
      return isVisible(d) || isVisible(confirmLike);
    }) || null
  );
}

function dismissAnyFacebookOverlay(): void {
  const dlg = findFacebookDialog();
  if (dlg) {
    const cancel = dlg.querySelector<HTMLElement>(
      '[role="button"][aria-label="Cancel"], [role="button"][aria-label="Close"]',
    );
    if (cancel) realClick(cancel);
  }
  const okay = document.querySelector<HTMLElement>(
    '[role="dialog"]:not(.mg-modal):not(.mg-drawer) [role="button"][aria-label="Okay"]',
  );
  if (okay && isVisible(okay)) realClick(okay);
  const menu = document.querySelector('[role="menu"]');
  if (menu) {
    const esc = {
      key: 'Escape',
      code: 'Escape',
      keyCode: 27,
      which: 27,
      bubbles: true,
      cancelable: true,
    };
    menu.dispatchEvent(new KeyboardEvent('keydown', esc));
  }
}

async function unsendSingleMessage(
  msgId: string,
  mode: UnsendMode,
): Promise<{ status: 'ok' | 'skip'; reason: string }> {
  const skip = (reason: string, extra = '') => {
    console.warn(
      `[Messenger Enhancer] Bulk unsend skipped (${reason})${extra ? ': ' + extra : ''}`,
    );
    return { status: 'skip' as const, reason };
  };
  const locateMsg = () => getLogMessageNodes().find((el) => getMessageKey(el) === msgId) || null;
  const msgEl = locateMsg();
  if (!msgEl) return skip('msg-gone');
  if (mode === 'everyone' && (!isMessageMine(msgEl) || isMessageTombstone(msgEl))) {
    return skip('not-eligible');
  }

  // 1. Scroll message cleanly into view & hover to reveal Message actions toolbar
  try {
    msgEl.scrollIntoView({ block: 'center', behavior: 'instant' });
  } catch {
    /* ignore */
  }
  await sleep(140);
  triggerMessageHover(msgEl);

  const findMoreBtn = () => {
    const cur = locateMsg();
    if (!cur) return null;
    const scope = cur.closest('[role="article"]') || cur;
    return (
      scope.querySelector<HTMLElement>(
        '[role="button"][aria-haspopup="menu"][aria-label^="More actions"]',
      ) ||
      scope.querySelector<HTMLElement>(
        '[role="toolbar"][aria-label="Message actions"] [role="button"][aria-haspopup="menu"]',
      )
    );
  };

  let moreBtn = await waitForDom(findMoreBtn, 900, 60);
  if (!moreBtn) {
    triggerMessageHover(msgEl);
    moreBtn = await waitForDom(findMoreBtn, 900, 60);
  }
  if (!moreBtn) return skip('no-more-btn');

  // 2. Open "More actions" menu
  realClick(moreBtn);

  // 3. Find and click "Unsend message" (or "Remove message" in for_you mode)
  const findMenuAction = (): HTMLElement | null => {
    const menus = [...document.querySelectorAll('[role="menu"]')];
    for (const m of menus) {
      if (!isVisible(m)) continue;
      const items = [...m.querySelectorAll<HTMLElement>('[role="menuitem"]')];
      const unsendItem = items.find((it) => {
        const al = (it.getAttribute('aria-label') || '').toLowerCase();
        const tx = (it.textContent || '').trim().toLowerCase();
        return al === 'unsend message' || tx === 'unsend';
      });
      if (unsendItem) return unsendItem;
      if (mode === 'for_you') {
        const removeItem = items.find((it) => {
          const al = (it.getAttribute('aria-label') || '').toLowerCase();
          const tx = (it.textContent || '').trim().toLowerCase();
          return al === 'remove message' || tx === 'remove';
        });
        if (removeItem) return removeItem;
      }
    }
    return null;
  };

  const menuAction = await waitForDom(findMenuAction, 1800, 50);
  if (!menuAction) {
    dismissAnyFacebookOverlay();
    await sleep(120);
    return skip('no-menu-action');
  }
  realClick(menuAction);

  // 4. Wait for Facebook's confirmation dialog
  const dialog = await waitForDom(findFacebookDialog, 2600, 50);
  if (!dialog) {
    dismissAnyFacebookOverlay();
    return skip('no-dialog');
  }
  await sleep(360);

  // 5. Select the requested radio option
  const isRadioChecked = (inp: HTMLInputElement) =>
    inp.checked || inp.getAttribute('aria-checked') === 'true';
  const radios = [...dialog.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
  if (radios.length > 0) {
    const labelTextOf = (inp: HTMLInputElement) => {
      const lid = inp.getAttribute('aria-labelledby');
      const lblEl = lid ? document.getElementById(lid) : inp.closest('label');
      const groupText = inp.closest('[role="group"]')?.textContent || '';
      return ((lblEl?.textContent || '') + ' ' + groupText).trim().toLowerCase();
    };
    const wantRe = mode === 'everyone' ? /unsend for everyone/i : /unsend for you|remove for you/i;
    const targetRadio = radios.find((r) => wantRe.test(labelTextOf(r)));
    if (!targetRadio) {
      dismissAnyFacebookOverlay();
      await waitForDom(() => !dialog.isConnected, 1200, 50);
      return skip('no-radio');
    }
    if (!isRadioChecked(targetRadio)) {
      const lid = targetRadio.getAttribute('aria-labelledby');
      const lblEl = lid ? document.getElementById(lid) : null;
      const clickCandidates = [
        targetRadio,
        lblEl,
        targetRadio.parentElement,
        targetRadio.closest<HTMLElement>('[role="group"]'),
      ].filter((c): c is HTMLElement => Boolean(c));
      for (const cand of clickCandidates) {
        realClick(cand);
        await sleep(120);
        if (isRadioChecked(targetRadio)) break;
      }
      if (!isRadioChecked(targetRadio)) {
        triggerReactPress(targetRadio, dialog);
        await sleep(120);
      }
      if (!isRadioChecked(targetRadio)) {
        dismissAnyFacebookOverlay();
        await waitForDom(() => !dialog.isConnected, 1200, 50);
        return skip('radio-not-switched');
      }
    }
  } else if (mode === 'everyone') {
    dismissAnyFacebookOverlay();
    await waitForDom(() => !dialog.isConnected, 1200, 50);
    return skip('for-you-only-dialog');
  }

  // 6. Find Confirm ("Remove" / "Unsend") button
  const findConfirmBtn = (): HTMLElement | null => {
    if (!dialog.isConnected) return null;
    const btns = [...dialog.querySelectorAll<HTMLElement>('[role="button"], button')].filter((b) => {
      if (b.getAttribute('aria-disabled') === 'true' || (b as HTMLButtonElement).disabled)
        return false;
      const al = (b.getAttribute('aria-label') || '').trim().toLowerCase();
      const tx = (b.textContent || '').trim().toLowerCase();
      return (
        al === 'remove' ||
        al === 'unsend' ||
        al === 'remove for you' ||
        tx === 'remove' ||
        tx === 'unsend' ||
        tx === 'remove for you'
      );
    });
    return btns.find(isVisible) || btns[0] || null;
  };

  const confirmBtn = await waitForDom(findConfirmBtn, 1400, 50);
  if (!confirmBtn) {
    dismissAnyFacebookOverlay();
    return skip('no-confirm-btn');
  }

  const isDialogGone = () => !dialog.isConnected || !findFacebookDialog();

  // Attempt 1: Full composed Pointer+Mouse+click sequence on the Remove button
  realClick(confirmBtn);
  let closed = await waitForDom(isDialogGone, 1000, 60);

  // Attempt 2: Fire on the exact deepest element at the visual center of the Remove button
  if (!closed && confirmBtn.isConnected && dialog.isConnected) {
    const hitTarget = deepestElementAtCenter(confirmBtn) || confirmBtn.querySelector('span');
    if (hitTarget) realClick(hitTarget);
    closed = await waitForDom(isDialogGone, 1000, 60);
  }

  // Attempt 3: Directly invoke React's onPress / onClick handler via Fiber / __reactProps$
  if (!closed && confirmBtn.isConnected && dialog.isConnected) {
    const fired = triggerReactPress(confirmBtn, dialog);
    if (fired) {
      closed = await waitForDom(isDialogGone, 1600, 60);
    }
  }

  // Attempt 4: Focus + Keyboard Enter / Space
  if (!closed && confirmBtn.isConnected && dialog.isConnected) {
    try {
      confirmBtn.focus();
    } catch {
      /* ignore */
    }
    for (const [key, code, keyCode] of [
      ['Enter', 'Enter', 13],
      [' ', 'Space', 32],
    ] as const) {
      const kb = {
        key,
        code,
        keyCode,
        which: keyCode,
        bubbles: true,
        cancelable: true,
        composed: true,
      };
      confirmBtn.dispatchEvent(new KeyboardEvent('keydown', kb));
      confirmBtn.dispatchEvent(new KeyboardEvent('keyup', kb));
    }
    closed = await waitForDom(isDialogGone, 1400, 60);
  }

  if (!closed) {
    const hasReactKeys = Object.keys((confirmBtn as RawReactNode).wrappedJSObject || confirmBtn).some(
      (k) => k.startsWith('__react'),
    );
    dismissAnyFacebookOverlay();
    await sleep(160);
    return skip(
      'confirm-timeout',
      `btn="${confirmBtn.getAttribute('aria-label') || confirmBtn.textContent?.trim()}" reactKeys=${hasReactKeys}`,
    );
  }

  // Dismiss any optional post-removal "Okay" notice dialog if Facebook shows one
  await sleep(280);
  const okayBtn = document.querySelector<HTMLElement>(
    '[role="dialog"]:not(.mg-modal):not(.mg-drawer) [role="button"][aria-label="Okay"]',
  );
  if (okayBtn && isVisible(okayBtn)) {
    realClick(okayBtn);
    await sleep(150);
  }
  return { status: 'ok', reason: '' };
}

async function runBulkUnsend(mode: UnsendMode): Promise<void> {
  if (bulkRunning) return;
  const orderedIds = getLogMessageNodes()
    .map((el) => ({ id: getMessageKey(el), el }))
    .filter(
      ({ id, el }) =>
        bulkSelectedIds.has(id) &&
        (mode === 'for_you' || (isMessageMine(el) && !isMessageTombstone(el))),
    )
    .map(({ id }) => id)
    .reverse();

  if (!orderedIds.length) {
    toast('No eligible messages selected');
    return;
  }

  bulkRunning = true;
  bulkAbort = false;
  bulkProgress = { done: 0, total: orderedIds.length, skipped: 0, mode };
  renderBulkBar();

  let succeeded = 0;
  let skipped = 0;
  let lastSkipReason = '';
  try {
    for (const id of orderedIds) {
      if (bulkAbort || !onMessages()) break;
      let res: { status: 'ok' | 'skip'; reason: string } = { status: 'skip', reason: 'error' };
      try {
        res = await unsendSingleMessage(id, mode);
      } catch (err) {
        console.warn('[Messenger Enhancer] bulk unsend item error:', err);
        dismissAnyFacebookOverlay();
        res = { status: 'skip', reason: err instanceof Error ? err.message : 'error' };
      }
      if (res.status === 'ok') {
        succeeded++;
        bulkSelectedIds.delete(id);
      } else {
        skipped++;
        if (res.reason) lastSkipReason = res.reason;
      }
      bulkProgress.done = succeeded + skipped;
      bulkProgress.skipped = skipped;
      syncBulkSelectionClasses();
      renderBulkBar();
    }
  } finally {
    const wasStopped = bulkAbort;
    bulkRunning = false;
    bulkAbort = false;
    dismissAnyFacebookOverlay();
    if (!wasStopped && bulkSelectedIds.size === 0) {
      exitBulkSelectMode();
    } else {
      syncBulkSelectionClasses();
      renderBulkBar();
    }
    const verb = mode === 'everyone' ? 'Unsent' : 'Removed';
    const suffix = mode === 'everyone' ? 'for everyone' : 'for you';
    if (wasStopped) {
      toast(`Stopped · ${verb} ${succeeded}/${orderedIds.length} ${suffix}`);
    } else if (skipped > 0) {
      const why = succeeded === 0 && lastSkipReason ? ` · ${lastSkipReason}` : '';
      toast(`${verb} ${succeeded} ${suffix} (${skipped} skipped${why})`);
    } else {
      toast(`${verb} ${succeeded} message${succeeded === 1 ? '' : 's'} ${suffix}!`);
    }
  }
}

export function initBulkUnsendListeners(): void {
  // Capture clicks on messages while Select Mode is active (supports Shift+Click range select!)
  document.addEventListener(
    'click',
    (e) => {
      if (!bulkSelectMode || bulkRunning || !onMessages() || !state.settings.enabled) return;
      const msgEl = (e.target as Element | null)?.closest<HTMLElement>(
        '[role="log"] [aria-roledescription="message"]',
      );
      if (!msgEl) return;
      const log = msgEl.closest('[role="log"]');
      const logHasToolbars = Boolean(log?.querySelector(MSG_TOOLBAR_SEL));
      if (!isSelectableMessage(msgEl, logHasToolbars)) return;
      e.preventDefault();
      e.stopPropagation();

      const id = getMessageKey(msgEl);
      if (!id) return;

      if (e.shiftKey && bulkLastClickedId) {
        const nodes = getLogMessageNodes();
        const ids = nodes.map(getMessageKey);
        const a = ids.indexOf(bulkLastClickedId);
        const b = ids.indexOf(id);
        if (a >= 0 && b >= 0) {
          const [lo, hi] = a < b ? [a, b] : [b, a];
          for (let i = lo; i <= hi; i++) bulkSelectedIds.add(ids[i]);
        } else {
          bulkSelectedIds.add(id);
        }
      } else {
        if (bulkSelectedIds.has(id)) bulkSelectedIds.delete(id);
        else bulkSelectedIds.add(id);
        bulkLastClickedId = id;
      }
      syncBulkSelectionClasses();
      renderBulkBar();
    },
    true,
  );
}

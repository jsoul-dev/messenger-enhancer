import { pausePreload } from '@/features/preload';
import { hooks } from '@/state/hooks';
import { saveSettings, state } from '@/state/store';
import type { BooleanSettingKey, ListMode } from '@/typings';
import { h, isVisible, svgIcon, toast } from '@/utils/dom';
import { isMessengerMediaPath, onMessages } from '@/utils/messengerDom';

let topTrigger: HTMLButtonElement | null = null;
let hdrControls: HTMLElement | null = null;
let zenPill: HTMLElement | null = null;
let edgeHandle: HTMLButtonElement | null = null;
let backTopBtn: HTMLButtonElement | null = null;
let tooltipEl: HTMLElement | null = null;
const watchedScrollers = new WeakSet<Element>();

export function updateBackToTop(): void {
  if (!backTopBtn) return;
  if (
    !onMessages() ||
    isMessengerMediaPath() ||
    !state.settings.enabled ||
    state.settings.listMode === 'hidden'
  ) {
    backTopBtn.classList.remove('mg-btt-show');
    return;
  }
  const sidebar = document.querySelector('[data-mg="sidebar"]');
  const sc = sidebar?.querySelector<HTMLElement>('[data-mg-scroll="list"]');
  if (!sidebar || !sc || !isVisible(sidebar) || sc.scrollTop < 260) {
    backTopBtn.classList.remove('mg-btt-show');
    return;
  }
  const sr = sidebar.getBoundingClientRect();
  backTopBtn.style.left = `${Math.round(sr.left + sr.width / 2)}px`;
  backTopBtn.classList.add('mg-btt-show');
}

export function bindListScrollWatcher(sc: HTMLElement | null): void {
  if (!sc || watchedScrollers.has(sc)) return;
  watchedScrollers.add(sc);
  sc.addEventListener('scroll', updateBackToTop, { passive: true });
}

function tagProfileDot(nav: Element | null): void {
  if (!nav) return;
  const profileBtn = nav.querySelector<HTMLElement>(
    '[role="button"][aria-label*="profile" i], [role="button"][aria-label*="Account" i]',
  );
  if (!profileBtn) return;
  let node: HTMLElement | null = profileBtn;
  while (node && node.parentElement && node.parentElement !== nav) {
    const parent: HTMLElement = node.parentElement;
    for (const sib of parent.children) {
      if (sib === node) continue;
      if (
        sib.tagName === 'DIV' &&
        sib.querySelector('span[data-visualcompletion="ignore"]') &&
        !sib.querySelector('svg, img')
      ) {
        (sib as HTMLElement).dataset.mg = 'profile-dot';
        return;
      }
    }
    node = parent;
  }
}

export function setListMode(mode: ListMode): void {
  state.settings.listMode = mode;
  saveSettings();
  hooks.applyAll();
  const labels: Record<ListMode, string> = {
    full: 'Full chat list',
    avatars: 'Compact avatars rail',
    hidden: 'Chat list hidden',
  };
  toast(labels[mode] || mode);
}

export function cycleListMode(): void {
  const order: ListMode[] = ['full', 'avatars', 'hidden'];
  setListMode(order[(order.indexOf(state.settings.listMode) + 1) % order.length]);
}

export function toggleSetting(key: BooleanSettingKey, msgOn: string, msgOff: string): void {
  state.settings[key] = !state.settings[key];
  saveSettings();
  hooks.applyAll();
  toast(state.settings[key] ? msgOn : msgOff);
}

export function mountTopbarTrigger(): void {
  if (!onMessages()) return;
  const nav =
    document.querySelector('[role="banner"] [role="navigation"][aria-label="Account Controls and Settings"]') ||
    document.querySelector('[role="banner"] [aria-label="Notifications"]')?.closest('[role="navigation"]');

  if (!topTrigger) {
    topTrigger = h(
      'button',
      {
        class: 'mg-top-trigger',
        type: 'button',
        title: 'Messenger Enhancer Settings (Alt+G)',
        'aria-label': 'Messenger Enhancer Settings',
        onClick: (e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          hooks.openDrawer();
        },
      },
      svgIcon('sparkle', 19),
    );
  }

  if (nav) {
    if (!nav.contains(topTrigger)) nav.insertBefore(topTrigger, nav.firstChild);
    tagProfileDot(nav);
  }
}

export function mountSidebarHeaderControls(): void {
  if (!onMessages()) return;
  const hdr = document.querySelector('[data-mg="sb-header"]');
  if (!hdr) return;

  const settingsBtn = hdr.querySelector<HTMLElement>(
    '[role="button"][aria-label="Settings, help and more"]',
  );
  const composeBtn = hdr.querySelector<HTMLElement>('a[href="/messages/new/"]');
  const nativeBtn = settingsBtn || composeBtn || hdr.querySelector<HTMLElement>('[role="button"]');
  if (!nativeBtn) return;

  let btnGroup = nativeBtn.parentElement;
  if (settingsBtn && composeBtn) {
    while (btnGroup && btnGroup !== hdr && !btnGroup.contains(composeBtn)) {
      btnGroup = btnGroup.parentElement;
    }
  } else {
    while (
      btnGroup &&
      btnGroup !== hdr &&
      btnGroup.getBoundingClientRect().width < 70 &&
      !btnGroup.querySelector('h1')
    ) {
      btnGroup = btnGroup.parentElement;
    }
  }
  if (!btnGroup || btnGroup.querySelector('h1')) return;

  if (!hdrControls) {
    const btnCompact = h(
      'button',
      {
        class: 'mg-icon-btn',
        type: 'button',
        dataset: { mgAct: 'compact' },
        title: 'Compact avatars rail (Alt+C)',
        onClick: (e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          setListMode('avatars');
        },
      },
      svgIcon('sidebar', 19),
    );

    const btnHide = h(
      'button',
      {
        class: 'mg-icon-btn',
        type: 'button',
        dataset: { mgAct: 'hide' },
        title: 'Hide chat list (Alt+C)',
        onClick: (e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          setListMode('hidden');
        },
      },
      svgIcon('collapseLeft', 19),
    );

    hdrControls = h('div', { class: 'mg-hdr-controls' }, btnCompact, btnHide);
  }

  if (!btnGroup.contains(hdrControls)) {
    btnGroup.insertBefore(hdrControls, btnGroup.firstChild);
  }

  const btnCol = btnGroup.parentElement;
  if (btnCol && btnCol.parentElement && btnCol.parentElement.children.length === 2) {
    btnCol.dataset.mg = 'sb-hdr-btns';
    const titleCol = ([...btnCol.parentElement.children] as HTMLElement[]).find((c) => c !== btnCol);
    if (titleCol && titleCol.querySelector('h1')) titleCol.dataset.mg = 'sb-hdr-title';
  }
}

export function ensureFloatingControls(): void {
  if (!document.body) return;

  if (!edgeHandle) {
    edgeHandle = h(
      'button',
      {
        class: 'mg-edge-handle',
        type: 'button',
        hidden: true,
        title: 'Expand chat list (Alt+C)',
        onClick: () => {
          setListMode(state.settings.listMode === 'hidden' ? 'avatars' : 'full');
        },
      },
      svgIcon('expandRight', 14),
    );
    document.body.append(edgeHandle);
  }
  const showEdge =
    onMessages() &&
    !isMessengerMediaPath() &&
    state.settings.enabled &&
    state.settings.listMode !== 'full';
  edgeHandle.hidden = !showEdge;
  edgeHandle.title =
    state.settings.listMode === 'hidden'
      ? 'Show compact avatars rail (Alt+C)'
      : 'Expand full chat list (Alt+C)';

  if (!zenPill) {
    zenPill = h(
      'div',
      { class: 'mg-zen-pill', hidden: true },
      h(
        'button',
        {
          class: 'mg-icon-btn',
          type: 'button',
          dataset: { mgPill: 'sidebar' },
          title: 'Cycle chat list (Alt+C)',
          onClick: cycleListMode,
        },
        svgIcon('sidebar', 16),
      ),
      h(
        'button',
        {
          class: 'mg-icon-btn',
          type: 'button',
          dataset: { mgPill: 'info' },
          title: 'Toggle right info panel (Alt+I)',
          onClick: () => toggleSetting('hideInfo', 'Info panel hidden', 'Info panel shown'),
        },
        svgIcon('info', 16),
      ),
      h(
        'button',
        {
          class: 'mg-icon-btn',
          type: 'button',
          dataset: { mgPill: 'blur' },
          title: 'Toggle Privacy Blur (Alt+B)',
          onClick: () => toggleSetting('privacyBlur', 'Privacy blur enabled', 'Privacy blur off'),
        },
        svgIcon('eyeOff', 16),
      ),
      h(
        'button',
        {
          class: 'mg-icon-btn',
          type: 'button',
          dataset: { mgPill: 'zen' },
          title: 'Toggle Zen Mode (Alt+H)',
          onClick: () => toggleSetting('zenMode', 'Zen Mode enabled', 'Facebook navbar restored'),
        },
        svgIcon('zen', 16),
      ),
      h(
        'button',
        {
          class: 'mg-icon-btn',
          type: 'button',
          dataset: { mgPill: 'settings' },
          title: 'Messenger Enhancer Settings (Alt+G)',
          onClick: () => hooks.openDrawer(),
        },
        svgIcon('sparkle', 16),
      ),
    );
    document.body.append(zenPill);
  }

  const showPill =
    onMessages() && !isMessengerMediaPath() && (state.settings.zenMode || !topTrigger?.isConnected);
  zenPill.hidden = !showPill;
  zenPill
    .querySelector('[data-mg-pill="sidebar"]')
    ?.classList.toggle('mg-on', state.settings.listMode !== 'full');
  zenPill
    .querySelector('[data-mg-pill="info"]')
    ?.classList.toggle('mg-on', !!state.settings.hideInfo);
  zenPill
    .querySelector('[data-mg-pill="blur"]')
    ?.classList.toggle('mg-on', !!state.settings.privacyBlur);
  zenPill
    .querySelector('[data-mg-pill="zen"]')
    ?.classList.toggle('mg-on', !!state.settings.zenMode);

  if (!backTopBtn) {
    backTopBtn = h(
      'button',
      {
        class: 'mg-back-top',
        type: 'button',
        title: 'Back to top of chat list',
        onClick: (e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          pausePreload(true);
          const sc = document.querySelector<HTMLElement>('[data-mg="sidebar"] [data-mg-scroll="list"]');
          if (sc) sc.scrollTo({ top: 0, behavior: 'smooth' });
        },
      },
      svgIcon('up', 15),
      h('span', {}, 'Top'),
    );
    document.body.append(backTopBtn);
  }
  updateBackToTop();

  if (!tooltipEl) {
    tooltipEl = h('div', { class: 'mg-tooltip' });
    document.body.append(tooltipEl);
    document.addEventListener(
      'pointerover',
      (e) => {
        if (!tooltipEl) return;
        if (!document.documentElement.classList.contains('mg-mode-avatars')) {
          tooltipEl.classList.remove('mg-tip-show');
          return;
        }
        const target = (e.target as Element | null)?.closest<HTMLElement>('[data-mg-tip]');
        if (!target) {
          tooltipEl.classList.remove('mg-tip-show');
          return;
        }
        const text = target.dataset.mgTip;
        if (!text) return;
        const r = target.getBoundingClientRect();
        tooltipEl.textContent = text;
        tooltipEl.style.left = `${Math.round(r.right + 12)}px`;
        tooltipEl.style.top = `${Math.round(r.top + r.height / 2 - 15)}px`;
        tooltipEl.classList.add('mg-tip-show');
      },
      true,
    );
    document.addEventListener(
      'pointerout',
      (e) => {
        if ((e.target as Element | null)?.closest?.('[data-mg-tip]')) {
          tooltipEl?.classList.remove('mg-tip-show');
        }
      },
      true,
    );
  }
}

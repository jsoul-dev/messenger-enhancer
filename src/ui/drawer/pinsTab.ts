import { movePin, pinActiveThread, togglePin } from '@/features/pins';
import { isPreloading, maybePreloadPins } from '@/features/preload';
import { saveSettings, state } from '@/state/store';
import { h, svgIcon } from '@/utils/dom';
import { getCommunityScope, parseThreadId } from '@/utils/messengerDom';
import { makeToggleRow } from './helpers';

export function renderPinsTab(
  drawerBody: HTMLElement,
  rerender: () => void,
  closeDrawer: () => void,
): void {
  const currentId = parseThreadId(location.pathname);
  const curScope = getCommunityScope(document.querySelector('[data-mg="sidebar"]'));
  const isCurPinned = Boolean(
    currentId && state.pins.some((p) => p.id === currentId && (p.scope || 'inbox') === curScope),
  );

  const pinCurrentBtn = h(
    'button',
    {
      class: 'mg-btn mg-btn-primary',
      type: 'button',
      onClick: () => {
        pinActiveThread();
        rerender();
      },
    },
    isCurPinned ? 'Unpin Current Chat' : 'Pin Current Chat',
  );

  const pinListEl = state.pins.length
    ? state.pins.map((p, idx) => {
        const av = p.img
          ? h('img', { src: p.img, alt: '' })
          : h('span', { class: 'mg-pin-ph' }, (p.name || '?').charAt(0).toUpperCase());
        return h(
          'div',
          { class: 'mg-pin-item' },
          av,
          h(
            'a',
            {
              class: 'mg-pin-item-name',
              href: p.href,
              onClick: (e: MouseEvent) => {
                e.preventDefault();
                closeDrawer();
                location.assign(p.href);
              },
            },
            p.name || 'Chat',
          ),
          h(
            'div',
            { class: 'mg-pin-actions' },
            idx > 0
              ? h(
                  'button',
                  {
                    class: 'mg-mini-btn',
                    type: 'button',
                    title: 'Move up',
                    onClick: () => movePin(p.id, p.scope, -1),
                  },
                  svgIcon('up', 14),
                )
              : null,
            idx < state.pins.length - 1
              ? h(
                  'button',
                  {
                    class: 'mg-mini-btn',
                    type: 'button',
                    title: 'Move down',
                    onClick: () => movePin(p.id, p.scope, 1),
                  },
                  svgIcon('down', 14),
                )
              : null,
            h(
              'button',
              {
                class: 'mg-mini-btn',
                type: 'button',
                title: 'Unpin',
                onClick: () => togglePin(p),
              },
              svgIcon('trash', 14),
            ),
          ),
        );
      })
    : h(
        'small',
        { style: { color: 'var(--mg-text-muted)' } },
        'No pinned chats yet. Open any chat\u2019s \u2026 menu and click \u201cPin chat to top\u201d, or press Alt+P in an open conversation.',
      );

  const pagesVal = h(
    'small',
    {},
    state.settings.preloadUntilAll
      ? 'Unlimited (until all found)'
      : `${state.settings.preloadPages} page${state.settings.preloadPages === 1 ? '' : 's'}`,
  );
  const pagesRange = h('input', {
    class: 'mg-range',
    type: 'range',
    min: 1,
    max: 25,
    step: 1,
    value: state.settings.preloadPages,
    disabled: state.settings.preloadUntilAll ? true : null,
    onInput: (e: Event) => {
      state.settings.preloadPages = Number((e.target as HTMLInputElement).value);
      pagesVal.textContent = `${state.settings.preloadPages} page${state.settings.preloadPages === 1 ? '' : 's'}`;
    },
    onChange: () => {
      saveSettings();
      rerender();
    },
  });

  const preloading = isPreloading();

  drawerBody.append(
    h(
      'div',
      { class: 'mg-section' },
      h('p', { class: 'mg-section-title' }, `Pinned Chats (${state.pins.length})`),
      pinCurrentBtn,
      pinListEl,
    ),
    h(
      'div',
      { class: 'mg-section' },
      makeToggleRow(
        'Auto-Preload Pinned Chats',
        state.settings.preloadUntilAll
          ? 'Scrolls on start until every pinned chat is loaded'
          : `Scrolls up to ${state.settings.preloadPages} page${state.settings.preloadPages === 1 ? '' : 's'} on start to hydrate older pins`,
        state.settings.preloadPins,
        (v) => {
          state.settings.preloadPins = v;
          saveSettings();
        },
      ),
      makeToggleRow(
        'Preload Until All Found',
        'Keep scrolling automatically until every pinned chat loads',
        state.settings.preloadUntilAll,
        (v) => {
          state.settings.preloadUntilAll = v;
          saveSettings();
          rerender();
        },
      ),
      h(
        'div',
        { class: 'mg-row', style: state.settings.preloadUntilAll ? { opacity: '0.45' } : undefined },
        h('div', { class: 'mg-row-label' }, h('strong', {}, 'Max Preload Pages'), pagesVal),
        pagesRange,
      ),
      h(
        'div',
        { class: 'mg-btn-row' },
        h(
          'button',
          {
            class: 'mg-btn mg-btn-primary',
            type: 'button',
            onClick: () => {
              if (!preloading) closeDrawer();
              void maybePreloadPins({ manual: true, untilAll: true });
            },
          },
          preloading ? 'Stop Preloading' : 'Preload Until All Found',
        ),
        !preloading
          ? h(
              'button',
              {
                class: 'mg-btn',
                type: 'button',
                onClick: () => {
                  closeDrawer();
                  void maybePreloadPins({ manual: true, untilAll: false });
                },
              },
              `Scan ${state.settings.preloadPages}p`,
            )
          : null,
      ),
    ),
  );
}

import { VERSION } from '@/const';
import type { DrawerTab, ToolsSubtab } from '@/typings';
import { h, svgIcon } from '@/utils/dom';
import { renderAppearanceTab } from './appearanceTab';
import { renderCloudTab } from './cloudTab';
import { renderLayoutTab } from './layoutTab';
import { renderPinsTab } from './pinsTab';
import { renderToolsTab } from './toolsTab';

let drawerBackdrop: HTMLElement | null = null;
let drawerBody: HTMLElement | null = null;
let activeDrawerTab: DrawerTab = 'appearance';
let activeToolsSubtab: ToolsSubtab = 'folders';

export function isDrawerOpen(): boolean {
  return Boolean(drawerBackdrop?.classList.contains('mg-open'));
}

export function closeDrawer(): void {
  drawerBackdrop?.classList.remove('mg-open');
}

export function openDrawer(): void {
  if (!drawerBackdrop) buildDrawer();
  refreshDrawer();
  drawerBackdrop?.classList.add('mg-open');
}

export function openDrawerToTab(tab: DrawerTab, subtab?: ToolsSubtab): void {
  activeDrawerTab = tab;
  if (subtab) activeToolsSubtab = subtab;
  openDrawer();
}

export function toggleDrawer(): void {
  if (isDrawerOpen()) closeDrawer();
  else openDrawer();
}

function renderDrawerTab(): void {
  if (!drawerBody) return;
  drawerBody.replaceChildren();

  if (activeDrawerTab === 'appearance') {
    renderAppearanceTab(drawerBody, renderDrawerTab);
  } else if (activeDrawerTab === 'layout') {
    renderLayoutTab(drawerBody, renderDrawerTab);
  } else if (activeDrawerTab === 'pins') {
    renderPinsTab(drawerBody, renderDrawerTab, closeDrawer);
  } else if (activeDrawerTab === 'tools') {
    renderToolsTab(
      drawerBody,
      activeToolsSubtab,
      (sub) => {
        activeToolsSubtab = sub;
      },
      renderDrawerTab,
      closeDrawer,
    );
  } else if (activeDrawerTab === 'cloud') {
    renderCloudTab(drawerBody, renderDrawerTab);
  }
}

export function refreshDrawer(): void {
  if (!drawerBackdrop) return;
  drawerBackdrop.querySelectorAll<HTMLElement>('.mg-dtab').forEach((btn) => {
    btn.classList.toggle('mg-active-tab', btn.dataset.tab === activeDrawerTab);
  });
  renderDrawerTab();
}

function buildDrawer(): void {
  const tabs: [DrawerTab, string][] = [
    ['appearance', 'Theme'],
    ['layout', 'Layout'],
    ['pins', 'Pins'],
    ['tools', 'Tools'],
    ['cloud', 'Cloud'],
  ];

  drawerBody = h('div', { class: 'mg-drawer-body' });

  const drawer = h(
    'aside',
    { class: 'mg-drawer', role: 'dialog', 'aria-label': 'Messenger Enhancer Settings' },
    h(
      'div',
      { class: 'mg-drawer-head' },
      h(
        'div',
        { class: 'mg-brand' },
        h('div', { class: 'mg-brand-badge' }, svgIcon('sparkle', 18)),
        h('div', {}, h('h2', {}, 'Messenger Enhancer'), h('small', {}, `v${VERSION} · Violentmonkey`)),
      ),
      h(
        'button',
        {
          class: 'mg-icon-btn',
          type: 'button',
          title: 'Close (Esc)',
          onClick: closeDrawer,
        },
        svgIcon('close', 18),
      ),
    ),
    h(
      'div',
      { class: 'mg-drawer-tabs' },
      tabs.map(([id, label]) =>
        h(
          'button',
          {
            type: 'button',
            class: `mg-dtab${activeDrawerTab === id ? ' mg-active-tab' : ''}`,
            dataset: { tab: id },
            onClick: () => {
              activeDrawerTab = id;
              refreshDrawer();
            },
          },
          label,
        ),
      ),
    ),
    drawerBody,
  );

  drawerBackdrop = h(
    'div',
    {
      class: 'mg-drawer-backdrop',
      onClick: (e: MouseEvent) => {
        if (e.target === drawerBackdrop) closeDrawer();
      },
    },
    drawer,
  );

  document.body.append(drawerBackdrop);
}

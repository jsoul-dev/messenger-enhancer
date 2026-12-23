import { state } from '@/state/store';
import type { RowInfo } from '@/typings';
import { h, svgIcon } from '@/utils/dom';
import { extractRowInfo, getCommunityScope, onMessages } from '@/utils/messengerDom';
import { openAliasModal } from './aliases';
import { openFolderAssignModal } from './folders';
import { togglePin } from './pins';

let pendingMenuRowInfo: RowInfo | null = null;
let pendingMenuTrigger: HTMLElement | null = null;
let pendingMenuTime = 0;

export function initContextMenuTracking(): void {
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!onMessages() || !state.settings.enabled) return;
      const menuTrigger = (e.target as Element | null)?.closest<HTMLElement>(
        '[role="row"] [aria-haspopup="menu"], section[role="feed"] article [aria-haspopup="menu"]',
      );
      if (!menuTrigger) return;
      const row = menuTrigger.closest('[role="row"], article');
      const sidebar = row?.closest('[data-mg="sidebar"]');
      if (!row || !sidebar) return;
      const scope = getCommunityScope(sidebar);
      if (scope !== 'inbox' && !scope.startsWith('c:')) return;
      const commTitle = scope.startsWith('c:')
        ? (sidebar.querySelector('header h1')?.textContent || '').trim()
        : '';
      pendingMenuRowInfo = extractRowInfo(row, scope, commTitle);
      pendingMenuTrigger = menuTrigger;
      pendingMenuTime = Date.now();
    },
    true,
  );
}

function dismissFacebookMenu(menuEl: Element | null, trigger: HTMLElement | null): void {
  const escOpts = {
    key: 'Escape',
    code: 'Escape',
    keyCode: 27,
    which: 27,
    bubbles: true,
    cancelable: true,
  };
  if (menuEl?.isConnected) {
    menuEl.dispatchEvent(new KeyboardEvent('keydown', escOpts));
    menuEl.dispatchEvent(new KeyboardEvent('keyup', escOpts));
  }
  requestAnimationFrame(() => {
    if (menuEl?.isConnected && trigger?.isConnected && trigger.getAttribute('aria-expanded') === 'true') {
      trigger.click();
    }
    if (trigger?.isConnected) trigger.blur();
    requestAnimationFrame(() => {
      if (!menuEl?.isConnected) return;
      const evOpts = { bubbles: true, cancelable: true, clientX: 0, clientY: 0 };
      document.body.dispatchEvent(new PointerEvent('pointerdown', evOpts));
      document.body.dispatchEvent(new MouseEvent('mousedown', evOpts));
      document.body.dispatchEvent(new MouseEvent('mouseup', evOpts));
      document.body.dispatchEvent(new MouseEvent('click', evOpts));
    });
  });
}

export function tryEnhanceRowContextMenu(addedNode: Element): void {
  if (!pendingMenuRowInfo || Date.now() - pendingMenuTime > 2500) return;
  const menuEl = addedNode.matches?.('[role="menu"]')
    ? addedNode
    : addedNode.querySelector?.('[role="menu"]');
  if (!menuEl || menuEl.querySelector('.mg-menu-pin')) return;

  const info = pendingMenuRowInfo;
  const trigger = pendingMenuTrigger;
  pendingMenuRowInfo = null;
  pendingMenuTrigger = null;

  const isPinned = state.pins.some(
    (p) => p.id === info.id && (p.scope || 'inbox') === (info.scope || 'inbox'),
  );
  const items = [...menuEl.querySelectorAll('[role="menuitem"]')];
  if (!items.length) return;
  let listParent = items[0].parentElement;
  if (items.length >= 2) {
    while (listParent && listParent !== menuEl && !listParent.contains(items[1])) {
      listParent = listParent.parentElement;
    }
  }
  if (!listParent) return;

  const btnPin = h(
    'button',
    {
      class: 'mg-menu-pin',
      type: 'button',
      role: 'menuitem',
      onClick: (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        dismissFacebookMenu(menuEl, trigger);
        if (isPinned) {
          setTimeout(() => togglePin(info), 60);
        } else {
          togglePin(info);
        }
      },
    },
    svgIcon(isPinned ? 'pinFilled' : 'pin', 18),
    h('span', {}, isPinned ? 'Unpin chat' : 'Pin chat to top'),
  );

  const assignedCount = state.folders.filter((f) => f.chatIds.includes(info.id)).length;
  const btnFolders = h(
    'button',
    {
      class: 'mg-menu-pin',
      type: 'button',
      role: 'menuitem',
      onClick: (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        dismissFacebookMenu(menuEl, trigger);
        setTimeout(() => openFolderAssignModal(info), 60);
      },
    },
    svgIcon('folder', 18),
    h('span', {}, assignedCount ? `Folders (${assignedCount})…` : 'Add to folder…'),
  );

  const hasAlias = Boolean(state.aliases[info.id]?.alias);
  const btnAlias = h(
    'button',
    {
      class: 'mg-menu-pin',
      type: 'button',
      role: 'menuitem',
      onClick: (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        dismissFacebookMenu(menuEl, trigger);
        setTimeout(() => openAliasModal(info), 60);
      },
    },
    svgIcon('edit', 18),
    h('span', {}, hasAlias ? 'Edit local alias…' : 'Rename locally…'),
  );

  const canFolder = (info.scope || 'inbox') === 'inbox' || (info.scope || '').startsWith('c:');
  const sep = h('div', { class: 'mg-menu-sep', role: 'separator' });
  listParent.insertBefore(sep, listParent.firstChild);
  listParent.insertBefore(btnAlias, sep);
  if (canFolder) listParent.insertBefore(btnFolders, btnAlias);
  listParent.insertBefore(btnPin, canFolder ? btnFolders : btnAlias);
}

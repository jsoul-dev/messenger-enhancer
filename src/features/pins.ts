import { THREAD_LINK_SEL } from '@/const';
import { hooks } from '@/state/hooks';
import { saveFolders, savePins, state } from '@/state/store';
import type { PinItem, RowInfo } from '@/typings';
import { confirmModal } from '@/ui/modal';
import { h, svgIcon, toast } from '@/utils/dom';
import {
  displayNameOf,
  extractRowInfo,
  findSidebar,
  getCommunityScope,
  getRowListContainer,
  getRowWrapper,
  getSidebarRows,
  hasRealAvatarMedia,
  isOnAllChatsTab,
  isRealAvatarImg,
  onMessages,
  parseThreadId,
  textWithEmoji,
} from '@/utils/messengerDom';

// Recursively mark every non-avatar subtree inside a chat link so Avatars-Only Mode shows ONLY crisp centered avatars
function markNonAvatarNodes(root: Element): void {
  for (const ch of root.children) {
    const el = ch as HTMLElement;
    if (hasRealAvatarMedia(el)) {
      el.removeAttribute('data-mg-compact-hide');
      const tag = el.tagName.toLowerCase();
      // Only descend if this container still wraps actual chat text/timestamps (not hidden "Active now" avatar labels!)
      const hasChatText =
        tag !== 'img' && tag !== 'svg' && Boolean(el.querySelector('abbr, span[dir="auto"]'));
      if (hasChatText) {
        markNonAvatarNodes(el);
      } else {
        el.dataset.mg = 'row-avatar';
        el.querySelectorAll('[data-mg-compact-hide]').forEach((d) =>
          d.removeAttribute('data-mg-compact-hide'),
        );
      }
    } else {
      el.setAttribute('data-mg-compact-hide', '1');
    }
  }
}

function tagRowAnatomy(row: HTMLElement, info: RowInfo): void {
  const a = row.querySelector<HTMLElement>(THREAD_LINK_SEL);
  if (!a) return;
  a.dataset.mgTip = displayNameOf(info.id, info.name);

  // Apply React-safe local alias via data-mg-alias CSS ::before (never mutates React text nodes)
  if (info.titleSpan) {
    const alias = state.aliases[info.id]?.alias || '';
    if (alias) {
      if (info.titleSpan.dataset.mgAlias !== alias) info.titleSpan.dataset.mgAlias = alias;
    } else if (info.titleSpan.dataset.mgAlias) {
      delete info.titleSpan.dataset.mgAlias;
    }
  }

  // Tag native "..." menu container (gridcell[1] / sibling of gridcell[0])
  const gridcell = a.closest('[role="gridcell"]');
  if (gridcell && gridcell.parentElement === row) {
    for (const sib of row.children) {
      if (sib !== gridcell) (sib as HTMLElement).dataset.mg = 'row-menu';
    }
  }

  markNonAvatarNodes(a);
}

export function togglePin(info: Partial<RowInfo> | PinItem | null | undefined): void {
  if (!info || !info.id) return;
  const scope = info.scope || 'inbox';
  const idx = state.pins.findIndex((p) => p.id === info.id && (p.scope || 'inbox') === scope);
  if (idx >= 0) {
    const target = state.pins[idx];
    const shownName = displayNameOf(target.id, target.name);
    confirmModal({
      title: 'Unpin Chat?',
      message: `Remove "${shownName}" from your pinned chats?`,
      confirmLabel: 'Unpin',
      onConfirm: () => {
        const curIdx = state.pins.findIndex(
          (p) => p.id === target.id && (p.scope || 'inbox') === scope,
        );
        if (curIdx < 0) return;
        const removed = state.pins.splice(curIdx, 1)[0];
        toast(`Unpinned ${displayNameOf(removed.id, removed.name)}`);
        savePins();
        syncPinsAndRows();
        hooks.mountInfoPanelActions();
        hooks.refreshDrawer();
      },
    });
    return;
  }
  state.pins.unshift({
    id: info.id,
    scope,
    href: info.href || `/messages/t/${info.id}/`,
    name: info.name || 'Chat',
    img: info.img || '',
    pinnedAt: Date.now(),
  });
  toast(`Pinned ${displayNameOf(info.id, info.name || 'Chat')}`);
  savePins();
  syncPinsAndRows();
  hooks.mountInfoPanelActions();
  hooks.refreshDrawer();
}

export function movePin(id: string, scope: string, dir: number): void {
  const s = scope || 'inbox';
  const i = state.pins.findIndex((p) => p.id === id && (p.scope || 'inbox') === s);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= state.pins.length) return;
  const [item] = state.pins.splice(i, 1);
  state.pins.splice(j, 0, item);
  savePins();
  syncPinsAndRows();
  hooks.mountInfoPanelActions();
  hooks.refreshDrawer();
}

const ghostMap = new Map<string, HTMLAnchorElement>();
let pinHeaderEl: HTMLElement | null = null;
let pinSepEl: HTMLElement | null = null;

function createGhostRow(pin: PinItem): HTMLAnchorElement {
  const initial = (pin.name || '?').trim().charAt(0).toUpperCase();
  const makePh = () => h('span', { class: 'mg-ghost-av mg-ghost-ph' }, initial);
  let av: HTMLElement;
  if (pin.img) {
    av = h('img', { class: 'mg-ghost-av', src: pin.img, alt: '' });
    av.addEventListener('error', () => av.replaceWith(makePh()));
  } else {
    av = makePh();
  }

  const unpinBtn = h(
    'button',
    {
      class: 'mg-ghost-unpin',
      type: 'button',
      title: 'Unpin chat',
      onClick: (e: MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        togglePin(pin);
      },
    },
    svgIcon('close', 14),
  );

  const shownName = displayNameOf(pin.id, pin.name);
  return h(
    'a',
    {
      class: 'mg-ghost',
      href: pin.href,
      dataset: { mgTip: shownName },
      onClick: (e: MouseEvent) => {
        if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        location.assign(pin.href);
      },
    },
    av,
    h(
      'div',
      { class: 'mg-ghost-meta' },
      h('span', { class: 'mg-ghost-name' }, shownName),
      h('span', { class: 'mg-ghost-sub' }, 'Pinned · Click to open'),
    ),
    unpinBtn,
  );
}

export function syncPinsAndRows(): void {
  if (!onMessages() || !state.settings.enabled) return;
  const sidebar = document.querySelector<HTMLElement>('[data-mg="sidebar"]') || findSidebar();
  if (!sidebar) return;

  const scope = getCommunityScope(sidebar);
  const commTitle = scope.startsWith('c:')
    ? (sidebar.querySelector('header h1')?.textContent || '').trim()
    : '';
  const canPinHere = scope === 'inbox' || scope.startsWith('c:');
  const scopedPins = canPinHere ? state.pins.filter((p) => (p.scope || 'inbox') === scope) : [];

  const rows = getSidebarRows(sidebar);
  const listBox =
    sidebar.querySelector<HTMLElement>('section[role="feed"]') || getRowListContainer(rows);
  if (!listBox) return;

  if (listBox.dataset.mg !== 'row-list') {
    listBox.dataset.mg = 'row-list';
  }

  let pinMetadataUpdated = false;
  let folderMetadataUpdated = false;
  const loadedPinIds = new Set<string>();
  const showPinnedUI = canPinHere && (scope.startsWith('c:') || isOnAllChatsTab(sidebar));

  for (const row of rows) {
    const info = extractRowInfo(row, scope, commTitle);
    if (!info) continue;
    tagRowAnatomy(row, info);

    // Keep stored folder chat metadata (name/img/href) fresh across Inbox and Community scopes
    if (canPinHere && state.folders.length) {
      for (const f of state.folders) {
        const entry = f.chats?.find((c) => c.id === info.id);
        if (entry) {
          if (info.name && info.name !== 'Chat' && entry.name !== info.name) {
            entry.name = info.name;
            folderMetadataUpdated = true;
          }
          if (info.img && entry.img !== info.img) {
            entry.img = info.img;
            folderMetadataUpdated = true;
          }
          // Never overwrite a valid community /messages/c/.../t/... URL with a plain /messages/t/... URL
          const entryIsComm = entry.href.includes('/messages/c/');
          const infoIsComm = info.href.includes('/messages/c/');
          if (info.href && entry.href !== info.href && (!entryIsComm || infoIsComm)) {
            entry.href = info.href;
            folderMetadataUpdated = true;
          }
        }
      }
    }

    const pinIdx = scopedPins.findIndex((p) => p.id === info.id);
    const isPinned = pinIdx >= 0;

    // Refresh stored name/avatar when Facebook updates them
    if (isPinned) {
      loadedPinIds.add(info.id);
      const p = scopedPins[pinIdx];
      if (info.name && info.name !== 'Chat' && info.name !== p.name) {
        p.name = info.name;
        pinMetadataUpdated = true;
      }
      if (info.img && info.img !== p.img) {
        p.img = info.img;
        pinMetadataUpdated = true;
      }
      if (info.href && info.href !== p.href) {
        p.href = info.href;
        pinMetadataUpdated = true;
      }
    }

    // Position pinned rows at the top via CSS order (never mutating React's child order!)
    const wrap = getRowWrapper(row, listBox);
    if (wrap) {
      if (canPinHere && isPinned && showPinnedUI) {
        const orderVal = String(-1000 + pinIdx);
        if (wrap.style.order !== orderVal) wrap.style.order = orderVal;
        if (wrap.dataset.mgPinned !== 'true') wrap.dataset.mgPinned = 'true';
      } else {
        if (wrap.style.order !== '') wrap.style.order = '';
        if (wrap.dataset.mgPinned) delete wrap.dataset.mgPinned;
      }
    }
  }

  // Keep "New message" draft row above PINNED, and loading skeletons at the very bottom
  for (const child of listBox.children) {
    const el = child as HTMLElement;
    if (el.querySelector('[role="status"]')) {
      if (el.style.order !== '9999') el.style.order = '9999';
    } else if (
      el.querySelector('a[href="/messages/new/"], a[href*="/messages/new"]') ||
      (el.querySelector('[role="row"]') &&
        !el.querySelector(THREAD_LINK_SEL) &&
        el.querySelector('[role="button"]'))
    ) {
      if (el.style.order !== '-3000') el.style.order = '-3000';
    }
  }

  // Manage ghost rows for pinned chats in the CURRENT scope that aren't loaded yet
  if (showPinnedUI && scopedPins.length > 0) {
    scopedPins.forEach((p, idx) => {
      const gKey = `${scope}::${p.id}`;
      if (loadedPinIds.has(p.id)) {
        const g = ghostMap.get(gKey);
        if (g) {
          g.remove();
          ghostMap.delete(gKey);
        }
        return;
      }
      let g = ghostMap.get(gKey);
      if (!g || g.parentElement !== listBox) {
        g?.remove();
        g = createGhostRow(p);
        ghostMap.set(gKey, g);
        listBox.append(g);
      } else {
        const nm = g.querySelector('.mg-ghost-name');
        const shown = displayNameOf(p.id, p.name);
        if (nm && nm.textContent !== shown) nm.textContent = shown;
        g.dataset.mgTip = shown;
      }
      const orderVal = String(-1000 + idx);
      if (g.style.order !== orderVal) g.style.order = orderVal;
    });
  }

  // Drop stale ghosts (or ghosts belonging to a different scope!)
  const activeKeys = new Set(showPinnedUI ? scopedPins.map((p) => `${scope}::${p.id}`) : []);
  for (const [key, g] of [...ghostMap.entries()]) {
    if (!activeKeys.has(key) || g.parentElement !== listBox) {
      g.remove();
      ghostMap.delete(key);
    }
  }

  // Manage "PINNED" section header & subtle divider
  const needSection = showPinnedUI && scopedPins.length > 0;
  if (needSection) {
    const totalCount = scopedPins.length;
    const loadedCount = loadedPinIds.size;
    const allLoaded = loadedCount >= totalCount;
    const countLabel = allLoaded ? String(totalCount) : `${loadedCount}/${totalCount}`;
    const spinning = hooks.isPreloadingPins();
    const showRefresh = scope === 'inbox' && (!allLoaded || spinning);

    if (!pinHeaderEl || pinHeaderEl.parentElement !== listBox) {
      pinHeaderEl?.remove();
      const refreshBtn = h(
        'button',
        {
          type: 'button',
          class: 'mg-pin-refresh',
          title: 'Load all pinned chats until all are found',
          'aria-label': 'Reload pinned chats',
          onClick: (e: MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            hooks.preloadPins({ manual: true, untilAll: true });
          },
        },
        svgIcon('refresh', 12),
      );
      pinHeaderEl = h(
        'div',
        { class: 'mg-pin-section-hdr' },
        h('span', {}, svgIcon('pinFilled', 11), 'Pinned'),
        h(
          'span',
          { class: 'mg-pin-hdr-right' },
          refreshBtn,
          h('span', { class: 'mg-pin-count' }, countLabel),
        ),
      );
      listBox.append(pinHeaderEl);
    }

    const countEl = pinHeaderEl.querySelector<HTMLElement>('.mg-pin-count');
    if (countEl && countEl.textContent !== countLabel) {
      countEl.textContent = countLabel;
    }
    const refreshEl = pinHeaderEl.querySelector<HTMLButtonElement>('.mg-pin-refresh');
    if (refreshEl) {
      refreshEl.hidden = !showRefresh;
      refreshEl.classList.toggle('mg-spinning', spinning);
      refreshEl.title = spinning
        ? 'Stop preloading pinned chats'
        : 'Load all pinned chats until all are found';
    }

    if (!pinSepEl || pinSepEl.parentElement !== listBox) {
      pinSepEl?.remove();
      pinSepEl = h('div', { class: 'mg-pin-section-sep', 'aria-hidden': 'true' });
      listBox.append(pinSepEl);
    }
  } else {
    pinHeaderEl?.remove();
    pinSepEl?.remove();
  }

  if (pinMetadataUpdated) savePins(false);
  if (folderMetadataUpdated) saveFolders(false);
  hooks.renderFolderView();
}

export function pinActiveThread(): void {
  const id = parseThreadId(location.pathname);
  if (!id) {
    toast('Open a conversation first to pin it');
    return;
  }
  const sidebar = document.querySelector('[data-mg="sidebar"]');
  const scope = getCommunityScope(sidebar);
  const commTitle =
    scope !== 'inbox' && sidebar
      ? (sidebar.querySelector('header h1')?.textContent || '').trim()
      : '';
  const matchingRow = sidebar
    ? getSidebarRows(sidebar).find(
        (r) => parseThreadId(r.querySelector(THREAD_LINK_SEL)?.getAttribute('href')) === id,
      )
    : null;
  if (matchingRow) {
    const info = extractRowInfo(matchingRow, scope, commTitle);
    if (info) {
      togglePin(info);
      return;
    }
  }
  const hdrEl = document.querySelector('[data-mg="chat-header"]');
  const hdrTitleEl = hdrEl?.querySelector('h3') || document.querySelector('[role="main"] h3');
  const headerTitle = hdrTitleEl ? textWithEmoji(hdrTitleEl) : '';
  const headerImg =
    (hdrEl ? [...hdrEl.querySelectorAll('img')].find(isRealAvatarImg)?.getAttribute('src') : '') ||
    '';
  togglePin({
    id,
    scope,
    href: location.pathname,
    name:
      headerTitle ||
      document.title
        .replace(/^\(\d+\)\s*/, '')
        .replace(/\s*[|·-]\s*Messenger.*$/i, '') ||
      'Chat',
    img: headerImg,
  });
}

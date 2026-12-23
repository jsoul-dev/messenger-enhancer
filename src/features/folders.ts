import { FOLDER_COLORS, THREAD_LINK_SEL } from '@/const';
import { hooks } from '@/state/hooks';
import { saveFolders, state } from '@/state/store';
import type { FolderChat, RowInfo } from '@/typings';
import { openModal } from '@/ui/modal';
import { h, svgIcon, toast } from '@/utils/dom';
import {
  displayNameOf,
  getCommunityScope,
  onMessages,
  parseThreadId,
} from '@/utils/messengerDom';

let folderBarEl: HTMLElement | null = null;
let folderViewEl: HTMLElement | null = null;

export function renderFolderBar(): void {
  if (!onMessages() || !state.settings.enabled) {
    if (folderBarEl) folderBarEl.hidden = true;
    if (folderViewEl) folderViewEl.hidden = true;
    return;
  }
  const sidebar = document.querySelector('[data-mg="sidebar"]');
  if (
    !sidebar ||
    getCommunityScope(sidebar) !== 'inbox' ||
    state.settings.listMode !== 'full' ||
    !state.folders.length
  ) {
    if (folderBarEl) folderBarEl.hidden = true;
    if (folderViewEl) folderViewEl.hidden = true;
    return;
  }

  const listPanel = sidebar.querySelector('[data-mg="sb-list-panel"]');
  const tabsSlot = sidebar.querySelector('[data-mg="sb-tabs"]');
  const searchSlot = sidebar.querySelector('[data-mg="sb-search"]');
  const anchorAfter = tabsSlot || searchSlot;
  const container = anchorAfter?.parentElement || listPanel?.parentElement;
  if (!container) return;

  if (!folderBarEl) {
    folderBarEl = h('div', {
      class: 'mg-folder-bar',
      role: 'toolbar',
      'aria-label': 'Custom chat folders',
    });
  }
  // Place directly after the tabs slot (BEFORE Facebook's scroll divider slot!) so the scroll divider stays cleanly underneath folders!
  if (anchorAfter && anchorAfter.parentElement === container) {
    if (folderBarEl.parentElement !== container || folderBarEl.previousElementSibling !== anchorAfter) {
      container.insertBefore(folderBarEl, anchorAfter.nextSibling);
    }
  } else if (listPanel && listPanel.parentElement === container) {
    if (folderBarEl.parentElement !== container || folderBarEl.nextElementSibling !== listPanel) {
      container.insertBefore(folderBarEl, listPanel);
    }
  }
  folderBarEl.hidden = false;

  const pills = [
    h(
      'button',
      {
        type: 'button',
        class: `mg-folder-pill${!state.activeFolderId ? ' mg-fp-active' : ''}`,
        onClick: () => {
          state.activeFolderId = '';
          renderFolderBar();
          renderFolderView();
        },
      },
      'All',
    ),
    ...state.folders.map((f) =>
      h(
        'button',
        {
          type: 'button',
          class: `mg-folder-pill${state.activeFolderId === f.id ? ' mg-fp-active' : ''}`,
          style: { '--mg-fp-color': f.color },
          onClick: () => {
            state.activeFolderId = state.activeFolderId === f.id ? '' : f.id;
            renderFolderBar();
            renderFolderView();
          },
        },
        h('span', { class: 'mg-folder-dot', style: { background: f.color } }),
        h('span', {}, f.name),
        h('span', { class: 'mg-folder-cnt' }, String(f.chats.length)),
      ),
    ),
  ];
  folderBarEl.replaceChildren(...pills);
  renderFolderView();
}

export function renderFolderView(): void {
  const sidebar = document.querySelector('[data-mg="sidebar"]');
  const listPanel = sidebar?.querySelector('[data-mg="sb-list-panel"]');
  const activeFolder =
    onMessages() &&
    state.settings.enabled &&
    state.settings.listMode === 'full' &&
    sidebar &&
    getCommunityScope(sidebar) === 'inbox' &&
    state.activeFolderId
      ? state.folders.find((f) => f.id === state.activeFolderId) || null
      : null;

  if (!activeFolder || !listPanel || !sidebar) {
    if (folderViewEl) folderViewEl.hidden = true;
    return;
  }

  if (!folderViewEl) {
    folderViewEl = h('div', { class: 'mg-folder-view', dataset: { mgScroll: 'list' } });
  }
  if (folderViewEl.parentElement !== listPanel) {
    listPanel.append(folderViewEl);
  }
  // Match the exact live background of Facebook's chat sidebar so the folder view blends seamlessly!
  const bgTarget = sidebar.querySelector('[data-mg="sb-header"]') || sidebar;
  let liveBg = getComputedStyle(bgTarget).backgroundColor;
  if (!liveBg || liveBg === 'rgba(0, 0, 0, 0)' || liveBg === 'transparent') {
    liveBg = getComputedStyle(sidebar).backgroundColor;
  }
  if (liveBg && liveBg !== 'rgba(0, 0, 0, 0)' && liveBg !== 'transparent') {
    folderViewEl.style.backgroundColor = liveBg;
  }
  folderViewEl.hidden = false;

  const currentThreadId = parseThreadId(location.pathname);
  const pinnedSet = new Set(
    state.pins.filter((p) => (p.scope || 'inbox') === 'inbox').map((p) => p.id),
  );

  // Sort pinned chats first inside the folder view
  const sortedChats = [...activeFolder.chats].sort((a, b) => {
    const ap = pinnedSet.has(a.id) ? 0 : 1;
    const bp = pinnedSet.has(b.id) ? 0 : 1;
    return ap - bp;
  });

  const head = h(
    'div',
    { class: 'mg-fv-head' },
    h(
      'span',
      { class: 'mg-fv-head-left' },
      h('span', { class: 'mg-folder-dot', style: { background: activeFolder.color } }),
      h('span', {}, `${activeFolder.name} (${sortedChats.length})`),
    ),
    h(
      'button',
      {
        class: 'mg-btn mg-btn-sm',
        type: 'button',
        onClick: () => {
          state.activeFolderId = '';
          renderFolderBar();
          renderFolderView();
        },
      },
      'Back to All',
    ),
  );

  const bodyNodes = sortedChats.length
    ? sortedChats.map((c) => {
        const shownName = displayNameOf(c.id, c.name);
        const initial = (shownName || '?').trim().charAt(0).toUpperCase();
        const makePh = () => h('span', { class: 'mg-fv-av mg-fv-ph' }, initial);
        let av: HTMLElement;
        if (c.img) {
          av = h('img', { class: 'mg-fv-av', src: c.img, alt: '' });
          av.addEventListener('error', () => av.replaceWith(makePh()));
        } else {
          av = makePh();
        }

        const rmBtn = h(
          'button',
          {
            class: 'mg-fv-rm',
            type: 'button',
            title: `Remove from ${activeFolder.name}`,
            onClick: (e: MouseEvent) => {
              e.preventDefault();
              e.stopPropagation();
              toggleChatInFolder(activeFolder.id, c);
            },
          },
          svgIcon('close', 14),
        );

        return h(
          'a',
          {
            class: `mg-fv-row${currentThreadId === c.id ? ' mg-fv-current' : ''}`,
            href: c.href,
            onClick: (e: MouseEvent) => {
              if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
              e.preventDefault();
              // Prefer clicking the live React <a> underneath for instant SPA navigation!
              const liveLink = [...sidebar.querySelectorAll<HTMLElement>(THREAD_LINK_SEL)].find(
                (a) => parseThreadId(a.getAttribute('href')) === c.id,
              );
              if (liveLink) liveLink.click();
              else location.assign(c.href);
            },
          },
          av,
          h(
            'div',
            { class: 'mg-fv-meta' },
            h('span', { class: 'mg-fv-name' }, shownName),
            h('span', { class: 'mg-fv-sub' }, pinnedSet.has(c.id) ? 'Pinned' : activeFolder.name),
          ),
          rmBtn,
        );
      })
    : [
        h(
          'div',
          { class: 'mg-fv-empty' },
          `No chats in "${activeFolder.name}" yet. Use any chat\u2019s \u2026 menu or the right info panel to add chats here.`,
        ),
      ];

  folderViewEl.replaceChildren(head, ...bodyNodes);
}

export function moveFolder(folderId: string, dir: number): void {
  const i = state.folders.findIndex((f) => f.id === folderId);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= state.folders.length) return;
  const [item] = state.folders.splice(i, 1);
  state.folders.splice(j, 0, item);
  saveFolders();
  renderFolderBar();
  hooks.refreshDrawer();
}

export function toggleChatInFolder(
  folderId: string,
  infoOrId: string | FolderChat | Partial<RowInfo>,
): void {
  const f = state.folders.find((x) => x.id === folderId);
  const id = typeof infoOrId === 'string' ? infoOrId : infoOrId?.id;
  if (!f || !id) return;
  const idx = f.chats.findIndex((c) => c.id === id);
  if (idx >= 0) {
    f.chats.splice(idx, 1);
  } else {
    const info = typeof infoOrId === 'object' ? infoOrId : { id };
    f.chats.push({
      id,
      href: info.href || `/messages/t/${id}/`,
      name: info.name || 'Chat',
      img: info.img || '',
    });
  }
  f.chatIds = f.chats.map((c) => c.id);
  saveFolders();
  renderFolderBar();
  renderFolderView();
  hooks.mountInfoPanelActions();
  hooks.refreshDrawer();
}

export function openFolderAssignModal(info: RowInfo | null | undefined): void {
  if (!info?.id) return;
  const shownName = displayNameOf(info.id, info.name);

  const buildBody = () => {
    const list = state.folders.length
      ? h(
          'div',
          { class: 'mg-check-list' },
          state.folders.map((f) => {
            const cb = h('input', { type: 'checkbox', class: 'mg-switch' });
            cb.checked = f.chats.some((c) => c.id === info.id);
            cb.addEventListener('change', () => toggleChatInFolder(f.id, info));
            return h(
              'label',
              { class: 'mg-check-item' },
              h(
                'span',
                { class: 'mg-check-left' },
                h('span', { class: 'mg-folder-dot', style: { background: f.color } }),
                h('span', {}, f.name),
              ),
              cb,
            );
          }),
        )
      : h(
          'small',
          { style: { color: 'var(--mg-text-muted)' } },
          'No folders yet — create your first one below:',
        );

    const newInput = h('input', {
      class: 'mg-input',
      type: 'text',
      placeholder: 'New folder name (e.g. School, Work)…',
      maxlength: '32',
    });
    const createAndAssign = () => {
      const name = newInput.value.trim();
      if (!name) return;
      const chatEntry: FolderChat = {
        id: info.id,
        href: info.href || `/messages/t/${info.id}/`,
        name: info.name || 'Chat',
        img: info.img || '',
      };
      state.folders.push({
        id: 'f_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
        name,
        color: FOLDER_COLORS[state.folders.length % FOLDER_COLORS.length],
        chatIds: [info.id],
        chats: [chatEntry],
      });
      saveFolders();
      renderFolderBar();
      renderFolderView();
      hooks.mountInfoPanelActions();
      hooks.refreshDrawer();
      toast(`Added to "${name}"`);
      openFolderAssignModal(info);
    };
    newInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        createAndAssign();
      }
    });

    return [
      h('small', { style: { color: 'var(--mg-text-muted)' } }, `Assign "${shownName}" to folders:`),
      list,
      h(
        'div',
        { class: 'mg-btn-row' },
        newInput,
        h('button', { class: 'mg-btn mg-btn-primary mg-btn-sm', type: 'button', onClick: createAndAssign }, '+ Add'),
      ),
    ];
  };

  openModal('Chat Folders', buildBody());
}

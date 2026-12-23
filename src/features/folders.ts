import { FOLDER_COLORS, THREAD_LINK_SEL } from '@/const';
import { hooks } from '@/state/hooks';
import { saveFolders, state } from '@/state/store';
import type { FolderChat, RowInfo } from '@/typings';
import { confirmModal, openModal } from '@/ui/modal';
import {
  displayNameOf,
  findVisibleGrid,
  getCommunityScope,
  onMessages,
  parseThreadId,
} from '@/utils/messengerDom';
import { h, isVisible, svgIcon, toast } from '@/utils/dom';

let folderBarEl: HTMLElement | null = null;
let folderViewEl: HTMLElement | null = null;
let dragFolderChatIdx = -1;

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

export function moveFolderChat(folderId: string, fromIdx: number, toIdx: number): void {
  const f = state.folders.find((x) => x.id === folderId);
  if (!f) return;
  if (fromIdx < 0 || fromIdx >= f.chats.length || toIdx < 0 || toIdx >= f.chats.length) return;
  if (fromIdx === toIdx) return;
  const [item] = f.chats.splice(fromIdx, 1);
  f.chats.splice(toIdx, 0, item);
  f.chatIds = f.chats.map((c) => c.id);
  saveFolders();
  renderFolderView();
  hooks.refreshDrawer();
}

export function renderFolderView(): void {
  // Don't rebuild DOM mid-drag if background sync/applyAll fires
  if (dragFolderChatIdx >= 0) return;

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
  const chats = activeFolder.chats;

  const head = h(
    'div',
    { class: 'mg-fv-head' },
    h(
      'span',
      { class: 'mg-fv-head-left' },
      h('span', { class: 'mg-folder-dot', style: { background: activeFolder.color } }),
      h('span', {}, `${activeFolder.name} (${chats.length})`),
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

  const clearDropClasses = () => {
    folderViewEl
      ?.querySelectorAll('.mg-fv-drop-top, .mg-fv-drop-bot, .mg-fv-dragging')
      .forEach((n) => n.classList.remove('mg-fv-drop-top', 'mg-fv-drop-bot', 'mg-fv-dragging'));
  };

  const bodyNodes = chats.length
    ? chats.map((c, idx) => {
        const shownName = displayNameOf(c.id, c.name);
        const initial = (shownName || '?').trim().charAt(0).toUpperCase();
        const makePh = () => h('span', { class: 'mg-fv-av mg-fv-ph' }, initial);
        let av: HTMLElement;
        if (c.img) {
          av = h('img', { class: 'mg-fv-av', src: c.img, alt: '', draggable: 'false' });
          av.addEventListener('error', () => av.replaceWith(makePh()));
        } else {
          av = makePh();
        }

        const upBtn =
          idx > 0
            ? h(
                'button',
                {
                  class: 'mg-fv-rm',
                  type: 'button',
                  title: 'Move up',
                  onClick: (e: MouseEvent) => {
                    e.preventDefault();
                    e.stopPropagation();
                    moveFolderChat(activeFolder.id, idx, idx - 1);
                  },
                },
                svgIcon('up', 14),
              )
            : null;

        const downBtn =
          idx < chats.length - 1
            ? h(
                'button',
                {
                  class: 'mg-fv-rm',
                  type: 'button',
                  title: 'Move down',
                  onClick: (e: MouseEvent) => {
                    e.preventDefault();
                    e.stopPropagation();
                    moveFolderChat(activeFolder.id, idx, idx + 1);
                  },
                },
                svgIcon('down', 14),
              )
            : null;

        const rmBtn = h(
          'button',
          {
            class: 'mg-fv-rm',
            type: 'button',
            title: `Remove from ${activeFolder.name}`,
            onClick: (e: MouseEvent) => {
              e.preventDefault();
              e.stopPropagation();
              confirmModal({
                title: `Remove from "${activeFolder.name}"?`,
                message: `Remove "${shownName}" from the "${activeFolder.name}" folder? Your Messenger chat itself won't be affected.`,
                confirmLabel: 'Remove',
                onConfirm: () => toggleChatInFolder(activeFolder.id, c),
              });
            },
          },
          svgIcon('close', 14),
        );

        const rowEl = h(
          'a',
          {
            class: `mg-fv-row${currentThreadId === c.id ? ' mg-fv-current' : ''}`,
            href: c.href,
            draggable: chats.length > 1 ? 'true' : 'false',
            onDragStart: (e: DragEvent) => {
              if (chats.length < 2) {
                e.preventDefault();
                return;
              }
              dragFolderChatIdx = idx;
              rowEl.classList.add('mg-fv-dragging');
              if (e.dataTransfer) {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', String(idx));
              }
            },
            onDragOver: (e: DragEvent) => {
              if (dragFolderChatIdx < 0 || dragFolderChatIdx === idx) return;
              e.preventDefault();
              if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
              const r = rowEl.getBoundingClientRect();
              const before = e.clientY < r.top + r.height / 2;
              rowEl.classList.toggle('mg-fv-drop-top', before);
              rowEl.classList.toggle('mg-fv-drop-bot', !before);
            },
            onDragLeave: () => {
              rowEl.classList.remove('mg-fv-drop-top', 'mg-fv-drop-bot');
            },
            onDrop: (e: DragEvent) => {
              e.preventDefault();
              const fromIdx = dragFolderChatIdx;
              const r = rowEl.getBoundingClientRect();
              const before = e.clientY < r.top + r.height / 2;
              dragFolderChatIdx = -1;
              clearDropClasses();
              if (fromIdx < 0 || fromIdx === idx) return;
              let targetIdx = before ? idx : idx + 1;
              if (fromIdx < targetIdx) targetIdx -= 1;
              moveFolderChat(activeFolder.id, fromIdx, targetIdx);
            },
            onDragEnd: () => {
              dragFolderChatIdx = -1;
              clearDropClasses();
            },
            onClick: (e: MouseEvent) => {
              if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
              e.preventDefault();
              // Only click a live React <a> inside the currently visible inbox grid (never hidden subview/community links!)
              const visGrid = findVisibleGrid(sidebar);
              const liveLink = visGrid
                ? [...visGrid.querySelectorAll<HTMLElement>(THREAD_LINK_SEL)].find(
                    (a) => isVisible(a) && parseThreadId(a.getAttribute('href')) === c.id,
                  )
                : null;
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
          h('div', { class: 'mg-fv-actions' }, upBtn, downBtn, rmBtn),
        );
        return rowEl;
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

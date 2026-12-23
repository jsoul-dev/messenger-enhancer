import { hooks } from '@/state/hooks';
import { saveNotes, state } from '@/state/store';
import { confirmModal } from '@/ui/modal';
import { h, isVisible, svgIcon, toast } from '@/utils/dom';
import {
  displayNameOf,
  getActiveThreadMeta,
  onMessages,
  parseThreadId,
} from '@/utils/messengerDom';
import { openAliasModal } from './aliases';
import { openFolderAssignModal } from './folders';
import { togglePin } from './pins';

let chatNoteBtn: HTMLButtonElement | null = null;
let chatUnsendBtn: HTMLButtonElement | null = null;
let notePopover: HTMLElement | null = null;
let noteOpenThreadId: string | null = null;
let noteSaveTimer = 0;
let infoActionsEl: HTMLElement | null = null;

export function closeNotePopover(): void {
  if (notePopover) notePopover.hidden = true;
  noteOpenThreadId = null;
}

export function isNotePopoverOpen(): boolean {
  return Boolean(notePopover && !notePopover.hidden);
}

export function getNotePopoverEl(): HTMLElement | null {
  return notePopover;
}

export function openNotePopover(forceToggle = true): void {
  const meta = getActiveThreadMeta();
  if (!meta) {
    toast('Open a conversation first to view notes');
    return;
  }
  if (forceToggle && notePopover && !notePopover.hidden && noteOpenThreadId === meta.id) {
    closeNotePopover();
    return;
  }
  if (!notePopover) {
    notePopover = h('div', { class: 'mg-note-popover', hidden: true });
    document.body.append(notePopover);
  }

  noteOpenThreadId = meta.id;
  const existing = state.notes[meta.id];
  const shownName = displayNameOf(meta.id, meta.name);
  const statusEl = h(
    'span',
    {},
    existing?.updatedAt
      ? `Saved ${new Date(existing.updatedAt).toLocaleString()}`
      : 'Private · Only you see this',
  );

  const ta = h('textarea', {
    class: 'mg-textarea',
    placeholder: `Write private notes for ${shownName}… (links, reminders, details)`,
  });
  ta.value = existing?.text || '';

  const persistNote = () => {
    const val = ta.value;
    if (!val.trim()) {
      delete state.notes[meta.id];
      statusEl.textContent = 'Cleared';
    } else {
      state.notes[meta.id] = {
        text: val,
        name: meta.name,
        href: meta.href,
        updatedAt: Date.now(),
      };
      statusEl.textContent = `Saved ${new Date().toLocaleTimeString()}`;
    }
    saveNotes();
    mountChatNoteButton();
    mountInfoPanelActions();
    hooks.refreshDrawer();
  };

  ta.addEventListener('input', () => {
    statusEl.textContent = 'Saving…';
    window.clearTimeout(noteSaveTimer);
    noteSaveTimer = window.setTimeout(persistNote, 400);
  });
  ta.addEventListener('blur', () => {
    window.clearTimeout(noteSaveTimer);
    persistNote();
  });

  notePopover.replaceChildren(
    h(
      'div',
      { class: 'mg-note-head' },
      h('div', { class: 'mg-note-title' }, svgIcon('note', 15), h('span', {}, `Note · ${shownName}`)),
      h(
        'button',
        { class: 'mg-mini-btn', type: 'button', title: 'Close (Esc)', onClick: closeNotePopover },
        svgIcon('close', 15),
      ),
    ),
    ta,
    h(
      'div',
      { class: 'mg-note-foot' },
      statusEl,
      h(
        'div',
        { style: { display: 'inline-flex', gap: '4px' } },
        h(
          'button',
          {
            class: 'mg-btn mg-btn-sm',
            type: 'button',
            onClick: async () => {
              if (!ta.value) return;
              try {
                await navigator.clipboard.writeText(ta.value);
                toast('Copied note');
              } catch {
                /* ignore */
              }
            },
          },
          'Copy',
        ),
        h(
          'button',
          {
            class: 'mg-btn mg-btn-sm',
            type: 'button',
            onClick: () => {
              if (!ta.value.trim()) return;
              confirmModal({
                title: 'Clear Private Note?',
                message: `Permanently clear your private note for "${shownName}"? This cannot be undone.`,
                confirmLabel: 'Clear Note',
                onConfirm: () => {
                  ta.value = '';
                  persistNote();
                  toast('Note cleared');
                },
              });
            },
          },
          'Clear',
        ),
      ),
    ),
  );

  // Anchor cleanly right below the chat header on the right
  const hdr = document.querySelector('[data-mg="chat-header"]');
  if (hdr && isVisible(hdr)) {
    const r = hdr.getBoundingClientRect();
    notePopover.style.top = `${Math.round(r.bottom + 8)}px`;
    notePopover.style.left = `${Math.max(12, Math.round(r.right - 318))}px`;
  } else {
    notePopover.style.top = '120px';
    notePopover.style.left = `${Math.max(12, window.innerWidth - 340)}px`;
  }

  notePopover.hidden = false;
  setTimeout(() => ta.focus(), 20);
}

export function mountChatNoteButton(): void {
  if (!onMessages() || !state.settings.enabled) return;
  const hdr = document.querySelector('[data-mg="chat-header"]');
  if (!hdr) return;

  const infoBtn = hdr.querySelector<HTMLElement>(
    '[role="button"][aria-label="Conversation information"], [role="button"][aria-label="Chat Information"]',
  );
  if (!infoBtn) return;

  // Locate the horizontal flex row holding Voice / Video / Info (or Info alone on self-chat / Community!)
  const voiceBtn = hdr.querySelector('[role="button"][aria-label="Start a voice call"]');
  let btnRow = infoBtn.parentElement;
  if (voiceBtn) {
    while (btnRow && btnRow !== hdr && !btnRow.contains(voiceBtn)) btnRow = btnRow.parentElement;
  } else {
    while (btnRow && btnRow !== hdr && btnRow.tagName === 'SPAN') btnRow = btnRow.parentElement;
  }
  if (!btnRow || btnRow.querySelector('h3')) return;

  btnRow.dataset.mg = 'chat-hdr-actions';
  if (
    btnRow.parentElement &&
    btnRow.parentElement !== hdr &&
    btnRow.parentElement.children.length === 1
  ) {
    btnRow.parentElement.dataset.mg = 'chat-hdr-actions-wrap';
  }

  if (!chatNoteBtn) {
    chatNoteBtn = h(
      'button',
      {
        class: 'mg-chat-note-btn',
        type: 'button',
        title: 'Private chat note (Alt+N)',
        'aria-label': 'Private chat note',
        onClick: (e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          openNotePopover(true);
        },
      },
      svgIcon('note', 19),
    );
  }

  if (!chatUnsendBtn) {
    chatUnsendBtn = h(
      'button',
      {
        class: 'mg-chat-unsend-btn',
        type: 'button',
        title: 'Select multiple messages to unsend (Alt+X)',
        'aria-label': 'Select multiple messages to unsend',
        onClick: (e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          hooks.toggleBulkSelectMode();
        },
      },
      svgIcon('trash', 18),
    );
  }

  const curId = parseThreadId(location.pathname);
  const hasNote = Boolean(curId && state.notes[curId]?.text?.trim());
  chatNoteBtn.classList.toggle('mg-has-note', hasNote);
  chatNoteBtn.title = hasNote ? 'View / edit private note (Alt+N)' : 'Add private note (Alt+N)';
  chatUnsendBtn.classList.toggle('mg-on', hooks.isBulkSelectMode());

  if (!btnRow.contains(chatUnsendBtn)) {
    btnRow.insertBefore(chatUnsendBtn, btnRow.firstChild);
  }
  if (!btnRow.contains(chatNoteBtn)) {
    btnRow.insertBefore(chatNoteBtn, btnRow.firstChild);
  }
}

// Blended quick action row inside the right info panel (matches Profile / Mute / Search)
export function mountInfoPanelActions(): void {
  if (!onMessages() || !state.settings.enabled) return;
  const infoCard = document.querySelector('[data-mg="info-card"]');
  if (!infoCard || !isVisible(infoCard)) return;
  const meta = getActiveThreadMeta();
  if (!meta?.id) return;

  const searchBtn = infoCard.querySelector<HTMLElement>(
    '[role="button"][aria-label="Search"], [role="button"][aria-label="Mute notifications"], a[aria-label="Profile"]',
  );
  if (!searchBtn) return;

  let actionBar = searchBtn.parentElement;
  while (
    actionBar &&
    actionBar !== infoCard &&
    actionBar.parentElement &&
    actionBar.parentElement !== infoCard
  ) {
    const parent = actionBar.parentElement;
    if (parent.querySelector('h3') || parent.getBoundingClientRect().height > 150) break;
    actionBar = parent;
  }
  if (!actionBar || !actionBar.parentElement || actionBar.querySelector('h3')) return;

  if (!infoActionsEl) {
    infoActionsEl = h('div', { class: 'mg-info-actions' });
  }
  if (
    infoActionsEl.parentElement !== actionBar.parentElement ||
    infoActionsEl.previousElementSibling !== actionBar
  ) {
    actionBar.parentElement.insertBefore(infoActionsEl, actionBar.nextSibling);
  }

  const scope = meta.scope || 'inbox';
  const isPinned = state.pins.some((p) => p.id === meta.id && (p.scope || 'inbox') === scope);
  const folderCount = state.folders.filter((f) => f.chats.some((c) => c.id === meta.id)).length;
  const hasAlias = Boolean(state.aliases[meta.id]?.alias);
  const hasNote = Boolean(state.notes[meta.id]?.text?.trim());

  const makeAct = (iconName: string, label: string, active: boolean, onClick: () => void) =>
    h(
      'button',
      {
        type: 'button',
        class: `mg-info-act${active ? ' mg-ia-on' : ''}`,
        onClick: (e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          onClick();
        },
      },
      h('span', { class: 'mg-info-act-circle' }, svgIcon(iconName, 17)),
      h('span', { class: 'mg-info-act-label' }, label),
    );

  const btns = [
    makeAct(isPinned ? 'pinFilled' : 'pin', isPinned ? 'Pinned' : 'Pin', isPinned, () => {
      togglePin(meta);
      mountInfoPanelActions();
    }),
    scope === 'inbox' || scope.startsWith('c:')
      ? makeAct('folder', folderCount ? `Folder (${folderCount})` : 'Folder', folderCount > 0, () => {
          openFolderAssignModal(meta);
        })
      : null,
    makeAct('edit', 'Rename', hasAlias, () => {
      openAliasModal(meta);
    }),
    makeAct('note', 'Note', hasNote, () => {
      openNotePopover(true);
    }),
    makeAct('trash', 'Unsend', hooks.isBulkSelectMode(), () => {
      hooks.toggleBulkSelectMode();
    }),
  ].filter(Boolean) as HTMLElement[];

  infoActionsEl.replaceChildren(...btns);
}

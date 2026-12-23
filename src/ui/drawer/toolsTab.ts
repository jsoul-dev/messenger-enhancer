import { FOLDER_COLORS, MD_STYLES, UNICODE_FONT_DEFS } from '@/const';
import { openAliasModal, setChatAlias } from '@/features/aliases';
import {
  moveFolder,
  openFolderAssignModal,
  renderFolderBar,
  renderFolderView,
} from '@/features/folders';
import { closeFormatBar } from '@/features/formatter';
import { mountChatNoteButton, openNotePopover } from '@/features/notes';
import { insertTextIntoComposer, mountComposerSnippetButton } from '@/features/snippets';
import { saveFolders, saveNotes, saveSettings, saveSnippets, state } from '@/state/store';
import type { ToolsSubtab } from '@/typings';
import { confirmModal } from '@/ui/modal';
import { h, svgIcon, toast } from '@/utils/dom';
import { applyUnicodeFont, getActiveAutoFormatSummary } from '@/utils/markdown';
import { displayNameOf, getActiveComposerTextbox, getActiveThreadMeta } from '@/utils/messengerDom';
import { makeToggleRow } from './helpers';

export function renderToolsTab(
  drawerBody: HTMLElement,
  activeToolsSubtab: ToolsSubtab,
  setToolsSubtab: (subtab: ToolsSubtab) => void,
  rerender: () => void,
  closeDrawer: () => void,
): void {
  const subtabDefs: [ToolsSubtab, string][] = [
    ['folders', 'Folders'],
    ['notes', 'Notes'],
    ['aliases', 'Aliases'],
    ['snippets', 'Snippets'],
    ['format', 'Format'],
  ];

  const subtabs = h(
    'div',
    { class: 'mg-subtabs' },
    subtabDefs.map(([id, label]) =>
      h(
        'button',
        {
          type: 'button',
          class: activeToolsSubtab === id ? 'mg-sub-on' : '',
          onClick: () => {
            setToolsSubtab(id);
            rerender();
          },
        },
        label,
      ),
    ),
  );
  drawerBody.append(subtabs);

  const activeMeta = getActiveThreadMeta();

  if (activeToolsSubtab === 'folders') {
    let pickedColor: string = FOLDER_COLORS[state.folders.length % FOLDER_COLORS.length];
    const nameInput = h('input', {
      class: 'mg-input',
      type: 'text',
      placeholder: 'Folder name (e.g. School, Work, Friends)…',
      maxlength: '32',
    });
    const colorDots = h(
      'div',
      { class: 'mg-color-dots' },
      FOLDER_COLORS.map((c) =>
        h('button', {
          type: 'button',
          class: `mg-cdot${c === pickedColor ? ' mg-cdot-on' : ''}`,
          style: { background: c },
          onClick: (e: MouseEvent) => {
            pickedColor = c;
            colorDots
              .querySelectorAll('.mg-cdot')
              .forEach((d) => d.classList.remove('mg-cdot-on'));
            (e.currentTarget as HTMLElement).classList.add('mg-cdot-on');
          },
        }),
      ),
    );
    const addFolder = () => {
      const name = nameInput.value.trim();
      if (!name) return;
      state.folders.push({
        id: 'f_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
        name,
        color: pickedColor,
        chatIds: [],
        chats: [],
      });
      saveFolders();
      renderFolderBar();
      rerender();
      toast(`Created folder "${name}"`);
    };
    nameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addFolder();
      }
    });

    const folderItems = state.folders.length
      ? state.folders.map((f, idx) =>
          h(
            'div',
            { class: 'mg-pin-item' },
            h('span', {
              class: 'mg-folder-dot',
              style: { background: f.color, width: '12px', height: '12px' },
            }),
            h(
              'a',
              {
                class: 'mg-pin-item-name',
                href: '#',
                onClick: (e: MouseEvent) => {
                  e.preventDefault();
                  state.activeFolderId = state.activeFolderId === f.id ? '' : f.id;
                  renderFolderBar();
                  renderFolderView();
                  closeDrawer();
                },
              },
              `${f.name} (${f.chats.length})`,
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
                      onClick: () => moveFolder(f.id, -1),
                    },
                    svgIcon('up', 14),
                  )
                : null,
              idx < state.folders.length - 1
                ? h(
                    'button',
                    {
                      class: 'mg-mini-btn',
                      type: 'button',
                      title: 'Move down',
                      onClick: () => moveFolder(f.id, 1),
                    },
                    svgIcon('down', 14),
                  )
                : null,
              h(
                'button',
                {
                  class: 'mg-mini-btn',
                  type: 'button',
                  title: 'Delete folder',
                  onClick: () => {
                    const cnt = f.chats.length;
                    confirmModal({
                      title: `Delete folder "${f.name}"?`,
                      message: cnt
                        ? `This will permanently delete "${f.name}" and its ${cnt} assigned chat${cnt === 1 ? '' : 's'} (your Messenger chats themselves won't be affected).`
                        : `This will permanently delete the empty folder "${f.name}".`,
                      confirmLabel: 'Delete Folder',
                      onConfirm: () => {
                        state.folders = state.folders.filter((x) => x.id !== f.id);
                        if (state.activeFolderId === f.id) state.activeFolderId = '';
                        saveFolders();
                        renderFolderBar();
                        renderFolderView();
                        rerender();
                        toast(`Deleted folder "${f.name}"`);
                      },
                    });
                  },
                },
                svgIcon('trash', 14),
              ),
            ),
          ),
        )
      : [
          h(
            'small',
            { style: { color: 'var(--mg-text-muted)' } },
            'No folders yet. Create one below or use "Add to folder…" from any chat\u2019s \u2026 menu.',
          ),
        ];

    drawerBody.append(
      ...[
        h(
          'div',
          { class: 'mg-section' },
          h('p', { class: 'mg-section-title' }, 'Create Folder'),
          nameInput,
          h(
            'div',
            { class: 'mg-row' },
            colorDots,
            h(
              'button',
              { class: 'mg-btn mg-btn-primary mg-btn-sm', type: 'button', onClick: addFolder },
              '+ Create',
            ),
          ),
        ),
        activeMeta
          ? h(
              'div',
              { class: 'mg-section' },
              h(
                'button',
                {
                  class: 'mg-btn',
                  type: 'button',
                  onClick: () => {
                    closeDrawer();
                    openFolderAssignModal(activeMeta);
                  },
                },
                `Assign "${displayNameOf(activeMeta.id, activeMeta.name)}" to Folders…`,
              ),
            )
          : null,
        h(
          'div',
          { class: 'mg-section' },
          h('p', { class: 'mg-section-title' }, `Your Folders (${state.folders.length})`),
          ...folderItems,
        ),
      ].filter((n): n is HTMLDivElement => n !== null),
    );
  } else if (activeToolsSubtab === 'notes') {
    const noteEntries = Object.entries(state.notes).sort(
      (a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0),
    );
    const listNodes = noteEntries.length
      ? noteEntries.map(([id, n]) =>
          h(
            'div',
            {
              class: 'mg-pin-item',
              style: { flexDirection: 'column', alignItems: 'stretch', gap: '4px' },
            },
            h(
              'div',
              { class: 'mg-row' },
              h(
                'a',
                {
                  class: 'mg-pin-item-name',
                  href: n.href || `/messages/t/${id}/`,
                  onClick: (e: MouseEvent) => {
                    e.preventDefault();
                    closeDrawer();
                    location.assign(n.href || `/messages/t/${id}/`);
                  },
                },
                displayNameOf(id, n.name),
              ),
              h(
                'button',
                {
                  class: 'mg-mini-btn',
                  type: 'button',
                  title: 'Delete note',
                  onClick: () => {
                    const chatLabel = displayNameOf(id, n.name);
                    confirmModal({
                      title: 'Delete Private Note?',
                      message: `Permanently delete your private note for "${chatLabel}"? This cannot be undone.`,
                      confirmLabel: 'Delete Note',
                      onConfirm: () => {
                        delete state.notes[id];
                        saveNotes();
                        mountChatNoteButton();
                        rerender();
                        toast('Note deleted');
                      },
                    });
                  },
                },
                svgIcon('trash', 14),
              ),
            ),
            h(
              'small',
              {
                style: {
                  color: 'var(--mg-text-muted)',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                },
              },
              n.text.length > 140 ? `${n.text.slice(0, 140)}…` : n.text,
            ),
          ),
        )
      : [
          h(
            'small',
            { style: { color: 'var(--mg-text-muted)' } },
            'No saved notes yet. Click the note icon in any chat header or press Alt+N.',
          ),
        ];

    drawerBody.append(
      ...[
        activeMeta
          ? h(
              'div',
              { class: 'mg-section' },
              h(
                'button',
                {
                  class: 'mg-btn mg-btn-primary',
                  type: 'button',
                  onClick: () => {
                    closeDrawer();
                    openNotePopover(false);
                  },
                },
                `Open Note for "${displayNameOf(activeMeta.id, activeMeta.name)}" (Alt+N)`,
              ),
            )
          : null,
        h(
          'div',
          { class: 'mg-section' },
          h('p', { class: 'mg-section-title' }, `Saved Private Notes (${noteEntries.length})`),
          ...listNodes,
        ),
      ].filter((n): n is HTMLDivElement => n !== null),
    );
  } else if (activeToolsSubtab === 'aliases') {
    const aliasEntries = Object.entries(state.aliases);
    const listNodes = aliasEntries.length
      ? aliasEntries.map(([id, a]) =>
          h(
            'div',
            { class: 'mg-pin-item' },
            h(
              'div',
              { style: { flex: '1', minWidth: '0' } },
              h(
                'a',
                {
                  class: 'mg-pin-item-name',
                  href: a.href || `/messages/t/${id}/`,
                  style: { display: 'block' },
                  onClick: (e: MouseEvent) => {
                    e.preventDefault();
                    closeDrawer();
                    location.assign(a.href || `/messages/t/${id}/`);
                  },
                },
                a.alias,
              ),
              a.orig
                ? h(
                    'small',
                    { style: { color: 'var(--mg-text-muted)', fontSize: '11px' } },
                    `Original: ${a.orig}`,
                  )
                : null,
            ),
            h(
              'div',
              { class: 'mg-pin-actions' },
              h(
                'button',
                {
                  class: 'mg-mini-btn',
                  type: 'button',
                  title: 'Edit alias',
                  onClick: () => {
                    closeDrawer();
                    openAliasModal({ id, name: a.orig, href: a.href });
                  },
                },
                svgIcon('edit', 14),
              ),
              h(
                'button',
                {
                  class: 'mg-mini-btn',
                  type: 'button',
                  title: 'Restore original name',
                  onClick: () => {
                    confirmModal({
                      title: 'Remove Local Alias?',
                      message: `Remove local alias "${a.alias}"${a.orig ? ` and restore "${a.orig}"` : ''}?`,
                      confirmLabel: 'Remove Alias',
                      onConfirm: () => setChatAlias({ id }, ''),
                    });
                  },
                },
                svgIcon('trash', 14),
              ),
            ),
          ),
        )
      : [
          h(
            'small',
            { style: { color: 'var(--mg-text-muted)' } },
            'No local aliases yet. Use "Rename locally…" from any chat\u2019s \u2026 menu.',
          ),
        ];

    drawerBody.append(
      ...[
        activeMeta
          ? h(
              'div',
              { class: 'mg-section' },
              h(
                'button',
                {
                  class: 'mg-btn mg-btn-primary',
                  type: 'button',
                  onClick: () => {
                    closeDrawer();
                    openAliasModal(activeMeta);
                  },
                },
                `Rename "${displayNameOf(activeMeta.id, activeMeta.name)}" Locally…`,
              ),
            )
          : null,
        h(
          'div',
          { class: 'mg-section' },
          h('p', { class: 'mg-section-title' }, `Local Chat Aliases (${aliasEntries.length})`),
          ...listNodes,
        ),
      ].filter((n): n is HTMLDivElement => n !== null),
    );
  } else if (activeToolsSubtab === 'snippets') {
    const trigInput = h('input', {
      class: 'mg-input',
      type: 'text',
      placeholder: 'Shortcut (e.g. !email, !gcash, !addr)',
    });
    const bodyInput = h('textarea', {
      class: 'mg-textarea',
      style: { minHeight: '72px' },
      placeholder: 'Full reply text to insert…',
    });
    const saveNewSnippet = () => {
      let trig = trigInput.value.trim().toLowerCase().replace(/\s+/g, '');
      const body = bodyInput.value;
      if (trig.startsWith('/')) trig = '!' + trig.slice(1);
      else if (trig && !trig.startsWith('!')) trig = '!' + trig;
      if (!trig || trig.length < 2 || !body.trim()) {
        toast('Enter both a !shortcut and reply text');
        return;
      }
      const existing = state.snippets.find((s) => s.trigger === trig);
      if (existing) {
        if (existing.text === body) {
          toast(`No changes to ${trig}`);
          return;
        }
        confirmModal({
          title: `Overwrite snippet "${trig}"?`,
          message: `A snippet with trigger "${trig}" already exists. Replace its reply text with the new content?`,
          confirmLabel: 'Overwrite',
          onConfirm: () => {
            existing.text = body;
            saveSnippets();
            rerender();
            toast(`Updated snippet ${trig}`);
          },
        });
        return;
      }
      state.snippets.push({ id: 'sn_' + Date.now().toString(36), trigger: trig, text: body });
      saveSnippets();
      rerender();
      toast(`Saved snippet ${trig}`);
    };

    const snList = state.snippets.length
      ? state.snippets.map((sn) =>
          h(
            'div',
            {
              class: 'mg-pin-item',
              style: { flexDirection: 'column', alignItems: 'stretch', gap: '4px' },
            },
            h(
              'div',
              { class: 'mg-row' },
              h('span', { class: 'mg-snippet-trig' }, sn.trigger),
              h(
                'div',
                { class: 'mg-pin-actions' },
                h(
                  'button',
                  {
                    class: 'mg-mini-btn',
                    type: 'button',
                    title: 'Insert into active chat',
                    onClick: () => {
                      const tb = getActiveComposerTextbox();
                      if (!tb) return toast('Open a chat first');
                      closeDrawer();
                      void insertTextIntoComposer(tb, sn.text);
                    },
                  },
                  svgIcon('bolt', 14),
                ),
                h(
                  'button',
                  {
                    class: 'mg-mini-btn',
                    type: 'button',
                    title: 'Edit',
                    onClick: () => {
                      trigInput.value = sn.trigger;
                      bodyInput.value = sn.text;
                      bodyInput.focus();
                    },
                  },
                  svgIcon('edit', 14),
                ),
                h(
                  'button',
                  {
                    class: 'mg-mini-btn',
                    type: 'button',
                    title: 'Delete snippet',
                    onClick: () => {
                      confirmModal({
                        title: `Delete snippet "${sn.trigger}"?`,
                        message: `Permanently delete the quick reply snippet "${sn.trigger}"? This cannot be undone.`,
                        confirmLabel: 'Delete Snippet',
                        onConfirm: () => {
                          state.snippets = state.snippets.filter((x) => x.id !== sn.id);
                          saveSnippets();
                          rerender();
                          toast(`Deleted ${sn.trigger}`);
                        },
                      });
                    },
                  },
                  svgIcon('trash', 14),
                ),
              ),
            ),
            h(
              'small',
              {
                style: {
                  color: 'var(--mg-text-muted)',
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                },
              },
              sn.text,
            ),
          ),
        )
      : [
          h(
            'small',
            { style: { color: 'var(--mg-text-muted)' } },
            'No snippets yet. Type !shortcut in any chatbox or click the ⚡ button to expand.',
          ),
        ];

    drawerBody.append(
      h(
        'div',
        { class: 'mg-section' },
        h('p', { class: 'mg-section-title' }, 'Add / Update Snippet'),
        trigInput,
        bodyInput,
        h('button', { class: 'mg-btn mg-btn-primary', type: 'button', onClick: saveNewSnippet }, 'Save Snippet'),
      ),
      h(
        'div',
        { class: 'mg-section' },
        h('p', { class: 'mg-section-title' }, `Quick Reply Snippets (${state.snippets.length})`),
        h(
          'small',
          { style: { color: 'var(--mg-text-muted)' } },
          'Type ! in the message box + Tab/Enter, or press Alt+S / click ⚡.',
        ),
        ...snList,
      ),
    );
  } else if (activeToolsSubtab === 'format') {
    const mdGrid = h(
      'div',
      { class: 'mg-fmt-grid' },
      MD_STYLES.map((st) =>
        h(
          'button',
          {
            type: 'button',
            class: `mg-fmt-chip${state.settings.autoFormatMd === st.id ? ' mg-fc-on' : ''}`,
            onClick: () => {
              state.settings.autoFormatMd = state.settings.autoFormatMd === st.id ? '' : st.id;
              saveSettings();
              mountComposerSnippetButton();
              rerender();
              toast(`Auto-Format: ${getActiveAutoFormatSummary()}`);
            },
          },
          h('span', { class: st.cls }, st.label),
          h('small', {}, st.example),
        ),
      ),
    );

    const fontGrid = h(
      'div',
      { class: 'mg-fmt-grid' },
      UNICODE_FONT_DEFS.map((f) =>
        h(
          'button',
          {
            type: 'button',
            class: `mg-fmt-chip${state.settings.autoFormatFont === f.id ? ' mg-fc-on' : ''}`,
            onClick: () => {
              state.settings.autoFormatFont = state.settings.autoFormatFont === f.id ? '' : f.id;
              saveSettings();
              mountComposerSnippetButton();
              rerender();
              toast(`Auto-Format: ${getActiveAutoFormatSummary()}`);
            },
          },
          h('span', {}, applyUnicodeFont(f.label, f.id)),
        ),
      ),
    );

    drawerBody.append(
      h(
        'div',
        { class: 'mg-section' },
        h('p', { class: 'mg-section-title' }, 'Composer Formatting'),
        makeToggleRow(
          'Highlight Format Toolbar',
          'Shows Markdown & Font bar when highlighting text in the chatbox',
          state.settings.showSelectionToolbar,
          (v) => {
            state.settings.showSelectionToolbar = v;
            saveSettings();
            if (!v) closeFormatBar();
          },
        ),
        makeToggleRow(
          'Auto-Format on Send',
          state.settings.autoFormatEnabled
            ? `Active: ${getActiveAutoFormatSummary()}`
            : 'Select up to 1 Markdown + 1 Unicode Font below to combine',
          state.settings.autoFormatEnabled,
          (v) => {
            state.settings.autoFormatEnabled = v;
            saveSettings();
            mountComposerSnippetButton();
            rerender();
            toast(v ? `Auto-Format ON (${getActiveAutoFormatSummary()})` : 'Auto-Format OFF');
          },
        ),
      ),
      h(
        'div',
        { class: 'mg-section' },
        h('p', { class: 'mg-section-title' }, 'Messenger Markdown (Pick up to 1 · Web / Desktop)'),
        h(
          'small',
          { style: { color: 'var(--mg-text-muted)' } },
          'Official 5 formats (*bold*, _italic_, ~strike~, `mono`, ```code```). Click active item again to deselect.',
        ),
        mdGrid,
      ),
      h(
        'div',
        { class: 'mg-section' },
        h('p', { class: 'mg-section-title' }, 'Unicode Text Fonts (Pick up to 1 · Web + Mobile)'),
        h(
          'small',
          { style: { color: 'var(--mg-text-muted)' } },
          'Can be combined with 1 Markdown format above. URLs are preserved automatically.',
        ),
        fontGrid,
      ),
    );
  }
}

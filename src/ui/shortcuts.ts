import { GM_registerMenuCommand } from '$';
import {
  exitBulkSelectMode,
  isBulkRunning,
  isBulkSelectMode,
  toggleBulkSelectMode,
} from '@/features/bulkUnsend';
import {
  closeFormatBar,
  closeFormatPopover,
  getComposerPlainText,
  isAutoFormatSending,
  isFormatBarOpen,
  isFormatPopoverOpen,
  toggleFormatPopover,
  triggerAutoFormatAndSend,
} from '@/features/formatter';
import { closeNotePopover, isNotePopoverOpen, openNotePopover } from '@/features/notes';
import { pinActiveThread } from '@/features/pins';
import { handleSnippetKeydown, openSnippetPicker } from '@/features/snippets';
import { state } from '@/state/store';
import { cycleListMode, toggleSetting } from '@/ui/controls';
import { closeDrawer, isDrawerOpen, openDrawer, toggleDrawer } from '@/ui/drawer';
import { closeModal, isModalOpen } from '@/ui/modal';
import { applyCombinedAutoFormat, isBareSlashCommand } from '@/utils/markdown';
import { hasNativeComposerPopup, onMessages } from '@/utils/messengerDom';

export function initShortcutsAndMenu(): void {
  window.addEventListener(
    'keydown',
    (e) => {
      // Handle Slash-Snippet keyboard navigation BEFORE Facebook's Enter-to-send sees it!
      if (handleSnippetKeydown(e)) return;

      // Auto-Format on Enter inside Messenger's composer (when snippet popup isn't open)
      if (
        e.key === 'Enter' &&
        !e.shiftKey &&
        !e.altKey &&
        !e.ctrlKey &&
        !e.metaKey &&
        onMessages() &&
        state.settings.enabled &&
        state.settings.autoFormatEnabled &&
        !isAutoFormatSending()
      ) {
        const tb = (e.target as Element | null)?.closest<HTMLElement>(
          '[role="textbox"][contenteditable="true"]',
        );
        if (tb && tb.closest('[role="main"]') && !hasNativeComposerPopup(tb)) {
          const raw = getComposerPlainText(tb);
          if (
            raw.trim() &&
            !isBareSlashCommand(raw) &&
            applyCombinedAutoFormat(raw, true) !== raw
          ) {
            e.preventDefault();
            e.stopPropagation();
            closeFormatBar();
            closeFormatPopover();
            void triggerAutoFormatAndSend(tb);
            return;
          }
        }
      }

      if (e.key === 'Escape' && e.isTrusted) {
        if (isFormatPopoverOpen()) {
          closeFormatPopover();
          return;
        }
        if (isFormatBarOpen()) {
          closeFormatBar();
          return;
        }
        if (isModalOpen()) {
          closeModal();
          return;
        }
        if (isNotePopoverOpen()) {
          closeNotePopover();
          return;
        }
        if (isBulkSelectMode() && !isBulkRunning()) {
          exitBulkSelectMode();
          return;
        }
        if (isDrawerOpen()) {
          closeDrawer();
          return;
        }
      }

      if (!e.altKey || e.ctrlKey || e.metaKey || e.repeat || !onMessages()) return;
      const map: Record<string, () => void> = {
        KeyP: () => pinActiveThread(),
        KeyC: () => cycleListMode(),
        KeyT: () => toggleSetting('collapseTabs', 'Filter tabs collapsed', 'Filter tabs shown'),
        KeyI: () => toggleSetting('hideInfo', 'Info panel hidden', 'Info panel shown'),
        KeyH: () => toggleSetting('zenMode', 'Zen Mode enabled', 'Facebook navbar restored'),
        KeyB: () => toggleSetting('privacyBlur', 'Privacy blur enabled', 'Privacy blur off'),
        KeyN: () => openNotePopover(true),
        KeyS: () => openSnippetPicker(),
        KeyF: () => toggleFormatPopover('composer'),
        KeyX: () => toggleBulkSelectMode(),
        KeyG: () => toggleDrawer(),
      };
      const fn = map[e.code];
      if (!fn) return;
      e.preventDefault();
      e.stopPropagation();
      fn();
    },
    true,
  );

  if (typeof GM_registerMenuCommand === 'function') {
    GM_registerMenuCommand('Open Messenger Enhancer Settings', openDrawer);
    GM_registerMenuCommand('Cycle Chat Sidebar (Full / Avatars / Hidden)', cycleListMode);
    GM_registerMenuCommand('Toggle Collapse Filter Tabs', () =>
      toggleSetting('collapseTabs', 'Filter tabs collapsed', 'Filter tabs shown'),
    );
    GM_registerMenuCommand('Toggle Zen Mode (Hide Top Navbar)', () =>
      toggleSetting('zenMode', 'Zen Mode enabled', 'Facebook navbar restored'),
    );
    GM_registerMenuCommand('Toggle Privacy Blur', () =>
      toggleSetting('privacyBlur', 'Privacy blur enabled', 'Privacy blur off'),
    );
    GM_registerMenuCommand('Toggle Bulk Unsend Select Mode', toggleBulkSelectMode);
  }
}

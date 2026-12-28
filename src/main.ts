import { GM_addValueChangeListener } from '$';
import { STORAGE_KEYS } from '@/const';
import { applyActiveChatAliases } from '@/features/aliases';
import {
  exitBulkSelectMode,
  initBulkUnsendListeners,
  isBulkSelectMode,
  positionBulkBar,
  syncBulkSelectionClasses,
  toggleBulkSelectMode,
} from '@/features/bulkUnsend';
import { syncChatThemeOverride } from '@/features/chatThemeOverride';
import {
  initComposerPopoverFix,
  tryFixNativeComposerPopover,
} from '@/features/composerPopover';
import { initContextMenuTracking, tryEnhanceRowContextMenu } from '@/features/contextMenu';
import {
  initFavoriteGifs,
  refreshActiveGifDialog,
  tryEnhanceGifDialog,
} from '@/features/favoriteGifs';
import { renderFolderBar, renderFolderView } from '@/features/folders';
import {
  closeFormatBar,
  closeFormatPopover,
  initFormatterListeners,
  toggleFormatPopover,
} from '@/features/formatter';
import {
  refreshMessageToolbars,
  tryCleanupMessageToolbar,
  tryEnhanceMessageToolbar,
} from '@/features/messageActions';
import { closeNotePopover, mountChatNoteButton, mountInfoPanelActions } from '@/features/notes';
import { syncPinsAndRows } from '@/features/pins';
import {
  initSidebarScrollTracker,
  isPreloading,
  maybePreloadPins,
  resetPreloadDone,
} from '@/features/preload';
import { closeSnippetPopup, mountComposerSnippetButton } from '@/features/snippets';
import { applyThemeTokens } from '@/features/theme';
import { hooks } from '@/state/hooks';
import {
  normalizeAliases,
  normalizeFavoriteGifs,
  normalizeFolders,
  normalizeNotes,
  normalizePins,
  normalizeSettings,
  normalizeSnippets,
  state,
} from '@/state/store';
import { injectStyles } from '@/styles';
import {
  bindListScrollWatcher,
  ensureFloatingControls,
  mountSidebarHeaderControls,
  mountTopbarTrigger,
} from '@/ui/controls';
import { closeDrawer, openDrawer, openDrawerToTab, refreshDrawer } from '@/ui/drawer';
import { closeModal } from '@/ui/modal';
import { initShortcutsAndMenu } from '@/ui/shortcuts';
import { scheduleCloudPush } from '@/utils/cloudSync';
import {
  isDarkMode,
  isMessengerMediaPath,
  isMessengerPath,
  onMessages,
  tagLayout,
} from '@/utils/messengerDom';

function applyAll(): void {
  applyThemeTokens();
  if (!document.body) return;
  if (!onMessages()) {
    closeDrawer();
    closeNotePopover();
    closeSnippetPopup();
    closeFormatBar();
    closeFormatPopover();
    exitBulkSelectMode();
    closeModal();
    ensureFloatingControls();
    return;
  }
  if (isMessengerMediaPath()) {
    mountTopbarTrigger();
    ensureFloatingControls();
    return;
  }
  tagLayout();
  syncChatThemeOverride();
  renderFolderBar();
  syncPinsAndRows();
  applyActiveChatAliases();
  mountTopbarTrigger();
  mountSidebarHeaderControls();
  mountChatNoteButton();
  mountInfoPanelActions();
  mountComposerSnippetButton();
  refreshMessageToolbars();
  ensureFloatingControls();
  if (isBulkSelectMode()) {
    syncBulkSelectionClasses();
    positionBulkBar();
  }
  void maybePreloadPins();
}

let fullTimer = 0;
function scheduleFull(delay = 140): void {
  window.clearTimeout(fullTimer);
  fullTimer = window.setTimeout(applyAll, delay);
}

let lightTimer = 0;
function scheduleLight(): void {
  if (lightTimer) return;
  lightTimer = window.setTimeout(() => {
    lightTimer = 0;
    if (onMessages() && state.settings.enabled) {
      syncPinsAndRows();
      mountSidebarHeaderControls();
    }
  }, 200);
}

// Wire cross-module hooks cleanly (no circular runtime dependencies)
hooks.applyAll = applyAll;
hooks.refreshDrawer = refreshDrawer;
hooks.openDrawer = openDrawer;
hooks.openDrawerToTab = openDrawerToTab;
hooks.scheduleCloudPush = scheduleCloudPush;
hooks.bindListScrollWatcher = bindListScrollWatcher;
hooks.renderFolderView = renderFolderView;
hooks.mountInfoPanelActions = mountInfoPanelActions;
hooks.mountChatNoteButton = mountChatNoteButton;
hooks.mountComposerSnippetButton = mountComposerSnippetButton;
hooks.toggleBulkSelectMode = toggleBulkSelectMode;
hooks.isBulkSelectMode = isBulkSelectMode;
hooks.toggleFormatPopover = toggleFormatPopover;
hooks.closeFormatPopover = closeFormatPopover;
hooks.preloadPins = (opts) => {
  void maybePreloadPins(opts);
};
hooks.isPreloadingPins = isPreloading;

// Listen for Violentmonkey cross-tab / cloud sync updates
if (typeof GM_addValueChangeListener === 'function') {
  GM_addValueChangeListener(STORAGE_KEYS.settings, (_k, _old, val, remote) => {
    if (!remote) return;
    state.settings = normalizeSettings(val);
    applyAll();
    refreshDrawer();
  });
  GM_addValueChangeListener(STORAGE_KEYS.pins, (_k, _old, val, remote) => {
    if (!remote) return;
    state.pins = normalizePins(val);
    syncPinsAndRows();
    refreshDrawer();
  });
  GM_addValueChangeListener(STORAGE_KEYS.folders, (_k, _old, val, remote) => {
    if (!remote) return;
    state.folders = normalizeFolders(val);
    renderFolderBar();
    syncPinsAndRows();
    refreshDrawer();
  });
  GM_addValueChangeListener(STORAGE_KEYS.notes, (_k, _old, val, remote) => {
    if (!remote) return;
    state.notes = normalizeNotes(val);
    mountChatNoteButton();
    refreshDrawer();
  });
  GM_addValueChangeListener(STORAGE_KEYS.aliases, (_k, _old, val, remote) => {
    if (!remote) return;
    state.aliases = normalizeAliases(val);
    syncPinsAndRows();
    applyActiveChatAliases();
    refreshDrawer();
  });
  GM_addValueChangeListener(STORAGE_KEYS.snippets, (_k, _old, val, remote) => {
    if (!remote) return;
    state.snippets = normalizeSnippets(val);
    refreshDrawer();
  });
  GM_addValueChangeListener(STORAGE_KEYS.favoriteGifs, (_k, _old, val, remote) => {
    if (!remote) return;
    state.favoriteGifs = normalizeFavoriteGifs(val);
    refreshActiveGifDialog();
    refreshMessageToolbars();
  });
}

// Initialize listeners & bootstrap
initSidebarScrollTracker();
initComposerPopoverFix();
initFormatterListeners();
initBulkUnsendListeners();
initContextMenuTracking();
initFavoriteGifs();
initShortcutsAndMenu();

injectStyles();
applyAll();

// Watch for SPA navigation, theme mode toggles (dark <-> light), and lazy-loaded chat rows
let lastPath = location.pathname;
let lastDark = isDarkMode();

// Watch root class changes only (dark <-> light mode) — zero subtree overhead
new MutationObserver(() => {
  const darkNow = isDarkMode();
  if (darkNow !== lastDark) {
    lastDark = darkNow;
    applyThemeTokens();
  }
}).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

let logThemeTimer = 0;
function scheduleLogThemeSync(): void {
  if (logThemeTimer || state.settings.chatThemeOverride === 'off') return;
  logThemeTimer = window.setTimeout(() => {
    logThemeTimer = 0;
    syncChatThemeOverride();
  }, 60);
}

// Watch DOM child additions for SPA navigation, context menus, and lazy-loaded chat rows
let syncMainGuard = false;
const syncMainBeforePaint = () => {
  if (syncMainGuard || !onMessages() || isMessengerMediaPath() || !state.settings.enabled) return;
  syncMainGuard = true;
  try {
    if (isMessengerMediaPath()) {
    mountTopbarTrigger();
    ensureFloatingControls();
    return;
  }
  tagLayout();
    syncChatThemeOverride();
    applyActiveChatAliases();
    mountChatNoteButton();
    mountInfoPanelActions();
    mountComposerSnippetButton();
  } finally {
    syncMainGuard = false;
  }
};

const observer = new MutationObserver((mutations) => {
  if (syncMainGuard) return;

  if (location.pathname !== lastPath) {
    const wasOnMessages = isMessengerPath(lastPath);
    lastPath = location.pathname;
    if (isMessengerMediaPath()) {
      applyThemeTokens();
      mountTopbarTrigger();
      ensureFloatingControls();
      return;
    }
    closeNotePopover();
    closeSnippetPopup();
    closeFormatBar();
    closeFormatPopover();
    if (isBulkSelectMode()) exitBulkSelectMode();
    if (!wasOnMessages && onMessages()) {
      resetPreloadDone();
    }
    // Tag newly swapped chat/info cards synchronously before first paint to prevent width jump
    syncMainBeforePaint();
    scheduleFull(140);
    return;
  }
  if (!onMessages() || !state.settings.enabled) return;

  let needMainSync = false;
  let needLightSync = false;

  for (const m of mutations) {
    if (m.removedNodes.length && m.target.nodeType === 1) {
      const targetEl = m.target as Element;
      if (targetEl.closest?.('[role="log"]')) {
        tryCleanupMessageToolbar(targetEl);
      }
    }
    for (const node of m.addedNodes) {
      if (node.nodeType !== 1) continue;
      const el = node as Element;
      tryEnhanceRowContextMenu(el);
      tryFixNativeComposerPopover(el);
      tryEnhanceGifDialog(el);
      if (el.closest?.('[role="log"]')) {
        tryEnhanceMessageToolbar(el);
        if (state.settings.chatThemeOverride !== 'off') scheduleLogThemeSync();
        if (isBulkSelectMode()) syncBulkSelectionClasses();
        continue;
      }

      if (
        !needMainSync &&
        el.closest?.('[role="main"]') &&
        (el.matches?.('[role="main"], [role="region"]') ||
          el.querySelector?.(
            '[role="log"], h3, h2, [aria-label="Conversation information"], [aria-label="Chat Information"], [role="button"][aria-label="Search"], [role="textbox"]',
          ))
      ) {
        needMainSync = true;
      }

      if (
        !needLightSync &&
        (el.matches?.(
          '[role="row"], [role="navigation"], [role="main"], [role="tablist"], [role="feed"], article',
        ) ||
          el.querySelector?.(
            '[role="row"], [role="navigation"], [role="tablist"], [role="feed"]',
          ))
      ) {
        needLightSync = true;
      }
    }
  }

  if (needMainSync) syncMainBeforePaint();
  if (needLightSync) scheduleLight();
});

observer.observe(document.documentElement, {
  childList: true,
  subtree: true,
});

window.addEventListener('resize', () => scheduleFull(180));
window.addEventListener('popstate', () => scheduleFull(120));
window.setInterval(() => {
  if (!document.hidden && onMessages()) applyAll();
}, 2500);

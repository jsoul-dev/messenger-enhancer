import { THREAD_LINK_SEL } from '@/const';
import { hooks } from '@/state/hooks';
import { state } from '@/state/store';
import type { PinItem } from '@/typings';
import { isVisible, sleep, toast } from '@/utils/dom';
import {
  getCommunityScope,
  getSidebarRows,
  isOnAllChatsTab,
  onMessages,
  parseThreadId,
} from '@/utils/messengerDom';
import { syncPinsAndRows } from './pins';

let lastSidebarScrollInput = 0;
let preloadDone = false;
let preloading = false;
let preloadAbort = false;
let preloadKeepScroll = false;
let preloadScrollTopOnStop = false;

export function isPreloading(): boolean {
  return preloading;
}

export function resetPreloadDone(): void {
  preloadDone = false;
}

export function pausePreload(keepScroll = false): boolean {
  lastSidebarScrollInput = Date.now();
  if (!preloading) return false;
  preloadAbort = true;
  if (keepScroll) preloadKeepScroll = true;
  return true;
}

export function initSidebarScrollTracker(): void {
  for (const ev of ['wheel', 'touchstart', 'pointerdown'] as const) {
    window.addEventListener(
      ev,
      (e) => {
        if ((e.target as Element | null)?.closest?.('[data-mg="sidebar"]')) {
          lastSidebarScrollInput = Date.now();
        }
      },
      { capture: true, passive: true },
    );
  }
}

function getLoadedInboxPinStats(sidebar: Element, inboxPins: PinItem[]) {
  const rows = getSidebarRows(sidebar);
  const loadedIds = new Set(
    rows.map((r) => parseThreadId(r.querySelector(THREAD_LINK_SEL)?.getAttribute('href'))),
  );
  const found = inboxPins.filter((p) => loadedIds.has(p.id)).length;
  return {
    rowsCount: rows.length,
    found,
    total: inboxPins.length,
    allLoaded: found === inboxPins.length,
  };
}

// Scroll the chat list to the bottom and wait until Facebook actually appends new rows
async function waitForNextPage(
  sidebar: Element,
  sc: HTMLElement,
  beforeCount: number,
  started: number,
  manual: boolean,
): Promise<'loaded' | 'empty' | 'aborted'> {
  const nudgeBottom = () => {
    if (!sc.isConnected) return;
    if (sc.scrollTop >= sc.scrollHeight - sc.clientHeight - 4 && sc.scrollTop > 40) {
      sc.scrollTop = Math.max(0, sc.scrollHeight - sc.clientHeight - 80);
    }
    sc.scrollTop = sc.scrollHeight;
    sc.dispatchEvent(new Event('scroll', { bubbles: false }));
    const sentinel = sidebar.querySelector('[role="status"]');
    if (sentinel && isVisible(sentinel)) {
      try {
        sentinel.scrollIntoView({ block: 'end' });
      } catch {
        /* ignore */
      }
    }
  };

  nudgeBottom();
  const deadline = Date.now() + 3200;
  let renudged = false;
  while (Date.now() < deadline) {
    await sleep(160);
    if (preloadAbort || !onMessages() || !sc.isConnected) return 'aborted';
    if (!manual && lastSidebarScrollInput > started) return 'aborted';
    if (getSidebarRows(sidebar).length > beforeCount) {
      await sleep(220);
      return 'loaded';
    }
    if (!renudged && Date.now() > deadline - 1600) {
      renudged = true;
      nudgeBottom();
    }
  }
  return getSidebarRows(sidebar).length > beforeCount ? 'loaded' : 'empty';
}

export async function maybePreloadPins(
  opts: { manual?: boolean; untilAll?: boolean } = {},
): Promise<void> {
  const manual = Boolean(opts.manual);
  const untilAll =
    opts.untilAll != null ? Boolean(opts.untilAll) : Boolean(state.settings.preloadUntilAll);

  if (preloading) {
    if (manual) {
      preloadAbort = true;
      preloadScrollTopOnStop = true;
      toast('Stopping preload…');
    }
    return;
  }
  if (!state.settings.enabled || !state.pins.length || !onMessages()) return;
  if (!manual && (preloadDone || !state.settings.preloadPins)) return;

  const sidebar = document.querySelector('[data-mg="sidebar"]');
  if (!sidebar || getCommunityScope(sidebar) !== 'inbox' || !isOnAllChatsTab(sidebar)) return;
  const inboxPins = state.pins.filter((p) => (p.scope || 'inbox') === 'inbox');
  if (!inboxPins.length) return;

  const initial = getLoadedInboxPinStats(sidebar, inboxPins);
  if (!initial.rowsCount) return;
  if (initial.allLoaded) {
    preloadDone = true;
    if (manual) toast('All pinned chats are already loaded');
    return;
  }

  const sc = sidebar.querySelector<HTMLElement>('[data-mg-scroll="list"]');
  if (!sc || sc.clientHeight < 180) return;

  if (!manual && (sc.scrollTop > 60 || Date.now() - lastSidebarScrollInput < 1200)) return;

  const maxPages = untilAll
    ? 100
    : Math.min(25, Math.max(1, Math.round(Number(state.settings.preloadPages) || 5)));
  preloading = true;
  preloadAbort = false;
  preloadKeepScroll = false;
  preloadScrollTopOnStop = false;
  preloadDone = true;
  syncPinsAndRows();
  hooks.refreshDrawer();

  const started = Date.now();
  const startTop = sc.scrollTop;
  let emptyStreak = 0;

  toast(
    untilAll
      ? `Preloading pinned chats (${initial.found}/${initial.total} found)…`
      : `Scanning up to ${maxPages} pages (${initial.found}/${initial.total} pinned found)…`,
  );

  try {
    for (let page = 1; page <= maxPages; page++) {
      const before = getSidebarRows(sidebar).length;
      const result = await waitForNextPage(sidebar, sc, before, started, manual);
      if (result === 'aborted') break;

      syncPinsAndRows();
      const stats = getLoadedInboxPinStats(sidebar, inboxPins);
      if (stats.allLoaded) break;

      if (result === 'empty') {
        emptyStreak++;
        const hasLoader = Boolean(sidebar.querySelector('[role="status"]'));
        if (emptyStreak >= (hasLoader ? 3 : 2)) break;
      } else {
        emptyStreak = 0;
        toast(`Found ${stats.found}/${stats.total} pinned chats (page ${page})…`);
      }
    }
  } finally {
    if (sc.isConnected) {
      if (preloadScrollTopOnStop) {
        sc.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (!preloadKeepScroll && (manual || lastSidebarScrollInput <= started)) {
        sc.scrollTop = startTop;
      }
    }
    const wasAborted = preloadAbort || (!manual && lastSidebarScrollInput > started);
    preloading = false;
    preloadAbort = false;
    preloadKeepScroll = false;
    preloadScrollTopOnStop = false;
    syncPinsAndRows();
    hooks.refreshDrawer();

    const finalStats = getLoadedInboxPinStats(sidebar, inboxPins);
    if (finalStats.allLoaded) {
      toast(`All ${finalStats.total} pinned chats loaded!`);
    } else if (wasAborted) {
      toast(`Preload paused (${finalStats.found}/${finalStats.total} pinned chats loaded)`);
    } else {
      toast(`Loaded ${finalStats.found}/${finalStats.total} pinned chats`);
    }
  }
}

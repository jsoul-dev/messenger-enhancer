import { COMM_CHANNEL_RE, COMM_ROOT_RE, THREAD_LINK_SEL, THREAD_RE } from '@/const';
import { hooks } from '@/state/hooks';
import { state } from '@/state/store';
import type { RowInfo } from '@/typings';
import { isVisible } from '@/utils/dom';

export const isMessengerMediaPath = (pathname = location.pathname): boolean =>
  pathname.startsWith('/messenger_media');
export const isMessengerPath = (pathname = location.pathname): boolean =>
  pathname.startsWith('/messages') || isMessengerMediaPath(pathname);
export const onMessages = (): boolean => isMessengerPath(location.pathname);
export const isDarkMode = (): boolean => document.documentElement.classList.contains('__fb-dark-mode');

export function parseThreadId(href: string | null | undefined): string | null {
  if (!href) return null;
  const s = String(href);
  const commChan = s.match(COMM_CHANNEL_RE);
  if (commChan) return commChan[2];
  const regular = s.match(THREAD_RE);
  if (regular) return regular[1];
  const commRoot = s.match(COMM_ROOT_RE);
  if (commRoot) return `c:${commRoot[1]}`;
  return null;
}

const NON_INBOX_PATH_RE =
  /^\/messages\/(?:requests|archived|filtered|restricted|spam|marketplace)(?:\/|$)/i;
const SUBVIEW_GRID_LABELS = new Set(['Requests', 'Archived chats', 'Restricted accounts', 'Spam']);

export function findVisibleGrid(sidebar: Element | null): HTMLElement | null {
  if (!sidebar) return null;
  const grids = [...sidebar.querySelectorAll<HTMLElement>('[role="grid"]')];
  return grids.find(isVisible) || null;
}

export function findVisibleTablist(sidebar: Element | null): HTMLElement | null {
  if (!sidebar) return null;
  const lists = [...sidebar.querySelectorAll<HTMLElement>('[role="tablist"]')];
  return lists.find(isVisible) || null;
}

export function findVisibleBackBtn(sidebar: Element | null): HTMLElement | null {
  if (!sidebar) return null;
  const btns = [...sidebar.querySelectorAll<HTMLElement>('[role="button"][aria-label="Back"]')];
  return btns.find(isVisible) || null;
}

export function getCommunityScope(sidebar: Element | null): string {
  if (NON_INBOX_PATH_RE.test(location.pathname)) return 'subview';

  // Check visible grid label first (Message requests & Archived chats keep the active thread URL!)
  const visGrid = findVisibleGrid(sidebar);
  const gridLabel = visGrid?.getAttribute('aria-label') || '';
  if (SUBVIEW_GRID_LABELS.has(gridLabel)) return 'subview';

  // Community route (/messages/c/<id> or /messages/c/<id>/t/<threadId>)
  const pathMatch = location.pathname.match(COMM_ROOT_RE);
  if (pathMatch) {
    if (
      !sidebar ||
      findVisibleBackBtn(sidebar) ||
      isVisible(sidebar.querySelector('section[role="feed"]'))
    ) {
      return `c:${pathMatch[1]}`;
    }
  }

  // Any other sidebar sub-view with a visible Back arrow (e.g. Message requests, Archived chats, Restricted)
  if (sidebar && findVisibleBackBtn(sidebar)) {
    if (isVisible(sidebar.querySelector('section[role="feed"]'))) {
      const sample = sidebar.querySelector('a[href*="/messages/c/"]')?.getAttribute('href') || '';
      const m = sample.match(COMM_ROOT_RE);
      if (m) return `c:${m[1]}`;
    }
    return 'subview';
  }

  return 'inbox';
}

export function findSidebar(): HTMLElement | null {
  // Primary: exact ARIA landmark observed on facebook.com/messages
  const exact = document.querySelector<HTMLElement>(
    '[role="navigation"][aria-label="Thread list"]',
  );
  if (exact && exact.isConnected) return exact;
  // Locale-safe fallback: [role="navigation"] containing a chat [role="grid"]
  const navs = document.querySelectorAll<HTMLElement>('[role="navigation"]');
  for (const nav of navs) {
    if (nav.closest('[role="banner"]') || nav.closest('[role="main"]')) continue;
    if (nav.querySelector('[role="grid"]') || nav.querySelector(THREAD_LINK_SEL)) {
      return nav;
    }
  }
  return null;
}

export function tagLayout(): { sidebar?: HTMLElement | null; main?: HTMLElement | null } {
  if (!onMessages()) return {};

  // 1. Sidebar & internal sibling sections (Header, Search, Tabs, List Panel)
  const sidebar = findSidebar();
  if (sidebar) {
    if (sidebar.dataset.mg !== 'sidebar') {
      document
        .querySelectorAll('[data-mg="sidebar"]')
        .forEach((el) => el.removeAttribute('data-mg'));
      sidebar.dataset.mg = 'sidebar';
    }

    const visTablist =
      findVisibleTablist(sidebar) ||
      sidebar.querySelector<HTMLElement>('[data-mg="sb-tabs"] [role="tablist"]');
    const visBack = findVisibleBackBtn(sidebar);
    const visGrid = findVisibleGrid(sidebar);
    const tabpanel =
      [...sidebar.querySelectorAll<HTMLElement>('[role="tabpanel"]')].find(isVisible) ||
      visGrid?.parentElement ||
      null;

    // Clear stale subview header tag when returning to Inbox, and stale Inbox tags when entering a subview
    if (visBack) {
      sidebar
        .querySelectorAll('[data-mg="sb-header"], [data-mg="sb-tabs"], [data-mg="sb-search"]')
        .forEach((el) => el.removeAttribute('data-mg'));
    } else {
      sidebar
        .querySelectorAll('[data-mg="sb-comm-header"]')
        .forEach((el) => el.removeAttribute('data-mg'));
    }

    if (visBack) {
      // Sub-view sidebar (Community / Message requests / Archived chats)
      let subHdr: HTMLElement | null = visBack.closest('header');
      if (!subHdr) {
        subHdr = visBack.parentElement;
        while (
          subHdr &&
          subHdr.parentElement &&
          subHdr.parentElement !== sidebar &&
          subHdr.getBoundingClientRect().height < 110
        ) {
          if (subHdr.querySelector('h1, h2')) break;
          subHdr = subHdr.parentElement;
        }
      }
      if (subHdr && sidebar.contains(subHdr)) {
        subHdr.dataset.mg = 'sb-comm-header';
        for (let w = subHdr.parentElement; w && w !== sidebar; w = w.parentElement) {
          if (!w.dataset.mg) w.dataset.mg = 'sb-fluid';
        }
      }
    } else if (tabpanel) {
      // Standard Messenger inbox layout (guard against Facebook's duplicate hidden [role="tablist"])
      let stack: HTMLElement | null = tabpanel.parentElement;
      while (stack && stack !== sidebar) {
        if ((visTablist && stack.contains(visTablist)) || stack.querySelector('input[type="search"]'))
          break;
        stack = stack.parentElement;
      }
      if (stack && sidebar.contains(stack)) {
        for (let w: HTMLElement | null = stack; w && w !== sidebar; w = w.parentElement) {
          w.dataset.mg = w.dataset.mg || 'sb-fluid';
        }
        for (const child of stack.children) {
          const el = child as HTMLElement;
          if (
            el.querySelector('h1') ||
            el.querySelector('a[href="/messages/t/"], a[href="/messages/new/"]')
          ) {
            el.dataset.mg = 'sb-header';
          } else if (el.querySelector('input[type="search"], [role="combobox"]')) {
            el.dataset.mg = 'sb-search';
          } else if (visTablist && (el === visTablist || el.contains(visTablist))) {
            el.dataset.mg = 'sb-tabs';
          } else if (el.contains(tabpanel) || el === tabpanel) {
            el.dataset.mg = 'sb-list-panel';
          }
        }
      }
    }

    // Mark grid wrappers fluid + find scrollable chat list viewport
    const grid = visGrid;
    if (grid) {
      for (let el: HTMLElement | null = grid; el && el !== sidebar; el = el.parentElement) {
        if (!el.dataset.mg) el.dataset.mg = 'sb-fluid';
      }
      let scroller: HTMLElement | null = null;
      const candidates = [grid, ...grid.querySelectorAll<HTMLElement>('div, section')];
      for (const el of candidates) {
        if (el.getAttribute('role') === 'row' || el.tagName === 'ARTICLE') break;
        const oy = getComputedStyle(el).overflowY;
        if (oy === 'auto' || oy === 'scroll' || oy === 'overlay') {
          scroller = el;
          break;
        }
      }
      if (!scroller) {
        for (
          let el = grid.parentElement;
          el && el !== sidebar.parentElement;
          el = el.parentElement
        ) {
          const oy = getComputedStyle(el).overflowY;
          if (oy === 'auto' || oy === 'scroll' || oy === 'overlay') {
            scroller = el;
            break;
          }
        }
      }
      if (scroller) {
        scroller.dataset.mgScroll = 'list';
        hooks.bindListScrollWatcher(scroller);
      }
    }
  }

  // 2. Center Conversation Card, Right Info Panel Card, Chat Header, Composer & Message Log Scroller
  const main = document.querySelector<HTMLElement>('[role="main"]');
  if (main) {
    const log = main.querySelector<HTMLElement>('[role="log"]');
    const composer =
      main.querySelector<HTMLElement>('[role="region"][aria-label="Thread composer"]') ||
      main
        .querySelector<HTMLElement>('[role="textbox"][contenteditable="true"]')
        ?.closest<HTMLElement>('[role="region"]') ||
      null;

    const anchor = log || composer;
    if (anchor) {
      let chatCard: HTMLElement | null = null;
      let infoCard: HTMLElement | null = null;
      for (
        let el: HTMLElement | null = anchor.parentElement;
        el && el !== main;
        el = el.parentElement
      ) {
        const parent: HTMLElement | null = el.parentElement;
        if (!parent || parent === main) break;
        const visibleSibs = ([...parent.children] as HTMLElement[]).filter((c) => {
          if (c === el) return false;
          if (c.dataset.mg === 'info-card') return true;
          const r = c.getBoundingClientRect();
          return r.width >= 200 && r.height >= 300;
        });
        if (visibleSibs.length === 1) {
          const sib = visibleSibs[0];
          if (
            sib.dataset.mg === 'info-card' ||
            sib.getBoundingClientRect().left > el.getBoundingClientRect().left
          ) {
            chatCard = el;
            infoCard = sib;
            break;
          }
        }
        if (
          el.querySelector(
            '[aria-label="Conversation information"], [aria-label="Chat Information"], [aria-label="Start a voice call"]',
          ) &&
          el.contains(anchor)
        ) {
          chatCard = el;
        }
      }

      if (chatCard) {
        chatCard.dataset.mg = 'chat-card';
        const infoToggle = chatCard.querySelector<HTMLElement>(
          '[role="button"][aria-label="Conversation information"], [role="button"][aria-label="Chat Information"]',
        );
        if (infoToggle) {
          let hdr = infoToggle.parentElement;
          while (
            hdr &&
            hdr.parentElement &&
            hdr.parentElement !== chatCard &&
            hdr.getBoundingClientRect().height < 110
          ) {
            if (hdr.querySelector('h3, h2, img')) break;
            hdr = hdr.parentElement;
          }
          if (hdr && hdr.getBoundingClientRect().height < 110) {
            hdr.dataset.mg = 'chat-header';
            for (let p = hdr.parentElement; p && p !== chatCard; p = p.parentElement) {
              if (p.children.length === 2) {
                const sib = ([...p.children] as HTMLElement[]).find((c) => !c.contains(hdr!));
                if (
                  sib &&
                  !sib.querySelector('[role="log"], [role="textbox"]') &&
                  sib.getBoundingClientRect().height > 20 &&
                  sib.getBoundingClientRect().height < 120
                ) {
                  sib.dataset.mg = 'pinned-banner';
                }
                break;
              }
            }
          }
        }
      }
      if (infoCard) {
        infoCard.dataset.mg = 'info-card';
        for (const el of [infoCard, ...infoCard.querySelectorAll<HTMLElement>('div')]) {
          const oy = getComputedStyle(el).overflowY;
          if (
            (oy === 'auto' || oy === 'scroll' || oy === 'overlay') &&
            el.scrollHeight > el.clientHeight
          ) {
            el.dataset.mgScroll = 'info';
            break;
          }
        }
      }
    } else {
      // Empty-state card (e.g., "No chats selected" when opening /messages/c/<id>)
      const emptyHeading = main.querySelector('h3');
      if (emptyHeading) {
        let card = emptyHeading.parentElement;
        while (card && card.parentElement && card.parentElement !== main) {
          const r = card.getBoundingClientRect();
          const pr = card.parentElement.getBoundingClientRect();
          if (r.left - pr.left >= 10 && r.width >= 300 && r.height >= 300) break;
          card = card.parentElement;
        }
        if (card && card !== main) card.dataset.mg = 'chat-card';
      }
    }

    // Find ALL message log scrollers (ancestors and inner scroll viewport of [role="log"])
    if (log) {
      const logScrollers = new Set<HTMLElement>();
      for (let el: HTMLElement | null = log; el && el !== main; el = el.parentElement) {
        const oy = getComputedStyle(el).overflowY;
        if (oy === 'auto' || oy === 'scroll' || oy === 'overlay') logScrollers.add(el);
      }
      for (const el of log.querySelectorAll<HTMLElement>('div')) {
        const oy = getComputedStyle(el).overflowY;
        if ((oy === 'auto' || oy === 'scroll' || oy === 'overlay') && el.clientHeight > 180) {
          logScrollers.add(el);
        }
      }
      for (const el of logScrollers) el.dataset.mgScroll = 'chat';
    }

    // 3. Locate below-banner app shell (y ≈ 56px) for gap-free Zen Mode
    const banner = document.querySelector('[role="banner"]');
    if (banner && sidebar) {
      for (let el = sidebar.parentElement; el && el !== document.body; el = el.parentElement) {
        if (el.contains(banner)) break;
        const r = el.getBoundingClientRect();
        if (r.top >= 40 && r.top <= 72 && r.height >= window.innerHeight - 80) {
          el.dataset.mg = 'app-shell';
        }
      }
    }
  }

  return { sidebar, main };
}

export function getSidebarRows(sidebar: Element | null): HTMLElement[] {
  if (!sidebar) return [];
  const visFeed = [...sidebar.querySelectorAll<HTMLElement>('section[role="feed"]')].find(isVisible);
  const visGrid = findVisibleGrid(sidebar);
  const root = visFeed || visGrid || sidebar;
  const sel = visFeed ? '[role="row"], article' : '[role="row"]';
  const seen = new Set<HTMLElement>();
  return [...root.querySelectorAll<HTMLElement>(sel)].filter((row) => {
    if (seen.has(row) || !isVisible(row)) return false;
    // Skip outer article if it wraps an inner [role="row"]
    if (row.tagName === 'ARTICLE' && row.querySelector('[role="row"]')) return false;
    const a = row.querySelector(THREAD_LINK_SEL);
    if (!a || !parseThreadId(a.getAttribute('href'))) return false;
    seen.add(row);
    return true;
  });
}

export function getRowListContainer(rows: HTMLElement[]): HTMLElement | null {
  if (rows.length < 1) return null;
  if (rows.length === 1) return rows[0].parentElement?.parentElement || rows[0].parentElement;
  let lca = rows[0].parentElement;
  for (const r of rows) {
    while (lca && !lca.contains(r)) lca = lca.parentElement;
  }
  return lca;
}

export function getRowWrapper(row: HTMLElement, listContainer: Element): HTMLElement | null {
  let el: HTMLElement | null = row;
  while (el && el.parentElement && el.parentElement !== listContainer) {
    el = el.parentElement;
  }
  return el && el.parentElement === listContainer ? el : null;
}

export function isRealAvatarImg(img: Element | null | undefined): boolean {
  if (!img) return false;
  const src = img.getAttribute('src') || '';
  if (!src.startsWith('http') && !src.startsWith('data:')) return false;
  // Exclude Facebook inline emoji images (e.g. 16x16 ✅ inside group names!)
  if (src.includes('emoji.php') || src.includes('/emoji/')) return false;
  const w = img.getBoundingClientRect().width || Number(img.getAttribute('width')) || 0;
  const h = img.getBoundingClientRect().height || Number(img.getAttribute('height')) || 0;
  if (w > 0 && w <= 22 && h > 0 && h <= 22) return false;
  return true;
}

export function isRealAvatarSvg(sv: Element | null | undefined): boolean {
  if (!sv) return false;
  // Facebook renders masked/active-ring/group avatars as <svg role="img"> containing <image>
  if (sv.querySelector('image')) return true;
  if (sv.getAttribute('role') === 'img') return true;
  const r = sv.getBoundingClientRect();
  const w = r.width || Number(sv.getAttribute('width')) || parseFloat((sv as HTMLElement).style?.width || '') || 0;
  const h = r.height || Number(sv.getAttribute('height')) || parseFloat((sv as HTMLElement).style?.height || '') || 0;
  if (w >= 32 || h >= 32) return true;
  const vb = sv.getAttribute('viewBox');
  if (vb) {
    const parts = vb.trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && (parts[2] >= 32 || parts[3] >= 32)) return true;
  }
  return false;
}

export function hasRealAvatarMedia(el: Element): boolean {
  const tag = el.tagName.toLowerCase();
  if (tag === 'img') return isRealAvatarImg(el);
  if (tag === 'svg') return isRealAvatarSvg(el);
  for (const im of el.querySelectorAll('img')) {
    if (isRealAvatarImg(im)) return true;
  }
  for (const sv of el.querySelectorAll('svg')) {
    if (isRealAvatarSvg(sv)) return true;
  }
  return false;
}

export function textWithEmoji(el: Node): string {
  let out = '';
  const walk = (node: Node) => {
    if (node.nodeType === 3) {
      out += node.nodeValue || '';
    } else if (node.nodeType === 1) {
      const elem = node as Element;
      if (elem.tagName === 'ABBR') return;
      if (elem.tagName === 'IMG') {
        const alt = elem.getAttribute('alt') || '';
        if (alt) out += alt;
        return;
      }
      for (const ch of elem.childNodes) walk(ch);
    }
  };
  walk(el);
  return out.replace(/\s+/g, ' ').trim();
}

export function displayNameOf(id: string | null | undefined, fallback?: string): string {
  return (id && state.aliases[id]?.alias) || fallback || 'Chat';
}

export function findRowTitleSpan(
  a: Element | null,
  scope = 'inbox',
  commTitle = '',
): HTMLElement | null {
  if (!a) return null;
  const candidates = a.querySelectorAll<HTMLElement>('span[dir="auto"]');
  for (const sp of candidates) {
    if (sp.closest('abbr')) continue;
    if (sp.querySelector('span[dir="auto"]')) continue;
    const txt = textWithEmoji(sp);
    if (!txt || /^\d+[smhdw]$/.test(txt) || txt === '·') continue;
    if (scope.startsWith('c:') && commTitle && txt === commTitle) continue;
    return sp;
  }
  return null;
}

export function extractAvatarSrc(container: Element | null | undefined, pickLast = false): string {
  if (!container) return '';
  const srcs: string[] = [];
  for (const im of container.querySelectorAll('img')) {
    if (isRealAvatarImg(im)) {
      const s = im.getAttribute('src') || '';
      if (s) srcs.push(s);
    }
  }
  for (const svImg of container.querySelectorAll('svg image')) {
    const s =
      svImg.getAttribute('href') ||
      svImg.getAttribute('xlink:href') ||
      svImg.getAttributeNS('http://www.w3.org/1999/xlink', 'href') ||
      '';
    if (s.startsWith('http') || s.startsWith('data:')) srcs.push(s);
  }
  if (!srcs.length) return '';
  return pickLast ? srcs[srcs.length - 1] : srcs[0];
}

export function cleanThreadTitle(raw: string): string {
  return String(raw || '')
    .replace(/^Conversation titled\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractRowInfo(row: Element, scope = 'inbox', commTitle = ''): RowInfo | null {
  const a = row.querySelector(THREAD_LINK_SEL);
  if (!a) return null;
  let href = a.getAttribute('href') || '';
  const id = parseThreadId(href);
  if (!id) return null;

  // Preserve full /messages/c/<commId>/t/<threadId> URL for community channels
  if (scope.startsWith('c:') && !COMM_CHANNEL_RE.test(href) && !id.startsWith('c:')) {
    href = `/messages/c/${scope.slice(2)}/t/${id}`;
  }

  const titleSpan = findRowTitleSpan(a, scope, commTitle);
  const name = cleanThreadTitle(titleSpan ? textWithEmoji(titleSpan) : '');
  const img = extractAvatarSrc(a, scope.startsWith('c:'));
  return { id, scope, href, name: name || 'Chat', img, titleSpan };
}

export function isOnAllChatsTab(sidebar: Element | null): boolean {
  if (!sidebar) return true;
  // Works even when the user collapsed [data-mg="sb-tabs"] via our CSS!
  const tablist =
    sidebar.querySelector('[data-mg="sb-tabs"] [role="tablist"]') || findVisibleTablist(sidebar);
  if (tablist) {
    const tabs = [...tablist.querySelectorAll('[role="tab"]')];
    const activeIdx = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
    if (activeIdx >= 0) return activeIdx === 0;
  }
  const visPanel = [...sidebar.querySelectorAll('[role="tabpanel"]')].find(isVisible);
  const label = (visPanel?.getAttribute('aria-label') || '').toLowerCase();
  if (label) return label.includes('all');
  return true;
}

export function getActiveThreadMeta(): RowInfo | null {
  const id = parseThreadId(location.pathname);
  if (!id) return null;
  const sidebar = document.querySelector('[data-mg="sidebar"]');
  const scope = getCommunityScope(sidebar);
  const commTitle =
    scope.startsWith('c:') && sidebar
      ? (sidebar.querySelector('header h1')?.textContent || '').trim()
      : '';
  const match = sidebar
    ? getSidebarRows(sidebar).find(
        (r) => parseThreadId(r.querySelector(THREAD_LINK_SEL)?.getAttribute('href')) === id,
      )
    : null;
  if (match) {
    const info = extractRowInfo(match, scope, commTitle);
    if (info) {
      // Keep full community URL from location.pathname when opening a community channel
      if (COMM_CHANNEL_RE.test(location.pathname) && !COMM_CHANNEL_RE.test(info.href)) {
        info.href = location.pathname;
      }
      return info;
    }
  }
  const hdrEl = document.querySelector('[data-mg="chat-header"]');
  const infoCard = document.querySelector('[data-mg="info-card"]');
  const headingEl =
    hdrEl?.querySelector('h2, h3') ||
    infoCard?.querySelector('h3, h2') ||
    document.querySelector('[role="main"] h3, [role="main"] h2');
  const rawName = headingEl
    ? textWithEmoji(headingEl)
    : document.title
        .replace(/^\(\d+\)\s*/, '')
        .replace(/\s*[|·-]\s*Messenger.*$/i, '');
  const name = cleanThreadTitle(rawName);
  const img = extractAvatarSrc(hdrEl, scope.startsWith('c:')) || extractAvatarSrc(infoCard);
  return { id, scope, href: location.pathname, name: name || 'Chat', img };
}

export function getActiveComposerTextbox(): HTMLElement | null {
  return (
    document.querySelector<HTMLElement>(
      '[role="region"][aria-label="Thread composer"] [role="textbox"][contenteditable="true"]',
    ) || document.querySelector<HTMLElement>('[role="main"] [role="textbox"][contenteditable="true"]')
  );
}

export function findNativeComposerPopup(tb: HTMLElement | null): HTMLElement | null {
  if (!tb) return null;
  const controlsId = tb.getAttribute('aria-controls');
  if (controlsId) {
    const ctrlEl = document.getElementById(controlsId);
    if (ctrlEl && isVisible(ctrlEl)) return ctrlEl;
  }
  const tbRect = tb.getBoundingClientRect();
  for (const pop of document.querySelectorAll<HTMLElement>(
    '[role="listbox"]:not(.mg-snippet-popup)',
  )) {
    if (!isVisible(pop)) continue;
    const pr = pop.getBoundingClientRect();
    if (
      pr.bottom <= tbRect.bottom + 24 &&
      pr.top >= tbRect.top - 420 &&
      pr.left >= tbRect.left - 140 &&
      pr.right <= tbRect.right + 260
    ) {
      return pop;
    }
  }
  return null;
}

export function hasNativeComposerPopup(tb: HTMLElement | null): boolean {
  if (!tb) return false;
  if (tb.getAttribute('aria-expanded') === 'true') return true;
  if (tb.getAttribute('aria-activedescendant')) return true;
  return Boolean(findNativeComposerPopup(tb));
}

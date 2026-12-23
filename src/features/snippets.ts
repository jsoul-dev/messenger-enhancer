import { hooks } from '@/state/hooks';
import { state } from '@/state/store';
import type { SlashContext, SnippetItem } from '@/typings';
import { h, isVisible, sleep, svgIcon, toast } from '@/utils/dom';
import { getActiveAutoFormatSummary } from '@/utils/markdown';
import {
  findNativeComposerPopup,
  getActiveComposerTextbox,
  hasNativeComposerPopup,
  onMessages,
} from '@/utils/messengerDom';

let snippetBtn: HTMLButtonElement | null = null;
let fmtBtn: HTMLButtonElement | null = null;
let snippetPopup: HTMLElement | null = null;
let snippetMatches: SnippetItem[] = [];
let snippetActiveIdx = 0;
let snippetSlashCtx: SlashContext | null = null;

export function getFormatButton(): HTMLButtonElement | null {
  return fmtBtn;
}

export function getSnippetPopupEl(): HTMLElement | null {
  return snippetPopup;
}

export function isSlashPopupActive(): boolean {
  return Boolean(snippetPopup && !snippetPopup.hidden && snippetSlashCtx);
}

export function closeSnippetPopup(): void {
  if (snippetPopup) snippetPopup.hidden = true;
  snippetMatches = [];
  snippetSlashCtx = null;
}

export async function insertTextIntoComposer(
  tb: HTMLElement | null,
  text: string,
  slashCtx: SlashContext | null = null,
): Promise<void> {
  if (!tb || typeof text !== 'string') return;
  tb.focus();

  // 1. If expanding a typed /shortcut, delete those exact characters through Lexical's own beforeinput handler
  if (slashCtx && slashCtx.endOffset > slashCtx.startOffset) {
    const delCount = slashCtx.endOffset - slashCtx.startOffset;
    if (slashCtx.textNode?.isConnected && tb.contains(slashCtx.textNode)) {
      const sel = window.getSelection();
      if (sel) {
        const range = document.createRange();
        const pos = Math.min(slashCtx.endOffset, (slashCtx.textNode.nodeValue || '').length);
        range.setStart(slashCtx.textNode, pos);
        range.setEnd(slashCtx.textNode, pos);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    }
    for (let i = 0; i < delCount; i++) {
      const delEv = new InputEvent('beforeinput', {
        inputType: 'deleteContentBackward',
        bubbles: true,
        cancelable: true,
      });
      tb.dispatchEvent(delEv);
      if (!delEv.defaultPrevented) {
        try {
          document.execCommand('delete', false);
        } catch {
          /* ignore */
        }
      }
    }
    await sleep(16);
  } else {
    const sel = window.getSelection();
    if (sel && (!sel.rangeCount || !tb.contains(sel.anchorNode))) {
      const range = document.createRange();
      range.selectNodeContents(tb);
      range.collapse(false);
      sel.removeAllRanges();
      sel.addRange(range);
    }
  }

  // 2. Insert snippet via ONE Lexical-native paste event (check defaultPrevented so we NEVER double-insert!)
  let handled = false;
  try {
    const dt = new DataTransfer();
    dt.setData('text/plain', text);
    const ev = new ClipboardEvent('paste', {
      clipboardData: dt,
      bubbles: true,
      cancelable: true,
    });
    tb.dispatchEvent(ev);
    handled = ev.defaultPrevented;
  } catch {
    handled = false;
  }

  if (!handled) {
    try {
      document.execCommand('insertText', false, text);
    } catch {
      /* ignore */
    }
  }
}

function renderSnippetPopup(items: SnippetItem[], anchorEl: Element | null, titleLabel?: string): void {
  if (!document.body) return;
  if (!snippetPopup) {
    snippetPopup = h('div', {
      class: 'mg-snippet-popup',
      hidden: true,
      role: 'listbox',
      'aria-label': 'Quick reply snippets',
    });
    document.body.append(snippetPopup);
  }

  snippetMatches = items;
  if (snippetActiveIdx >= items.length) snippetActiveIdx = 0;

  const head = h(
    'div',
    { class: 'mg-snippet-head' },
    h('span', {}, titleLabel || 'Quick Snippets'),
    h(
      'button',
      {
        class: 'mg-btn mg-btn-sm',
        type: 'button',
        onClick: (e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          closeSnippetPopup();
          hooks.openDrawerToTab('tools', 'snippets');
        },
      },
      '+ Manage',
    ),
  );

  const rows = items.length
    ? items.map((sn, idx) =>
        h(
          'button',
          {
            type: 'button',
            class: `mg-snippet-item${idx === snippetActiveIdx ? ' mg-sn-active' : ''}`,
            onMouseDown: (e: MouseEvent) => {
              e.preventDefault();
              const tb = snippetSlashCtx?.tb || getActiveComposerTextbox();
              const ctx = snippetSlashCtx;
              closeSnippetPopup();
              void insertTextIntoComposer(tb, sn.text, ctx);
            },
          },
          h('span', { class: 'mg-snippet-trig' }, sn.trigger),
          h('span', { class: 'mg-snippet-prev' }, sn.text.replace(/\s+/g, ' ')),
        ),
      )
    : [
        h(
          'small',
          { style: { padding: '8px 10px', color: 'var(--mg-text-muted)' } },
          'No snippets yet. Click + Manage to create shortcuts like /email or /gcash.',
        ),
      ];

  snippetPopup.replaceChildren(head, ...rows);

  const ref = anchorEl || document.querySelector('[role="region"][aria-label="Thread composer"]');
  if (ref && isVisible(ref)) {
    const r = ref.getBoundingClientRect();
    const nativePop = snippetSlashCtx ? findNativeComposerPopup(snippetSlashCtx.tb) : null;
    const baseTop = nativePop ? Math.min(r.top, nativePop.getBoundingClientRect().top) : r.top;
    snippetPopup.style.left = `${Math.max(12, Math.min(window.innerWidth - 352, Math.round(r.left)))}px`;
    snippetPopup.style.bottom = `${Math.max(12, Math.round(window.innerHeight - baseTop + 8))}px`;
    snippetPopup.style.top = 'auto';
  }
  snippetPopup.hidden = false;
}

export function openSnippetPicker(): void {
  const tb = getActiveComposerTextbox();
  if (!tb) {
    toast('Open a conversation first to insert snippets');
    return;
  }
  if (snippetPopup && !snippetPopup.hidden && !snippetSlashCtx) {
    closeSnippetPopup();
    return;
  }
  snippetSlashCtx = null;
  snippetActiveIdx = 0;
  const composer = tb.closest('[role="region"]') || tb;
  renderSnippetPopup(state.snippets, composer, 'Quick Snippets (Alt+S)');
}

export function checkComposerSlashTrigger(tb: HTMLElement | null): void {
  if (!tb || !state.snippets.length || !onMessages() || !state.settings.enabled) {
    closeSnippetPopup();
    return;
  }
  const sel = window.getSelection();
  if (
    !sel ||
    !sel.isCollapsed ||
    !sel.anchorNode ||
    sel.anchorNode.nodeType !== 3 ||
    !tb.contains(sel.anchorNode)
  ) {
    closeSnippetPopup();
    return;
  }
  const textBefore = (sel.anchorNode.nodeValue || '').slice(0, sel.anchorOffset);
  const match = textBefore.match(/(?:^|\s)(\/[a-zA-Z0-9_-]*)$/);
  if (!match) {
    closeSnippetPopup();
    return;
  }

  const query = match[1].toLowerCase();
  const nativeOpen = hasNativeComposerPopup(tb);
  // Don't pop over Messenger's native command menu (e.g. /silent) on a bare "/"
  if (query === '/' && nativeOpen) {
    closeSnippetPopup();
    return;
  }

  const matched = state.snippets.filter((s) => s.trigger.startsWith(query));
  if (!matched.length) {
    closeSnippetPopup();
    return;
  }

  const prevQuery =
    snippetSlashCtx && snippetSlashCtx.textNode === sel.anchorNode
      ? (snippetSlashCtx.textNode.nodeValue || '')
          .slice(snippetSlashCtx.startOffset, snippetSlashCtx.endOffset)
          .toLowerCase()
      : '';

  snippetSlashCtx = {
    tb,
    textNode: sel.anchorNode,
    startOffset: sel.anchorOffset - match[1].length,
    endOffset: sel.anchorOffset,
  };
  if (prevQuery !== query) snippetActiveIdx = 0;
  const composer = tb.closest('[role="region"]') || tb;
  const label = nativeOpen ? 'Snippets · Tab to insert' : 'Snippets · Tab/Enter to insert';
  renderSnippetPopup(matched, composer, label);
}

export function handleSnippetKeydown(e: KeyboardEvent): boolean {
  if (!snippetPopup || snippetPopup.hidden || !snippetMatches.length) return false;
  const nativeOpen = Boolean(snippetSlashCtx && hasNativeComposerPopup(snippetSlashCtx.tb));

  // If Messenger's native command menu (/silent, etc.) is ALSO open, yield Arrow/Enter to it
  // and let Tab insert our snippet so neither menu hijacks the other!
  if (nativeOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter')) {
    return false;
  }

  if (e.key === 'ArrowDown') {
    e.preventDefault();
    e.stopPropagation();
    snippetActiveIdx = (snippetActiveIdx + 1) % snippetMatches.length;
    renderSnippetPopup(
      snippetMatches,
      snippetSlashCtx?.tb?.closest?.('[role="region"]') || null,
      snippetSlashCtx ? 'Snippets · Tab/Enter to insert' : 'Quick Snippets (Alt+S)',
    );
    return true;
  }
  if (e.key === 'ArrowUp') {
    e.preventDefault();
    e.stopPropagation();
    snippetActiveIdx = (snippetActiveIdx - 1 + snippetMatches.length) % snippetMatches.length;
    renderSnippetPopup(
      snippetMatches,
      snippetSlashCtx?.tb?.closest?.('[role="region"]') || null,
      snippetSlashCtx ? 'Snippets · Tab/Enter to insert' : 'Quick Snippets (Alt+S)',
    );
    return true;
  }
  if ((e.key === 'Tab' || e.key === 'Enter') && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    e.stopPropagation();
    const chosen = snippetMatches[snippetActiveIdx] || snippetMatches[0];
    const tb = snippetSlashCtx?.tb || getActiveComposerTextbox();
    const ctx = snippetSlashCtx;
    closeSnippetPopup();
    if (chosen) void insertTextIntoComposer(tb, chosen.text, ctx);
    return true;
  }
  if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    closeSnippetPopup();
    return true;
  }
  return false;
}

export function mountComposerSnippetButton(): void {
  if (!onMessages() || !state.settings.enabled) return;
  const composer =
    document.querySelector('[role="region"][aria-label="Thread composer"]') ||
    getActiveComposerTextbox()?.closest('[role="region"]');
  if (!composer) return;
  const tb = composer.querySelector<HTMLElement>('[role="textbox"][contenteditable="true"]');
  if (!tb) return;

  // Walk up from textbox to its direct column inside the composer's main horizontal flex bar
  let pillCol: HTMLElement = tb;
  while (pillCol.parentElement && pillCol.parentElement !== composer) {
    const p = pillCol.parentElement;
    const hasLeftBtn = Boolean(
      p.querySelector(
        '[role="button"][aria-label="Choose a GIF"], [role="button"][aria-label="Send a voice clip"], [role="button"][aria-label="Open more actions"], [role="button"][aria-label^="Attach"]',
      ),
    );
    if (hasLeftBtn) break;
    pillCol = p;
  }
  if (!pillCol.parentElement) return;

  if (!snippetBtn) {
    snippetBtn = h(
      'button',
      {
        class: 'mg-snippet-btn',
        type: 'button',
        title: 'Quick Reply Snippets (Alt+S or type /)',
        'aria-label': 'Quick Reply Snippets',
        onMouseDown: (e: MouseEvent) => {
          e.preventDefault();
        },
        onClick: (e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          openSnippetPicker();
        },
      },
      svgIcon('bolt', 19),
    );
  }

  if (!fmtBtn) {
    fmtBtn = h(
      'button',
      {
        class: 'mg-fmt-btn',
        type: 'button',
        title: 'Markdown & Text Fonts (Alt+F)',
        'aria-label': 'Markdown and Text Fonts',
        onMouseDown: (e: MouseEvent) => {
          e.preventDefault();
        },
        onClick: (e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          hooks.toggleFormatPopover('composer');
        },
      },
      'Aa',
    );
  }

  fmtBtn.classList.toggle(
    'mg-fmt-auto-on',
    Boolean(
      state.settings.autoFormatEnabled &&
        (state.settings.autoFormatMd || state.settings.autoFormatFont),
    ),
  );
  fmtBtn.title = state.settings.autoFormatEnabled
    ? `Text Format · Auto-Format ON: ${getActiveAutoFormatSummary()} (Alt+F)`
    : 'Markdown & Text Fonts (Alt+F)';

  const parent = pillCol.parentElement;
  if (snippetBtn.parentElement !== parent || snippetBtn.nextElementSibling !== fmtBtn) {
    parent.insertBefore(snippetBtn, pillCol);
  }
  if (fmtBtn.parentElement !== parent || fmtBtn.nextElementSibling !== pillCol) {
    parent.insertBefore(fmtBtn, pillCol);
  }

  // Match the exact bottom alignment of Facebook's native left button (+ / GIF / Voice) so buttons NEVER jump on multi-line messages!
  const nativeLeft = parent.querySelector(
    '[role="button"][aria-label="Open more actions"], [role="button"][aria-label="Close more actions"], [role="button"][aria-label="Choose a GIF"], [role="button"][aria-label="Send a voice clip"]',
  );
  if (nativeLeft && isVisible(nativeLeft)) {
    const pr = parent.getBoundingClientRect();
    const nr = nativeLeft.getBoundingClientRect();
    const padBottom = parseFloat(getComputedStyle(parent).paddingBottom) || 0;
    const offset = Math.max(0, Math.round(pr.bottom - padBottom - nr.bottom));
    snippetBtn.style.marginBottom = `${offset}px`;
    fmtBtn.style.marginBottom = `${offset}px`;
  }
}

import { MD_STYLES, UNICODE_FONT_DEFS } from '@/const';
import { closeNativeComposerPopovers } from '@/features/favoriteGifs';
import { hooks } from '@/state/hooks';
import { saveSettings, state } from '@/state/store';
import { makeToggleRow } from '@/ui/drawer/helpers';
import { h, isVisible, sleep, svgIcon, toast, type HChild } from '@/utils/dom';
import {
  applyCombinedAutoFormat,
  applyFormatStyle,
  applyUnicodeFont,
  getActiveAutoFormatSummary,
  isBareSlashCommand,
  splitLeadingSlashCommand,
} from '@/utils/markdown';
import {
  getActiveComposerTextbox,
  hasNativeComposerPopup,
  onMessages,
} from '@/utils/messengerDom';
import { closeNotePopover, getNotePopoverEl } from './notes';
import {
  checkComposerSlashTrigger,
  closeSnippetPopup,
  getFormatButton,
  getSnippetPopupEl,
  isSlashPopupActive,
  mountComposerSnippetButton,
} from './snippets';

let fmtBar: HTMLElement | null = null;
let fmtPop: HTMLElement | null = null;
let fmtPopMode: 'composer' | 'selection' = 'composer';
let autoFormatSending = false;

export function isAutoFormatSending(): boolean {
  return autoFormatSending;
}

export function closeFormatBar(): void {
  if (fmtBar) fmtBar.hidden = true;
}

export function closeFormatPopover(): void {
  if (fmtPop) fmtPop.hidden = true;
}

export function isFormatBarOpen(): boolean {
  return Boolean(fmtBar && !fmtBar.hidden);
}

export function isFormatPopoverOpen(): boolean {
  return Boolean(fmtPop && !fmtPop.hidden);
}

export function getComposerPlainText(tb: HTMLElement | null): string {
  if (!tb) return '';
  return (tb.innerText || '').replace(/\r\n/g, '\n').replace(/\n$/, '');
}

function dispatchLexicalPaste(tb: HTMLElement, text: string): void {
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

function formatSelectionInComposer(styleId: string): boolean {
  const tb = getActiveComposerTextbox();
  if (!tb) return false;
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || !tb.contains(sel.anchorNode) || !tb.contains(sel.focusNode)) {
    return false;
  }
  const raw = sel.toString();
  if (!raw || !raw.trim()) return false;
  const formatted = applyFormatStyle(raw, styleId, false);
  if (formatted === raw) return true;
  tb.focus();
  dispatchLexicalPaste(tb, formatted);
  closeFormatBar();
  closeFormatPopover();
  return true;
}

async function replaceEntireComposer(tb: HTMLElement, newText: string): Promise<void> {
  if (!tb) return;
  tb.focus();
  try {
    document.execCommand('selectAll', false);
  } catch {
    const sel = window.getSelection();
    if (sel) {
      const range = document.createRange();
      range.selectNodeContents(tb);
      sel.removeAllRanges();
      sel.addRange(range);
      document.dispatchEvent(new Event('selectionchange'));
    }
  }
  await sleep(24);
  dispatchLexicalPaste(tb, newText);
  await sleep(24);
}

async function formatEntireDraft(styleId: string | null = null): Promise<void> {
  const tb = getActiveComposerTextbox();
  if (!tb) {
    toast('Open a conversation first');
    return;
  }
  const raw = getComposerPlainText(tb);
  if (!raw.trim()) {
    toast('Type a message first to format it');
    return;
  }
  const formatted = styleId ? applyFormatStyle(raw, styleId, false) : applyCombinedAutoFormat(raw, false);
  if (formatted === raw) {
    toast('Message already matches this format');
    return;
  }
  await replaceEntireComposer(tb, formatted);
  closeFormatPopover();
}

export function updateSelectionToolbar(): void {
  if (!onMessages() || !state.settings.enabled || !state.settings.showSelectionToolbar) {
    closeFormatBar();
    return;
  }
  const tb = getActiveComposerTextbox();
  if (!tb) {
    closeFormatBar();
    return;
  }
  const sel = window.getSelection();
  if (
    !sel ||
    sel.isCollapsed ||
    !sel.rangeCount ||
    !tb.contains(sel.anchorNode) ||
    !tb.contains(sel.focusNode)
  ) {
    closeFormatBar();
    return;
  }
  const text = sel.toString();
  if (!text || !text.trim()) {
    closeFormatBar();
    return;
  }

  if (!fmtBar) {
    const mdBtns = MD_STYLES.map((st) => {
      const extraCls =
        st.id === 'md_italic'
          ? ' mg-fmt-italic'
          : st.id === 'md_strike'
            ? ' mg-fmt-strike'
            : st.id === 'md_mono' || st.id === 'md_code'
              ? ' mg-fmt-code'
              : '';
      return h(
        'button',
        {
          type: 'button',
          class: `mg-fmt-tbtn${extraCls}`,
          title: `${st.label}: ${st.example}`,
          onMouseDown: (e: MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            formatSelectionInComposer(st.id);
          },
        },
        st.short,
      );
    });

    const fontDropBtn = h(
      'button',
      {
        type: 'button',
        class: 'mg-fmt-tbtn',
        title: 'Apply Unicode text font to highlighted text',
        onMouseDown: (e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          toggleFormatPopover('selection');
        },
      },
      'Aa ▾',
    );

    const clearBtn = h(
      'button',
      {
        type: 'button',
        class: 'mg-fmt-tbtn',
        title: 'Reset highlighted text to plain font',
        onMouseDown: (e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          formatSelectionInComposer('font_plain');
        },
      },
      'Tx',
    );

    fmtBar = h(
      'div',
      { class: 'mg-fmt-bar', hidden: true, role: 'toolbar', 'aria-label': 'Text formatting' },
      ...mdBtns,
      h('span', { class: 'mg-fmt-div', 'aria-hidden': 'true' }),
      fontDropBtn,
      clearBtn,
    );
    document.body.append(fmtBar);
  }

  const range = sel.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  const tbRect = tb.getBoundingClientRect();
  const anchorX = rect.width > 0 ? rect.left + rect.width / 2 : tbRect.left + tbRect.width / 2;
  const anchorY = rect.height > 0 ? rect.top : tbRect.top;

  fmtBar.style.left = `${Math.max(150, Math.min(window.innerWidth - 150, Math.round(anchorX)))}px`;
  fmtBar.style.top = `${Math.max(60, Math.round(anchorY - 44))}px`;
  fmtBar.hidden = false;
}

function renderFormatPopover(): void {
  if (!document.body) return;
  if (!fmtPop) {
    fmtPop = h('div', {
      class: 'mg-fmt-pop',
      hidden: true,
      role: 'dialog',
      'aria-label': 'Messenger Text Formatting',
    });
    document.body.append(fmtPop);
  }

  const isSelectionMode = fmtPopMode === 'selection';
  const hasSelection = (() => {
    const tb = getActiveComposerTextbox();
    const sel = window.getSelection();
    return Boolean(
      tb &&
        sel &&
        !sel.isCollapsed &&
        tb.contains(sel.anchorNode) &&
        tb.contains(sel.focusNode) &&
        sel.toString().trim(),
    );
  })();

  const onPickMd = (mdId: string) => {
    if (isSelectionMode && hasSelection) {
      formatSelectionInComposer(mdId);
      return;
    }
    state.settings.autoFormatMd = state.settings.autoFormatMd === mdId ? '' : mdId;
    saveSettings();
    mountComposerSnippetButton();
    renderFormatPopover();
    hooks.refreshDrawer();
    toast(`Auto-Format: ${getActiveAutoFormatSummary()}`);
  };

  const onPickFont = (fontId: string) => {
    if (isSelectionMode && hasSelection) {
      formatSelectionInComposer(fontId);
      return;
    }
    state.settings.autoFormatFont = state.settings.autoFormatFont === fontId ? '' : fontId;
    saveSettings();
    mountComposerSnippetButton();
    renderFormatPopover();
    hooks.refreshDrawer();
    toast(`Auto-Format: ${getActiveAutoFormatSummary()}`);
  };

  const mdGrid = h(
    'div',
    { class: 'mg-fmt-grid' },
    MD_STYLES.map((st) =>
      h(
        'button',
        {
          type: 'button',
          class: `mg-fmt-chip${!isSelectionMode && state.settings.autoFormatMd === st.id ? ' mg-fc-on' : ''}`,
          onMouseDown: (e: MouseEvent) => {
            e.preventDefault();
            onPickMd(st.id);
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
          class: `mg-fmt-chip${!isSelectionMode && state.settings.autoFormatFont === f.id ? ' mg-fc-on' : ''}`,
          onMouseDown: (e: MouseEvent) => {
            e.preventDefault();
            onPickFont(f.id);
          },
        },
        h('span', {}, applyUnicodeFont(f.label, f.id)),
      ),
    ),
  );

  const autoToggle = makeToggleRow(
    'Auto-Format on Send',
    state.settings.autoFormatEnabled
      ? `Active: ${getActiveAutoFormatSummary()}`
      : 'Pick 1 Markdown + 1 Font below (click again to clear)',
    state.settings.autoFormatEnabled,
    (v) => {
      state.settings.autoFormatEnabled = v;
      saveSettings();
      mountComposerSnippetButton();
      renderFormatPopover();
      hooks.refreshDrawer();
      toast(v ? `Auto-Format ON (${getActiveAutoFormatSummary()})` : 'Auto-Format OFF');
    },
  );

  const nodes: HChild[] = [
    h(
      'div',
      { class: 'mg-note-head' },
      h(
        'div',
        { class: 'mg-note-title' },
        h('span', {}, isSelectionMode ? 'Apply Font to Highlighted Text' : 'Markdown & Text Fonts'),
      ),
      h(
        'button',
        { class: 'mg-mini-btn', type: 'button', title: 'Close (Esc)', onClick: closeFormatPopover },
        svgIcon('close', 15),
      ),
    ),
  ];

  if (!isSelectionMode) {
    nodes.push(
      autoToggle,
      h(
        'div',
        { class: 'mg-btn-row' },
        h(
          'button',
          {
            class: 'mg-btn mg-btn-primary',
            type: 'button',
            onMouseDown: (e: MouseEvent) => {
              e.preventDefault();
            },
            onClick: () => {
              if (!state.settings.autoFormatMd && !state.settings.autoFormatFont) {
                toast('Select a Markdown style or Font first');
                return;
              }
              if (hasSelection) {
                const tb = getActiveComposerTextbox();
                const sel = window.getSelection();
                if (tb && sel) {
                  const raw = sel.toString();
                  const formatted = applyCombinedAutoFormat(raw, false);
                  tb.focus();
                  dispatchLexicalPaste(tb, formatted);
                  closeFormatBar();
                  closeFormatPopover();
                }
              } else {
                void formatEntireDraft(null);
              }
            },
          },
          hasSelection ? 'Format Selection' : 'Format Draft Now',
        ),
        h(
          'button',
          {
            class: 'mg-btn',
            type: 'button',
            onMouseDown: (e: MouseEvent) => {
              e.preventDefault();
            },
            onClick: () => {
              if (hasSelection) formatSelectionInComposer('font_plain');
              else void formatEntireDraft('font_plain');
            },
          },
          'Clear Font',
        ),
      ),
      h('p', { class: 'mg-section-title' }, 'Messenger Markdown (Pick up to 1 · Web / Desktop)'),
      mdGrid,
    );
  }

  nodes.push(
    h('p', { class: 'mg-section-title' }, 'Unicode Text Fonts (Pick up to 1 · Web + Mobile)'),
    fontGrid,
  );

  if (isSelectionMode) {
    nodes.push(
      h(
        'button',
        {
          class: 'mg-btn',
          type: 'button',
          onMouseDown: (e: MouseEvent) => {
            e.preventDefault();
            formatSelectionInComposer('font_plain');
          },
        },
        'Reset Highlighted Text to Plain',
      ),
    );
  }

  const wasHidden = fmtPop.hidden;
  const prevScroll = fmtPop.scrollTop;
  fmtPop.replaceChildren(...(nodes as Node[]));
  fmtPop.scrollTop = prevScroll;

  if (wasHidden) {
    const composer =
      document.querySelector('[role="region"][aria-label="Thread composer"]') ||
      getActiveComposerTextbox()?.closest('[role="region"]');
    const fmtBtn = getFormatButton();
    const ref = fmtBtn && isVisible(fmtBtn) ? fmtBtn : composer;
    if (ref && isVisible(ref)) {
      const r = ref.getBoundingClientRect();
      fmtPop.style.left = `${Math.max(12, Math.min(window.innerWidth - 356, Math.round(r.left - 80)))}px`;
      fmtPop.style.bottom = `${Math.max(12, Math.round(window.innerHeight - r.top + 10))}px`;
      fmtPop.style.top = 'auto';
    }
    fmtPop.hidden = false;
  }
}

export function toggleFormatPopover(mode: 'composer' | 'selection' = 'composer'): void {
  if (fmtPop && !fmtPop.hidden && fmtPopMode === mode) {
    closeFormatPopover();
    return;
  }
  closeSnippetPopup();
  closeNativeComposerPopovers();
  fmtPopMode = mode;
  renderFormatPopover();
}

// Replace only the text AFTER a leading slash command (e.g. "/silent ") so any Lexical command node stays 100% intact!
async function replaceComposerAfterPrefix(
  tb: HTMLElement,
  prefixLen: number,
  formattedBody: string,
): Promise<boolean> {
  const walker = document.createTreeWalker(tb, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  let n: Node | null;
  while ((n = walker.nextNode())) textNodes.push(n as Text);
  if (!textNodes.length) return false;

  let acc = 0;
  let startNode: Text | null = null;
  let startOffset = 0;
  for (const tn of textNodes) {
    const len = (tn.nodeValue || '').length;
    if (acc + len >= prefixLen) {
      startNode = tn;
      startOffset = prefixLen - acc;
      break;
    }
    acc += len;
  }
  if (!startNode) return false;

  const endNode = textNodes[textNodes.length - 1];
  const endOffset = (endNode.nodeValue || '').length;

  tb.focus();
  const sel = window.getSelection();
  if (!sel) return false;
  const range = document.createRange();
  range.setStart(startNode, startOffset);
  range.setEnd(endNode, endOffset);
  if (range.collapsed) return false;
  sel.removeAllRanges();
  sel.addRange(range);
  document.dispatchEvent(new Event('selectionchange'));
  await sleep(24);
  dispatchLexicalPaste(tb, formattedBody);
  await sleep(24);
  return true;
}

export async function triggerAutoFormatAndSend(
  tb: HTMLElement,
  sendBtn: HTMLElement | null = null,
): Promise<boolean> {
  const raw = getComposerPlainText(tb);
  if (!raw.trim() || isBareSlashCommand(raw)) return false;

  const slashSplit = splitLeadingSlashCommand(raw);
  const formatted = applyCombinedAutoFormat(raw, true);
  if (formatted === raw) return false;

  autoFormatSending = true;
  try {
    if (slashSplit) {
      const formattedBody = formatted.slice(slashSplit.prefix.length);
      await replaceComposerAfterPrefix(tb, slashSplit.prefix.length, formattedBody);
    } else {
      await replaceEntireComposer(tb, formatted);
    }
    await sleep(35);
    const composer =
      tb.closest('[role="region"]') ||
      document.querySelector('[role="region"][aria-label="Thread composer"]');
    const nativeSend =
      sendBtn ||
      composer?.querySelector<HTMLElement>(
        '[role="button"][aria-label*="send" i]:not([aria-label*="voice" i]):not([aria-label*="like" i])',
      );
    if (nativeSend && isVisible(nativeSend)) {
      nativeSend.click();
    } else {
      tb.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'Enter',
          code: 'Enter',
          keyCode: 13,
          which: 13,
          bubbles: true,
          cancelable: true,
        }),
      );
    }
  } finally {
    setTimeout(() => {
      autoFormatSending = false;
    }, 120);
  }
  return true;
}

export function initFormatterListeners(): void {
  // Watch text highlighting inside the chatbox to show/hide the floating Markdown + Font toolbar
  let selBarTimer = 0;
  const scheduleSelectionToolbar = () => {
    window.clearTimeout(selBarTimer);
    selBarTimer = window.setTimeout(updateSelectionToolbar, 40);
  };
  document.addEventListener('selectionchange', scheduleSelectionToolbar);
  document.addEventListener('mouseup', scheduleSelectionToolbar, true);
  document.addEventListener('keyup', scheduleSelectionToolbar, true);

  // Intercept native Send button clicks when Auto-Format on Send is active
  document.addEventListener(
    'click',
    (e) => {
      if (!onMessages() || !state.settings.enabled || !state.settings.autoFormatEnabled || autoFormatSending)
        return;
      const sendBtn = (e.target as Element | null)?.closest<HTMLElement>(
        '[role="region"][aria-label="Thread composer"] [role="button"][aria-label*="send" i]',
      );
      if (!sendBtn) return;
      const lbl = (sendBtn.getAttribute('aria-label') || '').toLowerCase();
      if (lbl.includes('voice') || lbl.includes('like')) return;
      const tb = getActiveComposerTextbox();
      if (!tb || hasNativeComposerPopup(tb)) return;
      const raw = getComposerPlainText(tb);
      if (!raw.trim() || isBareSlashCommand(raw) || applyCombinedAutoFormat(raw, true) === raw)
        return;
      e.preventDefault();
      e.stopPropagation();
      void triggerAutoFormatAndSend(tb, sendBtn);
    },
    true,
  );

  // Global composer listeners for live `/` snippet autocomplete & outside click dismissal
  // Messenger's Lexical editor intercepts `beforeinput` (preventDefault) on Backspace/Delete and
  // first-character inserts into an empty paragraph, suppressing native `input` events — so we
  // also re-check right after Lexical reconciles via `beforeinput` (deferred), `keyup`, and `selectionchange`.
  let slashCheckTimer = 0;
  const scheduleSlashCheck = (tb: HTMLElement | null) => {
    window.clearTimeout(slashCheckTimer);
    slashCheckTimer = window.setTimeout(() => {
      checkComposerSlashTrigger(tb || getActiveComposerTextbox());
    }, 0);
  };

  document.addEventListener(
    'input',
    (e) => {
      const tb = (e.target as Element | null)?.closest<HTMLElement>(
        '[role="textbox"][contenteditable="true"]',
      );
      if (tb && tb.closest('[role="main"]')) {
        checkComposerSlashTrigger(tb);
        closeFormatBar();
      }
    },
    true,
  );

  document.addEventListener(
    'beforeinput',
    (e) => {
      const tb = (e.target as Element | null)?.closest<HTMLElement>(
        '[role="textbox"][contenteditable="true"]',
      );
      if (tb && tb.closest('[role="main"]')) {
        scheduleSlashCheck(tb);
        closeFormatBar();
      }
    },
    true,
  );

  const SLASH_NAV_KEYS = new Set([
    'ArrowUp',
    'ArrowDown',
    'Tab',
    'Enter',
    'Escape',
    'Shift',
    'Control',
    'Alt',
    'Meta',
  ]);
  document.addEventListener(
    'keyup',
    (e) => {
      if (SLASH_NAV_KEYS.has(e.key)) return;
      const tb = (e.target as Element | null)?.closest<HTMLElement>(
        '[role="textbox"][contenteditable="true"]',
      );
      if (tb && tb.closest('[role="main"]')) {
        scheduleSlashCheck(tb);
      }
    },
    true,
  );

  document.addEventListener('selectionchange', () => {
    if (isSlashPopupActive()) {
      scheduleSlashCheck(getActiveComposerTextbox());
    }
  });

  document.addEventListener(
    'pointerdown',
    (e) => {
      const target = e.target as Node | null;
      const targetEl = e.target as Element | null;
      const notePopover = getNotePopoverEl();
      const snippetPopup = getSnippetPopupEl();

      if (
        notePopover &&
        !notePopover.hidden &&
        !notePopover.contains(target) &&
        !targetEl?.closest?.('.mg-chat-note-btn') &&
        !targetEl?.closest?.('.mg-modal-backdrop')
      ) {
        closeNotePopover();
      }
      if (
        snippetPopup &&
        !snippetPopup.hidden &&
        !snippetPopup.contains(target) &&
        !targetEl?.closest?.('.mg-snippet-btn')
      ) {
        closeSnippetPopup();
      }
      if (
        fmtPop &&
        !fmtPop.hidden &&
        !fmtPop.contains(target) &&
        !targetEl?.closest?.('.mg-fmt-btn') &&
        !targetEl?.closest?.('.mg-fmt-bar')
      ) {
        closeFormatPopover();
      }
      if (
        fmtBar &&
        !fmtBar.hidden &&
        !fmtBar.contains(target) &&
        !targetEl?.closest?.('.mg-fmt-pop')
      ) {
        setTimeout(updateSelectionToolbar, 60);
      }
    },
    true,
  );
}

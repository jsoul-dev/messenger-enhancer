import { hooks } from '@/state/hooks';
import { saveAliases, state } from '@/state/store';
import type { RowInfo } from '@/typings';
import { closeModal, confirmModal, openModal } from '@/ui/modal';
import { h, toast } from '@/utils/dom';
import { onMessages, parseThreadId } from '@/utils/messengerDom';
import { syncPinsAndRows } from './pins';

export function applyActiveChatAliases(): void {
  if (!onMessages() || !state.settings.enabled) return;
  const id = parseThreadId(location.pathname);
  const alias = id ? state.aliases[id]?.alias || '' : '';

  const applyToHeading = (container: Element | null) => {
    if (!container) return;
    const h3 = container.querySelector<HTMLElement>('h3');
    if (!h3) return;
    // Target the innermost text span so parent <a> links stay 100% clickable!
    const target =
      h3.querySelector<HTMLElement>('span[dir="auto"]') || h3.querySelector<HTMLElement>('span') || h3;
    if (alias) {
      if (target.dataset.mgAlias !== alias) target.dataset.mgAlias = alias;
    } else {
      h3.querySelectorAll<HTMLElement>('[data-mg-alias]').forEach((el) => delete el.dataset.mgAlias);
      if (h3.dataset.mgAlias) delete h3.dataset.mgAlias;
    }
  };

  applyToHeading(document.querySelector('[data-mg="chat-header"]'));
  applyToHeading(document.querySelector('[data-mg="info-card"]'));
}

export function setChatAlias(
  info: Partial<RowInfo> | { id: string } | null | undefined,
  aliasStr: string,
): void {
  if (!info?.id) return;
  const cleaned = String(aliasStr || '')
    .trim()
    .slice(0, 64);
  if (!cleaned) {
    delete state.aliases[info.id];
    toast('Restored original chat name');
  } else {
    state.aliases[info.id] = {
      alias: cleaned,
      orig: ('name' in info && info.name) || state.aliases[info.id]?.orig || 'Chat',
      href: ('href' in info && info.href) || state.aliases[info.id]?.href || `/messages/t/${info.id}/`,
    };
    toast(`Renamed locally to "${cleaned}"`);
  }
  saveAliases();
  syncPinsAndRows();
  applyActiveChatAliases();
  hooks.mountInfoPanelActions();
  hooks.refreshDrawer();
}

export function openAliasModal(info: Partial<RowInfo> | null | undefined): void {
  if (!info?.id) return;
  const current = state.aliases[info.id]?.alias || '';
  const orig = info.name || state.aliases[info.id]?.orig || 'Chat';
  const inp = h('input', {
    class: 'mg-input',
    type: 'text',
    placeholder: orig,
    value: current,
    maxlength: '64',
  });
  const save = () => {
    setChatAlias({ ...info, id: info.id!, name: orig }, inp.value);
    closeModal();
  };
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      save();
    }
  });

  openModal('Rename Chat Locally', [
    h(
      'small',
      { style: { color: 'var(--mg-text-muted)' } },
      `Original name: ${orig} (only visible to you)`,
    ),
    inp,
    h(
      'div',
      { class: 'mg-btn-row' },
      h('button', { class: 'mg-btn mg-btn-primary', type: 'button', onClick: save }, 'Save Alias'),
      current
        ? h(
            'button',
            {
              class: 'mg-btn',
              type: 'button',
              onClick: () => {
                confirmModal({
                  title: `Remove alias "${current}"?`,
                  message: `Restore the original chat name "${orig}"?`,
                  confirmLabel: 'Reset Original',
                  onConfirm: () => {
                    setChatAlias(info, '');
                  },
                  onCancel: () => {
                    openAliasModal(info);
                  },
                });
              },
            },
            'Reset Original',
          )
        : null,
    ),
  ]);
  setTimeout(() => {
    inp.focus();
    inp.select();
  }, 30);
}

import { h, svgIcon, type HChild } from '@/utils/dom';

let modalBackdrop: HTMLElement | null = null;

export function closeModal(): void {
  if (modalBackdrop) modalBackdrop.hidden = true;
}

export function isModalOpen(): boolean {
  return Boolean(modalBackdrop && !modalBackdrop.hidden);
}

export function openModal(title: string, contentNodes: HChild[]): void {
  if (!modalBackdrop) {
    modalBackdrop = h('div', {
      class: 'mg-modal-backdrop',
      hidden: true,
      onClick: (e: MouseEvent) => {
        if (e.target === modalBackdrop) closeModal();
      },
    });
    document.body.append(modalBackdrop);
  }
  const card = h(
    'div',
    { class: 'mg-modal', role: 'dialog', 'aria-label': title },
    h(
      'div',
      { class: 'mg-note-head' },
      h('h3', {}, title),
      h(
        'button',
        { class: 'mg-mini-btn', type: 'button', title: 'Close (Esc)', onClick: closeModal },
        svgIcon('close', 16),
      ),
    ),
    ...contentNodes,
  );
  modalBackdrop.replaceChildren(card);
  modalBackdrop.hidden = false;
}

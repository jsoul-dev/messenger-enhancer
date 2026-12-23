import { h } from '@/utils/dom';

export function makeToggleRow(
  title: string,
  subtitle: string | null,
  checked: boolean,
  onChange: (value: boolean) => void,
): HTMLLabelElement {
  const input = h('input', { class: 'mg-switch', type: 'checkbox' });
  input.checked = Boolean(checked);
  input.addEventListener('change', () => onChange(input.checked));
  return h(
    'label',
    { class: 'mg-row', style: { cursor: 'pointer' } },
    h('div', { class: 'mg-row-label' }, h('strong', {}, title), subtitle ? h('small', {}, subtitle) : null),
    input,
  );
}

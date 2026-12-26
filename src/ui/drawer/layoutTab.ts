import { refreshMessageToolbars } from '@/features/messageActions';
import { applyThemeTokens } from '@/features/theme';
import { hooks } from '@/state/hooks';
import { saveSettings, state } from '@/state/store';
import type { BooleanSettingKey, ListMode } from '@/typings';
import { setListMode } from '@/ui/controls';
import { h, svgIcon } from '@/utils/dom';
import { makeToggleRow } from './helpers';

export function renderLayoutTab(drawerBody: HTMLElement, rerender: () => void): void {
  const modes: [ListMode, string][] = [
    ['full', 'Full'],
    ['avatars', 'Avatars'],
    ['hidden', 'Hidden'],
  ];

  const modeSeg = h(
    'div',
    { class: 'mg-seg' },
    modes.map(([mode, label]) =>
      h(
        'button',
        {
          type: 'button',
          class: state.settings.listMode === mode ? 'mg-seg-on' : '',
          onClick: () => {
            setListMode(mode);
            rerender();
          },
        },
        label,
      ),
    ),
  );

  const widthVal = h('small', {}, `${state.settings.sidebarWidth}px`);
  const widthRange = h('input', {
    class: 'mg-range',
    type: 'range',
    min: 260,
    max: 420,
    step: 10,
    value: state.settings.sidebarWidth,
    onInput: (e: Event) => {
      state.settings.sidebarWidth = Number((e.target as HTMLInputElement).value);
      widthVal.textContent = `${state.settings.sidebarWidth}px`;
      applyThemeTokens();
    },
    onChange: () => saveSettings(),
  });

  const infoWidthVal = h('small', {}, `${state.settings.infoWidth}px`);
  const infoWidthRange = h('input', {
    class: 'mg-range',
    type: 'range',
    min: 240,
    max: 480,
    step: 10,
    value: state.settings.infoWidth,
    disabled: state.settings.hideInfo ? true : null,
    onInput: (e: Event) => {
      state.settings.infoWidth = Number((e.target as HTMLInputElement).value);
      infoWidthVal.textContent = `${state.settings.infoWidth}px`;
      applyThemeTokens();
    },
    onChange: () => saveSettings(),
  });

  drawerBody.append(
    h(
      'div',
      { class: 'mg-section' },
      h('p', { class: 'mg-section-title' }, 'Chat List Sidebar'),
      modeSeg,
      h(
        'div',
        { class: 'mg-row' },
        h('div', { class: 'mg-row-label' }, h('strong', {}, 'Full Sidebar Width'), widthVal),
        widthRange,
      ),
    ),
    h(
      'div',
      { class: 'mg-section' },
      h('p', { class: 'mg-section-title' }, 'Collapsible Sections'),
      makeToggleRow(
        'Collapse Chat Filter Tabs',
        'Hides All / Unread / Groups / Communities row (Alt+T)',
        state.settings.collapseTabs,
        (v) => {
          state.settings.collapseTabs = v;
          saveSettings();
          hooks.applyAll();
        },
      ),
      makeToggleRow(
        'Collapse Search Bar',
        'Hides Search Messenger bar to show more chats',
        state.settings.collapseSearch,
        (v) => {
          state.settings.collapseSearch = v;
          saveSettings();
          hooks.applyAll();
        },
      ),
      makeToggleRow(
        'Hide Right Info Panel',
        'Expands active conversation full width (Alt+I)',
        state.settings.hideInfo,
        (v) => {
          state.settings.hideInfo = v;
          saveSettings();
          hooks.applyAll();
          rerender();
        },
      ),
      h(
        'div',
        { class: 'mg-row', style: state.settings.hideInfo ? { opacity: '0.45' } : undefined },
        h(
          'div',
          { class: 'mg-row-label' },
          h('strong', {}, 'Right Info Panel Width'),
          infoWidthVal,
        ),
        infoWidthRange,
      ),
      makeToggleRow(
        'Zen Mode (Hide Top Navbar)',
        'Hides Facebook top navigation bar cleanly (Alt+H)',
        state.settings.zenMode,
        (v) => {
          state.settings.zenMode = v;
          saveSettings();
          hooks.applyAll();
        },
      ),
    ),
    h(
      'div',
      { class: 'mg-section' },
      h('p', { class: 'mg-section-title' }, 'Message Hover Actions'),
      makeToggleRow(
        'Direct Hover Action Buttons',
        'Show Copy, Edit (when available), and menu buttons outside on message hover',
        state.settings.msgQuickActions,
        (v) => {
          state.settings.msgQuickActions = v;
          saveSettings();
          applyThemeTokens();
          refreshMessageToolbars();
          rerender();
        },
      ),
      state.settings.msgQuickActions
        ? h(
            'div',
            { class: 'mg-ma-chips' },
            (
              [
                ['msgActionCopy', 'copy', 'Copy'],
                ['msgActionEdit', 'edit', 'Edit'],
                ['msgActionPin', 'pin', 'Pin'],
                ['msgActionForward', 'forward', 'Forward'],
                ['msgActionUnsend', 'trash', 'Unsend'],
              ] as [BooleanSettingKey, string, string][]
            ).map(([key, icon, label]) =>
              h(
                'button',
                {
                  type: 'button',
                  class: `mg-ma-chip${state.settings[key] ? ' mg-ma-chip-on' : ''}`,
                  onClick: () => {
                    state.settings[key] = !state.settings[key];
                    saveSettings();
                    applyThemeTokens();
                    refreshMessageToolbars();
                    rerender();
                  },
                },
                svgIcon(icon, 13),
                h('span', {}, label),
              ),
            ),
          )
        : null,
      state.settings.msgQuickActions
        ? makeToggleRow(
            'Hide ⋮ More Button',
            'Removes the 3-dot menu button when actions are placed outside',
            state.settings.msgHideMoreBtn,
            (v) => {
              state.settings.msgHideMoreBtn = v;
              saveSettings();
              applyThemeTokens();
              refreshMessageToolbars();
            },
          )
        : null,
    ),
    h(
      'div',
      { class: 'mg-section' },
      h('p', { class: 'mg-section-title' }, 'Privacy & Shortcuts'),
      makeToggleRow(
        'Privacy Blur Mode',
        'Blurs chats & messages until hovered (Alt+B)',
        state.settings.privacyBlur,
        (v) => {
          state.settings.privacyBlur = v;
          saveSettings();
          applyThemeTokens();
        },
      ),
      h(
        'div',
        { class: 'mg-kbd-grid' },
        h('span', { class: 'mg-kbd' }, 'Alt + P'),
        h('span', {}, 'Pin / unpin active chat'),
        h('span', { class: 'mg-kbd' }, 'Alt + C'),
        h('span', {}, 'Cycle sidebar (Full / Avatars / Hidden)'),
        h('span', { class: 'mg-kbd' }, 'Alt + T'),
        h('span', {}, 'Toggle filter tabs'),
        h('span', { class: 'mg-kbd' }, 'Alt + I'),
        h('span', {}, 'Toggle right info panel'),
        h('span', { class: 'mg-kbd' }, 'Alt + H'),
        h('span', {}, 'Toggle Zen Mode (hide top bar)'),
        h('span', { class: 'mg-kbd' }, 'Alt + B'),
        h('span', {}, 'Toggle Privacy Blur'),
        h('span', { class: 'mg-kbd' }, 'Alt + N'),
        h('span', {}, 'Open private note for active chat'),
        h('span', { class: 'mg-kbd' }, 'Alt + S'),
        h('span', {}, 'Open quick reply snippets picker'),
        h('span', { class: 'mg-kbd' }, 'Alt + F'),
        h('span', {}, 'Open Markdown & Font formatter'),
        h('span', { class: 'mg-kbd' }, 'Alt + X'),
        h('span', {}, 'Toggle Bulk Unsend message select mode'),
        h('span', { class: 'mg-kbd' }, 'Alt + G'),
        h('span', {}, 'Open / close this settings drawer'),
      ),
    ),
  );
}

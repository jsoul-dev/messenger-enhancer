import { THEMES } from '@/const';
import { syncChatThemeOverride } from '@/features/chatThemeOverride';
import { applyThemeTokens } from '@/features/theme';
import { hooks } from '@/state/hooks';
import { saveSettings, state } from '@/state/store';
import type { ChatThemeOverride, ThemeId } from '@/typings';
import { h } from '@/utils/dom';
import { makeToggleRow } from './helpers';

export function renderAppearanceTab(drawerBody: HTMLElement, rerender: () => void): void {
  const swatches = h(
    'div',
    { class: 'mg-swatch-grid' },
    (Object.entries(THEMES) as [ThemeId, (typeof THEMES)[ThemeId]][]).map(([id, t]) =>
      h(
        'button',
        {
          type: 'button',
          class: `mg-swatch${state.settings.theme === id ? ' mg-selected' : ''}`,
          onClick: () => {
            state.settings.theme = id;
            state.settings.customAccent = '';
            saveSettings();
            hooks.applyAll();
            rerender();
          },
        },
        h('span', { class: 'mg-swatch-dot', style: { background: t.swatch } }),
        h('span', {}, t.name),
      ),
    ),
  );

  const accentPicker = h('input', {
    class: 'mg-color',
    type: 'color',
    value: state.settings.customAccent || THEMES[state.settings.theme]?.accent || '#ff4f9a',
    onInput: (e: Event) => {
      state.settings.customAccent = (e.target as HTMLInputElement).value;
      applyThemeTokens();
    },
    onChange: () => {
      saveSettings();
      rerender();
    },
  });

  const resetAccentBtn = state.settings.customAccent
    ? h(
        'button',
        {
          class: 'mg-btn mg-btn-sm',
          type: 'button',
          onClick: () => {
            state.settings.customAccent = '';
            saveSettings();
            hooks.applyAll();
            rerender();
          },
        },
        'Reset',
      )
    : null;

  const chatOverrideModes: [ChatThemeOverride, string][] = [
    ['off', 'Off'],
    ['default', 'Default Blue'],
    ['theme', 'Match Theme'],
  ];

  const chatOverrideSeg = h(
    'div',
    { class: 'mg-seg' },
    chatOverrideModes.map(([mode, label]) =>
      h(
        'button',
        {
          type: 'button',
          class: state.settings.chatThemeOverride === mode ? 'mg-seg-on' : '',
          onClick: () => {
            state.settings.chatThemeOverride = mode;
            saveSettings();
            applyThemeTokens();
            syncChatThemeOverride();
            rerender();
          },
        },
        label,
      ),
    ),
  );

  const fontVal = h('small', {}, `${state.settings.messageFontSize}px`);
  const fontRange = h('input', {
    class: 'mg-range',
    type: 'range',
    min: 13,
    max: 18,
    step: 1,
    value: state.settings.messageFontSize,
    onInput: (e: Event) => {
      state.settings.messageFontSize = Number((e.target as HTMLInputElement).value);
      fontVal.textContent = `${state.settings.messageFontSize}px`;
      applyThemeTokens();
    },
    onChange: () => saveSettings(),
  });

  drawerBody.append(
    h(
      'div',
      { class: 'mg-section' },
      makeToggleRow(
        'Enable Messenger Enhancer',
        'Master toggle for all themes & layout mods',
        state.settings.enabled,
        (v) => {
          state.settings.enabled = v;
          saveSettings();
          hooks.applyAll();
        },
      ),
    ),
    h(
      'div',
      { class: 'mg-section' },
      h('p', { class: 'mg-section-title' }, 'Theme Preset'),
      swatches,
      h(
        'div',
        { class: 'mg-row' },
        h(
          'div',
          { class: 'mg-row-label' },
          h('strong', {}, 'Custom Accent'),
          h('small', {}, 'Override active theme highlight color'),
        ),
        h('div', { class: 'mg-color-wrap' }, resetAccentBtn, accentPicker),
      ),
    ),
    h(
      'div',
      { class: 'mg-section' },
      h('p', { class: 'mg-section-title' }, 'Override All Chat Themes'),
      h(
        'small',
        { style: { color: 'var(--mg-text-muted)' } },
        'Replaces per-chat Messenger wallpapers, colors, icons & bubbles with a uniform look',
      ),
      chatOverrideSeg,
    ),
    h(
      'div',
      { class: 'mg-section' },
      h('p', { class: 'mg-section-title' }, 'Visual Polish'),
      makeToggleRow(
        'Ambient Glow',
        'Subtle accent aura behind the chat canvas',
        state.settings.ambientGlow,
        (v) => {
          state.settings.ambientGlow = v;
          saveSettings();
          applyThemeTokens();
        },
      ),
      makeToggleRow(
        'Ultra-Thin Scrollbars',
        'Clean slim scrollbars on chat list & messages',
        state.settings.cleanScrollbars,
        (v) => {
          state.settings.cleanScrollbars = v;
          saveSettings();
          applyThemeTokens();
        },
      ),
      makeToggleRow(
        'Hide Far-Right Page Scrollbar',
        'Removes browser edge scrollbar',
        state.settings.hidePageScrollbar,
        (v) => {
          state.settings.hidePageScrollbar = v;
          saveSettings();
          applyThemeTokens();
        },
      ),
      makeToggleRow(
        'Hide Account Red Dot',
        'Removes the red notification dot on your top-right profile avatar',
        state.settings.hideProfileDot,
        (v) => {
          state.settings.hideProfileDot = v;
          saveSettings();
          applyThemeTokens();
        },
      ),
      h(
        'div',
        { class: 'mg-row' },
        h('div', { class: 'mg-row-label' }, h('strong', {}, 'Message Font Size'), fontVal),
        fontRange,
      ),
    ),
  );
}

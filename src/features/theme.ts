import { THEMES } from '@/const';
import { state } from '@/state/store';
import { isDarkMode, isMessengerMediaPath, onMessages } from '@/utils/messengerDom';

export function applyThemeTokens(): void {
  const r = document.documentElement;
  const inMessages = onMessages();
  const active = inMessages && state.settings.enabled;
  const theme = THEMES[state.settings.theme] || THEMES.midnightRose;
  const palette = isDarkMode() ? theme.dark : theme.light;
  const accent = state.settings.customAccent || theme.accent;

  r.style.setProperty('--mg-accent', accent);
  r.style.setProperty('--mg-bg', palette.bg);
  r.style.setProperty('--mg-surface', palette.surface);
  r.style.setProperty('--mg-surface-2', palette.surface2);
  r.style.setProperty('--mg-surface-hover', palette.surfaceHover);
  r.style.setProperty('--mg-border', palette.border);
  r.style.setProperty('--mg-bubble-in', palette.bubbleIn);
  r.style.setProperty('--mg-text', palette.text);
  r.style.setProperty('--mg-text-muted', palette.textMuted);
  r.style.setProperty('--mg-sb-width', `${state.settings.sidebarWidth}px`);
  r.style.setProperty('--mg-info-width', `${state.settings.infoWidth}px`);
  r.style.setProperty('--mg-msg-font', `${state.settings.messageFontSize}px`);
  r.style.setProperty(
    '--mg-chat-override-accent',
    state.settings.chatThemeOverride === 'theme' ? accent : '#0084ff',
  );

  r.classList.toggle('mg-on-messages', inMessages);
  r.classList.toggle('mg-active', active);
  r.classList.toggle('mg-theme-on', active);
  r.classList.toggle('mg-override-chat-theme', active && state.settings.chatThemeOverride !== 'off');
  r.classList.toggle('mg-glow', active && !!state.settings.ambientGlow);
  r.classList.toggle('mg-clean-sb', active && !!state.settings.cleanScrollbars);
  r.classList.toggle('mg-hide-page-sb', active && !!state.settings.hidePageScrollbar);
  r.classList.toggle('mg-hide-profile-dot', active && !!state.settings.hideProfileDot);
  r.classList.toggle('mg-mode-full', active && state.settings.listMode === 'full');
  r.classList.toggle('mg-mode-avatars', active && state.settings.listMode === 'avatars');
  r.classList.toggle('mg-mode-hidden', active && state.settings.listMode === 'hidden');
  r.classList.toggle('mg-collapse-tabs', active && !!state.settings.collapseTabs);
  r.classList.toggle('mg-collapse-search', active && !!state.settings.collapseSearch);
  r.classList.toggle('mg-hide-info', active && !!state.settings.hideInfo);
  const inMediaViewer = isMessengerMediaPath();
  r.classList.toggle('mg-media-viewer', inMessages && inMediaViewer);
  r.classList.toggle('mg-zen', active && !!state.settings.zenMode && !inMediaViewer);
  r.classList.toggle('mg-privacy', active && !!state.settings.privacyBlur);
  r.classList.toggle('mg-font-scaled', active && state.settings.messageFontSize !== 15);
  r.classList.toggle(
    'mg-hide-msg-more',
    active && !!state.settings.msgQuickActions && !!state.settings.msgHideMoreBtn,
  );
}

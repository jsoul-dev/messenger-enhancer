export type ListMode = 'full' | 'avatars' | 'hidden';
export type ChatThemeOverride = 'off' | 'default' | 'theme';
export type DrawerTab = 'appearance' | 'layout' | 'pins' | 'tools' | 'cloud';
export type ToolsSubtab = 'folders' | 'notes' | 'aliases' | 'snippets' | 'format';

export interface ThemePalette {
  bg: string;
  surface: string;
  surface2: string;
  surfaceHover: string;
  border: string;
  bubbleIn: string;
  text: string;
  textMuted: string;
}

export interface ThemeDefinition {
  name: string;
  swatch: string;
  accent: string;
  dark: ThemePalette;
  light: ThemePalette;
}

export type ThemeId =
  | 'midnightRose'
  | 'auroraViolet'
  | 'oceanGlass'
  | 'emeraldNoir'
  | 'amberDusk'
  | 'nativePlus';

export interface Settings {
  enabled: boolean;
  theme: ThemeId;
  customAccent: string;
  chatThemeOverride: ChatThemeOverride;
  ambientGlow: boolean;
  cleanScrollbars: boolean;
  hidePageScrollbar: boolean;
  hideProfileDot: boolean;
  listMode: ListMode;
  sidebarWidth: number;
  infoWidth: number;
  collapseTabs: boolean;
  collapseSearch: boolean;
  hideInfo: boolean;
  zenMode: boolean;
  privacyBlur: boolean;
  messageFontSize: number;
  preloadPins: boolean;
  preloadPages: number;
  preloadUntilAll: boolean;
  showSelectionToolbar: boolean;
  autoFormatEnabled: boolean;
  autoFormatMd: string;
  autoFormatFont: string;
  msgQuickActions: boolean;
  msgActionCopy: boolean;
  msgActionEdit: boolean;
  msgActionUnsend: boolean;
  msgActionForward: boolean;
  msgActionPin: boolean;
  msgHideMoreBtn: boolean;
  favGifAutoSend: boolean;
}

export interface PinItem {
  id: string;
  scope: string;
  href: string;
  name: string;
  img: string;
  pinnedAt: number;
}

export interface CloudConfig {
  provider: 'none' | 'gist';
  gistToken: string;
  gistId: string;
  autoSync: boolean;
  lastSyncAt: number;
  lastSyncMsg: string;
}

export interface FolderChat {
  id: string;
  href: string;
  name: string;
  img: string;
}

export interface ChatFolder {
  id: string;
  name: string;
  color: string;
  chatIds: string[];
  chats: FolderChat[];
}

export interface ChatNote {
  text: string;
  name: string;
  href: string;
  updatedAt: number;
}

export interface ChatAlias {
  alias: string;
  orig: string;
  href: string;
}

export interface SnippetItem {
  id: string;
  trigger: string;
  text: string;
}

export interface FavoriteGif {
  id: string;
  url: string;
  previewUrl: string;
  label: string;
  hasBlob?: boolean;
  addedAt: number;
}

export interface ExportBundle {
  version: string;
  updatedAt: string;
  settings: Settings;
  pins: PinItem[];
  folders: ChatFolder[];
  notes: Record<string, ChatNote>;
  aliases: Record<string, ChatAlias>;
  snippets: SnippetItem[];
  favoriteGifs?: FavoriteGif[];
}

export interface RowInfo {
  id: string;
  scope: string;
  href: string;
  name: string;
  img: string;
  titleSpan?: HTMLElement | null;
}

export interface MdStyleDef {
  id: string;
  label: string;
  short: string;
  marker: string;
  example: string;
  block?: boolean;
  cls: string;
}

export interface UnicodeFontDef {
  id: string;
  label: string;
  upper?: number;
  lower?: number;
  digit?: number;
  exc?: Record<string, string>;
  table?: Record<string, string>;
}

export interface SlashContext {
  tb: HTMLElement;
  textNode: Node;
  startOffset: number;
  endOffset: number;
}

export type BooleanSettingKey = {
  [K in keyof Settings]: Settings[K] extends boolean ? K : never;
}[keyof Settings];

import type {
  CloudConfig,
  MdStyleDef,
  Settings,
  SnippetItem,
  ThemeDefinition,
  ThemeId,
  UnicodeFontDef,
} from '@/typings';

export const VERSION = __APP_VERSION__;

export const STORAGE_KEYS = {
  settings: 'mg_settings_v2',
  pins: 'mg_pins_v2',
  cloud: 'mg_cloud_v2',
  folders: 'mg_folders_v2',
  notes: 'mg_notes_v2',
  aliases: 'mg_aliases_v2',
  snippets: 'mg_snippets_v2',
} as const;

export const FOLDER_COLORS = [
  '#ff4f9a',
  '#8b5cf6',
  '#06b6d4',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#3b82f6',
] as const;

export const DEFAULT_SNIPPETS: SnippetItem[] = [
  { id: 'sn_brb', trigger: '!brb', text: 'Be right back!' },
  { id: 'sn_ty', trigger: '!ty', text: 'Thank you so much!' },
];

// Supports regular (/messages/t/), E2EE (/messages/e2ee/t/), Community folders (/messages/c/<id>/),
// and Community channels (/messages/c/<commId>/t/<threadId>/)
export const COMM_CHANNEL_RE = /\/messages\/c\/([^/?#]+)\/t\/([^/?#]+)/;
export const COMM_ROOT_RE = /\/messages\/c\/([^/?#]+)/;
export const THREAD_RE = /\/messages\/(?:e2ee\/)?t\/([^/?#]+)/;
export const THREAD_LINK_SEL = [
  'a[href*="/messages/t/"]:not([href$="/messages/t/"])',
  'a[href*="/messages/e2ee/t/"]:not([href$="/messages/e2ee/t/"])',
  'a[href*="/messages/c/"]:not([href$="/messages/c/"])',
].join(', ');

export const THEMES: Record<ThemeId, ThemeDefinition> = {
  midnightRose: {
    name: 'Midnight Rose',
    swatch: '#ff4f9a',
    accent: '#ff4f9a',
    dark: {
      bg: '#0c0d12',
      surface: '#14161f',
      surface2: '#1d202d',
      surfaceHover: 'rgba(255, 79, 154, 0.11)',
      border: 'rgba(255, 255, 255, 0.08)',
      bubbleIn: '#222534',
      text: '#eef0f6',
      textMuted: '#98a0b3',
    },
    light: {
      bg: '#f5f2f6',
      surface: '#ffffff',
      surface2: '#f6eff4',
      surfaceHover: 'rgba(255, 79, 154, 0.08)',
      border: 'rgba(24, 16, 28, 0.09)',
      bubbleIn: '#f1eaf0',
      text: '#16131c',
      textMuted: '#6a6275',
    },
  },
  auroraViolet: {
    name: 'Aurora Violet',
    swatch: '#8b5cf6',
    accent: '#8b5cf6',
    dark: {
      bg: '#0b0c14',
      surface: '#131522',
      surface2: '#1c1f33',
      surfaceHover: 'rgba(139, 92, 246, 0.13)',
      border: 'rgba(255, 255, 255, 0.08)',
      bubbleIn: '#21253a',
      text: '#eef0fa',
      textMuted: '#959bb5',
    },
    light: {
      bg: '#f3f2f9',
      surface: '#ffffff',
      surface2: '#f0eef9',
      surfaceHover: 'rgba(139, 92, 246, 0.08)',
      border: 'rgba(22, 18, 42, 0.09)',
      bubbleIn: '#ece9f7',
      text: '#141224',
      textMuted: '#65607c',
    },
  },
  oceanGlass: {
    name: 'Ocean Glass',
    swatch: '#06b6d4',
    accent: '#06b6d4',
    dark: {
      bg: '#091118',
      surface: '#101b24',
      surface2: '#172734',
      surfaceHover: 'rgba(6, 182, 212, 0.12)',
      border: 'rgba(255, 255, 255, 0.08)',
      bubbleIn: '#1c2f3e',
      text: '#ebf4f8',
      textMuted: '#8ea8b8',
    },
    light: {
      bg: '#eef5f8',
      surface: '#ffffff',
      surface2: '#eaf3f7',
      surfaceHover: 'rgba(6, 182, 212, 0.09)',
      border: 'rgba(12, 34, 48, 0.09)',
      bubbleIn: '#e5f1f6',
      text: '#0e1d26',
      textMuted: '#57707f',
    },
  },
  emeraldNoir: {
    name: 'Emerald Noir',
    swatch: '#10b981',
    accent: '#10b981',
    dark: {
      bg: '#0a110f',
      surface: '#111c19',
      surface2: '#192924',
      surfaceHover: 'rgba(16, 185, 129, 0.12)',
      border: 'rgba(255, 255, 255, 0.08)',
      bubbleIn: '#1e302b',
      text: '#ecf5f1',
      textMuted: '#8da99e',
    },
    light: {
      bg: '#eff6f3',
      surface: '#ffffff',
      surface2: '#ebf4f0',
      surfaceHover: 'rgba(16, 185, 129, 0.09)',
      border: 'rgba(14, 38, 30, 0.09)',
      bubbleIn: '#e6f2ec',
      text: '#10201a',
      textMuted: '#587268',
    },
  },
  amberDusk: {
    name: 'Amber Dusk',
    swatch: '#f59e0b',
    accent: '#f59e0b',
    dark: {
      bg: '#110f0c',
      surface: '#1a1713',
      surface2: '#25211b',
      surfaceHover: 'rgba(245, 158, 11, 0.12)',
      border: 'rgba(255, 255, 255, 0.08)',
      bubbleIn: '#2c261f',
      text: '#f5f1ea',
      textMuted: '#aba193',
    },
    light: {
      bg: '#f7f4ee',
      surface: '#ffffff',
      surface2: '#f5f0e7',
      surfaceHover: 'rgba(245, 158, 11, 0.09)',
      border: 'rgba(38, 28, 14, 0.09)',
      bubbleIn: '#f1eadf',
      text: '#1f1912',
      textMuted: '#736757',
    },
  },
  nativePlus: {
    name: 'Native +',
    swatch: '#0866ff',
    accent: '#0866ff',
    dark: {
      bg: '#18191b',
      surface: '#222426',
      surface2: '#2d2f33',
      surfaceHover: 'rgba(255, 255, 255, 0.08)',
      border: 'rgba(255, 255, 255, 0.08)',
      bubbleIn: '#303236',
      text: '#e4e6eb',
      textMuted: '#b0b3b8',
    },
    light: {
      bg: '#f2f4f7',
      surface: '#ffffff',
      surface2: '#f0f2f5',
      surfaceHover: 'rgba(0, 0, 0, 0.05)',
      border: 'rgba(0, 0, 0, 0.08)',
      bubbleIn: '#f0f0f0',
      text: '#080809',
      textMuted: '#65686c',
    },
  },
};

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  theme: 'midnightRose',
  customAccent: '',
  chatThemeOverride: 'off',
  ambientGlow: true,
  cleanScrollbars: true,
  hidePageScrollbar: true,
  hideProfileDot: true,
  listMode: 'full',
  sidebarWidth: 350,
  infoWidth: 350,
  collapseTabs: false,
  collapseSearch: false,
  hideInfo: false,
  zenMode: false,
  privacyBlur: false,
  messageFontSize: 15,
  preloadPins: true,
  preloadPages: 5,
  preloadUntilAll: true,
  showSelectionToolbar: true,
  autoFormatEnabled: false,
  autoFormatMd: 'md_bold',
  autoFormatFont: '',
  msgQuickActions: true,
  msgActionCopy: true,
  msgActionEdit: true,
  msgActionUnsend: true,
  msgActionForward: true,
  msgActionPin: true,
  msgHideMoreBtn: true,
};

export const DEFAULT_CLOUD: CloudConfig = {
  provider: 'none',
  gistToken: '',
  gistId: '',
  autoSync: false,
  lastSyncAt: 0,
  lastSyncMsg: '',
};

// Official Facebook Messenger Web markdown syntax (https://www.facebook.com/help/147348452522644):
// _italic_, *bold*, ~strikethrough~, `monospace`, ```\ncodeblock\n```
export const MD_STYLES: MdStyleDef[] = [
  { id: 'md_bold', label: 'Bold', short: 'B', marker: '*', example: '*Bold*', cls: 'mg-md-bold' },
  {
    id: 'md_italic',
    label: 'Italic',
    short: 'I',
    marker: '_',
    example: '_Italic_',
    cls: 'mg-md-italic',
  },
  {
    id: 'md_strike',
    label: 'Strikethrough',
    short: 'S',
    marker: '~',
    example: '~Strike~',
    cls: 'mg-md-strike',
  },
  {
    id: 'md_mono',
    label: 'Monospace',
    short: '</>',
    marker: '`',
    example: '`Mono`',
    cls: 'mg-md-mono',
  },
  {
    id: 'md_code',
    label: 'Code Block',
    short: '{}',
    marker: '```',
    example: '```Code```',
    block: true,
    cls: 'mg-md-code',
  },
];

export const MD_STYLE_IDS = new Set(MD_STYLES.map((s) => s.id));

// Unicode Stylized Fonts (works on Messenger Web, iOS, AND Android!)
export const UNICODE_FONT_DEFS: UnicodeFontDef[] = [
  { id: 'font_sans_bold', label: 'Sans Bold', upper: 0x1d5d4, lower: 0x1d5ee, digit: 0x1d7ec },
  { id: 'font_sans_italic', label: 'Sans Italic', upper: 0x1d608, lower: 0x1d622 },
  { id: 'font_sans_bi', label: 'Sans Bold Italic', upper: 0x1d63c, lower: 0x1d656 },
  { id: 'font_serif_bold', label: 'Serif Bold', upper: 0x1d400, lower: 0x1d41a, digit: 0x1d7ce },
  {
    id: 'font_serif_italic',
    label: 'Serif Italic',
    upper: 0x1d434,
    lower: 0x1d44e,
    exc: { h: '\u210E' },
  },
  { id: 'font_script', label: 'Script', upper: 0x1d4d0, lower: 0x1d4ea },
  { id: 'font_gothic', label: 'Gothic', upper: 0x1d56c, lower: 0x1d586 },
  { id: 'font_mono', label: 'Mono Font', upper: 0x1d670, lower: 0x1d68a, digit: 0x1d7f6 },
  {
    id: 'font_double',
    label: 'Double-Struck',
    upper: 0x1d538,
    lower: 0x1d552,
    digit: 0x1d7d8,
    exc: {
      C: '\u2102',
      H: '\u210D',
      N: '\u2115',
      P: '\u2119',
      Q: '\u211A',
      R: '\u211D',
      Z: '\u2124',
    },
  },
  {
    id: 'font_smallcaps',
    label: 'Small Caps',
    table: {
      a: 'ᴀ',
      b: 'ʙ',
      c: 'ᴄ',
      d: 'ᴅ',
      e: 'ᴇ',
      f: 'ꜰ',
      g: 'ɢ',
      h: 'ʜ',
      i: 'ɪ',
      j: 'ᴊ',
      k: 'ᴋ',
      l: 'ʟ',
      m: 'ᴍ',
      n: 'ɴ',
      o: 'ᴏ',
      p: 'ᴘ',
      q: 'ǫ',
      r: 'ʀ',
      s: 'ꜱ',
      t: 'ᴛ',
      u: 'ᴜ',
      v: 'ᴠ',
      w: 'ᴡ',
      x: 'x',
      y: 'ʏ',
      z: 'ᴢ',
    },
  },
  { id: 'font_fullwidth', label: 'Fullwidth', upper: 0xff21, lower: 0xff41, digit: 0xff10 },
  {
    id: 'font_bubble',
    label: 'Bubble',
    upper: 0x24b6,
    lower: 0x24d0,
    exc: {
      '0': '⓪',
      '1': '①',
      '2': '②',
      '3': '③',
      '4': '④',
      '5': '⑤',
      '6': '⑥',
      '7': '⑦',
      '8': '⑧',
      '9': '⑨',
    },
  },
];

export const UNICODE_FONT_IDS = new Set(UNICODE_FONT_DEFS.map((f) => f.id));

export const GIST_FILENAME = 'messenger-enhancer-sync.json';
export const LEGACY_GIST_FILENAME = 'messenger-glow-sync.json';

import { GM_getValue, GM_setValue } from '$';
import {
  DEFAULT_CLOUD,
  DEFAULT_SETTINGS,
  DEFAULT_SNIPPETS,
  FOLDER_COLORS,
  MD_STYLE_IDS,
  STORAGE_KEYS,
  THEMES,
  UNICODE_FONT_IDS,
  VERSION,
} from '@/const';
import type {
  ChatAlias,
  ChatFolder,
  ChatNote,
  CloudConfig,
  ExportBundle,
  FavoriteGif,
  FolderChat,
  PinItem,
  Settings,
  SnippetItem,
  ThemeId,
} from '@/typings';
import { hooks } from './hooks';

export const store = {
  hasGM: typeof GM_getValue === 'function' && typeof GM_setValue === 'function',
  get<T>(key: string, fallback: T): T {
    try {
      if (this.hasGM) {
        const val = GM_getValue(key, undefined);
        return val === undefined ? fallback : (val as T);
      }
      const raw = localStorage.getItem('mg:' + key);
      return raw == null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown): void {
    try {
      if (this.hasGM) GM_setValue(key, value);
      else localStorage.setItem('mg:' + key, JSON.stringify(value));
    } catch {
      /* ignore quota errors */
    }
  },
};

export function normalizeSettings(raw: unknown): Settings {
  const rec = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  const out = { ...DEFAULT_SETTINGS, ...rec } as Settings & Record<string, unknown>;
  delete out.glassCards;
  if (!THEMES[out.theme as ThemeId]) out.theme = DEFAULT_SETTINGS.theme;
  if (!['off', 'default', 'theme'].includes(out.chatThemeOverride)) out.chatThemeOverride = 'off';
  if (!['full', 'avatars', 'hidden'].includes(out.listMode)) out.listMode = 'full';
  out.sidebarWidth = Math.min(420, Math.max(260, Number(out.sidebarWidth) || 350));
  out.infoWidth = Math.min(480, Math.max(240, Number(out.infoWidth) || 350));
  out.messageFontSize = Math.min(18, Math.max(13, Number(out.messageFontSize) || 15));
  out.preloadPages = Math.min(25, Math.max(1, Math.round(Number(out.preloadPages) || 5)));
  out.preloadUntilAll = Boolean(out.preloadUntilAll);
  out.showSelectionToolbar = out.showSelectionToolbar !== false;
  out.autoFormatEnabled = Boolean(out.autoFormatEnabled);
  // Migrate v2.3.0 single autoFormatStyle to dual autoFormatMd + autoFormatFont
  if (
    typeof rec.autoFormatStyle === 'string' &&
    rec.autoFormatMd === undefined &&
    rec.autoFormatFont === undefined
  ) {
    if (MD_STYLE_IDS.has(rec.autoFormatStyle)) {
      out.autoFormatMd = rec.autoFormatStyle;
      out.autoFormatFont = '';
    } else if (UNICODE_FONT_IDS.has(rec.autoFormatStyle)) {
      out.autoFormatMd = '';
      out.autoFormatFont = rec.autoFormatStyle;
    }
  }
  delete out.autoFormatStyle;
  if (!MD_STYLE_IDS.has(out.autoFormatMd)) out.autoFormatMd = '';
  if (!UNICODE_FONT_IDS.has(out.autoFormatFont)) out.autoFormatFont = '';
  out.msgQuickActions = out.msgQuickActions !== false;
  out.msgActionCopy = out.msgActionCopy !== false;
  out.msgActionEdit = out.msgActionEdit !== false;
  out.msgActionUnsend = out.msgActionUnsend !== false;
  out.msgActionForward = out.msgActionForward !== false;
  out.msgActionPin = out.msgActionPin !== false;
  out.msgHideMoreBtn = out.msgHideMoreBtn !== false;
  out.favGifAutoSend = out.favGifAutoSend !== false;
  return out as Settings;
}

export function normalizePins(raw: unknown): PinItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const clean: PinItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object' || !('id' in item) || !item.id) continue;
    const rec = item as Record<string, unknown>;
    const scope = typeof rec.scope === 'string' && rec.scope ? rec.scope : 'inbox';
    const dedupeKey = `${scope}::${String(rec.id)}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    clean.push({
      id: String(rec.id),
      scope,
      href: String(rec.href || `/messages/t/${String(rec.id)}/`),
      name: String(rec.name || 'Chat'),
      img: typeof rec.img === 'string' ? rec.img : '',
      pinnedAt: Number(rec.pinnedAt) || Date.now(),
    });
  }
  return clean;
}

export function normalizeCloud(raw: unknown): CloudConfig {
  return {
    ...DEFAULT_CLOUD,
    ...(raw && typeof raw === 'object' ? (raw as Partial<CloudConfig>) : {}),
  };
}

export function normalizeFolders(raw: unknown): ChatFolder[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: ChatFolder[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const f = item as Record<string, unknown>;
    if (!f.id || !f.name || seen.has(String(f.id))) continue;
    seen.add(String(f.id));
    const chatMap = new Map<string, FolderChat>();
    if (Array.isArray(f.chats)) {
      for (const c of f.chats) {
        if (!c || typeof c !== 'object' || !('id' in c) || !c.id) continue;
        const cr = c as Record<string, unknown>;
        const id = String(cr.id);
        chatMap.set(id, {
          id,
          href: String(cr.href || `/messages/t/${id}/`),
          name: String(cr.name || 'Chat').replace(/^Conversation titled\s+/i, '').trim() || 'Chat',
          img: typeof cr.img === 'string' ? cr.img : '',
        });
      }
    }
    if (Array.isArray(f.chatIds)) {
      for (const rawId of f.chatIds) {
        const id = String(rawId || '');
        if (id && !chatMap.has(id)) {
          chatMap.set(id, { id, href: `/messages/t/${id}/`, name: 'Chat', img: '' });
        }
      }
    }
    const chats = [...chatMap.values()];
    out.push({
      id: String(f.id),
      name: String(f.name).trim().slice(0, 32),
      color:
        typeof f.color === 'string' && f.color
          ? f.color
          : FOLDER_COLORS[out.length % FOLDER_COLORS.length],
      chatIds: chats.map((c) => c.id),
      chats,
    });
  }
  return out;
}

export function normalizeNotes(raw: unknown): Record<string, ChatNote> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, ChatNote> = {};
  for (const [id, val] of Object.entries(raw)) {
    if (!id || !val || typeof val !== 'object') continue;
    const rec = val as Record<string, unknown>;
    const text = typeof rec.text === 'string' ? rec.text : '';
    if (!text.trim()) continue;
    out[String(id)] = {
      text,
      name: typeof rec.name === 'string' ? rec.name : 'Chat',
      href: typeof rec.href === 'string' ? rec.href : `/messages/t/${id}/`,
      updatedAt: Number(rec.updatedAt) || Date.now(),
    };
  }
  return out;
}

export function normalizeAliases(raw: unknown): Record<string, ChatAlias> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, ChatAlias> = {};
  for (const [id, val] of Object.entries(raw)) {
    if (!id) continue;
    const rec = val && typeof val === 'object' ? (val as Record<string, unknown>) : null;
    const name =
      typeof val === 'string'
        ? val.trim()
        : typeof rec?.alias === 'string'
          ? rec.alias.trim()
          : '';
    if (!name) continue;
    out[String(id)] = {
      alias: name.slice(0, 64),
      orig: typeof rec?.orig === 'string' ? rec.orig : '',
      href: typeof rec?.href === 'string' ? rec.href : `/messages/t/${id}/`,
    };
  }
  return out;
}

export function normalizeSnippets(raw: unknown): SnippetItem[] {
  if (!Array.isArray(raw)) return DEFAULT_SNIPPETS.map((s) => ({ ...s }));
  const seen = new Set<string>();
  const out: SnippetItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const s = item as Record<string, unknown>;
    if (!s.trigger || typeof s.text !== 'string') continue;
    let trig = String(s.trigger).trim().toLowerCase().replace(/\s+/g, '');
    if (!trig) continue;
    // Auto-migrate legacy "/" snippet prefixes to "!" so they never conflict with Messenger's /silent
    if (trig.startsWith('/')) trig = '!' + trig.slice(1);
    else if (!trig.startsWith('!')) trig = '!' + trig;
    if (trig.length < 2) continue;
    if (seen.has(trig)) continue;
    seen.add(trig);
    out.push({
      id: String(s.id || 'sn_' + Math.random().toString(36).slice(2, 9)),
      trigger: trig,
      text: s.text,
    });
  }
  return out;
}

export function normalizeFavoriteGifs(raw: unknown): FavoriteGif[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: FavoriteGif[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const g = item as Record<string, unknown>;
    const url = typeof g.url === 'string' ? g.url.trim() : '';
    if (!url || !/^https?:\/\//i.test(url)) continue;
    if (seen.has(url)) continue;
    seen.add(url);
    out.push({
      id: String(g.id || 'gif_' + Math.random().toString(36).slice(2, 9)),
      url,
      previewUrl:
        typeof g.previewUrl === 'string' && /^https?:\/\//i.test(g.previewUrl)
          ? g.previewUrl.trim()
          : url,
      label: typeof g.label === 'string' ? g.label.trim().slice(0, 80) : '',
      hasBlob: Boolean(g.hasBlob),
      addedAt: Number(g.addedAt) || Date.now(),
    });
  }
  return out;
}

export const state = {
  settings: normalizeSettings(store.get(STORAGE_KEYS.settings, {})),
  pins: normalizePins(store.get(STORAGE_KEYS.pins, [])),
  cloud: normalizeCloud(store.get(STORAGE_KEYS.cloud, {})),
  folders: normalizeFolders(store.get(STORAGE_KEYS.folders, [])),
  notes: normalizeNotes(store.get(STORAGE_KEYS.notes, {})),
  aliases: normalizeAliases(store.get(STORAGE_KEYS.aliases, {})),
  snippets: normalizeSnippets(store.get(STORAGE_KEYS.snippets, null)),
  favoriteGifs: normalizeFavoriteGifs(store.get(STORAGE_KEYS.favoriteGifs, [])),
  activeFolderId: '',
};

export function saveSettings(triggerCloud = true): void {
  store.set(STORAGE_KEYS.settings, state.settings);
  if (triggerCloud) hooks.scheduleCloudPush();
}

export function savePins(triggerCloud = true): void {
  store.set(STORAGE_KEYS.pins, state.pins);
  if (triggerCloud) hooks.scheduleCloudPush();
}

export function saveFolders(triggerCloud = true): void {
  store.set(STORAGE_KEYS.folders, state.folders);
  if (triggerCloud) hooks.scheduleCloudPush();
}

export function saveNotes(triggerCloud = true): void {
  store.set(STORAGE_KEYS.notes, state.notes);
  if (triggerCloud) hooks.scheduleCloudPush();
}

export function saveAliases(triggerCloud = true): void {
  store.set(STORAGE_KEYS.aliases, state.aliases);
  if (triggerCloud) hooks.scheduleCloudPush();
}

export function saveSnippets(triggerCloud = true): void {
  store.set(STORAGE_KEYS.snippets, state.snippets);
  if (triggerCloud) hooks.scheduleCloudPush();
}

export function saveFavoriteGifs(triggerCloud = true): void {
  store.set(STORAGE_KEYS.favoriteGifs, state.favoriteGifs);
  if (triggerCloud) hooks.scheduleCloudPush();
}

export function saveCloud(): void {
  store.set(STORAGE_KEYS.cloud, state.cloud);
}

export function exportBundle(): ExportBundle {
  return {
    version: VERSION,
    updatedAt: new Date().toISOString(),
    settings: state.settings,
    pins: state.pins,
    folders: state.folders,
    notes: state.notes,
    aliases: state.aliases,
    snippets: state.snippets,
    favoriteGifs: state.favoriteGifs,
  };
}

export function importBundle(parsed: unknown, triggerCloud = false): void {
  if (!parsed || typeof parsed !== 'object') return;
  const p = parsed as Record<string, unknown>;
  if (p.settings) state.settings = normalizeSettings(p.settings);
  if (Array.isArray(p.pins)) state.pins = normalizePins(p.pins);
  if (Array.isArray(p.folders)) state.folders = normalizeFolders(p.folders);
  if (p.notes && typeof p.notes === 'object') state.notes = normalizeNotes(p.notes);
  if (p.aliases && typeof p.aliases === 'object') state.aliases = normalizeAliases(p.aliases);
  if (Array.isArray(p.snippets)) state.snippets = normalizeSnippets(p.snippets);
  if (Array.isArray(p.favoriteGifs)) state.favoriteGifs = normalizeFavoriteGifs(p.favoriteGifs);
  saveSettings(triggerCloud);
  savePins(triggerCloud);
  saveFolders(triggerCloud);
  saveNotes(triggerCloud);
  saveAliases(triggerCloud);
  saveSnippets(triggerCloud);
  saveFavoriteGifs(triggerCloud);
}

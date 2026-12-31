import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { DEFAULT_SETTINGS, DEFAULT_SNIPPETS, FOLDER_COLORS, STORAGE_KEYS, VERSION } from '@/const';
import { hooks } from '@/state/hooks';
import {
  exportBundle,
  importBundle,
  normalizeAliases,
  normalizeCloud,
  normalizeFavoriteGifs,
  normalizeFolders,
  normalizeNotes,
  normalizePins,
  normalizeSettings,
  normalizeSnippets,
  state,
  store,
} from '@/state/store';
import { __resetGmMock } from './gm-mock.mjs';

describe('state normalizers', () => {
  it('clamps numeric settings, falls back invalid enums, and removes legacy keys', () => {
    const out = normalizeSettings({
      theme: 'nonexistent',
      chatThemeOverride: 'bad',
      listMode: 'invalid',
      sidebarWidth: 999,
      infoWidth: 100,
      messageFontSize: 40,
      preloadPages: 0.2,
      glassCards: true,
      autoFormatMd: 'md_invalid',
      autoFormatFont: 'font_invalid',
      showSelectionToolbar: false,
      favGifAutoSend: false,
    });

    assert.equal(out.theme, DEFAULT_SETTINGS.theme);
    assert.equal(out.chatThemeOverride, 'off');
    assert.equal(out.listMode, 'full');
    assert.equal(out.sidebarWidth, 420);
    assert.equal(out.infoWidth, 240);
    assert.equal(out.messageFontSize, 18);
    assert.equal(out.preloadPages, 1);
    assert.equal(out.autoFormatMd, '');
    assert.equal(out.autoFormatFont, '');
    assert.equal(out.showSelectionToolbar, false);
    assert.equal(out.favGifAutoSend, false);
    assert.equal('glassCards' in out, false);
    assert.equal('autoFormatStyle' in out, false);
  });

  it('migrates legacy v2.3.0 autoFormatStyle into dual autoFormatMd / autoFormatFont fields', () => {
    const fromMd = normalizeSettings({ autoFormatStyle: 'md_italic' });
    assert.equal(fromMd.autoFormatMd, 'md_italic');
    assert.equal(fromMd.autoFormatFont, '');

    const fromFont = normalizeSettings({ autoFormatStyle: 'font_gothic' });
    assert.equal(fromFont.autoFormatMd, '');
    assert.equal(fromFont.autoFormatFont, 'font_gothic');

    // Does not clobber explicit dual fields
    const alreadyMigrated = normalizeSettings({
      autoFormatStyle: 'md_italic',
      autoFormatMd: 'md_bold',
      autoFormatFont: 'font_sans_bold',
    });
    assert.equal(alreadyMigrated.autoFormatMd, 'md_bold');
    assert.equal(alreadyMigrated.autoFormatFont, 'font_sans_bold');
  });

  it('normalizes and deduplicates pins per scope', () => {
    const pins = normalizePins([
      null,
      { name: 'Missing ID' },
      { id: '100', name: 'Alice' },
      { id: '100', scope: 'inbox', name: 'Alice Duplicate' },
      { id: '100', scope: 'c:999', name: 'Community Channel', href: '/messages/c/999/t/100/' },
    ]);

    assert.equal(pins.length, 2);
    assert.equal(pins[0].scope, 'inbox');
    assert.equal(pins[0].href, '/messages/t/100/');
    assert.equal(pins[0].name, 'Alice');
    assert.equal(pins[1].scope, 'c:999');
    assert.equal(pins[1].href, '/messages/c/999/t/100/');
  });

  it('normalizes folders, merges legacy chatIds, cleans titles, and assigns fallback colors', () => {
    const folders = normalizeFolders([
      {
        id: 'f1',
        name: '  Work Projects With A Very Long Folder Name That Exceeds Limit  ',
        chats: [
          { id: '11', name: 'Conversation titled Design Team', img: 'https://img.test/a.jpg' },
        ],
        chatIds: ['11', '22'],
      },
      { id: 'f1', name: 'Duplicate Folder ID' },
      { id: 'f2', name: 'Friends', color: '#123456', chats: [] },
    ]);

    assert.equal(folders.length, 2);
    assert.equal(folders[0].name.length, 32);
    assert.equal(folders[0].color, FOLDER_COLORS[0]);
    assert.deepEqual(folders[0].chatIds, ['11', '22']);
    assert.equal(folders[0].chats[0].name, 'Design Team');
    assert.equal(folders[0].chats[1].href, '/messages/t/22/');
    assert.equal(folders[1].color, '#123456');
  });

  it('normalizes notes and aliases while dropping blank entries', () => {
    const notes = normalizeNotes({
      '10': { text: 'Follow up Friday', name: 'Bob', updatedAt: 1234 },
      '11': { text: '   ' },
    });
    assert.deepEqual(Object.keys(notes), ['10']);
    assert.equal(notes['10'].href, '/messages/t/10/');
    assert.equal(notes['10'].updatedAt, 1234);

    const aliases = normalizeAliases({
      '20': 'Mom',
      '21': { alias: '  ' + 'A'.repeat(80), orig: 'Original Name' },
      '22': { alias: '   ' },
    });
    assert.deepEqual(Object.keys(aliases), ['20', '21']);
    assert.equal(aliases['20'].alias, 'Mom');
    assert.equal(aliases['20'].href, '/messages/t/20/');
    assert.equal(aliases['21'].alias.length, 64);
    assert.equal(aliases['21'].orig, 'Original Name');
  });

  it('normalizes snippets and auto-migrates legacy "/" triggers to "!"', () => {
    assert.deepEqual(normalizeSnippets(null), DEFAULT_SNIPPETS);

    const snippets = normalizeSnippets([
      { id: 's1', trigger: '/BRB', text: 'Be right back' },
      { id: 's2', trigger: '!brb', text: 'Duplicate trigger ignored' },
      { id: 's3', trigger: 'omw', text: 'On my way!' },
      { id: 's4', trigger: '/', text: 'Too short' },
      { id: 's5', trigger: '!', text: 'Also too short' },
    ]);

    assert.equal(snippets.length, 2);
    assert.equal(snippets[0].trigger, '!brb');
    assert.equal(snippets[0].text, 'Be right back');
    assert.equal(snippets[1].trigger, '!omw');
  });

  it('normalizes favorite GIFs, validates HTTP(S) URLs, and deduplicates', () => {
    const gifs = normalizeFavoriteGifs([
      { url: 'javascript:alert(1)', label: 'bad' },
      {
        id: 'g1',
        url: 'https://media.giphy.com/media/abc123/giphy.gif',
        previewUrl: 'not-a-url',
        label: '  Party  ',
        hasBlob: true,
        addedAt: 555,
      },
      { url: 'https://media.giphy.com/media/abc123/giphy.gif', label: 'Duplicate' },
    ]);

    assert.equal(gifs.length, 1);
    assert.equal(gifs[0].previewUrl, gifs[0].url);
    assert.equal(gifs[0].label, 'Party');
    assert.equal(gifs[0].hasBlob, true);
    assert.equal(gifs[0].addedAt, 555);
  });

  it('normalizes cloud config defaults cleanly', () => {
    const cfg = normalizeCloud({ gistId: 'abc', autoSync: true });
    assert.equal(cfg.provider, 'none');
    assert.equal(cfg.gistId, 'abc');
    assert.equal(cfg.autoSync, true);
  });
});

describe('bundle export/import & GM persistence', () => {
  let cloudPushCalls = 0;
  const origScheduleCloudPush = hooks.scheduleCloudPush;

  beforeEach(() => {
    __resetGmMock();
    cloudPushCalls = 0;
    hooks.scheduleCloudPush = () => {
      cloudPushCalls++;
    };
    state.settings = normalizeSettings({});
    state.pins = [];
    state.folders = [];
    state.notes = {};
    state.aliases = {};
    state.snippets = normalizeSnippets(null);
    state.favoriteGifs = [];
  });

  it('round-trips full exportBundle / importBundle and persists via GM storage', () => {
    importBundle(
      {
        settings: { theme: 'oceanGlass', sidebarWidth: 380 },
        pins: [{ id: '42', name: 'Pinned Chat' }],
        folders: [{ id: 'f1', name: 'VIP', chatIds: ['42'] }],
        notes: { '42': { text: 'Important note' } },
        aliases: { '42': 'Bestie' },
        snippets: [{ id: 's1', trigger: '/hi', text: 'Hello!' }],
        favoriteGifs: [{ id: 'g1', url: 'https://media.giphy.com/media/xyz789/giphy.gif' }],
      },
      false,
    );

    assert.equal(cloudPushCalls, 0);

    const exported = exportBundle();
    assert.equal(exported.version, VERSION);
    assert.ok(!Number.isNaN(Date.parse(exported.updatedAt)));
    assert.equal(exported.settings.theme, 'oceanGlass');
    assert.equal(exported.settings.sidebarWidth, 380);
    assert.equal(exported.pins[0].id, '42');
    assert.equal(exported.folders[0].name, 'VIP');
    assert.equal(exported.notes['42'].text, 'Important note');
    assert.equal(exported.aliases['42'].alias, 'Bestie');
    assert.equal(exported.snippets[0].trigger, '!hi');
    assert.equal(exported.favoriteGifs[0].id, 'g1');

    // Verify persisted into GM store
    const storedSettings = store.get(STORAGE_KEYS.settings, DEFAULT_SETTINGS);
    assert.equal(storedSettings.theme, 'oceanGlass');

    // Triggering cloud sync invokes scheduleCloudPush when requested
    importBundle({ settings: { theme: 'emeraldNoir' } }, true);
    assert.ok(cloudPushCalls > 0);

    // Invalid payloads are safely ignored
    importBundle(null, false);
    assert.equal(state.settings.theme, 'emeraldNoir');

    hooks.scheduleCloudPush = origScheduleCloudPush;
  });
});

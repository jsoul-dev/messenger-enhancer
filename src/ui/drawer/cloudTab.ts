import { DEFAULT_SETTINGS } from '@/const';
import { hooks } from '@/state/hooks';
import { exportBundle, importBundle, saveCloud, saveSettings, state, store } from '@/state/store';
import { confirmModal } from '@/ui/modal';
import { cloudPull, cloudPush } from '@/utils/cloudSync';
import { h, toast } from '@/utils/dom';
import { makeToggleRow } from './helpers';

export function renderCloudTab(drawerBody: HTMLElement, rerender: () => void): void {
  const tokenInput = h('input', {
    class: 'mg-input',
    type: 'password',
    placeholder: 'ghp_... (GitHub token with gist scope)',
    value: state.cloud.gistToken || '',
    onChange: (e: Event) => {
      state.cloud.gistToken = (e.target as HTMLInputElement).value.trim();
      saveCloud();
    },
  });
  const gistIdInput = h('input', {
    class: 'mg-input',
    type: 'text',
    placeholder: 'Leave blank to auto-create private Gist',
    value: state.cloud.gistId || '',
    onChange: (e: Event) => {
      state.cloud.gistId = (e.target as HTMLInputElement).value.trim();
      saveCloud();
    },
  });

  const fileInput = h('input', {
    type: 'file',
    accept: 'application/json,.json',
    style: { display: 'none' },
    onChange: async (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        confirmModal({
          title: 'Import JSON Backup?',
          message: `Import "${file.name}"? This will overwrite your current local settings, pins, folders, notes, aliases, and snippets.`,
          confirmLabel: 'Import & Overwrite',
          onConfirm: () => {
            importBundle(parsed, true);
            hooks.applyAll();
            rerender();
            toast('Imported backup successfully');
          },
        });
      } catch {
        toast('Invalid JSON backup file');
      }
      fileInput.value = '';
    },
  });

  drawerBody.append(
    h(
      'div',
      { class: 'mg-section' },
      h('p', { class: 'mg-section-title' }, 'Violentmonkey Native Storage'),
      h(
        'small',
        { style: { color: 'var(--mg-text-muted)' } },
        store.hasGM
          ? 'Active via GM_setValue. Enable Sync inside Violentmonkey Settings (Google Drive / Dropbox / OneDrive / WebDAV) to sync automatically across all devices!'
          : 'Running with localStorage fallback (install in Violentmonkey for GM storage & native sync).',
      ),
    ),
    h(
      'div',
      { class: 'mg-section' },
      h('p', { class: 'mg-section-title' }, 'Optional GitHub Gist Cloud Sync'),
      h(
        'small',
        { style: { color: 'var(--mg-text-muted)' } },
        'Sync settings & pinned chats directly to a private GitHub Gist without third-party servers.',
      ),
      tokenInput,
      gistIdInput,
      makeToggleRow(
        'Auto-Push on Change',
        'Syncs changes automatically after 2s',
        state.cloud.autoSync,
        (v) => {
          state.cloud.autoSync = v;
          saveCloud();
        },
      ),
      h(
        'div',
        { class: 'mg-btn-row' },
        h(
          'button',
          {
            class: 'mg-btn mg-btn-primary',
            type: 'button',
            onClick: () => {
              state.cloud.gistToken = tokenInput.value.trim();
              state.cloud.gistId = gistIdInput.value.trim();
              saveCloud();
              if (!state.cloud.gistToken || !state.cloud.gistId) {
                void cloudPush(false);
                return;
              }
              confirmModal({
                title: 'Overwrite GitHub Gist?',
                message:
                  'This will overwrite your existing cloud backup in GitHub Gist with your current local settings, pins, folders, notes, aliases, and snippets.',
                confirmLabel: 'Push & Overwrite',
                onConfirm: () => {
                  void cloudPush(false);
                },
              });
            },
          },
          'Push to Cloud',
        ),
        h(
          'button',
          {
            class: 'mg-btn',
            type: 'button',
            onClick: () => {
              state.cloud.gistToken = tokenInput.value.trim();
              state.cloud.gistId = gistIdInput.value.trim();
              saveCloud();
              if (!state.cloud.gistToken || !state.cloud.gistId) {
                void cloudPull(false);
                return;
              }
              confirmModal({
                title: 'Pull from GitHub Gist?',
                message:
                  'This will overwrite your current local settings, pins, folders, notes, aliases, and snippets with the backup stored in your GitHub Gist.',
                confirmLabel: 'Pull & Overwrite',
                onConfirm: () => {
                  void cloudPull(false);
                },
              });
            },
          },
          'Pull from Cloud',
        ),
      ),
      state.cloud.lastSyncMsg
        ? h('small', { style: { color: 'var(--mg-accent)' } }, state.cloud.lastSyncMsg)
        : null,
    ),
    h(
      'div',
      { class: 'mg-section' },
      h('p', { class: 'mg-section-title' }, 'Local JSON Backup'),
      fileInput,
      h(
        'div',
        { class: 'mg-btn-row' },
        h(
          'button',
          {
            class: 'mg-btn',
            type: 'button',
            onClick: () => {
              const blob = new Blob([JSON.stringify(exportBundle(), null, 2)], {
                type: 'application/json',
              });
              const url = URL.createObjectURL(blob);
              const a = h('a', { href: url, download: 'messenger-enhancer-backup.json' });
              a.click();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
              toast('Downloaded backup JSON');
            },
          },
          'Export .json',
        ),
        h(
          'button',
          {
            class: 'mg-btn',
            type: 'button',
            onClick: () => fileInput.click(),
          },
          'Import .json',
        ),
      ),
      h(
        'div',
        { class: 'mg-btn-row' },
        h(
          'button',
          {
            class: 'mg-btn',
            type: 'button',
            onClick: async () => {
              try {
                await navigator.clipboard.writeText(JSON.stringify(exportBundle(), null, 2));
                toast('Copied full backup JSON');
              } catch {
                toast('Clipboard blocked — use Export .json');
              }
            },
          },
          'Copy JSON',
        ),
        h(
          'button',
          {
            class: 'mg-btn',
            type: 'button',
            onClick: () => {
              confirmModal({
                title: 'Reset All Settings to Defaults?',
                message:
                  'This will reset all theme, layout, and formatting preferences back to their default values. Your pins, folders, notes, aliases, and snippets will be kept.',
                confirmLabel: 'Reset Defaults',
                onConfirm: () => {
                  state.settings = { ...DEFAULT_SETTINGS };
                  saveSettings();
                  hooks.applyAll();
                  rerender();
                  toast('Settings reset to defaults');
                },
              });
            },
          },
          'Reset Defaults',
        ),
      ),
    ),
  );
}

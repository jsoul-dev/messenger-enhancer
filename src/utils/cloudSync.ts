import { GM_xmlhttpRequest } from '$';
import { GIST_FILENAME, LEGACY_GIST_FILENAME } from '@/const';
import { hooks } from '@/state/hooks';
import { exportBundle, importBundle, saveCloud, state } from '@/state/store';
import { toast } from '@/utils/dom';

interface SimpleFetchResponse {
  ok: boolean;
  status: number;
  text: () => Promise<string>;
  json: () => Promise<Record<string, unknown>>;
}

interface SimpleFetchOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE' | 'HEAD';
  headers?: Record<string, string>;
  body?: string;
}

function gmFetch(url: string, options: SimpleFetchOptions = {}): Promise<SimpleFetchResponse> {
  return new Promise((resolve, reject) => {
    if (typeof GM_xmlhttpRequest === 'function') {
      GM_xmlhttpRequest({
        method: options.method || 'GET',
        url,
        headers: options.headers || {},
        data: options.body || undefined,
        onload: (res) => {
          resolve({
            ok: res.status >= 200 && res.status < 300,
            status: res.status,
            text: () => Promise.resolve(res.responseText),
            json: () => Promise.resolve(JSON.parse(res.responseText || '{}')),
          });
        },
        onerror: () => reject(new Error('Network error (check @connect permission)')),
        ontimeout: () => reject(new Error('Request timed out')),
      });
    } else {
      fetch(url, options).then(
        (res) =>
          resolve({
            ok: res.ok,
            status: res.status,
            text: () => res.text(),
            json: () => res.json(),
          }),
        reject,
      );
    }
  });
}

export async function cloudPush(silent = false): Promise<boolean> {
  if (!state.cloud.gistToken) {
    if (!silent) toast('Add a GitHub token in Cloud & Backup first');
    return false;
  }
  const payload = JSON.stringify(exportBundle(), null, 2);

  const headers = {
    Authorization: `Bearer ${state.cloud.gistToken.trim()}`,
    Accept: 'application/vnd.github+json',
    'Content-Type': 'application/json',
  };

  try {
    const isUpdate = Boolean(state.cloud.gistId && state.cloud.gistId.trim());
    const url = isUpdate
      ? `https://api.github.com/gists/${encodeURIComponent(state.cloud.gistId.trim())}`
      : 'https://api.github.com/gists';
    const body = JSON.stringify({
      description: 'Messenger Enhancer — Settings & Pinned Chats Sync',
      ...(isUpdate ? {} : { public: false }),
      files: { [GIST_FILENAME]: { content: payload } },
    });

    const res = await gmFetch(url, { method: isUpdate ? 'PATCH' : 'POST', headers, body });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(`HTTP ${res.status}${errText ? ': ' + errText.slice(0, 80) : ''}`);
    }
    const data = await res.json();
    if (typeof data.id === 'string' && !isUpdate) state.cloud.gistId = data.id;
    state.cloud.provider = 'gist';
    state.cloud.lastSyncAt = Date.now();
    state.cloud.lastSyncMsg = `Pushed ${new Date().toLocaleTimeString()}`;
    saveCloud();
    hooks.refreshDrawer();
    if (!silent) toast(isUpdate ? 'Synced to GitHub Gist' : 'Created private Gist & synced');
    return true;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    state.cloud.lastSyncMsg = `Push failed: ${msg}`;
    saveCloud();
    hooks.refreshDrawer();
    if (!silent) toast(`Cloud push failed: ${msg}`);
    return false;
  }
}

export async function cloudPull(silent = false): Promise<boolean> {
  if (!state.cloud.gistToken || !state.cloud.gistId) {
    if (!silent) toast('Enter both GitHub Token and Gist ID to pull');
    return false;
  }
  const headers = {
    Authorization: `Bearer ${state.cloud.gistToken.trim()}`,
    Accept: 'application/vnd.github+json',
  };
  try {
    const res = await gmFetch(
      `https://api.github.com/gists/${encodeURIComponent(state.cloud.gistId.trim())}`,
      { method: 'GET', headers },
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const files = (data.files || {}) as Record<string, { content?: string }>;
    const file = files[GIST_FILENAME] || files[LEGACY_GIST_FILENAME] || Object.values(files)[0];
    if (!file?.content) throw new Error('Sync file not found in Gist');
    const parsed = JSON.parse(file.content);
    importBundle(parsed, false);
    state.cloud.provider = 'gist';
    state.cloud.lastSyncAt = Date.now();
    state.cloud.lastSyncMsg = `Pulled ${new Date().toLocaleTimeString()}`;
    saveCloud();
    hooks.applyAll();
    hooks.refreshDrawer();
    if (!silent) toast('Restored all settings, pins & tools from GitHub Gist');
    return true;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    state.cloud.lastSyncMsg = `Pull failed: ${msg}`;
    saveCloud();
    hooks.refreshDrawer();
    if (!silent) toast(`Cloud pull failed: ${msg}`);
    return false;
  }
}

let autoSyncTimer = 0;

export function scheduleCloudPush(): void {
  if (!state.cloud.autoSync || !state.cloud.gistToken) return;
  window.clearTimeout(autoSyncTimer);
  autoSyncTimer = window.setTimeout(() => {
    void cloudPush(true);
  }, 2000);
}

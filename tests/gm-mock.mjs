const store = new Map();
const listeners = new Map();
let xhrHandler = null;

export function GM_getValue(key, defaultValue) {
  return store.has(key) ? store.get(key) : defaultValue;
}

export function GM_setValue(key, value) {
  const prev = store.get(key);
  store.set(key, value);
  const fns = listeners.get(key);
  if (fns) {
    for (const fn of fns) fn(key, prev, value, false);
  }
}

export function GM_addValueChangeListener(key, callback) {
  if (!listeners.has(key)) listeners.set(key, new Set());
  listeners.get(key).add(callback);
  return `${key}:${listeners.get(key).size}`;
}

export function GM_addStyle() {
  return null;
}

export function GM_registerMenuCommand() {
  return 1;
}

export function GM_xmlhttpRequest(details) {
  if (typeof xhrHandler !== 'function') {
    throw new Error('Unexpected GM_xmlhttpRequest call without a mock handler');
  }

  queueMicrotask(() => {
    try {
      const result = xhrHandler(details);
      if (result?.error) {
        details.onerror?.(result.error);
      } else if (result?.timeout) {
        details.ontimeout?.();
      } else {
        details.onload?.({
          status: result?.status ?? 200,
          responseText:
            typeof result?.responseText === 'string'
              ? result.responseText
              : JSON.stringify(result?.json ?? {}),
        });
      }
    } catch (err) {
      details.onerror?.(err);
    }
  });
}

export const unsafeWindow = globalThis;

export function __setGmXhrHandler(fn) {
  xhrHandler = fn;
}

export function __resetGmMock() {
  store.clear();
  listeners.clear();
  xhrHandler = null;
}

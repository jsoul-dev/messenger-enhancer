import { MD_STYLES, UNICODE_FONT_DEFS } from '@/const';
import { state } from '@/state/store';

// Build exact forward maps + unified reverse map (so switching or clearing Unicode fonts is 100% lossless!)
const UNICODE_FONT_MAPS = new Map<string, Map<string, string>>();
const UNICODE_REVERSE_MAP = new Map<string, string>();

for (const def of UNICODE_FONT_DEFS) {
  const map = new Map<string, string>();
  if (def.table) {
    for (const [k, v] of Object.entries(def.table)) {
      map.set(k, v);
      if (v !== k && !UNICODE_REVERSE_MAP.has(v)) UNICODE_REVERSE_MAP.set(v, k);
    }
  }
  if (def.upper) {
    for (let i = 0; i < 26; i++) {
      const ch = String.fromCharCode(65 + i);
      const mapped = def.exc?.[ch] || String.fromCodePoint(def.upper + i);
      map.set(ch, mapped);
      if (!UNICODE_REVERSE_MAP.has(mapped)) UNICODE_REVERSE_MAP.set(mapped, ch);
    }
  }
  if (def.lower) {
    for (let i = 0; i < 26; i++) {
      const ch = String.fromCharCode(97 + i);
      const mapped = def.exc?.[ch] || String.fromCodePoint(def.lower + i);
      map.set(ch, mapped);
      if (!UNICODE_REVERSE_MAP.has(mapped)) UNICODE_REVERSE_MAP.set(mapped, ch);
    }
  }
  if (def.digit) {
    for (let i = 0; i < 10; i++) {
      const ch = String(i);
      const mapped = def.exc?.[ch] || String.fromCodePoint(def.digit + i);
      map.set(ch, mapped);
      if (!UNICODE_REVERSE_MAP.has(mapped)) UNICODE_REVERSE_MAP.set(mapped, ch);
    }
  } else if (def.exc) {
    for (const [k, v] of Object.entries(def.exc)) {
      if (!map.has(k)) {
        map.set(k, v);
        if (!UNICODE_REVERSE_MAP.has(v)) UNICODE_REVERSE_MAP.set(v, k);
      }
    }
  }
  UNICODE_FONT_MAPS.set(def.id, map);
}

export function clearUnicodeFont(text: string): string {
  let out = '';
  for (const ch of text) out += UNICODE_REVERSE_MAP.get(ch) ?? ch;
  return out;
}

const URL_TOKEN_RE = /(https?:\/\/\S+|www\.\S+)/gi;

export function applyUnicodeFont(text: string, fontId: string): string {
  const plain = clearUnicodeFont(text);
  if (fontId === 'font_plain') return plain;
  const map = UNICODE_FONT_MAPS.get(fontId);
  if (!map) return text;
  // Preserve URLs intact so links stay clickable!
  return plain
    .split(URL_TOKEN_RE)
    .map((part, idx) => {
      if (idx % 2 === 1) return part;
      let res = '';
      for (const ch of part) res += map.get(ch) ?? ch;
      return res;
    })
    .join('');
}

// Canonical nesting order verified against Facebook Messenger's parser:
// ~strikethrough~ MUST stay outermost, then *bold*, then _italic_ innermost (e.g. ~*_text_*~ works; *~text~* fails!).
const INLINE_PRECEDENCE = ['~', '*', '_'] as const;

function peelInlineWrappers(str: string): { active: Set<string>; inner: string } {
  const active = new Set<string>();
  let inner = str;
  let changed = true;
  while (changed) {
    changed = false;
    for (const m of INLINE_PRECEDENCE) {
      if (!active.has(m) && inner.length > 2 && inner.startsWith(m) && inner.endsWith(m)) {
        active.add(m);
        inner = inner.slice(1, -1);
        changed = true;
      }
    }
  }
  return { active, inner };
}

function stripExclusiveCode(str: string): string {
  if (str.length > 6 && str.startsWith('```') && str.endsWith('```')) {
    return str.slice(3, -3).replace(/^\n|\n$/g, '');
  }
  if (str.length > 2 && str.startsWith('`') && str.endsWith('`')) {
    return str.slice(1, -1);
  }
  return str;
}

function applyCanonicalInline(core: string, marker: string, toggleOff: boolean): string {
  // Monospace (`) is exclusive in Messenger — cannot combine with *, _, ~ (they render as literal text inside backticks)
  if (marker === '`') {
    if (toggleOff && core.length > 2 && core.startsWith('`') && core.endsWith('`')) {
      return core.slice(1, -1);
    }
    if (!toggleOff && core.startsWith('`') && core.endsWith('`')) return core;
    const { inner } = peelInlineWrappers(stripExclusiveCode(core));
    return `\`${inner || core}\``;
  }
  // Applying *, _, ~ to a `monospace` or ```code``` string strips incompatible backticks first
  const cleaned = stripExclusiveCode(core);
  const { active, inner } = peelInlineWrappers(cleaned);
  if (!inner) return core;
  if (active.has(marker)) {
    if (toggleOff) active.delete(marker);
  } else {
    active.add(marker);
  }
  // Re-wrap from innermost (_) to outermost (~) so Messenger always parses every combination!
  let out = inner;
  for (let i = INLINE_PRECEDENCE.length - 1; i >= 0; i--) {
    const m = INLINE_PRECEDENCE[i];
    if (active.has(m)) out = `${m}${out}${m}`;
  }
  return out;
}

function wrapInlineMarker(text: string, marker: string, toggleOff = true): string {
  // Messenger requires markers to touch text directly with NO leading/trailing spaces inside!
  const m = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if (!m || !m[2]) return text;
  const [, lead, rawCore, trail] = m;
  // If converting a multi-line ```code block``` into *, _, ~, or `, unwrap the fence first
  const core =
    rawCore.length > 6 && rawCore.startsWith('```') && rawCore.endsWith('```')
      ? stripExclusiveCode(rawCore)
      : rawCore;
  // Inline markers (*, _, ~, `) don't span newlines in Messenger — wrap each non-empty line cleanly
  if (core.includes('\n')) {
    const wrapped = core
      .split('\n')
      .map((line) => {
        const lm = line.match(/^(\s*)([\s\S]*?)(\s*)$/);
        if (!lm || !lm[2]) return line;
        return `${lm[1]}${applyCanonicalInline(lm[2], marker, toggleOff)}${lm[3]}`;
      })
      .join('\n');
    return lead + wrapped + trail;
  }
  return `${lead}${applyCanonicalInline(core, marker, toggleOff)}${trail}`;
}

export function applyFormatStyle(text: string, styleId: string, isAutoSend = false): string {
  if (!text || !text.trim() || !styleId) return text;
  const trimmed = text.trim();
  // On auto-send, never corrupt a pure URL message
  if (isAutoSend && /^(?:https?:\/\/\S+|www\.\S+)$/i.test(trimmed)) return text;

  const md = MD_STYLES.find((s) => s.id === styleId);
  if (md) {
    if (md.id === 'md_code') {
      const m = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !m[2]) return text;
      const [, lead, core, trail] = m;
      if (!isAutoSend && core.startsWith('```') && core.endsWith('```') && core.length > 6) {
        return lead + core.slice(3, -3).replace(/^\n|\n$/g, '') + trail;
      }
      if (core.startsWith('```') && core.endsWith('```')) return text;
      // Strip incompatible inline wrappers (*, _, ~, `) before making a Code Block
      const { inner } = peelInlineWrappers(stripExclusiveCode(core));
      return `${lead}\`\`\`\n${inner || core}\n\`\`\`${trail}`;
    }
    return wrapInlineMarker(text, md.marker, !isAutoSend);
  }

  if (styleId === 'font_plain' || UNICODE_FONT_MAPS.has(styleId)) {
    return applyUnicodeFont(text, styleId);
  }
  return text;
}

const BARE_SLASH_CMD_RE = /^\s*\/[a-zA-Z0-9_-]*\s*$/;
const LEADING_SLASH_CMD_RE = /^(\s*\/[a-zA-Z][a-zA-Z0-9_-]*[ \t]+)([\s\S]+)$/;

export function isBareSlashCommand(text: string): boolean {
  return Boolean(text && BARE_SLASH_CMD_RE.test(text));
}

export function splitLeadingSlashCommand(text: string): { prefix: string; body: string } | null {
  const m = text.match(LEADING_SLASH_CMD_RE);
  if (!m || !m[2].trim()) return null;
  return { prefix: m[1], body: m[2] };
}

// Apply BOTH selected Unicode Font (first) AND selected Messenger Markdown (second) together!
export function applyCombinedAutoFormat(text: string, isAutoSend = true): string {
  if (!text || !text.trim()) return text;
  if (isAutoSend) {
    // Never format a bare slash command (e.g. "/si", "/silent", "/shrug")
    if (isBareSlashCommand(text)) return text;
    // Preserve leading Messenger slash commands (e.g. "/silent hello" -> "/silent *hello*")
    const split = splitLeadingSlashCommand(text);
    if (split) {
      let bodyOut = split.body;
      if (state.settings.autoFormatFont) {
        bodyOut = applyFormatStyle(bodyOut, state.settings.autoFormatFont, true);
      }
      if (state.settings.autoFormatMd) {
        bodyOut = applyFormatStyle(bodyOut, state.settings.autoFormatMd, true);
      }
      return split.prefix + bodyOut;
    }
  }
  let out = text;
  if (state.settings.autoFormatFont) {
    out = applyFormatStyle(out, state.settings.autoFormatFont, isAutoSend);
  }
  if (state.settings.autoFormatMd) {
    out = applyFormatStyle(out, state.settings.autoFormatMd, isAutoSend);
  }
  return out;
}

export function getActiveAutoFormatSummary(): string {
  const parts: string[] = [];
  if (state.settings.autoFormatMd) {
    const md = MD_STYLES.find((s) => s.id === state.settings.autoFormatMd);
    if (md) parts.push(md.label);
  }
  if (state.settings.autoFormatFont) {
    const uf = UNICODE_FONT_DEFS.find((f) => f.id === state.settings.autoFormatFont);
    if (uf) parts.push(applyUnicodeFont(uf.label, uf.id));
  }
  return parts.length ? parts.join(' + ') : 'None selected';
}

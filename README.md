<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./brand/logo/messenger-enhancer-horizontal-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./brand/logo/messenger-enhancer-horizontal.svg" />
    <img alt="Messenger Enhancer" src="./brand/logo/messenger-enhancer-horizontal-adaptive.svg" width="380" />
  </picture>

  <p><strong>A modern visual redesign and power-user productivity suite for Facebook Messenger (<code>facebook.com/messages</code>).</strong></p>

  <p>
    <a href="https://greasyfork.org/en/scripts/612549-messenger-enhancer"><img alt="Version" src="https://img.shields.io/badge/version-2.10.7-0866ff?style=flat-square" /></a>
    <a href="https://greasyfork.org/en/scripts/612549-messenger-enhancer"><img alt="Greasy Fork" src="https://img.shields.io/badge/Greasy%20Fork-recommended-670000?style=flat-square" /></a>
    <a href="https://jsoul-dev.github.io/messenger-enhancer/"><img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub%20Pages-direct%20install-2563eb?style=flat-square" /></a>
    <a href="https://github.com/jsoul-dev/messenger-enhancer/blob/main/LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-10b981?style=flat-square" /></a>
  </p>

  <p><sub>Zero runtime dependencies · Built directly on Messenger's live DOM &amp; CSS variables · Trusted Types CSP compliant</sub></p>
</div>

---

## Installation

1. Install a userscript manager ([Violentmonkey](https://violentmonkey.github.io/) recommended; also compatible with [Tampermonkey](https://www.tampermonkey.net/)).
2. **Recommended — [Install via Greasy Fork](https://greasyfork.org/en/scripts/612549-messenger-enhancer)**: no login required, auto-synced with automatic updates.
3. Open [facebook.com/messages](https://www.facebook.com/messages) and click the **Messenger Enhancer** icon next to Facebook's top-right account controls (or press `Alt+G`) to open Settings.

### Alternative Install Mirrors (all auto-update)
- **[GitHub Pages (Direct Install)](https://jsoul-dev.github.io/messenger-enhancer/)** — 1-click install directly from `install.user.js` with lightweight `.meta.js` automatic updates (no third-party site needed).
- **[GitHub Releases](https://github.com/jsoul-dev/messenger-enhancer/releases)** — versioned release archives and changelogs.

---

## Features

### Curated Themes & Visual Polish
- **6 Dark & Light Mode Aware Presets**: *Midnight Rose*, *Aurora Violet*, *Ocean Glass*, *Emerald Noir*, *Amber Dusk*, and *Native +*.
- **Custom Accent Color**: Override any preset's accent color with a live color picker.
- **Override All Chat Themes**: Strip per-chat Messenger wallpapers, gradients, and custom colors across every conversation (`Off` / `Default Blue` / `Match Theme`).
- **Ambient Glow & Typography**: Optional ambient radial aura behind the chat canvas, message font scaling (`13px–18px`), account red-dot hiding, ultra-thin scrollbars (plus far-right page scrollbar hiding), and full theme retention in Messenger's photo/video lightbox (`/messenger_media`).

### Pin Chats to Top
- Works seamlessly across standard (`/messages/t/`), End-to-End Encrypted (`/messages/e2ee/t/`), and Community (`/messages/c/`) threads.
- Pin or unpin any chat from its `…` row menu, the right info panel, Settings, or `Alt+P`, using CSS Flexbox `order` so Facebook's React DOM nodes are never moved or corrupted.
- Displays a dedicated **PINNED** section with clickable placeholder cards for older pinned chats not yet lazy-loaded, a live `loaded/total` progress counter with an inline **Refresh (`↻`)** button to start/stop preloading, smart auto-preloading, and reorder controls inside the Settings drawer.

### Collapsible & Distraction-Free Layout
- **3-Mode Chat Sidebar (`Alt+C`)**: Full (resizable `260px–420px`) → Compact Avatars-Only Rail (`92px` with floating hover name tooltips) → Hidden (with a sleek left-edge expand handle).
- **Collapse Filter Tabs & Search (`Alt+T`)**: Hide `All / Unread / Groups / Communities` tabs or the Search bar for maximum chat list density.
- **Resizable & Hideable Right Info Panel (`Alt+I`)**: Adjust the right info panel width (`240px–480px`) or hide it completely to expand the active conversation to full width.
- **Zen Mode (`Alt+H`)**: Hide the `56px` Facebook top navbar with zero dead gap for a clean desktop-app feel, paired with a floating quick-action pill (sidebar, info panel, privacy blur, Zen toggle, and Settings).
- **Privacy Blur (`Alt+B`)**: Blurs chat names, previews, avatars, and message bubbles until hovered.
- **Chat List Back-to-Top Button**: Floating **Top** button appears when scrolling down long chat lists and smoothly jumps back to the top (pausing any active pin preload).

### Productivity & Power-User Tools
- **Custom Chat Folders**: Create color-coded filter pills (*School, Work, Friends*, etc.) in the sidebar, assign chats via the `…` menu or right info panel, and reorder chats inside any folder via drag-and-drop or hover `↑`/`↓` arrows.
- **Per-Chat Private Notes (`Alt+N`)**: Auto-saving private scratchpad anchored directly to each chat header (with an accent indicator dot and Privacy Blur support).
- **Local Custom Chat Aliases**: Locally rename any DM or group chat via its `…` menu, the right info panel, or **Settings → Tools** across the sidebar, tooltips, pinned cards, chat header, and info panel without notifying anyone.
- **Quick Reply Snippets (`Alt+S` or `!`)**: Save reusable `!shortcuts` (e.g., `!email`, `!brb`) — type `!` in the composer + `Tab`/`Enter` to expand directly into Lexical with zero conflict with Messenger's `/silent` commands, or click the `⚡` button.
- **Messenger Markdown & Unicode Text Fonts (`Alt+F` or `Aa`)**:
  - **Highlight-to-Format Toolbar**: Format selected text with Messenger's 5 official Markdown formats (`*Bold*`, `_Italic_`, `~Strikethrough~`, `` `Monospace` ``, ```` ```Code Block``` ```` — respecting Messenger's canonical `~*_text_*~` nesting order) or **12 Unicode text fonts** that render across Web, iOS, and Android.
  - **Auto-Format on Send**: Combine up to **1 Markdown format + 1 Unicode font** automatically on `Enter` or Send click while keeping URLs intact.
- **Bulk Multi-Message Unsend (`Alt+X`)**: Enter Select Mode from the chat header or info panel, click messages (`Shift+Click` for ranges, or **Select Mine**), and run **Unsend Everyone** or **Unsend for You** in batch with confirmation, live progress bar, and instant **Stop**.
- **Message Hover Quick Actions**: 1-click **Copy** (preserves line breaks & emojis), **Edit** (auto-shown only on your editable messages), **Pin**, **Forward**, **Unsend / Remove**, and restored direct **Reply** on photo/media messages directly on hover — with options to hide the `⋮` More button and toggle each button individually under **Settings → Layout**.
- **Favorite GIFs (Embedded in Native GIF Popup)**: Adds **GIFs** / **★ Favorites** tabs directly inside Messenger's native GIF picker, a **★** hover badge on GIF search tiles and chat GIF messages, manual URL saving, move-to-top ordering, IndexedDB local blob caching for expiring Facebook CDN GIFs, 1-click sending (instant or stage-in-composer), and GitHub Gist / JSON backup sync.
- **Quality-of-Life Fixes & Safety Guards**: Fixes misaligned `/silent` & `@mention` popovers when typing into an empty chatbox, enforces clean mutual exclusion and outside-click dismissal across all composer popovers (`Sticker`, `GIF`, `Emoji`, `+`, `⚡`, `Aa`), adds confirmation modals for destructive actions, and registers quick-toggle commands in your userscript manager toolbar menu.

### Local & Cloud Sync
- **Violentmonkey Native Storage**: Uses `GM_getValue` / `GM_setValue` with live cross-tab sync (`GM_addValueChangeListener`) and automatic Violentmonkey Cloud Sync support.
- **Built-in GitHub Gist Sync**: Sync settings, pins, folders, notes, aliases, snippets, and favorite GIFs to a private GitHub Gist (`Push`, `Pull`, and optional `Auto-Push`).
- **Local JSON Backup**: Export/Import `.json` files or copy full JSON to clipboard.

---

## Keyboard Shortcuts

- `Alt + G` — Open / close Messenger Enhancer settings drawer
- `Alt + P` — Pin / unpin the currently open chat
- `Alt + C` — Cycle chat sidebar (`Full` → `Avatars` → `Hidden`)
- `Alt + T` — Toggle collapse chat filter tabs
- `Alt + I` — Toggle right conversation info panel
- `Alt + H` — Toggle Zen Mode (hide top Facebook navbar)
- `Alt + B` — Toggle Privacy Blur mode
- `Alt + N` — Open / close private note for the active chat
- `Alt + S` — Open quick reply snippets picker
- `Alt + F` — Open Markdown & Unicode Font formatter popover
- `Alt + X` — Toggle Bulk Unsend message select mode
- `Esc` — Close active modal, popover, select mode, or drawer

---

## Cloud Sync Setup

### Option A — Violentmonkey Built-in Sync (Easiest)
1. Open Violentmonkey Dashboard → **Settings** → **Sync**.
2. Connect Google Drive, Dropbox, OneDrive, or WebDAV and enable **Sync script data**.
3. All settings, pins, folders, notes, aliases, snippets, and favorite GIFs sync automatically across devices.

### Option B — Built-in GitHub Gist Sync
1. Create a GitHub Personal Access Token (classic with **`gist`** scope, or fine-grained with **Gists: Read and write**).
2. Open Messenger Enhancer (`Alt+G`) → **Cloud** tab.
3. Paste your token, leave **Gist ID** blank on your first device, and click **Push to Cloud** — a private `messenger-enhancer-sync.json` Gist is created automatically.
4. On another browser, enter the same token and Gist ID and click **Pull from Cloud** (allow `api.github.com` when prompted).

---

## Architecture & Development

This project is written in strict TypeScript and modular CSS, bundled with **Vite** and **`vite-plugin-monkey`** — with **zero external runtime dependencies** and **zero `innerHTML` usage** for full Trusted Types CSP compliance:

```text
src/
├── main.ts                 # Bootstrap, SPA observer, cross-tab sync, hook wiring
├── const.ts                # Themes, defaults, storage keys, regexes, markdown/font tables
├── typings/                # Shared TypeScript interfaces
├── state/                  # GM storage wrapper, normalizers, shared state & hooks
├── styles/                 # 10 modular CSS files injected via GM_addStyle (?inline)
├── utils/                  # Trusted-Types DOM/SVG helpers, Markdown/Unicode engine, Gist sync, IndexedDB GIF cache, DOM discovery
├── features/               # Modular features (theme, chatThemeOverride, pins, preload, folders, aliases, notes, snippets, formatter, composerPopover, bulkUnsend, messageActions, favoriteGifs, contextMenu)
└── ui/                     # Modal, header/floating controls, keyboard shortcuts, and Settings Drawer tabs
```

### Commands

```bash
# Install dependencies
npm install

# Start Vite dev server (live reload in Violentmonkey)
npm run dev

# Type-check & build dist/messenger-enhancer.user.js + dist/messenger-enhancer.meta.js
npm run build

# Type-check only / format source files
npm run typecheck
npm run format
```

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](https://github.com/jsoul-dev/messenger-enhancer/blob/main/CONTRIBUTING.md) before submitting a pull request.

## License

Released under the [MIT License](https://github.com/jsoul-dev/messenger-enhancer/blob/main/LICENSE).

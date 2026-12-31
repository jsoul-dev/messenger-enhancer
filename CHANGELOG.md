# Changelog

All notable changes to **Messenger Enhancer** are documented in this file.

## [2.10.7] - 2026-12-31

### Added
- Designed and added the custom **Lumen Bubble** brand identity (`brand/logo/` and `brand/BRAND-GUIDELINES.md`) in Facebook Blue (`#0866FF`) / Obsidian (`#0C0D12`) with outlined lockups, small-size and reversed cuts, and web icon set.

### Changed
- Replaced the Facebook favicon userscript `@icon` with a self-contained inline SVG **Lumen Bubble** icon for crisp rendering in Violentmonkey, Tampermonkey, and Greasy Fork.
- Updated the Facebook top-bar settings trigger, floating Zen pill settings button, Settings drawer brand badge, README header, and GitHub Pages install page to use the new **Lumen Bubble** logo.

## [2.10.6] - 2026-12-28

### Fixed
- Included the composer **`+` (Open more actions)** menu (`aria-haspopup="menu"`) in composer popover mutual-exclusion and outside-click dismissal alongside **Sticker**, **GIF**, **Emoji**, **⚡ Snippets**, and **Aa Format**.

## [2.10.5] - 2026-12-28

### Fixed
- Prevented composer popovers (**Sticker**, **GIF**, **Emoji**, **⚡ Snippets**, and **Aa Format**) from stacking on top of each other when switching buttons, and ensured clicking anywhere outside an open composer popover always dismisses it cleanly.

## [2.10.4] - 2026-12-28

### Fixed
- Hid the top-bar Sparkle settings button while viewing photos/videos in Messenger's `/messenger_media` lightbox so it never overlaps the image viewer's **Forward** / **Download** controls.

## [2.10.3] - 2026-12-27

### Fixed
- Clicking the spinning **Refresh** (`↻`) button in the **PINNED** header (or **Stop** in Settings → Pins) to stop an active preload now always scrolls the chat list smoothly back to the top, including when stopping an auto-preload.

## [2.10.2] - 2026-12-27

### Added
- Displayed loaded-vs-total progress (`loaded/total`, e.g. `5/6`) in the **PINNED** section header while any pinned chat is still a ghost placeholder, reverting cleanly to the plain count (`6`) once all pinned chats are loaded.
- Added a compact spinning **Refresh** (`↻`) button right beside the counter when pinned chats are still unloaded, triggering preload until all pinned chats are found (or clicking again to pause).

## [2.10.1] - 2026-12-27

### Fixed
- Fixed an infinite `MutationObserver` loop when opening Messenger's GIF popup (`renderGifDialogChrome` replaced tab/badge children, re-triggering `tryEnhanceGifDialog` on every mutation and freezing the page). Added a re-entrancy guard, `data-mg-gif-ready` once-only chrome initialization, and state-diffed star badges.
- Redesigned the embedded **GIFs / Favorites** tab switcher to mount cleanly inside Messenger's inner rounded GIF card as a sleek segmented control matching the native popup width and styling.

## [2.10.0] - 2026-12-27

### Added
- Added **Favorite GIFs** embedded directly inside Messenger's native GIF popup with **GIFs** and **★ Favorites** tabs, search filter, paste-URL quick add, move-to-top button, confirmation before removal, and a **Send immediately** toggle.
- Added **★** favorite overlay badges on GIF tiles inside Messenger's native GIF picker and a **★** hover action button on GIF messages in chat.
- Added automatic GIPHY/Tenor canonical URL extraction plus local **IndexedDB** binary blob caching so even expiring `fbcdn.net` / E2EE GIFs stay playable and sendable instantaneously, with full JSON backup & GitHub Gist sync support.

## [2.9.6] - 2026-12-27

### Fixed
- Kept Messenger Enhancer's theme, scrollbar hiding, profile-dot hiding, and layout active when opening photos/videos in Messenger's media viewer (`/messenger_media`) instead of snapping back to Facebook's default UI until closing the lightbox (while keeping the media viewer's top controls visible even in Zen Mode and hiding floating chat pills over the photo).

## [2.9.5] - 2026-12-27

### Fixed
- Restored **Reply** on photo/media messages (where Messenger replaces the toolbar Reply button with Share/Forward and moves Reply inside `⋮`, and ensured hiding `⋮` never wraps sibling buttons) by promoting a direct **Reply** button whenever the toolbar has no native Reply button.
- Fixed hover quick actions (Pin / Unsend) sticking visible after opening the emoji **React** popup and clicking a blank area to dismiss it (Messenger restores focus to the React button, which previously kept `:focus-within` active; switched visibility to `:hover` + `.mg-ma-btn:focus-visible` only).

## [2.9.4] - 2026-12-26

### Fixed
- Excluded non-removable system/status notices (such as `You pinned a message.`, `You unpinned a message.`, theme/nickname/group/call notices, and any row lacking a Messenger message actions toolbar) from Bulk Unsend Select Mode checkboxes, hover highlights, **Select Mine**, and `Shift+Click` range selection.

## [2.9.3] - 2026-12-26

### Fixed
- Hidden the duplicate hover **Forward** button on image/media messages that already display Messenger's built-in `↥` Forward/Share button.

## [2.9.2] - 2026-12-26

### Fixed
- Fixed Message Hover Quick Actions appearing on unhovered image/media messages (Messenger keeps the `⋮` More node pre-mounted with hidden styling on media messages; `.mg-msg-actions` now stays strictly hidden via CSS until the message row or toolbar is actually hovered or focused).
- Mirrored quick action button order symmetrically on your own messages (`flex-direction: row-reverse`) so **Copy / Edit** stay closest to the bubble and **Unsend / Remove** stays on the far outer edge on both sent and received messages.
- Fixed **Copy** accidentally including floating/screen-reader timestamp text (e.g. `2:59 PM`) on link messages by filtering `role="tooltip"`, `<time>`/`<abbr>`, `position: fixed/absolute`, and visually-hidden child nodes during text extraction.

## [2.9.1] - 2026-12-26

### Fixed
- Fixed Message Hover Quick Actions showing permanently on unhovered messages and images (only injects while Messenger mounts the native `⋮` More button on hover, and immediately removes injected buttons on unhover via `removedNodes`).
- Fixed targeting the `☺` React button instead of the `⋮` More button (`aria-haspopup="menu"` matched React first, hiding `☺` and placing quick actions on the bubble side instead of replacing `⋮` on the outer side).
- Improved **Edit** button time-window detection by walking Messenger's `[role="log"]` list container to read preceding date/time dividers (`Thu 4:21 AM`, `Fri 8:01 PM`, `2:59 PM`) and `Sent Xm/Xh/Xd ago` delivery labels accurately.

## [2.9.0] - 2026-12-26

### Added
- Added **Message Hover Quick Actions** directly inside Messenger's message hover toolbar: 1-click **Copy** (preserves line breaks & emoji alt-text), **Edit** (automatically shown only on your own editable text messages within Messenger's edit window), **Pin / Unpin**, **Forward**, and **Unsend / Remove**, dispatched seamlessly without menu flicker.
- Added **Hide `⋮` More Button** option and per-button toggles (**Copy**, **Edit**, **Pin**, **Forward**, **Unsend**) plus a master switch under **Settings → Layout → Message Hover Actions**.

## [2.8.6] - 2026-12-24

### Fixed
- Fixed **Unpin chat** in the chat row `…` context menu appearing to do nothing (dismissing Facebook's menu dispatched a synchronous `Escape` event right after `togglePin()` opened the confirmation modal, immediately closing it).
- Ignored synthetic (`!e.isTrusted`) `Escape` keydown events in the global shortcut handler so dismissing Facebook menus never accidentally closes Messenger Enhancer modals, drawers, or popovers.

## [2.8.5] - 2026-12-24

### Added
- Added confirmation modals before overwriting an existing GitHub Gist on **Push to Cloud**, resetting a local alias via **Reset Original** in the Rename Chat modal, and overwriting an existing `!snippet` trigger.

## [2.8.4] - 2026-12-24

### Added
- Added confirmation modal before removing a chat via the hover `×` button in a folder view.

## [2.8.3] - 2026-12-24

### Added
- Added confirmation modal before unpinning a chat (from Settings → Pins, ghost rows, right info panel, `…` menu, or `Alt+P`).

## [2.8.2] - 2026-12-24

### Added
- Added confirmation dialogs (`confirmModal`) for all destructive actions: deleting folders, deleting/clearing private notes, deleting snippets, removing local aliases, resetting settings to defaults, pulling from GitHub Gist, and importing JSON backups.

## [2.8.1] - 2026-12-24

### Fixed
- Removed vertical scrolling and flex-shrinking on `.mg-folder-bar` so all stacked folder rows render at full height with no scrollbar.

## [2.8.0] - 2026-12-24

### Added
- Added **Override All Chat Themes** (`Off` / `Default Blue` / `Match Theme`) under **Settings → Theme** to replace per-chat Messenger wallpapers, headers, composer icons, and message bubble colors with a clean, uniform default or theme-matched look.

## [2.7.6] - 2026-12-24

### Changed
- Wrapped custom chat folder pills (`.mg-folder-bar`) onto stacked rows instead of horizontal scrolling so all folders remain immediately visible.

## [2.7.5] - 2026-12-24

### Fixed
- Clicking the chat list **Back to Top** button now immediately pauses any active auto or manual pinned-chat preload and scrolls smoothly to the top without restoring the pre-preload scroll position.

## [2.7.4] - 2026-12-24

### Fixed
- Eliminated the right info panel width jump (and header action button pop-in) when switching chats by tagging newly mounted `[role="main"]` cards synchronously before the first paint.

## [2.7.3] - 2026-12-24

### Fixed
- Fixed clicking a community channel inside a chat folder doing nothing when Facebook kept a hidden copy of the community list in the sidebar DOM.

## [2.7.2] - 2026-12-24

### Fixed
- Enabled adding Community channels to custom chat folders directly from the right info panel and row `…` menu.
- Preserved full `/messages/c/<communityId>/t/<threadId>/` URLs for community channels in folders so clicking them loads properly instead of opening a blank `/messages/t/...` page.
- Fixed community feed row discovery, `<svg><image>` avatar extraction, and stripped Facebook's screen-reader `"Conversation titled "` prefix from fallback titles.

## [2.7.1] - 2026-12-24

### Fixed
- Positioned folder chat reorder/remove actions (`.mg-fv-actions`) as a floating hover overlay pill so chat names always use the full row width without being truncated.

## [2.7.0] - 2026-12-24

### Added
- Added drag-and-drop and hover `↑` / `↓` arrow reordering for chats inside custom chat folders (persisted across reloads and cloud sync).

## [2.6.3] - 2026-12-24

### Fixed
- Fixed empty chat folder message (`.mg-fv-empty`) clipping on the right edge due to `[data-mg-scroll="list"] > div` overriding its `max-width` without `box-sizing: border-box`.

## [2.6.2] - 2026-12-24

### Fixed
- Fixed avatars disappearing in **Avatars-Only** sidebar mode on chats with active/online status badges or `<svg>` masked avatars.

## [2.6.1] - 2026-12-24

### Changed
- Changed default **Right Info Panel Width** from `340px` to `350px`.

## [2.6.0] - 2026-12-24

### Added
- Added **Right Info Panel Width** slider (`240px–480px`, default `340px`) in **Settings → Layout** with live resize preview.

## [2.5.1] - 2026-12-24

### Fixed
- Fixed Facebook Messenger's `/silent` and `@mention` popovers appearing misaligned at the pre-expanded textbox position when typing `/` or `@` as the first character in an empty chatbox.

## [2.5.0] - 2026-12-24

### Changed
- Switched Quick Reply Snippet triggers from `/` to `!` (e.g., `!brb`, `!ty`, `!gcash`) to eliminate all conflicts with Facebook Messenger's native `/` commands (`/silent`, `/ai`, etc.).
- Automatically migrates existing saved `/` snippets (and imported backups / Gists) to `!` triggers on load.

## [2.4.4] - 2026-12-23

### Fixed
- Fixed Auto-Format on Send hijacking `Enter` when Messenger's native `/silent`, `@mention`, or command autocomplete popup is open (e.g. typing `/si` + `Enter`).
- Preserved leading Messenger slash commands (`/silent `, etc.) untouched when Auto-Format on Send formats the message body.
- Prevented `/` quick-reply snippet popup from overlapping or stealing `Enter` from Messenger's native `/silent` command menu.

## [2.4.3] - 2026-12-23

### Fixed
- Fixed `/` quick-reply snippet popup staying open after backspacing the slash in Messenger's Lexical composer (and fixed first-character slash detection when typing into an empty chatbox).

## [2.4.2] - 2026-12-23

### Changed
- Shortened userscript `@description` metadata for cleaner display on Greasy Fork and GitHub.
- Replaced Markdown tables in `README.md` with clean bullet lists for better readability on Greasy Fork.

## [2.4.1] - 2026-12-23

### Changed
- Renamed project and userscript to **Messenger Enhancer** (`messenger-enhancer`).
- Refactored the monolithic script into a modular TypeScript + CSS architecture built with Vite and `vite-plugin-monkey`.
- Shortened userscript metadata description and added `@license MIT`, `@homepageURL`, and `@supportURL`.
- Preserved backwards compatibility for existing `mg_*` local storage keys and legacy Gist sync files.
- Added automated GitHub Actions CI, `dist` branch publishing, and release workflows.

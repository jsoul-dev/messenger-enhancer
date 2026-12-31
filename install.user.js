// ==UserScript==
// @name         Messenger Enhancer
// @namespace    https://github.com/jsoul-dev/messenger-enhancer
// @version      2.10.7
// @author       jsoul-dev
// @description  Themes, pinned chats, folders, formatting, bulk unsend & Zen mode for Facebook Messenger.
// @license      MIT
// @icon         data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNTYgMjU2IiB3aWR0aD0iMjU2IiBoZWlnaHQ9IjI1NiI+PHRpdGxlPk1lc3NlbmdlciBFbmhhbmNlciBsb2dvPC90aXRsZT48cmVjdCB3aWR0aD0iMjU2IiBoZWlnaHQ9IjI1NiIgcng9IjU3LjYiIGZpbGw9IiMwODY2RkYiLz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgyNC45NiAyMi4yNikgc2NhbGUoMC44MDUpIiBmaWxsPSIjRkZGRkZGIj48dGl0bGUgaWQ9InRpdGxlIj5NZXNzZW5nZXIgRW5oYW5jZXIgbG9nbyAoc21hbGwtc2l6ZSBjdXQpPC90aXRsZT48ZyBpZD0ic3ltYm9sIj48cGF0aCBmaWxsPSIjRkZGRkZGIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0yMCA5MiBDMjAgNDQgNDQgMjAgOTQgMjAgSDE2MiBDMjEyIDIwIDIzNiA0NCAyMzYgOTIgVjEzOCBDMjM2IDE4NiAyMTIgMjEwIDE2MiAyMTAgSDk2IEM3NCAyMTAgNTYgMjIyIDQwIDIzNCBDMzEgMjQwIDIwIDIzNCAyMiAyMjIgQzI1IDIwNyAyNyAxOTYgMjcgMTgyIEMyNyAxNjggMjAgMTU2IDIwIDEzOCBaIE0xMjggNDIgQzEzOCA4NCAxNTggMTA0IDIwMCAxMTQgQzE1OCAxMjQgMTM4IDE0NCAxMjggMTg2IEMxMTggMTQ0IDk4IDEyNCA1NiAxMTQgQzk4IDEwNCAxMTggODQgMTI4IDQyIFoiLz48L2c+PC9nPjwvc3ZnPg==
// @homepage     https://github.com/jsoul-dev/messenger-enhancer#readme
// @homepageURL  https://github.com/jsoul-dev/messenger-enhancer
// @source       https://github.com/jsoul-dev/messenger-enhancer.git
// @supportURL   https://github.com/jsoul-dev/messenger-enhancer/issues
// @match        https://www.facebook.com/*
// @connect      api.github.com
// @connect      giphy.com
// @connect      tenor.com
// @connect      fbcdn.net
// @connect      fbsbx.com
// @connect      *
// @grant        GM_addStyle
// @grant        GM_addValueChangeListener
// @grant        GM_getValue
// @grant        GM_registerMenuCommand
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @grant        unsafeWindow
// @run-at       document-idle
// @noframes
// @updateURL    https://jsoul-dev.github.io/messenger-enhancer/install.meta.js
// @downloadURL  https://jsoul-dev.github.io/messenger-enhancer/install.user.js
// ==/UserScript==

(function() {
	"use strict";
	var _GM_addStyle = (() => typeof GM_addStyle != "undefined" ? GM_addStyle : void 0)();
	var _GM_addValueChangeListener = (() => typeof GM_addValueChangeListener != "undefined" ? GM_addValueChangeListener : void 0)();
	var _GM_getValue = (() => typeof GM_getValue != "undefined" ? GM_getValue : void 0)();
	var _GM_registerMenuCommand = (() => typeof GM_registerMenuCommand != "undefined" ? GM_registerMenuCommand : void 0)();
	var _GM_setValue = (() => typeof GM_setValue != "undefined" ? GM_setValue : void 0)();
	var _GM_xmlhttpRequest = (() => typeof GM_xmlhttpRequest != "undefined" ? GM_xmlhttpRequest : void 0)();
	var _unsafeWindow = (() => typeof unsafeWindow != "undefined" ? unsafeWindow : void 0)();
	var VERSION = "2.10.7";
	var STORAGE_KEYS = {
		settings: "mg_settings_v2",
		pins: "mg_pins_v2",
		cloud: "mg_cloud_v2",
		folders: "mg_folders_v2",
		notes: "mg_notes_v2",
		aliases: "mg_aliases_v2",
		snippets: "mg_snippets_v2",
		favoriteGifs: "mg_fav_gifs_v2"
	};
	var FOLDER_COLORS = [
		"#ff4f9a",
		"#8b5cf6",
		"#06b6d4",
		"#10b981",
		"#f59e0b",
		"#ef4444",
		"#3b82f6"
	];
	var DEFAULT_SNIPPETS = [{
		id: "sn_brb",
		trigger: "!brb",
		text: "Be right back!"
	}, {
		id: "sn_ty",
		trigger: "!ty",
		text: "Thank you so much!"
	}];
	var COMM_CHANNEL_RE = /\/messages\/c\/([^/?#]+)\/t\/([^/?#]+)/;
	var COMM_ROOT_RE = /\/messages\/c\/([^/?#]+)/;
	var THREAD_RE = /\/messages\/(?:e2ee\/)?t\/([^/?#]+)/;
	var THREAD_LINK_SEL = [
		"a[href*=\"/messages/t/\"]:not([href$=\"/messages/t/\"])",
		"a[href*=\"/messages/e2ee/t/\"]:not([href$=\"/messages/e2ee/t/\"])",
		"a[href*=\"/messages/c/\"]:not([href$=\"/messages/c/\"])"
	].join(", ");
	var THEMES = {
		midnightRose: {
			name: "Midnight Rose",
			swatch: "#ff4f9a",
			accent: "#ff4f9a",
			dark: {
				bg: "#0c0d12",
				surface: "#14161f",
				surface2: "#1d202d",
				surfaceHover: "rgba(255, 79, 154, 0.11)",
				border: "rgba(255, 255, 255, 0.08)",
				bubbleIn: "#222534",
				text: "#eef0f6",
				textMuted: "#98a0b3"
			},
			light: {
				bg: "#f5f2f6",
				surface: "#ffffff",
				surface2: "#f6eff4",
				surfaceHover: "rgba(255, 79, 154, 0.08)",
				border: "rgba(24, 16, 28, 0.09)",
				bubbleIn: "#f1eaf0",
				text: "#16131c",
				textMuted: "#6a6275"
			}
		},
		auroraViolet: {
			name: "Aurora Violet",
			swatch: "#8b5cf6",
			accent: "#8b5cf6",
			dark: {
				bg: "#0b0c14",
				surface: "#131522",
				surface2: "#1c1f33",
				surfaceHover: "rgba(139, 92, 246, 0.13)",
				border: "rgba(255, 255, 255, 0.08)",
				bubbleIn: "#21253a",
				text: "#eef0fa",
				textMuted: "#959bb5"
			},
			light: {
				bg: "#f3f2f9",
				surface: "#ffffff",
				surface2: "#f0eef9",
				surfaceHover: "rgba(139, 92, 246, 0.08)",
				border: "rgba(22, 18, 42, 0.09)",
				bubbleIn: "#ece9f7",
				text: "#141224",
				textMuted: "#65607c"
			}
		},
		oceanGlass: {
			name: "Ocean Glass",
			swatch: "#06b6d4",
			accent: "#06b6d4",
			dark: {
				bg: "#091118",
				surface: "#101b24",
				surface2: "#172734",
				surfaceHover: "rgba(6, 182, 212, 0.12)",
				border: "rgba(255, 255, 255, 0.08)",
				bubbleIn: "#1c2f3e",
				text: "#ebf4f8",
				textMuted: "#8ea8b8"
			},
			light: {
				bg: "#eef5f8",
				surface: "#ffffff",
				surface2: "#eaf3f7",
				surfaceHover: "rgba(6, 182, 212, 0.09)",
				border: "rgba(12, 34, 48, 0.09)",
				bubbleIn: "#e5f1f6",
				text: "#0e1d26",
				textMuted: "#57707f"
			}
		},
		emeraldNoir: {
			name: "Emerald Noir",
			swatch: "#10b981",
			accent: "#10b981",
			dark: {
				bg: "#0a110f",
				surface: "#111c19",
				surface2: "#192924",
				surfaceHover: "rgba(16, 185, 129, 0.12)",
				border: "rgba(255, 255, 255, 0.08)",
				bubbleIn: "#1e302b",
				text: "#ecf5f1",
				textMuted: "#8da99e"
			},
			light: {
				bg: "#eff6f3",
				surface: "#ffffff",
				surface2: "#ebf4f0",
				surfaceHover: "rgba(16, 185, 129, 0.09)",
				border: "rgba(14, 38, 30, 0.09)",
				bubbleIn: "#e6f2ec",
				text: "#10201a",
				textMuted: "#587268"
			}
		},
		amberDusk: {
			name: "Amber Dusk",
			swatch: "#f59e0b",
			accent: "#f59e0b",
			dark: {
				bg: "#110f0c",
				surface: "#1a1713",
				surface2: "#25211b",
				surfaceHover: "rgba(245, 158, 11, 0.12)",
				border: "rgba(255, 255, 255, 0.08)",
				bubbleIn: "#2c261f",
				text: "#f5f1ea",
				textMuted: "#aba193"
			},
			light: {
				bg: "#f7f4ee",
				surface: "#ffffff",
				surface2: "#f5f0e7",
				surfaceHover: "rgba(245, 158, 11, 0.09)",
				border: "rgba(38, 28, 14, 0.09)",
				bubbleIn: "#f1eadf",
				text: "#1f1912",
				textMuted: "#736757"
			}
		},
		nativePlus: {
			name: "Native +",
			swatch: "#0866ff",
			accent: "#0866ff",
			dark: {
				bg: "#18191b",
				surface: "#222426",
				surface2: "#2d2f33",
				surfaceHover: "rgba(255, 255, 255, 0.08)",
				border: "rgba(255, 255, 255, 0.08)",
				bubbleIn: "#303236",
				text: "#e4e6eb",
				textMuted: "#b0b3b8"
			},
			light: {
				bg: "#f2f4f7",
				surface: "#ffffff",
				surface2: "#f0f2f5",
				surfaceHover: "rgba(0, 0, 0, 0.05)",
				border: "rgba(0, 0, 0, 0.08)",
				bubbleIn: "#f0f0f0",
				text: "#080809",
				textMuted: "#65686c"
			}
		}
	};
	var DEFAULT_SETTINGS = {
		enabled: true,
		theme: "midnightRose",
		customAccent: "",
		chatThemeOverride: "off",
		ambientGlow: true,
		cleanScrollbars: true,
		hidePageScrollbar: true,
		hideProfileDot: true,
		listMode: "full",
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
		autoFormatMd: "md_bold",
		autoFormatFont: "",
		msgQuickActions: true,
		msgActionCopy: true,
		msgActionEdit: true,
		msgActionUnsend: true,
		msgActionForward: true,
		msgActionPin: true,
		msgHideMoreBtn: true,
		favGifAutoSend: true
	};
	var DEFAULT_CLOUD = {
		provider: "none",
		gistToken: "",
		gistId: "",
		autoSync: false,
		lastSyncAt: 0,
		lastSyncMsg: ""
	};
	var MD_STYLES = [
		{
			id: "md_bold",
			label: "Bold",
			short: "B",
			marker: "*",
			example: "*Bold*",
			cls: "mg-md-bold"
		},
		{
			id: "md_italic",
			label: "Italic",
			short: "I",
			marker: "_",
			example: "_Italic_",
			cls: "mg-md-italic"
		},
		{
			id: "md_strike",
			label: "Strikethrough",
			short: "S",
			marker: "~",
			example: "~Strike~",
			cls: "mg-md-strike"
		},
		{
			id: "md_mono",
			label: "Monospace",
			short: "</>",
			marker: "`",
			example: "`Mono`",
			cls: "mg-md-mono"
		},
		{
			id: "md_code",
			label: "Code Block",
			short: "{}",
			marker: "```",
			example: "```Code```",
			block: true,
			cls: "mg-md-code"
		}
	];
	var MD_STYLE_IDS = new Set(MD_STYLES.map((s) => s.id));
	var UNICODE_FONT_DEFS = [
		{
			id: "font_sans_bold",
			label: "Sans Bold",
			upper: 120276,
			lower: 120302,
			digit: 120812
		},
		{
			id: "font_sans_italic",
			label: "Sans Italic",
			upper: 120328,
			lower: 120354
		},
		{
			id: "font_sans_bi",
			label: "Sans Bold Italic",
			upper: 120380,
			lower: 120406
		},
		{
			id: "font_serif_bold",
			label: "Serif Bold",
			upper: 119808,
			lower: 119834,
			digit: 120782
		},
		{
			id: "font_serif_italic",
			label: "Serif Italic",
			upper: 119860,
			lower: 119886,
			exc: { h: "ℎ" }
		},
		{
			id: "font_script",
			label: "Script",
			upper: 120016,
			lower: 120042
		},
		{
			id: "font_gothic",
			label: "Gothic",
			upper: 120172,
			lower: 120198
		},
		{
			id: "font_mono",
			label: "Mono Font",
			upper: 120432,
			lower: 120458,
			digit: 120822
		},
		{
			id: "font_double",
			label: "Double-Struck",
			upper: 120120,
			lower: 120146,
			digit: 120792,
			exc: {
				C: "ℂ",
				H: "ℍ",
				N: "ℕ",
				P: "ℙ",
				Q: "ℚ",
				R: "ℝ",
				Z: "ℤ"
			}
		},
		{
			id: "font_smallcaps",
			label: "Small Caps",
			table: {
				a: "ᴀ",
				b: "ʙ",
				c: "ᴄ",
				d: "ᴅ",
				e: "ᴇ",
				f: "ꜰ",
				g: "ɢ",
				h: "ʜ",
				i: "ɪ",
				j: "ᴊ",
				k: "ᴋ",
				l: "ʟ",
				m: "ᴍ",
				n: "ɴ",
				o: "ᴏ",
				p: "ᴘ",
				q: "ǫ",
				r: "ʀ",
				s: "ꜱ",
				t: "ᴛ",
				u: "ᴜ",
				v: "ᴠ",
				w: "ᴡ",
				x: "x",
				y: "ʏ",
				z: "ᴢ"
			}
		},
		{
			id: "font_fullwidth",
			label: "Fullwidth",
			upper: 65313,
			lower: 65345,
			digit: 65296
		},
		{
			id: "font_bubble",
			label: "Bubble",
			upper: 9398,
			lower: 9424,
			exc: {
				"0": "⓪",
				"1": "①",
				"2": "②",
				"3": "③",
				"4": "④",
				"5": "⑤",
				"6": "⑥",
				"7": "⑦",
				"8": "⑧",
				"9": "⑨"
			}
		}
	];
	var UNICODE_FONT_IDS = new Set(UNICODE_FONT_DEFS.map((f) => f.id));
	var GIST_FILENAME = "messenger-enhancer-sync.json";
	var noop = () => {};
	var hooks = {
		applyAll: noop,
		refreshDrawer: noop,
		openDrawer: noop,
		openDrawerToTab: noop,
		scheduleCloudPush: noop,
		bindListScrollWatcher: noop,
		renderFolderView: noop,
		mountInfoPanelActions: noop,
		mountChatNoteButton: noop,
		mountComposerSnippetButton: noop,
		toggleBulkSelectMode: noop,
		isBulkSelectMode: () => false,
		toggleFormatPopover: noop,
		closeFormatPopover: noop,
		preloadPins: noop,
		isPreloadingPins: () => false
	};
	var store = {
		hasGM: typeof _GM_getValue === "function" && typeof _GM_setValue === "function",
		get(key, fallback) {
			try {
				if (this.hasGM) {
					const val = _GM_getValue(key, void 0);
					return val === void 0 ? fallback : val;
				}
				const raw = localStorage.getItem("mg:" + key);
				return raw == null ? fallback : JSON.parse(raw);
			} catch {
				return fallback;
			}
		},
		set(key, value) {
			try {
				if (this.hasGM) _GM_setValue(key, value);
				else localStorage.setItem("mg:" + key, JSON.stringify(value));
			} catch {}
		}
	};
	function normalizeSettings(raw) {
		const rec = raw && typeof raw === "object" ? raw : {};
		const out = {
			...DEFAULT_SETTINGS,
			...rec
		};
		delete out.glassCards;
		if (!THEMES[out.theme]) out.theme = DEFAULT_SETTINGS.theme;
		if (![
			"off",
			"default",
			"theme"
		].includes(out.chatThemeOverride)) out.chatThemeOverride = "off";
		if (![
			"full",
			"avatars",
			"hidden"
		].includes(out.listMode)) out.listMode = "full";
		out.sidebarWidth = Math.min(420, Math.max(260, Number(out.sidebarWidth) || 350));
		out.infoWidth = Math.min(480, Math.max(240, Number(out.infoWidth) || 350));
		out.messageFontSize = Math.min(18, Math.max(13, Number(out.messageFontSize) || 15));
		out.preloadPages = Math.min(25, Math.max(1, Math.round(Number(out.preloadPages) || 5)));
		out.preloadUntilAll = Boolean(out.preloadUntilAll);
		out.showSelectionToolbar = out.showSelectionToolbar !== false;
		out.autoFormatEnabled = Boolean(out.autoFormatEnabled);
		if (typeof rec.autoFormatStyle === "string" && rec.autoFormatMd === void 0 && rec.autoFormatFont === void 0) {
			if (MD_STYLE_IDS.has(rec.autoFormatStyle)) {
				out.autoFormatMd = rec.autoFormatStyle;
				out.autoFormatFont = "";
			} else if (UNICODE_FONT_IDS.has(rec.autoFormatStyle)) {
				out.autoFormatMd = "";
				out.autoFormatFont = rec.autoFormatStyle;
			}
		}
		delete out.autoFormatStyle;
		if (!MD_STYLE_IDS.has(out.autoFormatMd)) out.autoFormatMd = "";
		if (!UNICODE_FONT_IDS.has(out.autoFormatFont)) out.autoFormatFont = "";
		out.msgQuickActions = out.msgQuickActions !== false;
		out.msgActionCopy = out.msgActionCopy !== false;
		out.msgActionEdit = out.msgActionEdit !== false;
		out.msgActionUnsend = out.msgActionUnsend !== false;
		out.msgActionForward = out.msgActionForward !== false;
		out.msgActionPin = out.msgActionPin !== false;
		out.msgHideMoreBtn = out.msgHideMoreBtn !== false;
		out.favGifAutoSend = out.favGifAutoSend !== false;
		return out;
	}
	function normalizePins(raw) {
		if (!Array.isArray(raw)) return [];
		const seen = new Set();
		const clean = [];
		for (const item of raw) {
			if (!item || typeof item !== "object" || !("id" in item) || !item.id) continue;
			const rec = item;
			const scope = typeof rec.scope === "string" && rec.scope ? rec.scope : "inbox";
			const dedupeKey = `${scope}::${String(rec.id)}`;
			if (seen.has(dedupeKey)) continue;
			seen.add(dedupeKey);
			clean.push({
				id: String(rec.id),
				scope,
				href: String(rec.href || `/messages/t/${String(rec.id)}/`),
				name: String(rec.name || "Chat"),
				img: typeof rec.img === "string" ? rec.img : "",
				pinnedAt: Number(rec.pinnedAt) || Date.now()
			});
		}
		return clean;
	}
	function normalizeCloud(raw) {
		return {
			...DEFAULT_CLOUD,
			...raw && typeof raw === "object" ? raw : {}
		};
	}
	function normalizeFolders(raw) {
		if (!Array.isArray(raw)) return [];
		const seen = new Set();
		const out = [];
		for (const item of raw) {
			if (!item || typeof item !== "object") continue;
			const f = item;
			if (!f.id || !f.name || seen.has(String(f.id))) continue;
			seen.add(String(f.id));
			const chatMap = new Map();
			if (Array.isArray(f.chats)) for (const c of f.chats) {
				if (!c || typeof c !== "object" || !("id" in c) || !c.id) continue;
				const cr = c;
				const id = String(cr.id);
				chatMap.set(id, {
					id,
					href: String(cr.href || `/messages/t/${id}/`),
					name: String(cr.name || "Chat").replace(/^Conversation titled\s+/i, "").trim() || "Chat",
					img: typeof cr.img === "string" ? cr.img : ""
				});
			}
			if (Array.isArray(f.chatIds)) for (const rawId of f.chatIds) {
				const id = String(rawId || "");
				if (id && !chatMap.has(id)) chatMap.set(id, {
					id,
					href: `/messages/t/${id}/`,
					name: "Chat",
					img: ""
				});
			}
			const chats = [...chatMap.values()];
			out.push({
				id: String(f.id),
				name: String(f.name).trim().slice(0, 32),
				color: typeof f.color === "string" && f.color ? f.color : FOLDER_COLORS[out.length % FOLDER_COLORS.length],
				chatIds: chats.map((c) => c.id),
				chats
			});
		}
		return out;
	}
	function normalizeNotes(raw) {
		if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
		const out = {};
		for (const [id, val] of Object.entries(raw)) {
			if (!id || !val || typeof val !== "object") continue;
			const rec = val;
			const text = typeof rec.text === "string" ? rec.text : "";
			if (!text.trim()) continue;
			out[String(id)] = {
				text,
				name: typeof rec.name === "string" ? rec.name : "Chat",
				href: typeof rec.href === "string" ? rec.href : `/messages/t/${id}/`,
				updatedAt: Number(rec.updatedAt) || Date.now()
			};
		}
		return out;
	}
	function normalizeAliases(raw) {
		if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
		const out = {};
		for (const [id, val] of Object.entries(raw)) {
			if (!id) continue;
			const rec = val && typeof val === "object" ? val : null;
			const name = typeof val === "string" ? val.trim() : typeof rec?.alias === "string" ? rec.alias.trim() : "";
			if (!name) continue;
			out[String(id)] = {
				alias: name.slice(0, 64),
				orig: typeof rec?.orig === "string" ? rec.orig : "",
				href: typeof rec?.href === "string" ? rec.href : `/messages/t/${id}/`
			};
		}
		return out;
	}
	function normalizeSnippets(raw) {
		if (!Array.isArray(raw)) return DEFAULT_SNIPPETS.map((s) => ({ ...s }));
		const seen = new Set();
		const out = [];
		for (const item of raw) {
			if (!item || typeof item !== "object") continue;
			const s = item;
			if (!s.trigger || typeof s.text !== "string") continue;
			let trig = String(s.trigger).trim().toLowerCase().replace(/\s+/g, "");
			if (!trig) continue;
			if (trig.startsWith("/")) trig = "!" + trig.slice(1);
			else if (!trig.startsWith("!")) trig = "!" + trig;
			if (trig.length < 2) continue;
			if (seen.has(trig)) continue;
			seen.add(trig);
			out.push({
				id: String(s.id || "sn_" + Math.random().toString(36).slice(2, 9)),
				trigger: trig,
				text: s.text
			});
		}
		return out;
	}
	function normalizeFavoriteGifs(raw) {
		if (!Array.isArray(raw)) return [];
		const seen = new Set();
		const out = [];
		for (const item of raw) {
			if (!item || typeof item !== "object") continue;
			const g = item;
			const url = typeof g.url === "string" ? g.url.trim() : "";
			if (!url || !/^https?:\/\//i.test(url)) continue;
			if (seen.has(url)) continue;
			seen.add(url);
			out.push({
				id: String(g.id || "gif_" + Math.random().toString(36).slice(2, 9)),
				url,
				previewUrl: typeof g.previewUrl === "string" && /^https?:\/\//i.test(g.previewUrl) ? g.previewUrl.trim() : url,
				label: typeof g.label === "string" ? g.label.trim().slice(0, 80) : "",
				hasBlob: Boolean(g.hasBlob),
				addedAt: Number(g.addedAt) || Date.now()
			});
		}
		return out;
	}
	var state = {
		settings: normalizeSettings(store.get(STORAGE_KEYS.settings, {})),
		pins: normalizePins(store.get(STORAGE_KEYS.pins, [])),
		cloud: normalizeCloud(store.get(STORAGE_KEYS.cloud, {})),
		folders: normalizeFolders(store.get(STORAGE_KEYS.folders, [])),
		notes: normalizeNotes(store.get(STORAGE_KEYS.notes, {})),
		aliases: normalizeAliases(store.get(STORAGE_KEYS.aliases, {})),
		snippets: normalizeSnippets(store.get(STORAGE_KEYS.snippets, null)),
		favoriteGifs: normalizeFavoriteGifs(store.get(STORAGE_KEYS.favoriteGifs, [])),
		activeFolderId: ""
	};
	function saveSettings(triggerCloud = true) {
		store.set(STORAGE_KEYS.settings, state.settings);
		if (triggerCloud) hooks.scheduleCloudPush();
	}
	function savePins(triggerCloud = true) {
		store.set(STORAGE_KEYS.pins, state.pins);
		if (triggerCloud) hooks.scheduleCloudPush();
	}
	function saveFolders(triggerCloud = true) {
		store.set(STORAGE_KEYS.folders, state.folders);
		if (triggerCloud) hooks.scheduleCloudPush();
	}
	function saveNotes(triggerCloud = true) {
		store.set(STORAGE_KEYS.notes, state.notes);
		if (triggerCloud) hooks.scheduleCloudPush();
	}
	function saveAliases(triggerCloud = true) {
		store.set(STORAGE_KEYS.aliases, state.aliases);
		if (triggerCloud) hooks.scheduleCloudPush();
	}
	function saveSnippets(triggerCloud = true) {
		store.set(STORAGE_KEYS.snippets, state.snippets);
		if (triggerCloud) hooks.scheduleCloudPush();
	}
	function saveFavoriteGifs(triggerCloud = true) {
		store.set(STORAGE_KEYS.favoriteGifs, state.favoriteGifs);
		if (triggerCloud) hooks.scheduleCloudPush();
	}
	function saveCloud() {
		store.set(STORAGE_KEYS.cloud, state.cloud);
	}
	function exportBundle() {
		return {
			version: VERSION,
			updatedAt: new Date().toISOString(),
			settings: state.settings,
			pins: state.pins,
			folders: state.folders,
			notes: state.notes,
			aliases: state.aliases,
			snippets: state.snippets,
			favoriteGifs: state.favoriteGifs
		};
	}
	function importBundle(parsed, triggerCloud = false) {
		if (!parsed || typeof parsed !== "object") return;
		const p = parsed;
		if (p.settings) state.settings = normalizeSettings(p.settings);
		if (Array.isArray(p.pins)) state.pins = normalizePins(p.pins);
		if (Array.isArray(p.folders)) state.folders = normalizeFolders(p.folders);
		if (p.notes && typeof p.notes === "object") state.notes = normalizeNotes(p.notes);
		if (p.aliases && typeof p.aliases === "object") state.aliases = normalizeAliases(p.aliases);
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
	var SVG_NS = "http://www.w3.org/2000/svg";
	function h(tag, attrs = {}, ...children) {
		const el = document.createElement(tag);
		for (const [k, v] of Object.entries(attrs)) {
			if (v == null || v === false) continue;
			if (k === "class") el.className = String(v);
			else if (k === "style" && typeof v === "object") for (const [sk, sv] of Object.entries(v)) {
				if (sv === void 0) continue;
				if (sk.startsWith("--")) el.style.setProperty(sk, sv);
				else el.style[sk] = sv;
			}
			else if (k === "dataset" && typeof v === "object") Object.assign(el.dataset, v);
			else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
			else el.setAttribute(k, v === true ? "" : String(v));
		}
		const appendChild = (ch) => {
			if (Array.isArray(ch)) {
				for (const item of ch) appendChild(item);
				return;
			}
			if (ch == null || ch === false) return;
			el.append(ch instanceof Node ? ch : document.createTextNode(String(ch)));
		};
		for (const ch of children) appendChild(ch);
		return el;
	}
	function svgIcon(name, size = 18) {
		const svg = document.createElementNS(SVG_NS, "svg");
		svg.setAttribute("viewBox", "0 0 24 24");
		svg.setAttribute("width", String(size));
		svg.setAttribute("height", String(size));
		svg.setAttribute("fill", "none");
		svg.setAttribute("stroke", "currentColor");
		svg.setAttribute("stroke-width", "2");
		svg.setAttribute("stroke-linecap", "round");
		svg.setAttribute("stroke-linejoin", "round");
		svg.setAttribute("aria-hidden", "true");
		const draw = (tag, attrs) => {
			const node = document.createElementNS(SVG_NS, tag);
			for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
			svg.append(node);
		};
		switch (name) {
			case "brand":
				svg.setAttribute("viewBox", "0 0 256 256");
				svg.setAttribute("fill", "currentColor");
				svg.setAttribute("stroke", "none");
				draw("path", {
					"fill-rule": "evenodd",
					d: "M20 92 C20 44 44 20 94 20 H162 C212 20 236 44 236 92 V138 C236 186 212 210 162 210 H96 C74 210 56 222 40 234 C31 240 20 234 22 222 C25 207 27 196 27 182 C27 168 20 156 20 138 Z M128 42 C138 84 158 104 200 114 C158 124 138 144 128 186 C118 144 98 124 56 114 C98 104 118 84 128 42 Z"
				});
				break;
			case "sparkle":
				draw("path", { d: "M12 3l1.9 5.3L19 10.2l-5.1 1.9L12 17.5l-1.9-5.4L5 10.2l5.1-1.9L12 3z" });
				draw("path", { d: "M19 3v3M20.5 4.5h-3M5 17v2.5M6.25 18.25h-2.5" });
				break;
			case "pin":
				draw("path", { d: "M12 17v5" });
				draw("path", { d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" });
				break;
			case "pinFilled":
				draw("path", { d: "M12 17v5" });
				draw("path", {
					d: "M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16h14v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z",
					fill: "currentColor"
				});
				break;
			case "sidebar":
				draw("rect", {
					x: 3,
					y: 4,
					width: 18,
					height: 16,
					rx: 3
				});
				draw("path", { d: "M9 4v16" });
				break;
			case "collapseLeft":
				draw("path", { d: "M15 18l-6-6 6-6" });
				break;
			case "expandRight":
				draw("path", { d: "M9 18l6-6-6-6" });
				break;
			case "tabs":
				draw("rect", {
					x: 3,
					y: 5,
					width: 18,
					height: 14,
					rx: 3
				});
				draw("path", { d: "M3 10h18M9 5v5M15 5v5" });
				break;
			case "info":
				draw("rect", {
					x: 3,
					y: 4,
					width: 18,
					height: 16,
					rx: 3
				});
				draw("path", { d: "M15 4v16" });
				break;
			case "zen":
				draw("path", { d: "M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3" });
				break;
			case "eyeOff":
				draw("path", { d: "M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" });
				draw("path", { d: "M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" });
				draw("path", { d: "M1 1l22 22" });
				break;
			case "search":
				draw("circle", {
					cx: 11,
					cy: 11,
					r: 7
				});
				draw("path", { d: "M20 20l-3.5-3.5" });
				break;
			case "cloud":
				draw("path", { d: "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z" });
				break;
			case "close":
				draw("path", { d: "M18 6L6 18M6 6l12 12" });
				break;
			case "up":
				draw("path", { d: "M18 15l-6-6-6 6" });
				break;
			case "down":
				draw("path", { d: "M6 9l6 6 6-6" });
				break;
			case "trash":
				draw("path", { d: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" });
				break;
			case "folder":
				draw("path", { d: "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" });
				break;
			case "note":
				draw("path", { d: "M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" });
				draw("path", { d: "M14 3v6h6M8 13h8M8 17h5" });
				break;
			case "edit":
				draw("path", { d: "M12 20h9" });
				draw("path", { d: "M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z" });
				break;
			case "bolt":
				draw("path", { d: "M13 2L3 14h7l-1 8 10-12h-7l1-8z" });
				break;
			case "plus":
				draw("path", { d: "M12 5v14M5 12h14" });
				break;
			case "check":
				draw("path", { d: "M20 6L9 17l-5-5" });
				break;
			case "copy":
				draw("rect", {
					x: 9,
					y: 9,
					width: 13,
					height: 13,
					rx: 2
				});
				draw("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" });
				break;
			case "forward":
				draw("polyline", { points: "15 17 20 12 15 7" });
				draw("path", { d: "M4 18v-2a4 4 0 0 1 4-4h12" });
				break;
			case "reply":
				draw("polyline", { points: "9 17 4 12 9 7" });
				draw("path", { d: "M20 18v-2a4 4 0 0 0-4-4H4" });
				break;
			case "star":
				draw("polygon", { points: "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" });
				break;
			case "starFilled":
				draw("polygon", {
					points: "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2",
					fill: "currentColor"
				});
				break;
			case "refresh":
				draw("path", { d: "M21 12a9 9 0 1 1-2.64-6.36" });
				draw("polyline", { points: "21 3 21 9 15 9" });
				break;
			default: draw("circle", {
				cx: 12,
				cy: 12,
				r: 8
			});
		}
		return svg;
	}
	function isVisible(el) {
		if (!el || !el.isConnected) return false;
		const r = el.getBoundingClientRect();
		return r.width > 0 && r.height > 0;
	}
	var sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
	async function waitForDom(fn, timeoutMs = 2200, intervalMs = 60) {
		const end = Date.now() + timeoutMs;
		while (Date.now() < end) {
			const val = fn();
			if (val) return val;
			await sleep(intervalMs);
		}
		return fn() || null;
	}
	var toastTimer = 0;
	function toast(msg) {
		if (!document.body) return;
		let el = document.querySelector(".mg-toast");
		if (!el) {
			el = h("div", {
				class: "mg-toast",
				role: "status",
				"aria-live": "polite"
			});
			document.body.append(el);
		}
		el.textContent = msg;
		const hdr = document.querySelector("[data-mg=\"chat-header\"]");
		const main = document.querySelector("[role=\"main\"]");
		if (hdr && isVisible(hdr)) {
			const r = hdr.getBoundingClientRect();
			el.style.left = `${Math.round(r.left + r.width / 2)}px`;
			el.style.top = `${Math.round(r.top + r.height / 2)}px`;
		} else if (main && isVisible(main)) {
			const r = main.getBoundingClientRect();
			el.style.left = `${Math.round(r.left + r.width / 2)}px`;
			el.style.top = `${Math.round(r.top + 36)}px`;
		} else {
			el.style.left = "50%";
			el.style.top = "88px";
		}
		el.classList.add("mg-toast-show");
		window.clearTimeout(toastTimer);
		toastTimer = window.setTimeout(() => el.classList.remove("mg-toast-show"), 2100);
	}
	var modalBackdrop = null;
	function closeModal() {
		if (modalBackdrop) modalBackdrop.hidden = true;
	}
	function isModalOpen() {
		return Boolean(modalBackdrop && !modalBackdrop.hidden);
	}
	function openModal(title, contentNodes) {
		if (!modalBackdrop) {
			modalBackdrop = h("div", {
				class: "mg-modal-backdrop",
				hidden: true,
				onClick: (e) => {
					if (e.target === modalBackdrop) closeModal();
				}
			});
			document.body.append(modalBackdrop);
		}
		const card = h("div", {
			class: "mg-modal",
			role: "dialog",
			"aria-label": title
		}, h("div", { class: "mg-note-head" }, h("h3", {}, title), h("button", {
			class: "mg-mini-btn",
			type: "button",
			title: "Close (Esc)",
			onClick: closeModal
		}, svgIcon("close", 16))), ...contentNodes);
		modalBackdrop.replaceChildren(card);
		modalBackdrop.hidden = false;
	}
	function confirmModal(opts) {
		openModal(opts.title, [h("small", { style: {
			color: "var(--mg-text-muted)",
			lineHeight: "1.45"
		} }, opts.message), h("div", { class: "mg-btn-row" }, h("button", {
			class: "mg-btn",
			type: "button",
			onClick: () => {
				closeModal();
				opts.onCancel?.();
			}
		}, "Cancel"), h("button", {
			class: `mg-btn ${opts.danger !== false ? "mg-bulk-btn-danger" : "mg-btn-primary"}`,
			type: "button",
			onClick: () => {
				closeModal();
				opts.onConfirm();
			}
		}, opts.confirmLabel || "Confirm"))]);
	}
	var isMessengerMediaPath = (pathname = location.pathname) => pathname.startsWith("/messenger_media");
	var isMessengerPath = (pathname = location.pathname) => pathname.startsWith("/messages") || isMessengerMediaPath(pathname);
	var onMessages = () => isMessengerPath(location.pathname);
	var isDarkMode = () => document.documentElement.classList.contains("__fb-dark-mode");
	function parseThreadId(href) {
		if (!href) return null;
		const s = String(href);
		const commChan = s.match(COMM_CHANNEL_RE);
		if (commChan) return commChan[2];
		const regular = s.match(THREAD_RE);
		if (regular) return regular[1];
		const commRoot = s.match(COMM_ROOT_RE);
		if (commRoot) return `c:${commRoot[1]}`;
		return null;
	}
	var NON_INBOX_PATH_RE = /^\/messages\/(?:requests|archived|filtered|restricted|spam|marketplace)(?:\/|$)/i;
	var SUBVIEW_GRID_LABELS = new Set([
		"Requests",
		"Archived chats",
		"Restricted accounts",
		"Spam"
	]);
	function findVisibleGrid(sidebar) {
		if (!sidebar) return null;
		return [...sidebar.querySelectorAll("[role=\"grid\"]")].find(isVisible) || null;
	}
	function findVisibleTablist(sidebar) {
		if (!sidebar) return null;
		return [...sidebar.querySelectorAll("[role=\"tablist\"]")].find(isVisible) || null;
	}
	function findVisibleBackBtn(sidebar) {
		if (!sidebar) return null;
		return [...sidebar.querySelectorAll("[role=\"button\"][aria-label=\"Back\"]")].find(isVisible) || null;
	}
	function getCommunityScope(sidebar) {
		if (NON_INBOX_PATH_RE.test(location.pathname)) return "subview";
		const gridLabel = findVisibleGrid(sidebar)?.getAttribute("aria-label") || "";
		if (SUBVIEW_GRID_LABELS.has(gridLabel)) return "subview";
		const pathMatch = location.pathname.match(COMM_ROOT_RE);
		if (pathMatch) {
			if (!sidebar || findVisibleBackBtn(sidebar) || isVisible(sidebar.querySelector("section[role=\"feed\"]"))) return `c:${pathMatch[1]}`;
		}
		if (sidebar && findVisibleBackBtn(sidebar)) {
			if (isVisible(sidebar.querySelector("section[role=\"feed\"]"))) {
				const m = (sidebar.querySelector("a[href*=\"/messages/c/\"]")?.getAttribute("href") || "").match(COMM_ROOT_RE);
				if (m) return `c:${m[1]}`;
			}
			return "subview";
		}
		return "inbox";
	}
	function findSidebar() {
		const exact = document.querySelector("[role=\"navigation\"][aria-label=\"Thread list\"]");
		if (exact && exact.isConnected) return exact;
		const navs = document.querySelectorAll("[role=\"navigation\"]");
		for (const nav of navs) {
			if (nav.closest("[role=\"banner\"]") || nav.closest("[role=\"main\"]")) continue;
			if (nav.querySelector("[role=\"grid\"]") || nav.querySelector(THREAD_LINK_SEL)) return nav;
		}
		return null;
	}
	function tagLayout() {
		if (!onMessages()) return {};
		const sidebar = findSidebar();
		if (sidebar) {
			if (sidebar.dataset.mg !== "sidebar") {
				document.querySelectorAll("[data-mg=\"sidebar\"]").forEach((el) => el.removeAttribute("data-mg"));
				sidebar.dataset.mg = "sidebar";
			}
			const visTablist = findVisibleTablist(sidebar) || sidebar.querySelector("[data-mg=\"sb-tabs\"] [role=\"tablist\"]");
			const visBack = findVisibleBackBtn(sidebar);
			const visGrid = findVisibleGrid(sidebar);
			const tabpanel = [...sidebar.querySelectorAll("[role=\"tabpanel\"]")].find(isVisible) || visGrid?.parentElement || null;
			if (visBack) sidebar.querySelectorAll("[data-mg=\"sb-header\"], [data-mg=\"sb-tabs\"], [data-mg=\"sb-search\"]").forEach((el) => el.removeAttribute("data-mg"));
			else sidebar.querySelectorAll("[data-mg=\"sb-comm-header\"]").forEach((el) => el.removeAttribute("data-mg"));
			if (visBack) {
				let subHdr = visBack.closest("header");
				if (!subHdr) {
					subHdr = visBack.parentElement;
					while (subHdr && subHdr.parentElement && subHdr.parentElement !== sidebar && subHdr.getBoundingClientRect().height < 110) {
						if (subHdr.querySelector("h1, h2")) break;
						subHdr = subHdr.parentElement;
					}
				}
				if (subHdr && sidebar.contains(subHdr)) {
					subHdr.dataset.mg = "sb-comm-header";
					for (let w = subHdr.parentElement; w && w !== sidebar; w = w.parentElement) if (!w.dataset.mg) w.dataset.mg = "sb-fluid";
				}
			} else if (tabpanel) {
				let stack = tabpanel.parentElement;
				while (stack && stack !== sidebar) {
					if (visTablist && stack.contains(visTablist) || stack.querySelector("input[type=\"search\"]")) break;
					stack = stack.parentElement;
				}
				if (stack && sidebar.contains(stack)) {
					for (let w = stack; w && w !== sidebar; w = w.parentElement) w.dataset.mg = w.dataset.mg || "sb-fluid";
					for (const child of stack.children) {
						const el = child;
						if (el.querySelector("h1") || el.querySelector("a[href=\"/messages/t/\"], a[href=\"/messages/new/\"]")) el.dataset.mg = "sb-header";
						else if (el.querySelector("input[type=\"search\"], [role=\"combobox\"]")) el.dataset.mg = "sb-search";
						else if (visTablist && (el === visTablist || el.contains(visTablist))) el.dataset.mg = "sb-tabs";
						else if (el.contains(tabpanel) || el === tabpanel) el.dataset.mg = "sb-list-panel";
					}
				}
			}
			const grid = visGrid;
			if (grid) {
				for (let el = grid; el && el !== sidebar; el = el.parentElement) if (!el.dataset.mg) el.dataset.mg = "sb-fluid";
				let scroller = null;
				const candidates = [grid, ...grid.querySelectorAll("div, section")];
				for (const el of candidates) {
					if (el.getAttribute("role") === "row" || el.tagName === "ARTICLE") break;
					const oy = getComputedStyle(el).overflowY;
					if (oy === "auto" || oy === "scroll" || oy === "overlay") {
						scroller = el;
						break;
					}
				}
				if (!scroller) for (let el = grid.parentElement; el && el !== sidebar.parentElement; el = el.parentElement) {
					const oy = getComputedStyle(el).overflowY;
					if (oy === "auto" || oy === "scroll" || oy === "overlay") {
						scroller = el;
						break;
					}
				}
				if (scroller) {
					scroller.dataset.mgScroll = "list";
					hooks.bindListScrollWatcher(scroller);
				}
			}
		}
		const main = document.querySelector("[role=\"main\"]");
		if (main) {
			const log = main.querySelector("[role=\"log\"]");
			const composer = main.querySelector("[role=\"region\"][aria-label=\"Thread composer\"]") || main.querySelector("[role=\"textbox\"][contenteditable=\"true\"]")?.closest("[role=\"region\"]") || null;
			const anchor = log || composer;
			if (anchor) {
				let chatCard = null;
				let infoCard = null;
				for (let el = anchor.parentElement; el && el !== main; el = el.parentElement) {
					const parent = el.parentElement;
					if (!parent || parent === main) break;
					const visibleSibs = [...parent.children].filter((c) => {
						if (c === el) return false;
						if (c.dataset.mg === "info-card") return true;
						const r = c.getBoundingClientRect();
						return r.width >= 200 && r.height >= 300;
					});
					if (visibleSibs.length === 1) {
						const sib = visibleSibs[0];
						if (sib.dataset.mg === "info-card" || sib.getBoundingClientRect().left > el.getBoundingClientRect().left) {
							chatCard = el;
							infoCard = sib;
							break;
						}
					}
					if (el.querySelector("[aria-label=\"Conversation information\"], [aria-label=\"Chat Information\"], [aria-label=\"Start a voice call\"]") && el.contains(anchor)) chatCard = el;
				}
				if (chatCard) {
					chatCard.dataset.mg = "chat-card";
					const infoToggle = chatCard.querySelector("[role=\"button\"][aria-label=\"Conversation information\"], [role=\"button\"][aria-label=\"Chat Information\"]");
					if (infoToggle) {
						let hdr = infoToggle.parentElement;
						while (hdr && hdr.parentElement && hdr.parentElement !== chatCard && hdr.getBoundingClientRect().height < 110) {
							if (hdr.querySelector("h3, h2, img")) break;
							hdr = hdr.parentElement;
						}
						if (hdr && hdr.getBoundingClientRect().height < 110) {
							hdr.dataset.mg = "chat-header";
							for (let p = hdr.parentElement; p && p !== chatCard; p = p.parentElement) if (p.children.length === 2) {
								const sib = [...p.children].find((c) => !c.contains(hdr));
								if (sib && !sib.querySelector("[role=\"log\"], [role=\"textbox\"]") && sib.getBoundingClientRect().height > 20 && sib.getBoundingClientRect().height < 120) sib.dataset.mg = "pinned-banner";
								break;
							}
						}
					}
				}
				if (infoCard) {
					infoCard.dataset.mg = "info-card";
					for (const el of [infoCard, ...infoCard.querySelectorAll("div")]) {
						const oy = getComputedStyle(el).overflowY;
						if ((oy === "auto" || oy === "scroll" || oy === "overlay") && el.scrollHeight > el.clientHeight) {
							el.dataset.mgScroll = "info";
							break;
						}
					}
				}
			} else {
				const emptyHeading = main.querySelector("h3");
				if (emptyHeading) {
					let card = emptyHeading.parentElement;
					while (card && card.parentElement && card.parentElement !== main) {
						const r = card.getBoundingClientRect();
						const pr = card.parentElement.getBoundingClientRect();
						if (r.left - pr.left >= 10 && r.width >= 300 && r.height >= 300) break;
						card = card.parentElement;
					}
					if (card && card !== main) card.dataset.mg = "chat-card";
				}
			}
			if (log) {
				const logScrollers = new Set();
				for (let el = log; el && el !== main; el = el.parentElement) {
					const oy = getComputedStyle(el).overflowY;
					if (oy === "auto" || oy === "scroll" || oy === "overlay") logScrollers.add(el);
				}
				for (const el of log.querySelectorAll("div")) {
					const oy = getComputedStyle(el).overflowY;
					if ((oy === "auto" || oy === "scroll" || oy === "overlay") && el.clientHeight > 180) logScrollers.add(el);
				}
				for (const el of logScrollers) el.dataset.mgScroll = "chat";
			}
			const banner = document.querySelector("[role=\"banner\"]");
			if (banner && sidebar) for (let el = sidebar.parentElement; el && el !== document.body; el = el.parentElement) {
				if (el.contains(banner)) break;
				const r = el.getBoundingClientRect();
				if (r.top >= 40 && r.top <= 72 && r.height >= window.innerHeight - 80) el.dataset.mg = "app-shell";
			}
		}
		return {
			sidebar,
			main
		};
	}
	function getSidebarRows(sidebar) {
		if (!sidebar) return [];
		const visFeed = [...sidebar.querySelectorAll("section[role=\"feed\"]")].find(isVisible);
		const visGrid = findVisibleGrid(sidebar);
		const root = visFeed || visGrid || sidebar;
		const sel = visFeed ? "[role=\"row\"], article" : "[role=\"row\"]";
		const seen = new Set();
		return [...root.querySelectorAll(sel)].filter((row) => {
			if (seen.has(row) || !isVisible(row)) return false;
			if (row.tagName === "ARTICLE" && row.querySelector("[role=\"row\"]")) return false;
			const a = row.querySelector(THREAD_LINK_SEL);
			if (!a || !parseThreadId(a.getAttribute("href"))) return false;
			seen.add(row);
			return true;
		});
	}
	function getRowListContainer(rows) {
		if (rows.length < 1) return null;
		if (rows.length === 1) return rows[0].parentElement?.parentElement || rows[0].parentElement;
		let lca = rows[0].parentElement;
		for (const r of rows) while (lca && !lca.contains(r)) lca = lca.parentElement;
		return lca;
	}
	function getRowWrapper(row, listContainer) {
		let el = row;
		while (el && el.parentElement && el.parentElement !== listContainer) el = el.parentElement;
		return el && el.parentElement === listContainer ? el : null;
	}
	function isRealAvatarImg(img) {
		if (!img) return false;
		const src = img.getAttribute("src") || "";
		if (!src.startsWith("http") && !src.startsWith("data:")) return false;
		if (src.includes("emoji.php") || src.includes("/emoji/")) return false;
		const w = img.getBoundingClientRect().width || Number(img.getAttribute("width")) || 0;
		const h = img.getBoundingClientRect().height || Number(img.getAttribute("height")) || 0;
		if (w > 0 && w <= 22 && h > 0 && h <= 22) return false;
		return true;
	}
	function isRealAvatarSvg(sv) {
		if (!sv) return false;
		if (sv.querySelector("image")) return true;
		if (sv.getAttribute("role") === "img") return true;
		const r = sv.getBoundingClientRect();
		const w = r.width || Number(sv.getAttribute("width")) || parseFloat(sv.style?.width || "") || 0;
		const h = r.height || Number(sv.getAttribute("height")) || parseFloat(sv.style?.height || "") || 0;
		if (w >= 32 || h >= 32) return true;
		const vb = sv.getAttribute("viewBox");
		if (vb) {
			const parts = vb.trim().split(/[\s,]+/).map(Number);
			if (parts.length === 4 && (parts[2] >= 32 || parts[3] >= 32)) return true;
		}
		return false;
	}
	function hasRealAvatarMedia(el) {
		const tag = el.tagName.toLowerCase();
		if (tag === "img") return isRealAvatarImg(el);
		if (tag === "svg") return isRealAvatarSvg(el);
		for (const im of el.querySelectorAll("img")) if (isRealAvatarImg(im)) return true;
		for (const sv of el.querySelectorAll("svg")) if (isRealAvatarSvg(sv)) return true;
		return false;
	}
	function textWithEmoji(el) {
		let out = "";
		const walk = (node) => {
			if (node.nodeType === 3) out += node.nodeValue || "";
			else if (node.nodeType === 1) {
				const elem = node;
				if (elem.tagName === "ABBR") return;
				if (elem.tagName === "IMG") {
					const alt = elem.getAttribute("alt") || "";
					if (alt) out += alt;
					return;
				}
				for (const ch of elem.childNodes) walk(ch);
			}
		};
		walk(el);
		return out.replace(/\s+/g, " ").trim();
	}
	function displayNameOf(id, fallback) {
		return id && state.aliases[id]?.alias || fallback || "Chat";
	}
	function findRowTitleSpan(a, scope = "inbox", commTitle = "") {
		if (!a) return null;
		const candidates = a.querySelectorAll("span[dir=\"auto\"]");
		for (const sp of candidates) {
			if (sp.closest("abbr")) continue;
			if (sp.querySelector("span[dir=\"auto\"]")) continue;
			const txt = textWithEmoji(sp);
			if (!txt || /^\d+[smhdw]$/.test(txt) || txt === "·") continue;
			if (scope.startsWith("c:") && commTitle && txt === commTitle) continue;
			return sp;
		}
		return null;
	}
	function extractAvatarSrc(container, pickLast = false) {
		if (!container) return "";
		const srcs = [];
		for (const im of container.querySelectorAll("img")) if (isRealAvatarImg(im)) {
			const s = im.getAttribute("src") || "";
			if (s) srcs.push(s);
		}
		for (const svImg of container.querySelectorAll("svg image")) {
			const s = svImg.getAttribute("href") || svImg.getAttribute("xlink:href") || svImg.getAttributeNS("http://www.w3.org/1999/xlink", "href") || "";
			if (s.startsWith("http") || s.startsWith("data:")) srcs.push(s);
		}
		if (!srcs.length) return "";
		return pickLast ? srcs[srcs.length - 1] : srcs[0];
	}
	function cleanThreadTitle(raw) {
		return String(raw || "").replace(/^Conversation titled\s+/i, "").replace(/\s+/g, " ").trim();
	}
	function extractRowInfo(row, scope = "inbox", commTitle = "") {
		const a = row.querySelector(THREAD_LINK_SEL);
		if (!a) return null;
		let href = a.getAttribute("href") || "";
		const id = parseThreadId(href);
		if (!id) return null;
		if (scope.startsWith("c:") && !COMM_CHANNEL_RE.test(href) && !id.startsWith("c:")) href = `/messages/c/${scope.slice(2)}/t/${id}`;
		const titleSpan = findRowTitleSpan(a, scope, commTitle);
		const name = cleanThreadTitle(titleSpan ? textWithEmoji(titleSpan) : "");
		const img = extractAvatarSrc(a, scope.startsWith("c:"));
		return {
			id,
			scope,
			href,
			name: name || "Chat",
			img,
			titleSpan
		};
	}
	function isOnAllChatsTab(sidebar) {
		if (!sidebar) return true;
		const tablist = sidebar.querySelector("[data-mg=\"sb-tabs\"] [role=\"tablist\"]") || findVisibleTablist(sidebar);
		if (tablist) {
			const activeIdx = [...tablist.querySelectorAll("[role=\"tab\"]")].findIndex((t) => t.getAttribute("aria-selected") === "true");
			if (activeIdx >= 0) return activeIdx === 0;
		}
		const label = ([...sidebar.querySelectorAll("[role=\"tabpanel\"]")].find(isVisible)?.getAttribute("aria-label") || "").toLowerCase();
		if (label) return label.includes("all");
		return true;
	}
	function getActiveThreadMeta() {
		const id = parseThreadId(location.pathname);
		if (!id) return null;
		const sidebar = document.querySelector("[data-mg=\"sidebar\"]");
		const scope = getCommunityScope(sidebar);
		const commTitle = scope.startsWith("c:") && sidebar ? (sidebar.querySelector("header h1")?.textContent || "").trim() : "";
		const match = sidebar ? getSidebarRows(sidebar).find((r) => parseThreadId(r.querySelector(THREAD_LINK_SEL)?.getAttribute("href")) === id) : null;
		if (match) {
			const info = extractRowInfo(match, scope, commTitle);
			if (info) {
				if (COMM_CHANNEL_RE.test(location.pathname) && !COMM_CHANNEL_RE.test(info.href)) info.href = location.pathname;
				return info;
			}
		}
		const hdrEl = document.querySelector("[data-mg=\"chat-header\"]");
		const infoCard = document.querySelector("[data-mg=\"info-card\"]");
		const headingEl = hdrEl?.querySelector("h2, h3") || infoCard?.querySelector("h3, h2") || document.querySelector("[role=\"main\"] h3, [role=\"main\"] h2");
		const name = cleanThreadTitle(headingEl ? textWithEmoji(headingEl) : document.title.replace(/^\(\d+\)\s*/, "").replace(/\s*[|·-]\s*Messenger.*$/i, ""));
		const img = extractAvatarSrc(hdrEl, scope.startsWith("c:")) || extractAvatarSrc(infoCard);
		return {
			id,
			scope,
			href: location.pathname,
			name: name || "Chat",
			img
		};
	}
	function getActiveComposerTextbox() {
		return document.querySelector("[role=\"region\"][aria-label=\"Thread composer\"] [role=\"textbox\"][contenteditable=\"true\"]") || document.querySelector("[role=\"main\"] [role=\"textbox\"][contenteditable=\"true\"]");
	}
	function findNativeComposerPopup(tb) {
		if (!tb) return null;
		const controlsId = tb.getAttribute("aria-controls");
		if (controlsId) {
			const ctrlEl = document.getElementById(controlsId);
			if (ctrlEl && isVisible(ctrlEl)) return ctrlEl;
		}
		const tbRect = tb.getBoundingClientRect();
		for (const pop of document.querySelectorAll("[role=\"listbox\"]:not(.mg-snippet-popup)")) {
			if (!isVisible(pop)) continue;
			const pr = pop.getBoundingClientRect();
			if (pr.bottom <= tbRect.bottom + 24 && pr.top >= tbRect.top - 420 && pr.left >= tbRect.left - 140 && pr.right <= tbRect.right + 260) return pop;
		}
		return null;
	}
	function hasNativeComposerPopup(tb) {
		if (!tb) return false;
		if (tb.getAttribute("aria-expanded") === "true") return true;
		if (tb.getAttribute("aria-activedescendant")) return true;
		return Boolean(findNativeComposerPopup(tb));
	}
	function markNonAvatarNodes(root) {
		for (const ch of root.children) {
			const el = ch;
			if (hasRealAvatarMedia(el)) {
				el.removeAttribute("data-mg-compact-hide");
				const tag = el.tagName.toLowerCase();
				if (tag !== "img" && tag !== "svg" && Boolean(el.querySelector("abbr, span[dir=\"auto\"]"))) markNonAvatarNodes(el);
				else {
					el.dataset.mg = "row-avatar";
					el.querySelectorAll("[data-mg-compact-hide]").forEach((d) => d.removeAttribute("data-mg-compact-hide"));
				}
			} else el.setAttribute("data-mg-compact-hide", "1");
		}
	}
	function tagRowAnatomy(row, info) {
		const a = row.querySelector(THREAD_LINK_SEL);
		if (!a) return;
		a.dataset.mgTip = displayNameOf(info.id, info.name);
		if (info.titleSpan) {
			const alias = state.aliases[info.id]?.alias || "";
			if (alias) {
				if (info.titleSpan.dataset.mgAlias !== alias) info.titleSpan.dataset.mgAlias = alias;
			} else if (info.titleSpan.dataset.mgAlias) delete info.titleSpan.dataset.mgAlias;
		}
		const gridcell = a.closest("[role=\"gridcell\"]");
		if (gridcell && gridcell.parentElement === row) {
			for (const sib of row.children) if (sib !== gridcell) sib.dataset.mg = "row-menu";
		}
		markNonAvatarNodes(a);
	}
	function togglePin(info) {
		if (!info || !info.id) return;
		const scope = info.scope || "inbox";
		const idx = state.pins.findIndex((p) => p.id === info.id && (p.scope || "inbox") === scope);
		if (idx >= 0) {
			const target = state.pins[idx];
			confirmModal({
				title: "Unpin Chat?",
				message: `Remove "${displayNameOf(target.id, target.name)}" from your pinned chats?`,
				confirmLabel: "Unpin",
				onConfirm: () => {
					const curIdx = state.pins.findIndex((p) => p.id === target.id && (p.scope || "inbox") === scope);
					if (curIdx < 0) return;
					const removed = state.pins.splice(curIdx, 1)[0];
					toast(`Unpinned ${displayNameOf(removed.id, removed.name)}`);
					savePins();
					syncPinsAndRows();
					hooks.mountInfoPanelActions();
					hooks.refreshDrawer();
				}
			});
			return;
		}
		state.pins.unshift({
			id: info.id,
			scope,
			href: info.href || `/messages/t/${info.id}/`,
			name: info.name || "Chat",
			img: info.img || "",
			pinnedAt: Date.now()
		});
		toast(`Pinned ${displayNameOf(info.id, info.name || "Chat")}`);
		savePins();
		syncPinsAndRows();
		hooks.mountInfoPanelActions();
		hooks.refreshDrawer();
	}
	function movePin(id, scope, dir) {
		const s = scope || "inbox";
		const i = state.pins.findIndex((p) => p.id === id && (p.scope || "inbox") === s);
		const j = i + dir;
		if (i < 0 || j < 0 || j >= state.pins.length) return;
		const [item] = state.pins.splice(i, 1);
		state.pins.splice(j, 0, item);
		savePins();
		syncPinsAndRows();
		hooks.mountInfoPanelActions();
		hooks.refreshDrawer();
	}
	var ghostMap = new Map();
	var pinHeaderEl = null;
	var pinSepEl = null;
	function createGhostRow(pin) {
		const initial = (pin.name || "?").trim().charAt(0).toUpperCase();
		const makePh = () => h("span", { class: "mg-ghost-av mg-ghost-ph" }, initial);
		let av;
		if (pin.img) {
			av = h("img", {
				class: "mg-ghost-av",
				src: pin.img,
				alt: ""
			});
			av.addEventListener("error", () => av.replaceWith(makePh()));
		} else av = makePh();
		const unpinBtn = h("button", {
			class: "mg-ghost-unpin",
			type: "button",
			title: "Unpin chat",
			onClick: (e) => {
				e.preventDefault();
				e.stopPropagation();
				togglePin(pin);
			}
		}, svgIcon("close", 14));
		const shownName = displayNameOf(pin.id, pin.name);
		return h("a", {
			class: "mg-ghost",
			href: pin.href,
			dataset: { mgTip: shownName },
			onClick: (e) => {
				if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
				e.preventDefault();
				location.assign(pin.href);
			}
		}, av, h("div", { class: "mg-ghost-meta" }, h("span", { class: "mg-ghost-name" }, shownName), h("span", { class: "mg-ghost-sub" }, "Pinned · Click to open")), unpinBtn);
	}
	function syncPinsAndRows() {
		if (!onMessages() || !state.settings.enabled) return;
		const sidebar = document.querySelector("[data-mg=\"sidebar\"]") || findSidebar();
		if (!sidebar) return;
		const scope = getCommunityScope(sidebar);
		const commTitle = scope.startsWith("c:") ? (sidebar.querySelector("header h1")?.textContent || "").trim() : "";
		const canPinHere = scope === "inbox" || scope.startsWith("c:");
		const scopedPins = canPinHere ? state.pins.filter((p) => (p.scope || "inbox") === scope) : [];
		const rows = getSidebarRows(sidebar);
		const listBox = sidebar.querySelector("section[role=\"feed\"]") || getRowListContainer(rows);
		if (!listBox) return;
		if (listBox.dataset.mg !== "row-list") listBox.dataset.mg = "row-list";
		let pinMetadataUpdated = false;
		let folderMetadataUpdated = false;
		const loadedPinIds = new Set();
		const showPinnedUI = canPinHere && (scope.startsWith("c:") || isOnAllChatsTab(sidebar));
		for (const row of rows) {
			const info = extractRowInfo(row, scope, commTitle);
			if (!info) continue;
			tagRowAnatomy(row, info);
			if (canPinHere && state.folders.length) for (const f of state.folders) {
				const entry = f.chats?.find((c) => c.id === info.id);
				if (entry) {
					if (info.name && info.name !== "Chat" && entry.name !== info.name) {
						entry.name = info.name;
						folderMetadataUpdated = true;
					}
					if (info.img && entry.img !== info.img) {
						entry.img = info.img;
						folderMetadataUpdated = true;
					}
					const entryIsComm = entry.href.includes("/messages/c/");
					const infoIsComm = info.href.includes("/messages/c/");
					if (info.href && entry.href !== info.href && (!entryIsComm || infoIsComm)) {
						entry.href = info.href;
						folderMetadataUpdated = true;
					}
				}
			}
			const pinIdx = scopedPins.findIndex((p) => p.id === info.id);
			const isPinned = pinIdx >= 0;
			if (isPinned) {
				loadedPinIds.add(info.id);
				const p = scopedPins[pinIdx];
				if (info.name && info.name !== "Chat" && info.name !== p.name) {
					p.name = info.name;
					pinMetadataUpdated = true;
				}
				if (info.img && info.img !== p.img) {
					p.img = info.img;
					pinMetadataUpdated = true;
				}
				if (info.href && info.href !== p.href) {
					p.href = info.href;
					pinMetadataUpdated = true;
				}
			}
			const wrap = getRowWrapper(row, listBox);
			if (wrap) {
				if (canPinHere && isPinned && showPinnedUI) {
					const orderVal = String(-1e3 + pinIdx);
					if (wrap.style.order !== orderVal) wrap.style.order = orderVal;
					if (wrap.dataset.mgPinned !== "true") wrap.dataset.mgPinned = "true";
				} else {
					if (wrap.style.order !== "") wrap.style.order = "";
					if (wrap.dataset.mgPinned) delete wrap.dataset.mgPinned;
				}
			}
		}
		for (const child of listBox.children) {
			const el = child;
			if (el.querySelector("[role=\"status\"]")) {
				if (el.style.order !== "9999") el.style.order = "9999";
			} else if (el.querySelector("a[href=\"/messages/new/\"], a[href*=\"/messages/new\"]") || el.querySelector("[role=\"row\"]") && !el.querySelector(THREAD_LINK_SEL) && el.querySelector("[role=\"button\"]")) {
				if (el.style.order !== "-3000") el.style.order = "-3000";
			}
		}
		if (showPinnedUI && scopedPins.length > 0) scopedPins.forEach((p, idx) => {
			const gKey = `${scope}::${p.id}`;
			if (loadedPinIds.has(p.id)) {
				const g = ghostMap.get(gKey);
				if (g) {
					g.remove();
					ghostMap.delete(gKey);
				}
				return;
			}
			let g = ghostMap.get(gKey);
			if (!g || g.parentElement !== listBox) {
				g?.remove();
				g = createGhostRow(p);
				ghostMap.set(gKey, g);
				listBox.append(g);
			} else {
				const nm = g.querySelector(".mg-ghost-name");
				const shown = displayNameOf(p.id, p.name);
				if (nm && nm.textContent !== shown) nm.textContent = shown;
				g.dataset.mgTip = shown;
			}
			const orderVal = String(-1e3 + idx);
			if (g.style.order !== orderVal) g.style.order = orderVal;
		});
		const activeKeys = new Set(showPinnedUI ? scopedPins.map((p) => `${scope}::${p.id}`) : []);
		for (const [key, g] of [...ghostMap.entries()]) if (!activeKeys.has(key) || g.parentElement !== listBox) {
			g.remove();
			ghostMap.delete(key);
		}
		if (showPinnedUI && scopedPins.length > 0) {
			const totalCount = scopedPins.length;
			const loadedCount = loadedPinIds.size;
			const allLoaded = loadedCount >= totalCount;
			const countLabel = allLoaded ? String(totalCount) : `${loadedCount}/${totalCount}`;
			const spinning = hooks.isPreloadingPins();
			const showRefresh = scope === "inbox" && (!allLoaded || spinning);
			if (!pinHeaderEl || pinHeaderEl.parentElement !== listBox) {
				pinHeaderEl?.remove();
				const refreshBtn = h("button", {
					type: "button",
					class: "mg-pin-refresh",
					title: "Load all pinned chats until all are found",
					"aria-label": "Reload pinned chats",
					onClick: (e) => {
						e.preventDefault();
						e.stopPropagation();
						hooks.preloadPins({
							manual: true,
							untilAll: true
						});
					}
				}, svgIcon("refresh", 12));
				pinHeaderEl = h("div", { class: "mg-pin-section-hdr" }, h("span", {}, svgIcon("pinFilled", 11), "Pinned"), h("span", { class: "mg-pin-hdr-right" }, refreshBtn, h("span", { class: "mg-pin-count" }, countLabel)));
				listBox.append(pinHeaderEl);
			}
			const countEl = pinHeaderEl.querySelector(".mg-pin-count");
			if (countEl && countEl.textContent !== countLabel) countEl.textContent = countLabel;
			const refreshEl = pinHeaderEl.querySelector(".mg-pin-refresh");
			if (refreshEl) {
				refreshEl.hidden = !showRefresh;
				refreshEl.classList.toggle("mg-spinning", spinning);
				refreshEl.title = spinning ? "Stop preloading pinned chats" : "Load all pinned chats until all are found";
			}
			if (!pinSepEl || pinSepEl.parentElement !== listBox) {
				pinSepEl?.remove();
				pinSepEl = h("div", {
					class: "mg-pin-section-sep",
					"aria-hidden": "true"
				});
				listBox.append(pinSepEl);
			}
		} else {
			pinHeaderEl?.remove();
			pinSepEl?.remove();
		}
		if (pinMetadataUpdated) savePins(false);
		if (folderMetadataUpdated) saveFolders(false);
		hooks.renderFolderView();
	}
	function pinActiveThread() {
		const id = parseThreadId(location.pathname);
		if (!id) {
			toast("Open a conversation first to pin it");
			return;
		}
		const sidebar = document.querySelector("[data-mg=\"sidebar\"]");
		const scope = getCommunityScope(sidebar);
		const commTitle = scope !== "inbox" && sidebar ? (sidebar.querySelector("header h1")?.textContent || "").trim() : "";
		const matchingRow = sidebar ? getSidebarRows(sidebar).find((r) => parseThreadId(r.querySelector(THREAD_LINK_SEL)?.getAttribute("href")) === id) : null;
		if (matchingRow) {
			const info = extractRowInfo(matchingRow, scope, commTitle);
			if (info) {
				togglePin(info);
				return;
			}
		}
		const hdrEl = document.querySelector("[data-mg=\"chat-header\"]");
		const hdrTitleEl = hdrEl?.querySelector("h3") || document.querySelector("[role=\"main\"] h3");
		const headerTitle = hdrTitleEl ? textWithEmoji(hdrTitleEl) : "";
		const headerImg = (hdrEl ? [...hdrEl.querySelectorAll("img")].find(isRealAvatarImg)?.getAttribute("src") : "") || "";
		togglePin({
			id,
			scope,
			href: location.pathname,
			name: headerTitle || document.title.replace(/^\(\d+\)\s*/, "").replace(/\s*[|·-]\s*Messenger.*$/i, "") || "Chat",
			img: headerImg
		});
	}
	function applyActiveChatAliases() {
		if (!onMessages() || !state.settings.enabled) return;
		const id = parseThreadId(location.pathname);
		const alias = id ? state.aliases[id]?.alias || "" : "";
		const applyToHeading = (container) => {
			if (!container) return;
			const h3 = container.querySelector("h3");
			if (!h3) return;
			const target = h3.querySelector("span[dir=\"auto\"]") || h3.querySelector("span") || h3;
			if (alias) {
				if (target.dataset.mgAlias !== alias) target.dataset.mgAlias = alias;
			} else {
				h3.querySelectorAll("[data-mg-alias]").forEach((el) => delete el.dataset.mgAlias);
				if (h3.dataset.mgAlias) delete h3.dataset.mgAlias;
			}
		};
		applyToHeading(document.querySelector("[data-mg=\"chat-header\"]"));
		applyToHeading(document.querySelector("[data-mg=\"info-card\"]"));
	}
	function setChatAlias(info, aliasStr) {
		if (!info?.id) return;
		const cleaned = String(aliasStr || "").trim().slice(0, 64);
		if (!cleaned) {
			delete state.aliases[info.id];
			toast("Restored original chat name");
		} else {
			state.aliases[info.id] = {
				alias: cleaned,
				orig: "name" in info && info.name || state.aliases[info.id]?.orig || "Chat",
				href: "href" in info && info.href || state.aliases[info.id]?.href || `/messages/t/${info.id}/`
			};
			toast(`Renamed locally to "${cleaned}"`);
		}
		saveAliases();
		syncPinsAndRows();
		applyActiveChatAliases();
		hooks.mountInfoPanelActions();
		hooks.refreshDrawer();
	}
	function openAliasModal(info) {
		if (!info?.id) return;
		const current = state.aliases[info.id]?.alias || "";
		const orig = info.name || state.aliases[info.id]?.orig || "Chat";
		const inp = h("input", {
			class: "mg-input",
			type: "text",
			placeholder: orig,
			value: current,
			maxlength: "64"
		});
		const save = () => {
			setChatAlias({
				...info,
				id: info.id,
				name: orig
			}, inp.value);
			closeModal();
		};
		inp.addEventListener("keydown", (e) => {
			if (e.key === "Enter") {
				e.preventDefault();
				save();
			}
		});
		openModal("Rename Chat Locally", [
			h("small", { style: { color: "var(--mg-text-muted)" } }, `Original name: ${orig} (only visible to you)`),
			inp,
			h("div", { class: "mg-btn-row" }, h("button", {
				class: "mg-btn mg-btn-primary",
				type: "button",
				onClick: save
			}, "Save Alias"), current ? h("button", {
				class: "mg-btn",
				type: "button",
				onClick: () => {
					confirmModal({
						title: `Remove alias "${current}"?`,
						message: `Restore the original chat name "${orig}"?`,
						confirmLabel: "Reset Original",
						onConfirm: () => {
							setChatAlias(info, "");
						},
						onCancel: () => {
							openAliasModal(info);
						}
					});
				}
			}, "Reset Original") : null)
		]);
		setTimeout(() => {
			inp.focus();
			inp.select();
		}, 30);
	}
	var bulkBarEl = null;
	var bulkSelectMode = false;
	var bulkRunning = false;
	var bulkAbort = false;
	var bulkProgress = {
		done: 0,
		total: 0,
		skipped: 0,
		mode: "everyone"
	};
	var bulkSelectedIds = new Set();
	var bulkLastClickedId = null;
	var bulkFallbackSeq = 0;
	function isBulkSelectMode() {
		return bulkSelectMode;
	}
	function isBulkRunning() {
		return bulkRunning;
	}
	var MSG_TOOLBAR_SEL = "[role=\"toolbar\"][aria-label=\"Message actions\"]";
	var SYSTEM_NOTICE_RE = /^(?:.+\s+)?(pinned a message|unpinned a message|changed the (?:chat )?theme|changed the emoji|changed the group photo|removed the group photo|named the group|changed the group name|removed the group name|set (?:your |the )?nickname|cleared (?:your |the )?nickname|added .+ to the group|removed .+ from the group|left the group|joined the group|created (?:this|the) group|started a (?:video |audio )?call|missed a (?:video |audio )?call|ended the call|the (?:video chat|audio call) ended|turned (?:on|off) disappearing messages|messages and calls are secured with end-to-end encryption)\b/i;
	function hasMessageActionToolbar(el) {
		if (el.querySelector(MSG_TOOLBAR_SEL)) return true;
		const article = el.closest("[role=\"article\"]");
		if (article && article.querySelector(MSG_TOOLBAR_SEL)) return true;
		const row = el.closest("[role=\"row\"]");
		if (row && row.querySelectorAll("[aria-roledescription=\"message\"]").length === 1 && row.querySelector(MSG_TOOLBAR_SEL)) return true;
		return false;
	}
	function isSystemNotice(el) {
		const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
		if (!txt) return false;
		if (SYSTEM_NOTICE_RE.test(txt)) return true;
		const lbl = (el.getAttribute("aria-label") || "").trim();
		if (lbl && SYSTEM_NOTICE_RE.test(lbl)) return true;
		return false;
	}
	function isSelectableMessage(el, logHasToolbars) {
		if (!el.isConnected) return false;
		const r = el.getBoundingClientRect();
		if (r.width <= 0 || r.height <= 0) return false;
		if (isSystemNotice(el)) return false;
		if (logHasToolbars && !hasMessageActionToolbar(el)) return false;
		return true;
	}
	function getLogMessageNodes() {
		const log = document.querySelector("[role=\"main\"] [role=\"log\"]");
		if (!log) return [];
		const logHasToolbars = Boolean(log.querySelector(MSG_TOOLBAR_SEL));
		return [...log.querySelectorAll("[aria-roledescription=\"message\"]")].filter((el) => isSelectableMessage(el, logHasToolbars));
	}
	function getMessageKey(el) {
		if (!el) return "";
		const mid = el.getAttribute("data-message-id");
		if (mid) return mid;
		if (!el.dataset.mgMid) el.dataset.mgMid = `mg_m_${++bulkFallbackSeq}`;
		return el.dataset.mgMid;
	}
	function isMessageTombstone$1(el) {
		if (!el) return false;
		const lbl = (el.getAttribute("aria-label") || "").toLowerCase();
		if (lbl.endsWith(": deleted message") || lbl.endsWith(": unsent message")) return true;
		const txt = (el.textContent || "").trim().toLowerCase();
		return txt === "you deleted a message" || txt === "you unsent a message";
	}
	function isMessageMine$2(el) {
		if (!el) return false;
		const lbl = el.getAttribute("aria-label") || "";
		if (/,\s*You:/i.test(lbl)) return true;
		return Boolean(el.querySelector("[role=\"button\"][aria-label^=\"More actions for your message\"]"));
	}
	function syncBulkSelectionClasses() {
		if (!bulkSelectMode) {
			document.querySelectorAll(".mg-msg-selected, [data-mg-selectable]").forEach((el) => {
				el.classList.remove("mg-msg-selected");
				delete el.dataset.mgSelectable;
			});
			return;
		}
		const selectable = new Set(getLogMessageNodes());
		document.querySelectorAll("[role=\"log\"] [aria-roledescription=\"message\"]").forEach((el) => {
			if (selectable.has(el)) {
				el.dataset.mgSelectable = "1";
				const id = getMessageKey(el);
				el.classList.toggle("mg-msg-selected", bulkSelectedIds.has(id));
			} else {
				delete el.dataset.mgSelectable;
				el.classList.remove("mg-msg-selected");
			}
		});
	}
	function countBulkEligibility() {
		const nodes = getLogMessageNodes();
		const byId = new Map(nodes.map((n) => [getMessageKey(n), n]));
		let total = 0;
		let everyoneEligible = 0;
		let forYouEligible = 0;
		for (const id of bulkSelectedIds) {
			const node = byId.get(id);
			if (!node) continue;
			total++;
			forYouEligible++;
			if (isMessageMine$2(node) && !isMessageTombstone$1(node)) everyoneEligible++;
		}
		return {
			total,
			everyoneEligible,
			forYouEligible
		};
	}
	function positionBulkBar() {
		if (!bulkBarEl || bulkBarEl.hidden) return;
		const log = document.querySelector("[role=\"main\"] [role=\"log\"]");
		const hdr = document.querySelector("[data-mg=\"chat-header\"]");
		if (log && isVisible(log)) {
			const lr = log.getBoundingClientRect();
			bulkBarEl.style.left = `${Math.round(lr.left + lr.width / 2)}px`;
			bulkBarEl.style.top = `${Math.max(64, Math.round(lr.top + 10))}px`;
		} else if (hdr && isVisible(hdr)) {
			const hr = hdr.getBoundingClientRect();
			bulkBarEl.style.left = `${Math.round(hr.left + hr.width / 2)}px`;
			bulkBarEl.style.top = `${Math.round(hr.bottom + 10)}px`;
		} else {
			bulkBarEl.style.left = "50%";
			bulkBarEl.style.top = "144px";
		}
	}
	function renderBulkBar() {
		if (!document.body) return;
		if (!bulkBarEl) {
			bulkBarEl = h("div", {
				class: "mg-bulk-bar",
				hidden: true,
				role: "toolbar",
				"aria-label": "Bulk message unsend"
			});
			document.body.append(bulkBarEl);
		}
		if (!bulkSelectMode || !onMessages() || !state.settings.enabled) {
			bulkBarEl.hidden = true;
			return;
		}
		if (bulkRunning) {
			const pct = bulkProgress.total > 0 ? Math.round(bulkProgress.done / bulkProgress.total * 100) : 0;
			bulkBarEl.replaceChildren(h("div", { class: "mg-bulk-prog" }, h("span", {}, `${bulkProgress.mode === "everyone" ? "Unsending for everyone" : "Removing for you"}: ${bulkProgress.done}/${bulkProgress.total}`), h("div", { class: "mg-bulk-track" }, h("div", {
				class: "mg-bulk-fill",
				style: { width: `${pct}%` }
			}))), h("button", {
				class: "mg-bulk-btn mg-bulk-btn-danger",
				type: "button",
				onClick: () => {
					bulkAbort = true;
					toast("Stopping after current message…");
				}
			}, "Stop"));
		} else {
			const { total, everyoneEligible, forYouEligible } = countBulkEligibility();
			bulkBarEl.replaceChildren(h("span", { class: "mg-bulk-count" }, `${total} selected`), h("button", {
				class: "mg-bulk-btn",
				type: "button",
				title: "Select all loaded outgoing messages (Shift+Click messages for a range)",
				onClick: () => {
					for (const el of getLogMessageNodes()) if (isMessageMine$2(el) && !isMessageTombstone$1(el)) bulkSelectedIds.add(getMessageKey(el));
					syncBulkSelectionClasses();
					renderBulkBar();
				}
			}, "Select Mine"), h("button", {
				class: "mg-bulk-btn",
				type: "button",
				disabled: total === 0 ? true : null,
				onClick: () => {
					bulkSelectedIds.clear();
					bulkLastClickedId = null;
					syncBulkSelectionClasses();
					renderBulkBar();
				}
			}, "Clear"), h("button", {
				class: "mg-bulk-btn mg-bulk-btn-danger",
				type: "button",
				disabled: everyoneEligible === 0 ? true : null,
				title: "Unsend selected outgoing messages for everyone in this chat",
				onClick: () => confirmBulkUnsend("everyone", everyoneEligible)
			}, `Unsend Everyone (${everyoneEligible})`), h("button", {
				class: "mg-bulk-btn mg-bulk-btn-accent",
				type: "button",
				disabled: forYouEligible === 0 ? true : null,
				title: "Remove selected messages only for you (works on any message & deleted tombstones)",
				onClick: () => confirmBulkUnsend("for_you", forYouEligible)
			}, `Unsend for You (${forYouEligible})`), h("button", {
				class: "mg-mini-btn",
				type: "button",
				title: "Exit Select Mode (Esc)",
				onClick: exitBulkSelectMode
			}, svgIcon("close", 15)));
		}
		bulkBarEl.hidden = false;
		positionBulkBar();
	}
	function enterBulkSelectMode() {
		if (!document.querySelector("[role=\"main\"] [role=\"log\"]")) {
			toast("Open a conversation first to select messages");
			return;
		}
		bulkSelectMode = true;
		bulkSelectedIds.clear();
		bulkLastClickedId = null;
		document.documentElement.classList.add("mg-select-mode");
		syncBulkSelectionClasses();
		renderBulkBar();
		hooks.mountChatNoteButton();
		hooks.mountInfoPanelActions();
		toast("Click messages to select (Shift+Click for range)");
	}
	function exitBulkSelectMode() {
		if (bulkRunning) {
			bulkAbort = true;
			return;
		}
		bulkSelectMode = false;
		bulkSelectedIds.clear();
		bulkLastClickedId = null;
		document.documentElement.classList.remove("mg-select-mode");
		syncBulkSelectionClasses();
		if (bulkBarEl) bulkBarEl.hidden = true;
		hooks.mountChatNoteButton();
		hooks.mountInfoPanelActions();
	}
	function toggleBulkSelectMode() {
		if (bulkSelectMode) exitBulkSelectMode();
		else enterBulkSelectMode();
	}
	function confirmBulkUnsend(mode, count) {
		if (!count || bulkRunning) return;
		const isEveryone = mode === "everyone";
		openModal(isEveryone ? `Unsend ${count} Message${count === 1 ? "" : "s"} for Everyone?` : `Unsend ${count} Message${count === 1 ? "" : "s"} for You?`, [h("small", { style: { color: "var(--mg-text-muted)" } }, isEveryone ? `This will unsend ${count} of your selected message${count === 1 ? "" : "s"} for everyone in this chat. This cannot be undone. You can click Stop at any time while running.` : `This will remove ${count} selected message${count === 1 ? "" : "s"} from your devices only. Other chat members will still see them.`), h("div", { class: "mg-btn-row" }, h("button", {
			class: "mg-btn",
			type: "button",
			onClick: closeModal
		}, "Cancel"), h("button", {
			class: `mg-btn ${isEveryone ? "mg-bulk-btn-danger" : "mg-btn-primary"}`,
			type: "button",
			onClick: () => {
				closeModal();
				runBulkUnsend(mode);
			}
		}, isEveryone ? `Unsend Everyone (${count})` : `Unsend for You (${count})`))]);
	}
	var cachedSafeEventView$1;
	function getSafeEventView$1() {
		if (cachedSafeEventView$1 !== void 0) return cachedSafeEventView$1;
		const candidates = [typeof _unsafeWindow !== "undefined" ? _unsafeWindow : null, document.defaultView];
		for (const w of candidates) {
			if (!w) continue;
			try {
				new MouseEvent("click", { view: w });
				cachedSafeEventView$1 = w;
				return w;
			} catch {}
		}
		cachedSafeEventView$1 = null;
		return null;
	}
	function deepestElementAtCenter(el) {
		if (!el || !el.isConnected) return null;
		const r = el.getBoundingClientRect();
		if (!r.width || !r.height) return null;
		const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
		return hit && el.contains(hit) && hit !== el ? hit : null;
	}
	function makePointerInit(el) {
		const r = el.getBoundingClientRect();
		const cx = r.left + r.width / 2;
		const cy = r.top + r.height / 2;
		const init = {
			bubbles: true,
			cancelable: true,
			composed: true,
			clientX: cx,
			clientY: cy,
			screenX: cx,
			screenY: cy
		};
		const safeView = getSafeEventView$1();
		if (safeView) init.view = safeView;
		return init;
	}
	function triggerMessageHover(msgEl) {
		const article = msgEl.closest("[role=\"article\"]");
		const targets = [
			deepestElementAtCenter(msgEl),
			msgEl.querySelector("[dir=\"auto\"]"),
			msgEl,
			article
		].filter((t, i, arr) => Boolean(t) && arr.indexOf(t) === i);
		for (const t of targets) {
			const init = makePointerInit(t);
			const fire = (Ctor, type) => {
				try {
					t.dispatchEvent(new Ctor(type, init));
				} catch {}
			};
			fire(PointerEvent, "pointerover");
			fire(PointerEvent, "pointerenter");
			fire(MouseEvent, "mouseover");
			fire(MouseEvent, "mouseenter");
			fire(PointerEvent, "pointermove");
			fire(MouseEvent, "mousemove");
		}
	}
	function realClick$1(el) {
		if (!el || !el.isConnected) return;
		const init = makePointerInit(el);
		const fire = (Ctor, type, extra = {}) => {
			try {
				el.dispatchEvent(new Ctor(type, {
					...init,
					...extra
				}));
			} catch {}
		};
		fire(PointerEvent, "pointerover");
		fire(PointerEvent, "pointerenter");
		fire(MouseEvent, "mouseover");
		fire(MouseEvent, "mouseenter");
		fire(PointerEvent, "pointermove");
		fire(MouseEvent, "mousemove");
		fire(PointerEvent, "pointerdown", {
			button: 0,
			buttons: 1
		});
		fire(MouseEvent, "mousedown", {
			button: 0,
			buttons: 1
		});
		fire(PointerEvent, "pointerup", {
			button: 0,
			buttons: 0
		});
		fire(MouseEvent, "mouseup", {
			button: 0,
			buttons: 0
		});
		try {
			el.click();
		} catch {
			fire(MouseEvent, "click", {
				button: 0,
				detail: 1
			});
		}
	}
	function triggerReactPress$1(el, stopAtEl = null) {
		if (!el || !el.isConnected) return false;
		const rawEl = el.wrappedJSObject || el;
		const makeFakeEv = (type) => ({
			type,
			target: rawEl,
			currentTarget: rawEl,
			bubbles: true,
			cancelable: true,
			defaultPrevented: false,
			isTrusted: true,
			button: 0,
			detail: 1,
			timeStamp: Date.now(),
			preventDefault() {
				this.defaultPrevented = true;
			},
			stopPropagation() {},
			persist() {},
			isDefaultPrevented() {
				return this.defaultPrevented;
			},
			isPropagationStopped() {
				return false;
			},
			nativeEvent: new MouseEvent("click", {
				bubbles: true,
				cancelable: true,
				composed: true
			})
		});
		const tryProps = (props) => {
			if (!props || typeof props !== "object") return false;
			const p = props;
			if (p.disabled || p["aria-disabled"] === true || p["aria-disabled"] === "true") return false;
			if (typeof p.onPress === "function") try {
				p.onPress(makeFakeEv("press"));
				return true;
			} catch (e) {
				console.warn("[Messenger Enhancer] React onPress error:", e);
			}
			if (typeof p.onClick === "function") try {
				p.onClick(makeFakeEv("click"));
				return true;
			} catch (e) {
				console.warn("[Messenger Enhancer] React onClick error:", e);
			}
			return false;
		};
		try {
			const keys = Object.keys(rawEl);
			const propsKey = keys.find((k) => k.startsWith("__reactProps$"));
			if (propsKey && tryProps(rawEl[propsKey])) return true;
			const fiberKey = keys.find((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$"));
			let fiber = fiberKey ? rawEl[fiberKey] : null;
			let hops = 0;
			while (fiber && hops < 16) {
				if (stopAtEl && fiber.stateNode === stopAtEl) break;
				if (typeof fiber.type === "string" && fiber.stateNode && fiber.stateNode !== rawEl) {
					if (fiber.stateNode.querySelector?.("[aria-label=\"Cancel\"], [aria-label=\"Close\"]")) break;
				}
				if (tryProps(fiber.memoizedProps)) return true;
				fiber = fiber.return || null;
				hops++;
			}
		} catch (e) {
			console.warn("[Messenger Enhancer] triggerReactPress inspection failed:", e);
		}
		return false;
	}
	function findFacebookDialog() {
		return [...document.querySelectorAll("[role=\"dialog\"]")].find((d) => {
			if (d.classList.contains("mg-modal") || d.classList.contains("mg-drawer")) return false;
			const confirmLike = d.querySelector("[role=\"button\"][aria-label=\"Remove\"], [role=\"button\"][aria-label=\"Unsend\"], [role=\"button\"][aria-label=\"Remove for you\"], [role=\"radiogroup\"]");
			if (!confirmLike) return false;
			return isVisible(d) || isVisible(confirmLike);
		}) || null;
	}
	function dismissAnyFacebookOverlay() {
		const dlg = findFacebookDialog();
		if (dlg) {
			const cancel = dlg.querySelector("[role=\"button\"][aria-label=\"Cancel\"], [role=\"button\"][aria-label=\"Close\"]");
			if (cancel) realClick$1(cancel);
		}
		const okay = document.querySelector("[role=\"dialog\"]:not(.mg-modal):not(.mg-drawer) [role=\"button\"][aria-label=\"Okay\"]");
		if (okay && isVisible(okay)) realClick$1(okay);
		const menu = document.querySelector("[role=\"menu\"]");
		if (menu) menu.dispatchEvent(new KeyboardEvent("keydown", {
			key: "Escape",
			code: "Escape",
			keyCode: 27,
			which: 27,
			bubbles: true,
			cancelable: true
		}));
	}
	async function unsendSingleMessage(msgId, mode) {
		const skip = (reason, extra = "") => {
			console.warn(`[Messenger Enhancer] Bulk unsend skipped (${reason})${extra ? ": " + extra : ""}`);
			return {
				status: "skip",
				reason
			};
		};
		const locateMsg = () => getLogMessageNodes().find((el) => getMessageKey(el) === msgId) || null;
		const msgEl = locateMsg();
		if (!msgEl) return skip("msg-gone");
		if (mode === "everyone" && (!isMessageMine$2(msgEl) || isMessageTombstone$1(msgEl))) return skip("not-eligible");
		try {
			msgEl.scrollIntoView({
				block: "center",
				behavior: "instant"
			});
		} catch {}
		await sleep(140);
		triggerMessageHover(msgEl);
		const findMoreBtn = () => {
			const cur = locateMsg();
			if (!cur) return null;
			const scope = cur.closest("[role=\"article\"]") || cur;
			return scope.querySelector("[role=\"button\"][aria-haspopup=\"menu\"][aria-label^=\"More actions\"]") || scope.querySelector("[role=\"toolbar\"][aria-label=\"Message actions\"] [role=\"button\"][aria-haspopup=\"menu\"]");
		};
		let moreBtn = await waitForDom(findMoreBtn, 900, 60);
		if (!moreBtn) {
			triggerMessageHover(msgEl);
			moreBtn = await waitForDom(findMoreBtn, 900, 60);
		}
		if (!moreBtn) return skip("no-more-btn");
		realClick$1(moreBtn);
		const findMenuAction = () => {
			const menus = [...document.querySelectorAll("[role=\"menu\"]")];
			for (const m of menus) {
				if (!isVisible(m)) continue;
				const items = [...m.querySelectorAll("[role=\"menuitem\"]")];
				const unsendItem = items.find((it) => {
					const al = (it.getAttribute("aria-label") || "").toLowerCase();
					const tx = (it.textContent || "").trim().toLowerCase();
					return al === "unsend message" || tx === "unsend";
				});
				if (unsendItem) return unsendItem;
				if (mode === "for_you") {
					const removeItem = items.find((it) => {
						const al = (it.getAttribute("aria-label") || "").toLowerCase();
						const tx = (it.textContent || "").trim().toLowerCase();
						return al === "remove message" || tx === "remove";
					});
					if (removeItem) return removeItem;
				}
			}
			return null;
		};
		const menuAction = await waitForDom(findMenuAction, 1800, 50);
		if (!menuAction) {
			dismissAnyFacebookOverlay();
			await sleep(120);
			return skip("no-menu-action");
		}
		realClick$1(menuAction);
		const dialog = await waitForDom(findFacebookDialog, 2600, 50);
		if (!dialog) {
			dismissAnyFacebookOverlay();
			return skip("no-dialog");
		}
		await sleep(360);
		const isRadioChecked = (inp) => inp.checked || inp.getAttribute("aria-checked") === "true";
		const radios = [...dialog.querySelectorAll("input[type=\"radio\"]")];
		if (radios.length > 0) {
			const labelTextOf = (inp) => {
				const lid = inp.getAttribute("aria-labelledby");
				const lblEl = lid ? document.getElementById(lid) : inp.closest("label");
				const groupText = inp.closest("[role=\"group\"]")?.textContent || "";
				return ((lblEl?.textContent || "") + " " + groupText).trim().toLowerCase();
			};
			const wantRe = mode === "everyone" ? /unsend for everyone/i : /unsend for you|remove for you/i;
			const targetRadio = radios.find((r) => wantRe.test(labelTextOf(r)));
			if (!targetRadio) {
				dismissAnyFacebookOverlay();
				await waitForDom(() => !dialog.isConnected, 1200, 50);
				return skip("no-radio");
			}
			if (!isRadioChecked(targetRadio)) {
				const lid = targetRadio.getAttribute("aria-labelledby");
				const clickCandidates = [
					targetRadio,
					lid ? document.getElementById(lid) : null,
					targetRadio.parentElement,
					targetRadio.closest("[role=\"group\"]")
				].filter((c) => Boolean(c));
				for (const cand of clickCandidates) {
					realClick$1(cand);
					await sleep(120);
					if (isRadioChecked(targetRadio)) break;
				}
				if (!isRadioChecked(targetRadio)) {
					triggerReactPress$1(targetRadio, dialog);
					await sleep(120);
				}
				if (!isRadioChecked(targetRadio)) {
					dismissAnyFacebookOverlay();
					await waitForDom(() => !dialog.isConnected, 1200, 50);
					return skip("radio-not-switched");
				}
			}
		} else if (mode === "everyone") {
			dismissAnyFacebookOverlay();
			await waitForDom(() => !dialog.isConnected, 1200, 50);
			return skip("for-you-only-dialog");
		}
		const findConfirmBtn = () => {
			if (!dialog.isConnected) return null;
			const btns = [...dialog.querySelectorAll("[role=\"button\"], button")].filter((b) => {
				if (b.getAttribute("aria-disabled") === "true" || b.disabled) return false;
				const al = (b.getAttribute("aria-label") || "").trim().toLowerCase();
				const tx = (b.textContent || "").trim().toLowerCase();
				return al === "remove" || al === "unsend" || al === "remove for you" || tx === "remove" || tx === "unsend" || tx === "remove for you";
			});
			return btns.find(isVisible) || btns[0] || null;
		};
		const confirmBtn = await waitForDom(findConfirmBtn, 1400, 50);
		if (!confirmBtn) {
			dismissAnyFacebookOverlay();
			return skip("no-confirm-btn");
		}
		const isDialogGone = () => !dialog.isConnected || !findFacebookDialog();
		realClick$1(confirmBtn);
		let closed = await waitForDom(isDialogGone, 1e3, 60);
		if (!closed && confirmBtn.isConnected && dialog.isConnected) {
			const hitTarget = deepestElementAtCenter(confirmBtn) || confirmBtn.querySelector("span");
			if (hitTarget) realClick$1(hitTarget);
			closed = await waitForDom(isDialogGone, 1e3, 60);
		}
		if (!closed && confirmBtn.isConnected && dialog.isConnected) {
			if (triggerReactPress$1(confirmBtn, dialog)) closed = await waitForDom(isDialogGone, 1600, 60);
		}
		if (!closed && confirmBtn.isConnected && dialog.isConnected) {
			try {
				confirmBtn.focus();
			} catch {}
			for (const [key, code, keyCode] of [[
				"Enter",
				"Enter",
				13
			], [
				" ",
				"Space",
				32
			]]) {
				const kb = {
					key,
					code,
					keyCode,
					which: keyCode,
					bubbles: true,
					cancelable: true,
					composed: true
				};
				confirmBtn.dispatchEvent(new KeyboardEvent("keydown", kb));
				confirmBtn.dispatchEvent(new KeyboardEvent("keyup", kb));
			}
			closed = await waitForDom(isDialogGone, 1400, 60);
		}
		if (!closed) {
			const hasReactKeys = Object.keys(confirmBtn.wrappedJSObject || confirmBtn).some((k) => k.startsWith("__react"));
			dismissAnyFacebookOverlay();
			await sleep(160);
			return skip("confirm-timeout", `btn="${confirmBtn.getAttribute("aria-label") || confirmBtn.textContent?.trim()}" reactKeys=${hasReactKeys}`);
		}
		await sleep(280);
		const okayBtn = document.querySelector("[role=\"dialog\"]:not(.mg-modal):not(.mg-drawer) [role=\"button\"][aria-label=\"Okay\"]");
		if (okayBtn && isVisible(okayBtn)) {
			realClick$1(okayBtn);
			await sleep(150);
		}
		return {
			status: "ok",
			reason: ""
		};
	}
	async function runBulkUnsend(mode) {
		if (bulkRunning) return;
		const orderedIds = getLogMessageNodes().map((el) => ({
			id: getMessageKey(el),
			el
		})).filter(({ id, el }) => bulkSelectedIds.has(id) && (mode === "for_you" || isMessageMine$2(el) && !isMessageTombstone$1(el))).map(({ id }) => id).reverse();
		if (!orderedIds.length) {
			toast("No eligible messages selected");
			return;
		}
		bulkRunning = true;
		bulkAbort = false;
		bulkProgress = {
			done: 0,
			total: orderedIds.length,
			skipped: 0,
			mode
		};
		renderBulkBar();
		let succeeded = 0;
		let skipped = 0;
		let lastSkipReason = "";
		try {
			for (const id of orderedIds) {
				if (bulkAbort || !onMessages()) break;
				let res = {
					status: "skip",
					reason: "error"
				};
				try {
					res = await unsendSingleMessage(id, mode);
				} catch (err) {
					console.warn("[Messenger Enhancer] bulk unsend item error:", err);
					dismissAnyFacebookOverlay();
					res = {
						status: "skip",
						reason: err instanceof Error ? err.message : "error"
					};
				}
				if (res.status === "ok") {
					succeeded++;
					bulkSelectedIds.delete(id);
				} else {
					skipped++;
					if (res.reason) lastSkipReason = res.reason;
				}
				bulkProgress.done = succeeded + skipped;
				bulkProgress.skipped = skipped;
				syncBulkSelectionClasses();
				renderBulkBar();
			}
		} finally {
			const wasStopped = bulkAbort;
			bulkRunning = false;
			bulkAbort = false;
			dismissAnyFacebookOverlay();
			if (!wasStopped && bulkSelectedIds.size === 0) exitBulkSelectMode();
			else {
				syncBulkSelectionClasses();
				renderBulkBar();
			}
			const verb = mode === "everyone" ? "Unsent" : "Removed";
			const suffix = mode === "everyone" ? "for everyone" : "for you";
			if (wasStopped) toast(`Stopped · ${verb} ${succeeded}/${orderedIds.length} ${suffix}`);
			else if (skipped > 0) {
				const why = succeeded === 0 && lastSkipReason ? ` · ${lastSkipReason}` : "";
				toast(`${verb} ${succeeded} ${suffix} (${skipped} skipped${why})`);
			} else toast(`${verb} ${succeeded} message${succeeded === 1 ? "" : "s"} ${suffix}!`);
		}
	}
	function initBulkUnsendListeners() {
		document.addEventListener("click", (e) => {
			if (!bulkSelectMode || bulkRunning || !onMessages() || !state.settings.enabled) return;
			const msgEl = e.target?.closest("[role=\"log\"] [aria-roledescription=\"message\"]");
			if (!msgEl) return;
			const log = msgEl.closest("[role=\"log\"]");
			if (!isSelectableMessage(msgEl, Boolean(log?.querySelector(MSG_TOOLBAR_SEL)))) return;
			e.preventDefault();
			e.stopPropagation();
			const id = getMessageKey(msgEl);
			if (!id) return;
			if (e.shiftKey && bulkLastClickedId) {
				const ids = getLogMessageNodes().map(getMessageKey);
				const a = ids.indexOf(bulkLastClickedId);
				const b = ids.indexOf(id);
				if (a >= 0 && b >= 0) {
					const [lo, hi] = a < b ? [a, b] : [b, a];
					for (let i = lo; i <= hi; i++) bulkSelectedIds.add(ids[i]);
				} else bulkSelectedIds.add(id);
			} else {
				if (bulkSelectedIds.has(id)) bulkSelectedIds.delete(id);
				else bulkSelectedIds.add(id);
				bulkLastClickedId = id;
			}
			syncBulkSelectionClasses();
			renderBulkBar();
		}, true);
	}
	function isMessageMine$1(el) {
		const lbl = el.getAttribute("aria-label") || "";
		if (/,\s*You:/i.test(lbl)) return true;
		if (el.querySelector("[role=\"button\"][aria-label^=\"More actions for your message\"]")) return true;
		const log = el.closest("[role=\"log\"]");
		if (log) {
			const lr = log.getBoundingClientRect();
			const bubble = el.querySelector("[dir=\"auto\"]")?.parentElement;
			if (bubble && lr.width > 200) {
				const br = bubble.getBoundingClientRect();
				const distLeft = br.left - lr.left;
				const distRight = lr.right - br.right;
				if (br.width > 0 && distRight < distLeft - 40) return true;
			}
		}
		return false;
	}
	function hasVisibleBackground(el) {
		const inlineBg = el.style.backgroundColor || el.style.backgroundImage || el.style.background;
		if (inlineBg && inlineBg !== "none" && inlineBg !== "transparent" && inlineBg !== "initial") return true;
		const cs = getComputedStyle(el);
		if (cs.backgroundImage && cs.backgroundImage !== "none") return true;
		if (cs.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent") return true;
		return false;
	}
	function syncChatThemeOverride() {
		if (!onMessages() || !state.settings.enabled || state.settings.chatThemeOverride === "off") return;
		const chatCard = document.querySelector("[data-mg=\"chat-card\"]");
		if (!chatCard) return;
		const cardRect = chatCard.getBoundingClientRect();
		const log = chatCard.querySelector("[role=\"log\"]");
		const hdr = chatCard.querySelector("[data-mg=\"chat-header\"]");
		const pinnedBanner = chatCard.querySelector("[data-mg=\"pinned-banner\"]");
		const composer = chatCard.querySelector("[role=\"region\"][aria-label=\"Thread composer\"]") || chatCard.querySelector("[role=\"textbox\"][contenteditable=\"true\"]")?.closest("[role=\"region\"]") || null;
		const surfaceTargets = new Set([chatCard]);
		if (hdr) {
			surfaceTargets.add(hdr);
			for (let p = hdr.parentElement; p && p !== chatCard; p = p.parentElement) surfaceTargets.add(p);
		}
		if (pinnedBanner) surfaceTargets.add(pinnedBanner);
		if (composer) {
			surfaceTargets.add(composer);
			for (let p = composer.parentElement; p && p !== chatCard; p = p.parentElement) surfaceTargets.add(p);
		}
		if (log) {
			surfaceTargets.add(log);
			for (let p = log.parentElement; p && p !== chatCard; p = p.parentElement) surfaceTargets.add(p);
		}
		for (const el of surfaceTargets) if (el.dataset.mgThemeSurface !== "1") el.dataset.mgThemeSurface = "1";
		if (cardRect.width > 200 && cardRect.height > 200) for (const el of chatCard.querySelectorAll("img, div")) {
			if (log && log.contains(el) || hdr && hdr.contains(el) || composer && composer.contains(el) || el.contains(log) || el.contains(hdr) || el.contains(composer)) continue;
			if (el.dataset.mgThemeBg === "1") continue;
			const r = el.getBoundingClientRect();
			if (r.width < cardRect.width * .6 || r.height < cardRect.height * .5) continue;
			if (el.tagName === "IMG") el.dataset.mgThemeBg = "1";
			else {
				const cs = getComputedStyle(el);
				if ((cs.position === "absolute" || cs.position === "fixed") && (cs.backgroundImage && cs.backgroundImage !== "none" || cs.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent")) el.dataset.mgThemeBg = "1";
			}
		}
		if (log) for (const msg of log.querySelectorAll("[aria-roledescription=\"message\"]")) {
			const mine = isMessageMine$1(msg);
			const textNodes = msg.querySelectorAll("[dir=\"auto\"]");
			for (const tn of textNodes) {
				let cur = tn;
				let bubble = null;
				let hops = 0;
				while (cur && cur !== msg && hops < 6) {
					if (hasVisibleBackground(cur)) {
						bubble = cur;
						break;
					}
					cur = cur.parentElement;
					hops++;
				}
				if (!bubble) continue;
				if (bubble.querySelector("video, img[width], img[height]")) {
					if ([...bubble.querySelectorAll("img")].some((im) => im.getBoundingClientRect().width > 36)) continue;
				}
				if (mine) {
					if (bubble.dataset.mgOutBubble !== "1") bubble.dataset.mgOutBubble = "1";
					if (bubble.dataset.mgInBubble) delete bubble.dataset.mgInBubble;
				} else {
					if (bubble.dataset.mgInBubble !== "1") bubble.dataset.mgInBubble = "1";
					if (bubble.dataset.mgOutBubble) delete bubble.dataset.mgOutBubble;
				}
			}
		}
	}
	var DB_NAME = "mg_fav_gifs_db";
	var DB_VERSION = 1;
	var STORE_NAME = "blobs";
	var dbPromise = null;
	function openDb() {
		if (dbPromise) return dbPromise;
		if (typeof indexedDB === "undefined") {
			dbPromise = Promise.resolve(null);
			return dbPromise;
		}
		dbPromise = new Promise((resolve) => {
			try {
				const req = indexedDB.open(DB_NAME, DB_VERSION);
				req.onupgradeneeded = () => {
					const db = req.result;
					if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
				};
				req.onsuccess = () => resolve(req.result);
				req.onerror = () => resolve(null);
			} catch {
				resolve(null);
			}
		});
		return dbPromise;
	}
	async function putGifBlob(id, blob) {
		const db = await openDb();
		if (!db) return false;
		return new Promise((resolve) => {
			try {
				const tx = db.transaction(STORE_NAME, "readwrite");
				tx.objectStore(STORE_NAME).put(blob, id);
				tx.oncomplete = () => resolve(true);
				tx.onerror = () => resolve(false);
			} catch {
				resolve(false);
			}
		});
	}
	async function getGifBlob(id) {
		const db = await openDb();
		if (!db) return null;
		return new Promise((resolve) => {
			try {
				const req = db.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(id);
				req.onsuccess = () => resolve(req.result instanceof Blob ? req.result : null);
				req.onerror = () => resolve(null);
			} catch {
				resolve(null);
			}
		});
	}
	async function deleteGifBlob(id) {
		const db = await openDb();
		if (!db) return;
		await new Promise((resolve) => {
			try {
				const tx = db.transaction(STORE_NAME, "readwrite");
				tx.objectStore(STORE_NAME).delete(id);
				tx.oncomplete = () => resolve();
				tx.onerror = () => resolve();
			} catch {
				resolve();
			}
		});
	}
	var lastGifTriggerAt = 0;
	var activeGifDialog = null;
	var favTabActive = false;
	var favFilterQuery = "";
	var sendingGifId = "";
	var gifRenderGuard = false;
	var badgeScanTimer = 0;
	var objectUrlCache = new Map();
	var GIPHY_ID_RE = /(?:media\d*\.giphy\.com|i\.giphy\.com)\/media\/(?:v1\.[^/]+\/)?([A-Za-z0-9_-]{6,})/i;
	var GIPHY_PAGE_RE = /giphy\.com\/gifs\/(?:[^/?#]+-)?([A-Za-z0-9]{6,})(?:[/?#]|$)/i;
	function unwrapSafeImageUrl(raw) {
		try {
			const u = new URL(raw, location.origin);
			if (u.hostname.includes("fbcdn.net") || u.hostname.includes("facebook.com") || u.pathname.includes("safe_image.php")) {
				const inner = u.searchParams.get("url") || u.searchParams.get("u");
				if (inner && /^https?:\/\//i.test(inner)) return inner;
			}
		} catch {}
		return raw;
	}
	function normalizeGifUrl(rawUrl) {
		const trimmed = rawUrl.trim();
		if (!trimmed || !/^https?:\/\//i.test(trimmed)) return null;
		const unwrapped = unwrapSafeImageUrl(trimmed);
		const giphyMatch = unwrapped.match(GIPHY_ID_RE) || unwrapped.match(GIPHY_PAGE_RE);
		if (giphyMatch) {
			const gid = giphyMatch[1];
			return {
				url: `https://media.giphy.com/media/${gid}/giphy.gif`,
				previewUrl: `https://media.giphy.com/media/${gid}/200w.gif`
			};
		}
		return {
			url: unwrapped,
			previewUrl: unwrapped
		};
	}
	function getGifCanonicalKey(url) {
		const norm = normalizeGifUrl(url);
		if (!norm) return url.trim();
		const clean = norm.url;
		try {
			const u = new URL(clean);
			if (u.hostname.includes("fbcdn.net") || u.hostname.includes("fbsbx.com")) return `${u.origin}${u.pathname}`;
		} catch {}
		return clean;
	}
	function findFavoriteGifByUrl(rawUrl) {
		const key = getGifCanonicalKey(rawUrl);
		return state.favoriteGifs.find((g) => getGifCanonicalKey(g.url) === key || getGifCanonicalKey(g.previewUrl) === key);
	}
	function extractGifFromFiber(el) {
		if (!el) return null;
		try {
			const rawEl = el.wrappedJSObject || el;
			const fiberKey = Object.keys(rawEl).find((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$"));
			let fiber = fiberKey ? rawEl[fiberKey] : null;
			let foundUrl = "";
			let foundLabel = "";
			const scanObj = (obj, depth) => {
				if (!obj || typeof obj !== "object" || depth > 2) return;
				const rec = obj;
				for (const k of [
					"gifUrl",
					"gif_url",
					"originalUrl",
					"original_url",
					"url",
					"uri",
					"src",
					"previewUrl",
					"preview_url",
					"playableUrl",
					"playable_url"
				]) {
					const v = rec[k];
					if (typeof v === "string" && /^https?:\/\//i.test(v)) {
						if (/(giphy|tenor|\.gif\b|animated)/i.test(v)) {
							foundUrl = v;
							break;
						}
						if (!foundUrl && /(fbcdn|fbsbx|\.webp\b|\.mp4\b)/i.test(v)) foundUrl = v;
					}
				}
				if (!foundLabel) for (const lk of [
					"title",
					"alt",
					"description",
					"accessibilityLabel",
					"label"
				]) {
					const v = rec[lk];
					if (typeof v === "string" && v.trim() && v.length < 120) {
						foundLabel = v.trim();
						break;
					}
				}
				if (depth < 2 && !foundUrl) {
					for (const nk of [
						"gif",
						"media",
						"attachment",
						"item",
						"data",
						"image",
						"preview"
					]) if (rec[nk] && typeof rec[nk] === "object") scanObj(rec[nk], depth + 1);
				}
			};
			let hops = 0;
			while (fiber && hops < 12 && !foundUrl) {
				scanObj(fiber.memoizedProps, 0);
				fiber = fiber.return || null;
				hops++;
			}
			if (foundUrl) {
				const norm = normalizeGifUrl(foundUrl);
				if (norm) return {
					...norm,
					label: foundLabel
				};
			}
		} catch {}
		return null;
	}
	function extractGifFromElement(container) {
		const img = container.matches("img") ? container : container.querySelector("img[src]");
		const video = container.matches("video") ? container : container.querySelector("video");
		const rawSrc = img?.currentSrc || img?.getAttribute("src") || video?.currentSrc || video?.getAttribute("src") || video?.querySelector("source")?.getAttribute("src") || "";
		const fiberInfo = extractGifFromFiber(container) || extractGifFromFiber(img || video);
		const label = ((img?.getAttribute("alt") || "").trim() || (container.getAttribute("aria-label") || "").trim() || fiberInfo?.label || "").replace(/^(?:send\s+)?gif:\s*/i, "").trim();
		if (fiberInfo && /(giphy|tenor)/i.test(fiberInfo.url)) return {
			...fiberInfo,
			label: label || fiberInfo.label
		};
		if (rawSrc && /^https?:\/\//i.test(rawSrc)) {
			const norm = normalizeGifUrl(rawSrc);
			if (norm) return {
				...norm,
				label
			};
		}
		if (fiberInfo) return {
			...fiberInfo,
			label: label || fiberInfo.label
		};
		return null;
	}
	function detectMessageGif(msgEl) {
		if (!msgEl) return null;
		const media = msgEl.querySelector("img[src]") || msgEl.querySelector("video");
		if (!media) return null;
		const r = media.getBoundingClientRect();
		if (r.width < 64 || r.height < 64) return null;
		const txt = (msgEl.textContent || "").toLowerCase();
		const msgLbl = (msgEl.getAttribute("aria-label") || "").toLowerCase();
		const alt = (media.getAttribute("alt") || "").toLowerCase();
		const src = (media.getAttribute("src") || media.querySelector("source")?.getAttribute("src") || "").toLowerCase();
		if (!(/\b(giphy|tenor)\b/.test(txt) || /\bgif\b/.test(msgLbl) || /\bgif\b/.test(alt) || /(giphy|tenor|\.gif(?:[?#]|$)|animated)/i.test(src) || media.tagName.toLowerCase() === "video" && media.loop)) return null;
		const detected = extractGifFromElement(msgEl);
		if (!detected) return null;
		detected.label = detected.label.replace(/^open photo$/i, "").replace(/^giphy$/i, "").trim();
		return detected;
	}
	function sniffMimeAndExt(blob, bytes, url) {
		if (bytes.length >= 6 && bytes[0] === 71 && bytes[1] === 73 && bytes[2] === 70 && bytes[3] === 56) return {
			mime: "image/gif",
			ext: "gif"
		};
		if (bytes.length >= 12 && bytes[0] === 82 && bytes[1] === 73 && bytes[2] === 70 && bytes[3] === 70 && bytes[8] === 87 && bytes[9] === 69 && bytes[10] === 66 && bytes[11] === 80) return {
			mime: "image/webp",
			ext: "webp"
		};
		if (bytes.length >= 8 && bytes[4] === 102 && bytes[5] === 116 && bytes[6] === 121 && bytes[7] === 112) return {
			mime: "video/mp4",
			ext: "mp4"
		};
		if (blob.type && blob.type !== "application/octet-stream") {
			if (blob.type.includes("gif")) return {
				mime: "image/gif",
				ext: "gif"
			};
			if (blob.type.includes("webp")) return {
				mime: "image/webp",
				ext: "webp"
			};
			if (blob.type.includes("mp4")) return {
				mime: "video/mp4",
				ext: "mp4"
			};
			if (blob.type.includes("png")) return {
				mime: "image/png",
				ext: "png"
			};
		}
		if (/\.webp(?:[?#]|$)/i.test(url)) return {
			mime: "image/webp",
			ext: "webp"
		};
		if (/\.mp4(?:[?#]|$)/i.test(url)) return {
			mime: "video/mp4",
			ext: "mp4"
		};
		return {
			mime: "image/gif",
			ext: "gif"
		};
	}
	function fetchBlobViaGM(url) {
		return new Promise((resolve, reject) => {
			if (typeof _GM_xmlhttpRequest === "function") _GM_xmlhttpRequest({
				method: "GET",
				url,
				responseType: "blob",
				onload: (res) => {
					if (res.status >= 200 && res.status < 300 && res.response instanceof Blob && res.response.size > 0) resolve(res.response);
					else reject(new Error(`HTTP ${res.status}`));
				},
				onerror: () => reject(new Error("Network error fetching GIF")),
				ontimeout: () => reject(new Error("Timed out fetching GIF"))
			});
			else fetch(url).then((r) => {
				if (!r.ok) throw new Error(`HTTP ${r.status}`);
				return r.blob();
			}).then(resolve, reject);
		});
	}
	async function cacheGifBlobInBackground(gif) {
		try {
			const blob = await fetchBlobViaGM(gif.url);
			if (await putGifBlob(gif.id, blob)) {
				gif.hasBlob = true;
				saveFavoriteGifs(false);
			}
		} catch {}
	}
	function addFavoriteGif(info) {
		const norm = normalizeGifUrl(info.url);
		if (!norm) {
			toast("Invalid GIF URL");
			return null;
		}
		const existing = findFavoriteGifByUrl(norm.url);
		if (existing) {
			toast("GIF is already in Favorites ★");
			return existing;
		}
		const item = {
			id: "gif_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
			url: norm.url,
			previewUrl: info.previewUrl ? normalizeGifUrl(info.previewUrl)?.previewUrl || norm.previewUrl : norm.previewUrl,
			label: (info.label || "").trim().slice(0, 80),
			addedAt: Date.now()
		};
		state.favoriteGifs.unshift(item);
		saveFavoriteGifs();
		cacheGifBlobInBackground(item);
		refreshActiveGifDialog();
		toast("Saved GIF to Favorites ★");
		return item;
	}
	function removeFavoriteGif(id, confirmFirst = true, onDone) {
		const target = state.favoriteGifs.find((g) => g.id === id);
		if (!target) return;
		const doRemove = () => {
			state.favoriteGifs = state.favoriteGifs.filter((g) => g.id !== id);
			saveFavoriteGifs();
			deleteGifBlob(id);
			const cachedUrl = objectUrlCache.get(id);
			if (cachedUrl) {
				URL.revokeObjectURL(cachedUrl);
				objectUrlCache.delete(id);
			}
			refreshActiveGifDialog();
			onDone?.();
			toast("Removed GIF from Favorites");
		};
		if (!confirmFirst) {
			doRemove();
			return;
		}
		confirmModal({
			title: "Remove Favorite GIF?",
			message: target.label ? `Remove "${target.label}" from your favorite GIFs?` : "Remove this GIF from your favorites?",
			confirmLabel: "Remove",
			onConfirm: doRemove
		});
	}
	function toggleFavoriteGif(info, onDone) {
		const existing = findFavoriteGifByUrl(info.url);
		if (existing) {
			removeFavoriteGif(existing.id, true, onDone);
			return false;
		}
		addFavoriteGif(info);
		onDone?.();
		return true;
	}
	function moveFavoriteGifToTop(id) {
		const idx = state.favoriteGifs.findIndex((g) => g.id === id);
		if (idx <= 0) return;
		const [item] = state.favoriteGifs.splice(idx, 1);
		state.favoriteGifs.unshift(item);
		saveFavoriteGifs();
		refreshActiveGifDialog();
	}
	function dismissGifDialog(dlg) {
		if (!dlg || !dlg.isConnected) return;
		const esc = {
			key: "Escape",
			code: "Escape",
			keyCode: 27,
			which: 27,
			bubbles: true,
			cancelable: true
		};
		dlg.dispatchEvent(new KeyboardEvent("keydown", esc));
		dlg.dispatchEvent(new KeyboardEvent("keyup", esc));
		const gifBtn = document.querySelector("[role=\"main\"] [role=\"button\"][aria-label*=\"GIF\" i][aria-expanded=\"true\"]");
		if (gifBtn && dlg.isConnected) gifBtn.click();
	}
	function attachFileToComposer(file) {
		const tb = getActiveComposerTextbox();
		const main = document.querySelector("[role=\"main\"]");
		const dt = new DataTransfer();
		dt.items.add(file);
		if (tb) try {
			tb.focus();
			const pasteEv = new ClipboardEvent("paste", {
				bubbles: true,
				cancelable: true,
				clipboardData: dt
			});
			tb.dispatchEvent(pasteEv);
			return true;
		} catch {}
		const fileInput = main?.querySelector("input[type=\"file\"]");
		if (fileInput) try {
			const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "files")?.set;
			if (setter) setter.call(fileInput, dt.files);
			else fileInput.files = dt.files;
			fileInput.dispatchEvent(new Event("change", { bubbles: true }));
			return true;
		} catch {}
		if (tb) try {
			tb.dispatchEvent(new DragEvent("drop", {
				bubbles: true,
				cancelable: true,
				dataTransfer: dt
			}));
			return true;
		} catch {}
		return false;
	}
	function triggerComposerSend() {
		const sendBtn = document.querySelector("[role=\"main\"]")?.querySelector("[role=\"button\"][aria-label=\"Press enter to send\"], [role=\"button\"][aria-label=\"Send\"]");
		if (sendBtn && isVisible(sendBtn)) {
			sendBtn.click();
			return true;
		}
		const tb = getActiveComposerTextbox();
		if (tb) {
			const win = (typeof _unsafeWindow !== "undefined" ? _unsafeWindow : null) || document.defaultView || void 0;
			tb.focus();
			const opts = {
				key: "Enter",
				code: "Enter",
				keyCode: 13,
				which: 13,
				bubbles: true,
				cancelable: true,
				view: win
			};
			tb.dispatchEvent(new KeyboardEvent("keydown", opts));
			tb.dispatchEvent(new KeyboardEvent("keyup", opts));
			return true;
		}
		return false;
	}
	async function sendFavoriteGif(gif, dlg) {
		if (sendingGifId) return;
		if (!getActiveComposerTextbox()) {
			toast("Open a conversation first");
			return;
		}
		sendingGifId = gif.id;
		refreshActiveGifDialog();
		try {
			let blob = await getGifBlob(gif.id);
			if (!blob) {
				blob = await fetchBlobViaGM(gif.url);
				putGifBlob(gif.id, blob).then((ok) => {
					if (ok) {
						gif.hasBlob = true;
						saveFavoriteGifs(false);
					}
				});
			}
			const head = new Uint8Array(await blob.slice(0, 16).arrayBuffer());
			const { mime, ext } = sniffMimeAndExt(blob, head, gif.url);
			const typedBlob = blob.type === mime ? blob : new Blob([blob], { type: mime });
			const file = new File([typedBlob], `favorite.${ext}`, { type: mime });
			dismissGifDialog(dlg);
			await sleep(60);
			const countRemoveAttachmentBtns = () => document.querySelectorAll("[role=\"main\"] [role=\"button\"][aria-label*=\"Remove attachment\" i], [role=\"main\"] [role=\"button\"][aria-label*=\"Remove file\" i], [role=\"main\"] [role=\"button\"][aria-label=\"Remove\"]").length;
			const beforeAttachments = countRemoveAttachmentBtns();
			if (!attachFileToComposer(file)) {
				toast("Could not attach GIF to composer");
				return;
			}
			const hasSendReady = () => {
				if (countRemoveAttachmentBtns() > beforeAttachments) return true;
				const sendBtn = document.querySelector("[role=\"main\"] [role=\"button\"][aria-label=\"Press enter to send\"], [role=\"main\"] [role=\"button\"][aria-label=\"Send\"]");
				return Boolean(sendBtn && isVisible(sendBtn));
			};
			let ready = await waitForDom(hasSendReady, 320, 40);
			if (!ready) {
				const fileInput = document.querySelector("[role=\"main\"] input[type=\"file\"]");
				if (fileInput) {
					const dt = new DataTransfer();
					dt.items.add(file);
					const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "files")?.set;
					if (setter) setter.call(fileInput, dt.files);
					else fileInput.files = dt.files;
					fileInput.dispatchEvent(new Event("change", { bubbles: true }));
				}
				ready = await waitForDom(hasSendReady, 2200, 50);
			}
			if (state.settings.favGifAutoSend && ready) {
				await sleep(90);
				triggerComposerSend();
			} else if (!state.settings.favGifAutoSend) toast("GIF staged in composer — press Enter to send");
		} catch (err) {
			toast(`Failed to send GIF (${err instanceof Error ? err.message : String(err)})`);
		} finally {
			sendingGifId = "";
			refreshActiveGifDialog();
		}
	}
	async function resolvePreviewSrc(gif, imgEl) {
		const existingObj = objectUrlCache.get(gif.id);
		if (existingObj) {
			imgEl.src = existingObj;
			return;
		}
		const blob = await getGifBlob(gif.id);
		if (blob && imgEl.isConnected) {
			const objUrl = URL.createObjectURL(blob);
			objectUrlCache.set(gif.id, objUrl);
			imgEl.src = objUrl;
		}
	}
	function buildFavoritesPanel(dlg) {
		const q = favFilterQuery.trim().toLowerCase();
		const filtered = q ? state.favoriteGifs.filter((g) => g.label.toLowerCase().includes(q) || g.url.toLowerCase().includes(q)) : state.favoriteGifs;
		const input = h("input", {
			class: "mg-gif-input",
			type: "text",
			placeholder: "Filter favorites or paste GIF URL…",
			value: favFilterQuery,
			onInput: (e) => {
				favFilterQuery = e.target.value;
				renderFavoritesGridOnly(panel, dlg);
			}
		});
		const handleAddUrl = () => {
			const raw = input.value.trim();
			if (!/^https?:\/\//i.test(raw)) {
				toast("Paste a direct GIF / GIPHY / Tenor URL to add");
				return;
			}
			if (addFavoriteGif({
				url: raw,
				previewUrl: raw,
				label: ""
			})) {
				favFilterQuery = "";
				input.value = "";
				refreshActiveGifDialog();
			}
		};
		input.addEventListener("keydown", (e) => {
			if (e.key === "Enter" && /^https?:\/\//i.test(input.value.trim())) {
				e.preventDefault();
				handleAddUrl();
			}
		});
		const addBtn = h("button", {
			type: "button",
			class: "mg-gif-add-btn",
			title: "Add GIF from pasted URL",
			onClick: handleAddUrl
		}, svgIcon("plus", 14));
		const gridWrap = h("div", {
			class: "mg-gif-grid-wrap",
			dataset: { mgGifGrid: "1" }
		});
		const autoSendCheck = h("input", {
			type: "checkbox",
			checked: state.settings.favGifAutoSend ? true : null,
			onChange: (e) => {
				state.settings.favGifAutoSend = e.target.checked;
				saveSettings();
			}
		});
		const panel = h("div", {
			class: "mg-gif-fav-panel",
			dataset: {
				mgGifFavPanel: "1",
				mgGifUi: "1"
			}
		}, h("div", { class: "mg-gif-search-row" }, input, addBtn), gridWrap, h("div", { class: "mg-gif-foot" }, h("label", { class: "mg-gif-foot-chk" }, autoSendCheck, h("span", {}, "Send immediately")), h("small", {}, `${state.favoriteGifs.length} saved`)));
		renderGridItems(gridWrap, filtered, dlg);
		return panel;
	}
	function renderFavoritesGridOnly(panel, dlg) {
		const gridWrap = panel.querySelector("[data-mg-gif-grid=\"1\"]");
		if (!gridWrap) return;
		const q = favFilterQuery.trim().toLowerCase();
		renderGridItems(gridWrap, q ? state.favoriteGifs.filter((g) => g.label.toLowerCase().includes(q) || g.url.toLowerCase().includes(q)) : state.favoriteGifs, dlg);
	}
	function renderGridItems(gridWrap, items, dlg) {
		if (!items.length) {
			gridWrap.replaceChildren(h("div", { class: "mg-gif-empty" }, svgIcon("star", 24), h("strong", {}, state.favoriteGifs.length ? "No matching GIFs" : "No favorite GIFs yet"), h("small", {}, state.favoriteGifs.length ? "Try a different filter or paste a GIF URL and click +." : "Click ★ on any GIF in Search or hover a GIF in chat to save it here.")));
			return;
		}
		const grid = h("div", { class: "mg-gif-grid" }, items.map((gif, idx) => {
			const cachedObj = objectUrlCache.get(gif.id);
			const isFbcdn = /(fbcdn\.net|fbsbx\.com)/i.test(gif.previewUrl || gif.url);
			const img = h("img", {
				class: "mg-gif-thumb",
				src: cachedObj || gif.previewUrl || gif.url,
				alt: gif.label || "Favorite GIF",
				loading: "lazy"
			});
			if (isFbcdn && !cachedObj) resolvePreviewSrc(gif, img);
			img.addEventListener("error", () => {
				if (img.dataset.mgFallbackTried) return;
				img.dataset.mgFallbackTried = "1";
				resolvePreviewSrc(gif, img);
			});
			const isSending = sendingGifId === gif.id;
			return h("div", {
				class: `mg-gif-tile${isSending ? " mg-gif-sending" : ""}`,
				title: gif.label || "Click to send GIF",
				onClick: () => {
					sendFavoriteGif(gif, dlg);
				}
			}, img, h("div", { class: "mg-gif-tile-actions" }, idx > 0 ? h("button", {
				type: "button",
				class: "mg-gif-tile-btn",
				title: "Move to top",
				onClick: (e) => {
					e.preventDefault();
					e.stopPropagation();
					moveFavoriteGifToTop(gif.id);
				}
			}, svgIcon("up", 12)) : null, h("button", {
				type: "button",
				class: "mg-gif-tile-btn mg-gif-tile-rm",
				title: "Remove from Favorites",
				onClick: (e) => {
					e.preventDefault();
					e.stopPropagation();
					removeFavoriteGif(gif.id, true);
				}
			}, svgIcon("close", 12))), isSending ? h("div", { class: "mg-gif-busy" }, "Sending…") : null);
		}));
		gridWrap.replaceChildren(grid);
	}
	function injectStarBadgesOnNativeGifs(dlg) {
		if (!dlg.isConnected || favTabActive) return;
		gifRenderGuard = true;
		try {
			const mediaEls = dlg.querySelectorAll("img[src], video");
			for (const media of mediaEls) {
				if (media.closest("[data-mg-gif-ui=\"1\"]")) continue;
				const r = media.getBoundingClientRect();
				if (r.width < 48 || r.height < 40) continue;
				const tile = media.closest("[role=\"button\"], [role=\"option\"], [role=\"gridcell\"]") || media.parentElement;
				if (!tile || tile === dlg || tile.dataset.mgGifHost === "1") continue;
				const detected = extractGifFromElement(tile);
				if (!detected) continue;
				const alreadyFav = Boolean(findFavoriteGifByUrl(detected.url));
				const favKey = alreadyFav ? "1" : "0";
				let badge = tile.querySelector(":scope > .mg-gif-star-badge");
				if (!badge) {
					if (getComputedStyle(tile).position === "static") tile.style.position = "relative";
					badge = h("button", {
						type: "button",
						class: "mg-gif-star-badge",
						dataset: { mgGifUi: "1" },
						onClick: (e) => {
							e.preventDefault();
							e.stopPropagation();
							toggleFavoriteGif(extractGifFromElement(tile) || detected);
						},
						onPointerdown: (e) => {
							e.stopPropagation();
						},
						onMousedown: (e) => {
							e.stopPropagation();
						}
					});
					tile.append(badge);
				}
				if (badge.dataset.mgStarred !== favKey) {
					badge.dataset.mgStarred = favKey;
					badge.classList.toggle("mg-gif-starred", alreadyFav);
					badge.title = alreadyFav ? "Remove from Favorite GIFs" : "Save to Favorite GIFs";
					badge.replaceChildren(svgIcon(alreadyFav ? "starFilled" : "star", 13));
				}
			}
		} finally {
			gifRenderGuard = false;
		}
	}
	function scheduleStarBadgeScan(dlg) {
		window.clearTimeout(badgeScanTimer);
		badgeScanTimer = window.setTimeout(() => {
			if (dlg.isConnected && !favTabActive) injectStarBadgesOnNativeGifs(dlg);
		}, 180);
	}
	function findGifCardHost(dlg) {
		const searchInp = dlg.querySelector("input[role=\"searchbox\"], input[type=\"search\"], input[type=\"text\"]");
		if (searchInp) {
			let row = searchInp;
			while (row.parentElement && row.parentElement !== dlg) {
				const parent = row.parentElement;
				const pr = parent.getBoundingClientRect();
				const rr = row.getBoundingClientRect();
				if (pr.height >= rr.height + 120 && parent.children.length >= 2) return {
					host: parent,
					anchor: row
				};
				row = parent;
			}
		}
		let host = dlg;
		for (let i = 0; i < 4; i++) {
			if (host.children.length === 1 && host.firstElementChild instanceof HTMLElement) {
				const child = host.firstElementChild;
				if (child.getBoundingClientRect().width >= 220) {
					host = child;
					continue;
				}
			}
			break;
		}
		return {
			host,
			anchor: host.firstElementChild
		};
	}
	function isMessengerGifDialog(el) {
		if (el.classList.contains("mg-modal") || el.classList.contains("mg-drawer")) return false;
		const lbl = (el.getAttribute("aria-label") || "").toLowerCase();
		if (lbl.includes("emoji") && !lbl.includes("gif")) return false;
		if (lbl.includes("gif")) return true;
		const searchInp = el.querySelector("input[role=\"searchbox\"], input[type=\"search\"], input[type=\"text\"]");
		const ph = (searchInp?.getAttribute("placeholder") || "").toLowerCase();
		const il = (searchInp?.getAttribute("aria-label") || "").toLowerCase();
		if (ph.includes("gif") || il.includes("gif")) return true;
		if (Date.now() - lastGifTriggerAt < 2500) {
			const hasSearch = Boolean(searchInp);
			const hasGiphyText = /\b(giphy|tenor)\b/i.test(el.textContent || "");
			const hasMedia = Boolean(el.querySelector("img[src], video"));
			if (hasSearch && (hasGiphyText || hasMedia) || hasGiphyText) return true;
		}
		return false;
	}
	function renderGifDialogChrome(dlg) {
		if (!dlg.isConnected || !state.settings.enabled || !onMessages()) return;
		activeGifDialog = dlg;
		gifRenderGuard = true;
		try {
			let host = dlg.querySelector("[data-mg-gif-host=\"1\"]");
			let anchor = null;
			if (!host) {
				const found = findGifCardHost(dlg);
				host = found.host;
				anchor = found.anchor;
				host.dataset.mgGifHost = "1";
			}
			dlg.dataset.mgGifReady = "1";
			let tabBar = host.querySelector(":scope > [data-mg-gif-tabs=\"1\"]");
			if (!tabBar) {
				tabBar = h("div", {
					class: "mg-gif-tabs",
					dataset: {
						mgGifTabs: "1",
						mgGifUi: "1"
					}
				});
				if (anchor && anchor.parentElement === host) host.insertBefore(tabBar, anchor);
				else host.insertBefore(tabBar, host.firstChild);
			}
			const seg = h("div", { class: "mg-gif-seg" }, h("button", {
				type: "button",
				class: `mg-gif-tab${!favTabActive ? " mg-gif-tab-on" : ""}`,
				onClick: (e) => {
					e.preventDefault();
					e.stopPropagation();
					if (!favTabActive) return;
					favTabActive = false;
					renderGifDialogChrome(dlg);
				}
			}, svgIcon("search", 13), h("span", {}, "GIFs")), h("button", {
				type: "button",
				class: `mg-gif-tab${favTabActive ? " mg-gif-tab-on" : ""}`,
				onClick: (e) => {
					e.preventDefault();
					e.stopPropagation();
					if (favTabActive) return;
					favTabActive = true;
					renderGifDialogChrome(dlg);
				}
			}, svgIcon(favTabActive ? "starFilled" : "star", 13), h("span", {}, state.favoriteGifs.length ? `Favorites (${state.favoriteGifs.length})` : "Favorites")));
			tabBar.replaceChildren(seg);
			host.classList.toggle("mg-gif-fav-mode", favTabActive);
			const oldPanel = host.querySelector(":scope > [data-mg-gif-fav-panel=\"1\"]");
			if (favTabActive) {
				const newPanel = buildFavoritesPanel(dlg);
				if (oldPanel) oldPanel.replaceWith(newPanel);
				else tabBar.insertAdjacentElement("afterend", newPanel);
			} else oldPanel?.remove();
		} finally {
			gifRenderGuard = false;
		}
		if (!favTabActive) scheduleStarBadgeScan(dlg);
	}
	function refreshActiveGifDialog() {
		if (activeGifDialog && activeGifDialog.isConnected) renderGifDialogChrome(activeGifDialog);
	}
	function tryEnhanceGifDialog(addedNode) {
		if (gifRenderGuard || !state.settings.enabled || !onMessages()) return;
		if (addedNode.closest?.("[data-mg-gif-ui=\"1\"]")) return;
		const enclosing = addedNode.closest?.("[role=\"dialog\"]");
		if (enclosing) {
			if (enclosing.dataset.mgGifReady === "1") {
				if (!favTabActive && (addedNode.matches?.("img, video") || addedNode.querySelector?.("img, video"))) scheduleStarBadgeScan(enclosing);
				return;
			}
			if (isMessengerGifDialog(enclosing)) renderGifDialogChrome(enclosing);
			return;
		}
		const dialogs = addedNode.querySelectorAll("[role=\"dialog\"]");
		for (const dlg of dialogs) {
			if (dlg.dataset.mgGifReady === "1") continue;
			if (isMessengerGifDialog(dlg)) renderGifDialogChrome(dlg);
		}
	}
	var NATIVE_COMPOSER_POPOVER_BTN_SEL = "[role=\"main\"] [role=\"button\"][aria-expanded=\"true\"][aria-haspopup=\"dialog\"], [role=\"main\"] [role=\"button\"][aria-expanded=\"true\"][aria-haspopup=\"menu\"]";
	function getOpenNativeComposerTriggers(except) {
		return [...document.querySelectorAll(NATIVE_COMPOSER_POPOVER_BTN_SEL)].filter((btn) => {
			if (except && (btn === except || btn.contains(except))) return false;
			if (btn.closest("[role=\"log\"]")) return false;
			const lbl = (btn.getAttribute("aria-label") || "").toLowerCase();
			return /(gif|sticker|emoji|more actions)/i.test(lbl);
		});
	}
	function closeNativeComposerPopovers(except) {
		const openBtns = getOpenNativeComposerTriggers(except);
		for (const btn of openBtns) if (btn.isConnected && btn.getAttribute("aria-expanded") === "true") btn.click();
	}
	function initFavoriteGifs() {
		document.addEventListener("pointerdown", (e) => {
			if (!onMessages() || !state.settings.enabled) return;
			const targetEl = e.target;
			if (!targetEl) return;
			if (targetEl.closest(".mg-modal-backdrop, .mg-drawer-backdrop")) return;
			if (targetEl.closest("[role=\"button\"][aria-label*=\"GIF\" i]")) {
				lastGifTriggerAt = Date.now();
				window.setTimeout(() => {
					document.querySelectorAll("[role=\"dialog\"]").forEach((dlg) => {
						if (dlg.dataset.mgGifReady !== "1" && isVisible(dlg) && isMessengerGifDialog(dlg)) renderGifDialogChrome(dlg);
					});
				}, 160);
			}
			if (targetEl.closest("[role=\"dialog\"], [role=\"menu\"], .mg-snippet-popup, .mg-fmt-pop")) return;
			const prevOpenTriggers = getOpenNativeComposerTriggers(!targetEl.closest("[role=\"log\"]") ? targetEl.closest("[role=\"main\"] [role=\"button\"][aria-haspopup=\"dialog\"], [role=\"main\"] [role=\"button\"][aria-haspopup=\"menu\"]") : null);
			if (prevOpenTriggers.length > 0) window.setTimeout(() => {
				for (const btn of prevOpenTriggers) if (btn.isConnected && btn.getAttribute("aria-expanded") === "true") btn.click();
			}, 50);
		}, true);
	}
	function makeToggleRow(title, subtitle, checked, onChange) {
		const input = h("input", {
			class: "mg-switch",
			type: "checkbox"
		});
		input.checked = Boolean(checked);
		input.addEventListener("change", () => onChange(input.checked));
		return h("label", {
			class: "mg-row",
			style: { cursor: "pointer" }
		}, h("div", { class: "mg-row-label" }, h("strong", {}, title), subtitle ? h("small", {}, subtitle) : null), input);
	}
	var UNICODE_FONT_MAPS = new Map();
	var UNICODE_REVERSE_MAP = new Map();
	for (const def of UNICODE_FONT_DEFS) {
		const map = new Map();
		if (def.table) for (const [k, v] of Object.entries(def.table)) {
			map.set(k, v);
			if (v !== k && !UNICODE_REVERSE_MAP.has(v)) UNICODE_REVERSE_MAP.set(v, k);
		}
		if (def.upper) for (let i = 0; i < 26; i++) {
			const ch = String.fromCharCode(65 + i);
			const mapped = def.exc?.[ch] || String.fromCodePoint(def.upper + i);
			map.set(ch, mapped);
			if (!UNICODE_REVERSE_MAP.has(mapped)) UNICODE_REVERSE_MAP.set(mapped, ch);
		}
		if (def.lower) for (let i = 0; i < 26; i++) {
			const ch = String.fromCharCode(97 + i);
			const mapped = def.exc?.[ch] || String.fromCodePoint(def.lower + i);
			map.set(ch, mapped);
			if (!UNICODE_REVERSE_MAP.has(mapped)) UNICODE_REVERSE_MAP.set(mapped, ch);
		}
		if (def.digit) for (let i = 0; i < 10; i++) {
			const ch = String(i);
			const mapped = def.exc?.[ch] || String.fromCodePoint(def.digit + i);
			map.set(ch, mapped);
			if (!UNICODE_REVERSE_MAP.has(mapped)) UNICODE_REVERSE_MAP.set(mapped, ch);
		}
		else if (def.exc) {
			for (const [k, v] of Object.entries(def.exc)) if (!map.has(k)) {
				map.set(k, v);
				if (!UNICODE_REVERSE_MAP.has(v)) UNICODE_REVERSE_MAP.set(v, k);
			}
		}
		UNICODE_FONT_MAPS.set(def.id, map);
	}
	function clearUnicodeFont(text) {
		let out = "";
		for (const ch of text) out += UNICODE_REVERSE_MAP.get(ch) ?? ch;
		return out;
	}
	var URL_TOKEN_RE = /(https?:\/\/\S+|www\.\S+)/gi;
	function applyUnicodeFont(text, fontId) {
		const plain = clearUnicodeFont(text);
		if (fontId === "font_plain") return plain;
		const map = UNICODE_FONT_MAPS.get(fontId);
		if (!map) return text;
		return plain.split(URL_TOKEN_RE).map((part, idx) => {
			if (idx % 2 === 1) return part;
			let res = "";
			for (const ch of part) res += map.get(ch) ?? ch;
			return res;
		}).join("");
	}
	var INLINE_PRECEDENCE = [
		"~",
		"*",
		"_"
	];
	function peelInlineWrappers(str) {
		const active = new Set();
		let inner = str;
		let changed = true;
		while (changed) {
			changed = false;
			for (const m of INLINE_PRECEDENCE) if (!active.has(m) && inner.length > 2 && inner.startsWith(m) && inner.endsWith(m)) {
				active.add(m);
				inner = inner.slice(1, -1);
				changed = true;
			}
		}
		return {
			active,
			inner
		};
	}
	function stripExclusiveCode(str) {
		if (str.length > 6 && str.startsWith("```") && str.endsWith("```")) return str.slice(3, -3).replace(/^\n|\n$/g, "");
		if (str.length > 2 && str.startsWith("`") && str.endsWith("`")) return str.slice(1, -1);
		return str;
	}
	function applyCanonicalInline(core, marker, toggleOff) {
		if (marker === "`") {
			if (toggleOff && core.length > 2 && core.startsWith("`") && core.endsWith("`")) return core.slice(1, -1);
			if (!toggleOff && core.startsWith("`") && core.endsWith("`")) return core;
			const { inner } = peelInlineWrappers(stripExclusiveCode(core));
			return `\`${inner || core}\``;
		}
		const { active, inner } = peelInlineWrappers(stripExclusiveCode(core));
		if (!inner) return core;
		if (active.has(marker)) {
			if (toggleOff) active.delete(marker);
		} else active.add(marker);
		let out = inner;
		for (let i = INLINE_PRECEDENCE.length - 1; i >= 0; i--) {
			const m = INLINE_PRECEDENCE[i];
			if (active.has(m)) out = `${m}${out}${m}`;
		}
		return out;
	}
	function wrapInlineMarker(text, marker, toggleOff = true) {
		const m = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
		if (!m || !m[2]) return text;
		const [, lead, rawCore, trail] = m;
		const core = rawCore.length > 6 && rawCore.startsWith("```") && rawCore.endsWith("```") ? stripExclusiveCode(rawCore) : rawCore;
		if (core.includes("\n")) return lead + core.split("\n").map((line) => {
			const lm = line.match(/^(\s*)([\s\S]*?)(\s*)$/);
			if (!lm || !lm[2]) return line;
			return `${lm[1]}${applyCanonicalInline(lm[2], marker, toggleOff)}${lm[3]}`;
		}).join("\n") + trail;
		return `${lead}${applyCanonicalInline(core, marker, toggleOff)}${trail}`;
	}
	function applyFormatStyle(text, styleId, isAutoSend = false) {
		if (!text || !text.trim() || !styleId) return text;
		const trimmed = text.trim();
		if (isAutoSend && /^(?:https?:\/\/\S+|www\.\S+)$/i.test(trimmed)) return text;
		const md = MD_STYLES.find((s) => s.id === styleId);
		if (md) {
			if (md.id === "md_code") {
				const m = text.match(/^(\s*)([\s\S]*?)(\s*)$/);
				if (!m || !m[2]) return text;
				const [, lead, core, trail] = m;
				if (!isAutoSend && core.startsWith("```") && core.endsWith("```") && core.length > 6) return lead + core.slice(3, -3).replace(/^\n|\n$/g, "") + trail;
				if (core.startsWith("```") && core.endsWith("```")) return text;
				const { inner } = peelInlineWrappers(stripExclusiveCode(core));
				return `${lead}\`\`\`\n${inner || core}\n\`\`\`${trail}`;
			}
			return wrapInlineMarker(text, md.marker, !isAutoSend);
		}
		if (styleId === "font_plain" || UNICODE_FONT_MAPS.has(styleId)) return applyUnicodeFont(text, styleId);
		return text;
	}
	var BARE_SLASH_CMD_RE = /^\s*\/[a-zA-Z0-9_-]*\s*$/;
	var LEADING_SLASH_CMD_RE = /^(\s*\/[a-zA-Z][a-zA-Z0-9_-]*[ \t]+)([\s\S]+)$/;
	function isBareSlashCommand(text) {
		return Boolean(text && BARE_SLASH_CMD_RE.test(text));
	}
	function splitLeadingSlashCommand(text) {
		const m = text.match(LEADING_SLASH_CMD_RE);
		if (!m || !m[2].trim()) return null;
		return {
			prefix: m[1],
			body: m[2]
		};
	}
	function applyCombinedAutoFormat(text, isAutoSend = true) {
		if (!text || !text.trim()) return text;
		if (isAutoSend) {
			if (isBareSlashCommand(text)) return text;
			const split = splitLeadingSlashCommand(text);
			if (split) {
				let bodyOut = split.body;
				if (state.settings.autoFormatFont) bodyOut = applyFormatStyle(bodyOut, state.settings.autoFormatFont, true);
				if (state.settings.autoFormatMd) bodyOut = applyFormatStyle(bodyOut, state.settings.autoFormatMd, true);
				return split.prefix + bodyOut;
			}
		}
		let out = text;
		if (state.settings.autoFormatFont) out = applyFormatStyle(out, state.settings.autoFormatFont, isAutoSend);
		if (state.settings.autoFormatMd) out = applyFormatStyle(out, state.settings.autoFormatMd, isAutoSend);
		return out;
	}
	function getActiveAutoFormatSummary() {
		const parts = [];
		if (state.settings.autoFormatMd) {
			const md = MD_STYLES.find((s) => s.id === state.settings.autoFormatMd);
			if (md) parts.push(md.label);
		}
		if (state.settings.autoFormatFont) {
			const uf = UNICODE_FONT_DEFS.find((f) => f.id === state.settings.autoFormatFont);
			if (uf) parts.push(applyUnicodeFont(uf.label, uf.id));
		}
		return parts.length ? parts.join(" + ") : "None selected";
	}
	var folderBarEl = null;
	var folderViewEl = null;
	var dragFolderChatIdx = -1;
	function renderFolderBar() {
		if (!onMessages() || !state.settings.enabled) {
			if (folderBarEl) folderBarEl.hidden = true;
			if (folderViewEl) folderViewEl.hidden = true;
			return;
		}
		const sidebar = document.querySelector("[data-mg=\"sidebar\"]");
		if (!sidebar || getCommunityScope(sidebar) !== "inbox" || state.settings.listMode !== "full" || !state.folders.length) {
			if (folderBarEl) folderBarEl.hidden = true;
			if (folderViewEl) folderViewEl.hidden = true;
			return;
		}
		const listPanel = sidebar.querySelector("[data-mg=\"sb-list-panel\"]");
		const tabsSlot = sidebar.querySelector("[data-mg=\"sb-tabs\"]");
		const searchSlot = sidebar.querySelector("[data-mg=\"sb-search\"]");
		const anchorAfter = tabsSlot || searchSlot;
		const container = anchorAfter?.parentElement || listPanel?.parentElement;
		if (!container) return;
		if (!folderBarEl) folderBarEl = h("div", {
			class: "mg-folder-bar",
			role: "toolbar",
			"aria-label": "Custom chat folders"
		});
		if (anchorAfter && anchorAfter.parentElement === container) {
			if (folderBarEl.parentElement !== container || folderBarEl.previousElementSibling !== anchorAfter) container.insertBefore(folderBarEl, anchorAfter.nextSibling);
		} else if (listPanel && listPanel.parentElement === container) {
			if (folderBarEl.parentElement !== container || folderBarEl.nextElementSibling !== listPanel) container.insertBefore(folderBarEl, listPanel);
		}
		folderBarEl.hidden = false;
		const pills = [h("button", {
			type: "button",
			class: `mg-folder-pill${!state.activeFolderId ? " mg-fp-active" : ""}`,
			onClick: () => {
				state.activeFolderId = "";
				renderFolderBar();
				renderFolderView();
			}
		}, "All"), ...state.folders.map((f) => h("button", {
			type: "button",
			class: `mg-folder-pill${state.activeFolderId === f.id ? " mg-fp-active" : ""}`,
			style: { "--mg-fp-color": f.color },
			onClick: () => {
				state.activeFolderId = state.activeFolderId === f.id ? "" : f.id;
				renderFolderBar();
				renderFolderView();
			}
		}, h("span", {
			class: "mg-folder-dot",
			style: { background: f.color }
		}), h("span", {}, f.name), h("span", { class: "mg-folder-cnt" }, String(f.chats.length))))];
		folderBarEl.replaceChildren(...pills);
		renderFolderView();
	}
	function moveFolderChat(folderId, fromIdx, toIdx) {
		const f = state.folders.find((x) => x.id === folderId);
		if (!f) return;
		if (fromIdx < 0 || fromIdx >= f.chats.length || toIdx < 0 || toIdx >= f.chats.length) return;
		if (fromIdx === toIdx) return;
		const [item] = f.chats.splice(fromIdx, 1);
		f.chats.splice(toIdx, 0, item);
		f.chatIds = f.chats.map((c) => c.id);
		saveFolders();
		renderFolderView();
		hooks.refreshDrawer();
	}
	function renderFolderView() {
		if (dragFolderChatIdx >= 0) return;
		const sidebar = document.querySelector("[data-mg=\"sidebar\"]");
		const listPanel = sidebar?.querySelector("[data-mg=\"sb-list-panel\"]");
		const activeFolder = onMessages() && state.settings.enabled && state.settings.listMode === "full" && sidebar && getCommunityScope(sidebar) === "inbox" && state.activeFolderId ? state.folders.find((f) => f.id === state.activeFolderId) || null : null;
		if (!activeFolder || !listPanel || !sidebar) {
			if (folderViewEl) folderViewEl.hidden = true;
			return;
		}
		if (!folderViewEl) folderViewEl = h("div", {
			class: "mg-folder-view",
			dataset: { mgScroll: "list" }
		});
		if (folderViewEl.parentElement !== listPanel) listPanel.append(folderViewEl);
		const bgTarget = sidebar.querySelector("[data-mg=\"sb-header\"]") || sidebar;
		let liveBg = getComputedStyle(bgTarget).backgroundColor;
		if (!liveBg || liveBg === "rgba(0, 0, 0, 0)" || liveBg === "transparent") liveBg = getComputedStyle(sidebar).backgroundColor;
		if (liveBg && liveBg !== "rgba(0, 0, 0, 0)" && liveBg !== "transparent") folderViewEl.style.backgroundColor = liveBg;
		folderViewEl.hidden = false;
		const currentThreadId = parseThreadId(location.pathname);
		const pinnedSet = new Set(state.pins.filter((p) => (p.scope || "inbox") === "inbox").map((p) => p.id));
		const chats = activeFolder.chats;
		const head = h("div", { class: "mg-fv-head" }, h("span", { class: "mg-fv-head-left" }, h("span", {
			class: "mg-folder-dot",
			style: { background: activeFolder.color }
		}), h("span", {}, `${activeFolder.name} (${chats.length})`)), h("button", {
			class: "mg-btn mg-btn-sm",
			type: "button",
			onClick: () => {
				state.activeFolderId = "";
				renderFolderBar();
				renderFolderView();
			}
		}, "Back to All"));
		const clearDropClasses = () => {
			folderViewEl?.querySelectorAll(".mg-fv-drop-top, .mg-fv-drop-bot, .mg-fv-dragging").forEach((n) => n.classList.remove("mg-fv-drop-top", "mg-fv-drop-bot", "mg-fv-dragging"));
		};
		const bodyNodes = chats.length ? chats.map((c, idx) => {
			const shownName = displayNameOf(c.id, c.name);
			const initial = (shownName || "?").trim().charAt(0).toUpperCase();
			const makePh = () => h("span", { class: "mg-fv-av mg-fv-ph" }, initial);
			let av;
			if (c.img) {
				av = h("img", {
					class: "mg-fv-av",
					src: c.img,
					alt: "",
					draggable: "false"
				});
				av.addEventListener("error", () => av.replaceWith(makePh()));
			} else av = makePh();
			const upBtn = idx > 0 ? h("button", {
				class: "mg-fv-rm",
				type: "button",
				title: "Move up",
				onClick: (e) => {
					e.preventDefault();
					e.stopPropagation();
					moveFolderChat(activeFolder.id, idx, idx - 1);
				}
			}, svgIcon("up", 14)) : null;
			const downBtn = idx < chats.length - 1 ? h("button", {
				class: "mg-fv-rm",
				type: "button",
				title: "Move down",
				onClick: (e) => {
					e.preventDefault();
					e.stopPropagation();
					moveFolderChat(activeFolder.id, idx, idx + 1);
				}
			}, svgIcon("down", 14)) : null;
			const rmBtn = h("button", {
				class: "mg-fv-rm",
				type: "button",
				title: `Remove from ${activeFolder.name}`,
				onClick: (e) => {
					e.preventDefault();
					e.stopPropagation();
					confirmModal({
						title: `Remove from "${activeFolder.name}"?`,
						message: `Remove "${shownName}" from the "${activeFolder.name}" folder? Your Messenger chat itself won't be affected.`,
						confirmLabel: "Remove",
						onConfirm: () => toggleChatInFolder(activeFolder.id, c)
					});
				}
			}, svgIcon("close", 14));
			const rowEl = h("a", {
				class: `mg-fv-row${currentThreadId === c.id ? " mg-fv-current" : ""}`,
				href: c.href,
				draggable: chats.length > 1 ? "true" : "false",
				onDragStart: (e) => {
					if (chats.length < 2) {
						e.preventDefault();
						return;
					}
					dragFolderChatIdx = idx;
					rowEl.classList.add("mg-fv-dragging");
					if (e.dataTransfer) {
						e.dataTransfer.effectAllowed = "move";
						e.dataTransfer.setData("text/plain", String(idx));
					}
				},
				onDragOver: (e) => {
					if (dragFolderChatIdx < 0 || dragFolderChatIdx === idx) return;
					e.preventDefault();
					if (e.dataTransfer) e.dataTransfer.dropEffect = "move";
					const r = rowEl.getBoundingClientRect();
					const before = e.clientY < r.top + r.height / 2;
					rowEl.classList.toggle("mg-fv-drop-top", before);
					rowEl.classList.toggle("mg-fv-drop-bot", !before);
				},
				onDragLeave: () => {
					rowEl.classList.remove("mg-fv-drop-top", "mg-fv-drop-bot");
				},
				onDrop: (e) => {
					e.preventDefault();
					const fromIdx = dragFolderChatIdx;
					const r = rowEl.getBoundingClientRect();
					const before = e.clientY < r.top + r.height / 2;
					dragFolderChatIdx = -1;
					clearDropClasses();
					if (fromIdx < 0 || fromIdx === idx) return;
					let targetIdx = before ? idx : idx + 1;
					if (fromIdx < targetIdx) targetIdx -= 1;
					moveFolderChat(activeFolder.id, fromIdx, targetIdx);
				},
				onDragEnd: () => {
					dragFolderChatIdx = -1;
					clearDropClasses();
				},
				onClick: (e) => {
					if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
					e.preventDefault();
					const visGrid = findVisibleGrid(sidebar);
					const liveLink = visGrid ? [...visGrid.querySelectorAll(THREAD_LINK_SEL)].find((a) => isVisible(a) && parseThreadId(a.getAttribute("href")) === c.id) : null;
					if (liveLink) liveLink.click();
					else location.assign(c.href);
				}
			}, av, h("div", { class: "mg-fv-meta" }, h("span", { class: "mg-fv-name" }, shownName), h("span", { class: "mg-fv-sub" }, pinnedSet.has(c.id) ? "Pinned" : activeFolder.name)), h("div", { class: "mg-fv-actions" }, upBtn, downBtn, rmBtn));
			return rowEl;
		}) : [h("div", { class: "mg-fv-empty" }, `No chats in "${activeFolder.name}" yet. Use any chat\u2019s \u2026 menu or the right info panel to add chats here.`)];
		folderViewEl.replaceChildren(head, ...bodyNodes);
	}
	function moveFolder(folderId, dir) {
		const i = state.folders.findIndex((f) => f.id === folderId);
		const j = i + dir;
		if (i < 0 || j < 0 || j >= state.folders.length) return;
		const [item] = state.folders.splice(i, 1);
		state.folders.splice(j, 0, item);
		saveFolders();
		renderFolderBar();
		hooks.refreshDrawer();
	}
	function toggleChatInFolder(folderId, infoOrId) {
		const f = state.folders.find((x) => x.id === folderId);
		const id = typeof infoOrId === "string" ? infoOrId : infoOrId?.id;
		if (!f || !id) return;
		const idx = f.chats.findIndex((c) => c.id === id);
		if (idx >= 0) f.chats.splice(idx, 1);
		else {
			const info = typeof infoOrId === "object" ? infoOrId : { id };
			f.chats.push({
				id,
				href: info.href || `/messages/t/${id}/`,
				name: info.name || "Chat",
				img: info.img || ""
			});
		}
		f.chatIds = f.chats.map((c) => c.id);
		saveFolders();
		renderFolderBar();
		renderFolderView();
		hooks.mountInfoPanelActions();
		hooks.refreshDrawer();
	}
	function openFolderAssignModal(info) {
		if (!info?.id) return;
		const shownName = displayNameOf(info.id, info.name);
		const buildBody = () => {
			const list = state.folders.length ? h("div", { class: "mg-check-list" }, state.folders.map((f) => {
				const cb = h("input", {
					type: "checkbox",
					class: "mg-switch"
				});
				cb.checked = f.chats.some((c) => c.id === info.id);
				cb.addEventListener("change", () => toggleChatInFolder(f.id, info));
				return h("label", { class: "mg-check-item" }, h("span", { class: "mg-check-left" }, h("span", {
					class: "mg-folder-dot",
					style: { background: f.color }
				}), h("span", {}, f.name)), cb);
			})) : h("small", { style: { color: "var(--mg-text-muted)" } }, "No folders yet — create your first one below:");
			const newInput = h("input", {
				class: "mg-input",
				type: "text",
				placeholder: "New folder name (e.g. School, Work)…",
				maxlength: "32"
			});
			const createAndAssign = () => {
				const name = newInput.value.trim();
				if (!name) return;
				const chatEntry = {
					id: info.id,
					href: info.href || `/messages/t/${info.id}/`,
					name: info.name || "Chat",
					img: info.img || ""
				};
				state.folders.push({
					id: "f_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
					name,
					color: FOLDER_COLORS[state.folders.length % FOLDER_COLORS.length],
					chatIds: [info.id],
					chats: [chatEntry]
				});
				saveFolders();
				renderFolderBar();
				renderFolderView();
				hooks.mountInfoPanelActions();
				hooks.refreshDrawer();
				toast(`Added to "${name}"`);
				openFolderAssignModal(info);
			};
			newInput.addEventListener("keydown", (e) => {
				if (e.key === "Enter") {
					e.preventDefault();
					createAndAssign();
				}
			});
			return [
				h("small", { style: { color: "var(--mg-text-muted)" } }, `Assign "${shownName}" to folders:`),
				list,
				h("div", { class: "mg-btn-row" }, newInput, h("button", {
					class: "mg-btn mg-btn-primary mg-btn-sm",
					type: "button",
					onClick: createAndAssign
				}, "+ Add"))
			];
		};
		openModal("Chat Folders", buildBody());
	}
	var chatNoteBtn = null;
	var chatUnsendBtn = null;
	var notePopover = null;
	var noteOpenThreadId = null;
	var noteSaveTimer = 0;
	var infoActionsEl = null;
	function closeNotePopover() {
		if (notePopover) notePopover.hidden = true;
		noteOpenThreadId = null;
	}
	function isNotePopoverOpen() {
		return Boolean(notePopover && !notePopover.hidden);
	}
	function getNotePopoverEl() {
		return notePopover;
	}
	function openNotePopover(forceToggle = true) {
		const meta = getActiveThreadMeta();
		if (!meta) {
			toast("Open a conversation first to view notes");
			return;
		}
		if (forceToggle && notePopover && !notePopover.hidden && noteOpenThreadId === meta.id) {
			closeNotePopover();
			return;
		}
		if (!notePopover) {
			notePopover = h("div", {
				class: "mg-note-popover",
				hidden: true
			});
			document.body.append(notePopover);
		}
		noteOpenThreadId = meta.id;
		const existing = state.notes[meta.id];
		const shownName = displayNameOf(meta.id, meta.name);
		const statusEl = h("span", {}, existing?.updatedAt ? `Saved ${new Date(existing.updatedAt).toLocaleString()}` : "Private · Only you see this");
		const ta = h("textarea", {
			class: "mg-textarea",
			placeholder: `Write private notes for ${shownName}… (links, reminders, details)`
		});
		ta.value = existing?.text || "";
		const persistNote = () => {
			const val = ta.value;
			if (!val.trim()) {
				delete state.notes[meta.id];
				statusEl.textContent = "Cleared";
			} else {
				state.notes[meta.id] = {
					text: val,
					name: meta.name,
					href: meta.href,
					updatedAt: Date.now()
				};
				statusEl.textContent = `Saved ${new Date().toLocaleTimeString()}`;
			}
			saveNotes();
			mountChatNoteButton();
			mountInfoPanelActions();
			hooks.refreshDrawer();
		};
		ta.addEventListener("input", () => {
			statusEl.textContent = "Saving…";
			window.clearTimeout(noteSaveTimer);
			noteSaveTimer = window.setTimeout(persistNote, 400);
		});
		ta.addEventListener("blur", () => {
			window.clearTimeout(noteSaveTimer);
			persistNote();
		});
		notePopover.replaceChildren(h("div", { class: "mg-note-head" }, h("div", { class: "mg-note-title" }, svgIcon("note", 15), h("span", {}, `Note · ${shownName}`)), h("button", {
			class: "mg-mini-btn",
			type: "button",
			title: "Close (Esc)",
			onClick: closeNotePopover
		}, svgIcon("close", 15))), ta, h("div", { class: "mg-note-foot" }, statusEl, h("div", { style: {
			display: "inline-flex",
			gap: "4px"
		} }, h("button", {
			class: "mg-btn mg-btn-sm",
			type: "button",
			onClick: async () => {
				if (!ta.value) return;
				try {
					await navigator.clipboard.writeText(ta.value);
					toast("Copied note");
				} catch {}
			}
		}, "Copy"), h("button", {
			class: "mg-btn mg-btn-sm",
			type: "button",
			onClick: () => {
				if (!ta.value.trim()) return;
				confirmModal({
					title: "Clear Private Note?",
					message: `Permanently clear your private note for "${shownName}"? This cannot be undone.`,
					confirmLabel: "Clear Note",
					onConfirm: () => {
						ta.value = "";
						persistNote();
						toast("Note cleared");
					}
				});
			}
		}, "Clear"))));
		const hdr = document.querySelector("[data-mg=\"chat-header\"]");
		if (hdr && isVisible(hdr)) {
			const r = hdr.getBoundingClientRect();
			notePopover.style.top = `${Math.round(r.bottom + 8)}px`;
			notePopover.style.left = `${Math.max(12, Math.round(r.right - 318))}px`;
		} else {
			notePopover.style.top = "120px";
			notePopover.style.left = `${Math.max(12, window.innerWidth - 340)}px`;
		}
		notePopover.hidden = false;
		setTimeout(() => ta.focus(), 20);
	}
	function mountChatNoteButton() {
		if (!onMessages() || !state.settings.enabled) return;
		const hdr = document.querySelector("[data-mg=\"chat-header\"]");
		if (!hdr) return;
		const infoBtn = hdr.querySelector("[role=\"button\"][aria-label=\"Conversation information\"], [role=\"button\"][aria-label=\"Chat Information\"]");
		if (!infoBtn) return;
		const voiceBtn = hdr.querySelector("[role=\"button\"][aria-label=\"Start a voice call\"]");
		let btnRow = infoBtn.parentElement;
		if (voiceBtn) while (btnRow && btnRow !== hdr && !btnRow.contains(voiceBtn)) btnRow = btnRow.parentElement;
		else while (btnRow && btnRow !== hdr && btnRow.tagName === "SPAN") btnRow = btnRow.parentElement;
		if (!btnRow || btnRow.querySelector("h3")) return;
		btnRow.dataset.mg = "chat-hdr-actions";
		if (btnRow.parentElement && btnRow.parentElement !== hdr && btnRow.parentElement.children.length === 1) btnRow.parentElement.dataset.mg = "chat-hdr-actions-wrap";
		if (!chatNoteBtn) chatNoteBtn = h("button", {
			class: "mg-chat-note-btn",
			type: "button",
			title: "Private chat note (Alt+N)",
			"aria-label": "Private chat note",
			onClick: (e) => {
				e.preventDefault();
				e.stopPropagation();
				openNotePopover(true);
			}
		}, svgIcon("note", 19));
		if (!chatUnsendBtn) chatUnsendBtn = h("button", {
			class: "mg-chat-unsend-btn",
			type: "button",
			title: "Select multiple messages to unsend (Alt+X)",
			"aria-label": "Select multiple messages to unsend",
			onClick: (e) => {
				e.preventDefault();
				e.stopPropagation();
				hooks.toggleBulkSelectMode();
			}
		}, svgIcon("trash", 18));
		const curId = parseThreadId(location.pathname);
		const hasNote = Boolean(curId && state.notes[curId]?.text?.trim());
		chatNoteBtn.classList.toggle("mg-has-note", hasNote);
		chatNoteBtn.title = hasNote ? "View / edit private note (Alt+N)" : "Add private note (Alt+N)";
		chatUnsendBtn.classList.toggle("mg-on", hooks.isBulkSelectMode());
		if (!btnRow.contains(chatUnsendBtn)) btnRow.insertBefore(chatUnsendBtn, btnRow.firstChild);
		if (!btnRow.contains(chatNoteBtn)) btnRow.insertBefore(chatNoteBtn, btnRow.firstChild);
	}
	function mountInfoPanelActions() {
		if (!onMessages() || !state.settings.enabled) return;
		const infoCard = document.querySelector("[data-mg=\"info-card\"]");
		if (!infoCard || !isVisible(infoCard)) return;
		const meta = getActiveThreadMeta();
		if (!meta?.id) return;
		const searchBtn = infoCard.querySelector("[role=\"button\"][aria-label=\"Search\"], [role=\"button\"][aria-label=\"Mute notifications\"], a[aria-label=\"Profile\"]");
		if (!searchBtn) return;
		let actionBar = searchBtn.parentElement;
		while (actionBar && actionBar !== infoCard && actionBar.parentElement && actionBar.parentElement !== infoCard) {
			const parent = actionBar.parentElement;
			if (parent.querySelector("h3") || parent.getBoundingClientRect().height > 150) break;
			actionBar = parent;
		}
		if (!actionBar || !actionBar.parentElement || actionBar.querySelector("h3")) return;
		if (!infoActionsEl) infoActionsEl = h("div", { class: "mg-info-actions" });
		if (infoActionsEl.parentElement !== actionBar.parentElement || infoActionsEl.previousElementSibling !== actionBar) actionBar.parentElement.insertBefore(infoActionsEl, actionBar.nextSibling);
		const scope = meta.scope || "inbox";
		const isPinned = state.pins.some((p) => p.id === meta.id && (p.scope || "inbox") === scope);
		const folderCount = state.folders.filter((f) => f.chats.some((c) => c.id === meta.id)).length;
		const hasAlias = Boolean(state.aliases[meta.id]?.alias);
		const hasNote = Boolean(state.notes[meta.id]?.text?.trim());
		const makeAct = (iconName, label, active, onClick) => h("button", {
			type: "button",
			class: `mg-info-act${active ? " mg-ia-on" : ""}`,
			onClick: (e) => {
				e.preventDefault();
				e.stopPropagation();
				onClick();
			}
		}, h("span", { class: "mg-info-act-circle" }, svgIcon(iconName, 17)), h("span", { class: "mg-info-act-label" }, label));
		const btns = [
			makeAct(isPinned ? "pinFilled" : "pin", isPinned ? "Pinned" : "Pin", isPinned, () => {
				togglePin(meta);
				mountInfoPanelActions();
			}),
			scope === "inbox" || scope.startsWith("c:") ? makeAct("folder", folderCount ? `Folder (${folderCount})` : "Folder", folderCount > 0, () => {
				openFolderAssignModal(meta);
			}) : null,
			makeAct("edit", "Rename", hasAlias, () => {
				openAliasModal(meta);
			}),
			makeAct("note", "Note", hasNote, () => {
				openNotePopover(true);
			}),
			makeAct("trash", "Unsend", hooks.isBulkSelectMode(), () => {
				hooks.toggleBulkSelectMode();
			})
		].filter(Boolean);
		infoActionsEl.replaceChildren(...btns);
	}
	var snippetBtn = null;
	var fmtBtn = null;
	var snippetPopup = null;
	var snippetMatches = [];
	var snippetActiveIdx = 0;
	var snippetSlashCtx = null;
	function getFormatButton() {
		return fmtBtn;
	}
	function getSnippetPopupEl() {
		return snippetPopup;
	}
	function isSlashPopupActive() {
		return Boolean(snippetPopup && !snippetPopup.hidden && snippetSlashCtx);
	}
	function closeSnippetPopup() {
		if (snippetPopup) snippetPopup.hidden = true;
		snippetMatches = [];
		snippetSlashCtx = null;
	}
	async function insertTextIntoComposer(tb, text, slashCtx = null) {
		if (!tb || typeof text !== "string") return;
		tb.focus();
		if (slashCtx && slashCtx.endOffset > slashCtx.startOffset) {
			const delCount = slashCtx.endOffset - slashCtx.startOffset;
			if (slashCtx.textNode?.isConnected && tb.contains(slashCtx.textNode)) {
				const sel = window.getSelection();
				if (sel) {
					const range = document.createRange();
					const pos = Math.min(slashCtx.endOffset, (slashCtx.textNode.nodeValue || "").length);
					range.setStart(slashCtx.textNode, pos);
					range.setEnd(slashCtx.textNode, pos);
					sel.removeAllRanges();
					sel.addRange(range);
				}
			}
			for (let i = 0; i < delCount; i++) {
				const delEv = new InputEvent("beforeinput", {
					inputType: "deleteContentBackward",
					bubbles: true,
					cancelable: true
				});
				tb.dispatchEvent(delEv);
				if (!delEv.defaultPrevented) try {
					document.execCommand("delete", false);
				} catch {}
			}
			await sleep(16);
		} else {
			const sel = window.getSelection();
			if (sel && (!sel.rangeCount || !tb.contains(sel.anchorNode))) {
				const range = document.createRange();
				range.selectNodeContents(tb);
				range.collapse(false);
				sel.removeAllRanges();
				sel.addRange(range);
			}
		}
		let handled = false;
		try {
			const dt = new DataTransfer();
			dt.setData("text/plain", text);
			const ev = new ClipboardEvent("paste", {
				clipboardData: dt,
				bubbles: true,
				cancelable: true
			});
			tb.dispatchEvent(ev);
			handled = ev.defaultPrevented;
		} catch {
			handled = false;
		}
		if (!handled) try {
			document.execCommand("insertText", false, text);
		} catch {}
	}
	function renderSnippetPopup(items, anchorEl, titleLabel) {
		if (!document.body) return;
		if (!snippetPopup) {
			snippetPopup = h("div", {
				class: "mg-snippet-popup",
				hidden: true,
				role: "listbox",
				"aria-label": "Quick reply snippets"
			});
			document.body.append(snippetPopup);
		}
		snippetMatches = items;
		if (snippetActiveIdx >= items.length) snippetActiveIdx = 0;
		const head = h("div", { class: "mg-snippet-head" }, h("span", {}, titleLabel || "Quick Snippets"), h("button", {
			class: "mg-btn mg-btn-sm",
			type: "button",
			onClick: (e) => {
				e.preventDefault();
				e.stopPropagation();
				closeSnippetPopup();
				hooks.openDrawerToTab("tools", "snippets");
			}
		}, "+ Manage"));
		const rows = items.length ? items.map((sn, idx) => h("button", {
			type: "button",
			class: `mg-snippet-item${idx === snippetActiveIdx ? " mg-sn-active" : ""}`,
			onMouseDown: (e) => {
				e.preventDefault();
				const tb = snippetSlashCtx?.tb || getActiveComposerTextbox();
				const ctx = snippetSlashCtx;
				closeSnippetPopup();
				insertTextIntoComposer(tb, sn.text, ctx);
			}
		}, h("span", { class: "mg-snippet-trig" }, sn.trigger), h("span", { class: "mg-snippet-prev" }, sn.text.replace(/\s+/g, " ")))) : [h("small", { style: {
			padding: "8px 10px",
			color: "var(--mg-text-muted)"
		} }, "No snippets yet. Click + Manage to create shortcuts like !email or !gcash.")];
		snippetPopup.replaceChildren(head, ...rows);
		const ref = anchorEl || document.querySelector("[role=\"region\"][aria-label=\"Thread composer\"]");
		if (ref && isVisible(ref)) {
			const r = ref.getBoundingClientRect();
			const nativePop = snippetSlashCtx ? findNativeComposerPopup(snippetSlashCtx.tb) : null;
			const baseTop = nativePop ? Math.min(r.top, nativePop.getBoundingClientRect().top) : r.top;
			snippetPopup.style.left = `${Math.max(12, Math.min(window.innerWidth - 352, Math.round(r.left)))}px`;
			snippetPopup.style.bottom = `${Math.max(12, Math.round(window.innerHeight - baseTop + 8))}px`;
			snippetPopup.style.top = "auto";
		}
		snippetPopup.hidden = false;
	}
	function openSnippetPicker() {
		const tb = getActiveComposerTextbox();
		if (!tb) {
			toast("Open a conversation first to insert snippets");
			return;
		}
		if (snippetPopup && !snippetPopup.hidden && !snippetSlashCtx) {
			closeSnippetPopup();
			return;
		}
		hooks.closeFormatPopover();
		closeNativeComposerPopovers();
		snippetSlashCtx = null;
		snippetActiveIdx = 0;
		const composer = tb.closest("[role=\"region\"]") || tb;
		renderSnippetPopup(state.snippets, composer, "Quick Snippets (Alt+S)");
	}
	function checkComposerSlashTrigger(tb) {
		if (!tb || !state.snippets.length || !onMessages() || !state.settings.enabled) {
			closeSnippetPopup();
			return;
		}
		const sel = window.getSelection();
		if (!sel || !sel.isCollapsed || !sel.anchorNode || sel.anchorNode.nodeType !== 3 || !tb.contains(sel.anchorNode)) {
			closeSnippetPopup();
			return;
		}
		const match = (sel.anchorNode.nodeValue || "").slice(0, sel.anchorOffset).match(/(?:^|\s)(![a-zA-Z0-9_-]*)$/);
		if (!match) {
			closeSnippetPopup();
			return;
		}
		const query = match[1].toLowerCase();
		const nativeOpen = hasNativeComposerPopup(tb);
		const matched = state.snippets.filter((s) => s.trigger.startsWith(query));
		if (!matched.length) {
			closeSnippetPopup();
			return;
		}
		const prevQuery = snippetSlashCtx && snippetSlashCtx.textNode === sel.anchorNode ? (snippetSlashCtx.textNode.nodeValue || "").slice(snippetSlashCtx.startOffset, snippetSlashCtx.endOffset).toLowerCase() : "";
		snippetSlashCtx = {
			tb,
			textNode: sel.anchorNode,
			startOffset: sel.anchorOffset - match[1].length,
			endOffset: sel.anchorOffset
		};
		if (prevQuery !== query) snippetActiveIdx = 0;
		renderSnippetPopup(matched, tb.closest("[role=\"region\"]") || tb, nativeOpen ? "Snippets · Tab to insert" : "Snippets · Tab/Enter to insert");
	}
	function handleSnippetKeydown(e) {
		if (!snippetPopup || snippetPopup.hidden || !snippetMatches.length) return false;
		if (Boolean(snippetSlashCtx && hasNativeComposerPopup(snippetSlashCtx.tb)) && (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter")) return false;
		if (e.key === "ArrowDown") {
			e.preventDefault();
			e.stopPropagation();
			snippetActiveIdx = (snippetActiveIdx + 1) % snippetMatches.length;
			renderSnippetPopup(snippetMatches, snippetSlashCtx?.tb?.closest?.("[role=\"region\"]") || null, snippetSlashCtx ? "Snippets · Tab/Enter to insert" : "Quick Snippets (Alt+S)");
			return true;
		}
		if (e.key === "ArrowUp") {
			e.preventDefault();
			e.stopPropagation();
			snippetActiveIdx = (snippetActiveIdx - 1 + snippetMatches.length) % snippetMatches.length;
			renderSnippetPopup(snippetMatches, snippetSlashCtx?.tb?.closest?.("[role=\"region\"]") || null, snippetSlashCtx ? "Snippets · Tab/Enter to insert" : "Quick Snippets (Alt+S)");
			return true;
		}
		if ((e.key === "Tab" || e.key === "Enter") && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey) {
			e.preventDefault();
			e.stopPropagation();
			const chosen = snippetMatches[snippetActiveIdx] || snippetMatches[0];
			const tb = snippetSlashCtx?.tb || getActiveComposerTextbox();
			const ctx = snippetSlashCtx;
			closeSnippetPopup();
			if (chosen) insertTextIntoComposer(tb, chosen.text, ctx);
			return true;
		}
		if (e.key === "Escape") {
			e.preventDefault();
			e.stopPropagation();
			closeSnippetPopup();
			return true;
		}
		return false;
	}
	function mountComposerSnippetButton() {
		if (!onMessages() || !state.settings.enabled) return;
		const composer = document.querySelector("[role=\"region\"][aria-label=\"Thread composer\"]") || getActiveComposerTextbox()?.closest("[role=\"region\"]");
		if (!composer) return;
		const tb = composer.querySelector("[role=\"textbox\"][contenteditable=\"true\"]");
		if (!tb) return;
		let pillCol = tb;
		while (pillCol.parentElement && pillCol.parentElement !== composer) {
			const p = pillCol.parentElement;
			if (Boolean(p.querySelector("[role=\"button\"][aria-label=\"Choose a GIF\"], [role=\"button\"][aria-label=\"Send a voice clip\"], [role=\"button\"][aria-label=\"Open more actions\"], [role=\"button\"][aria-label^=\"Attach\"]"))) break;
			pillCol = p;
		}
		if (!pillCol.parentElement) return;
		if (!snippetBtn) snippetBtn = h("button", {
			class: "mg-snippet-btn",
			type: "button",
			title: "Quick Reply Snippets (Alt+S or type !)",
			"aria-label": "Quick Reply Snippets",
			onMouseDown: (e) => {
				e.preventDefault();
			},
			onClick: (e) => {
				e.preventDefault();
				e.stopPropagation();
				openSnippetPicker();
			}
		}, svgIcon("bolt", 19));
		if (!fmtBtn) fmtBtn = h("button", {
			class: "mg-fmt-btn",
			type: "button",
			title: "Markdown & Text Fonts (Alt+F)",
			"aria-label": "Markdown and Text Fonts",
			onMouseDown: (e) => {
				e.preventDefault();
			},
			onClick: (e) => {
				e.preventDefault();
				e.stopPropagation();
				hooks.toggleFormatPopover("composer");
			}
		}, "Aa");
		fmtBtn.classList.toggle("mg-fmt-auto-on", Boolean(state.settings.autoFormatEnabled && (state.settings.autoFormatMd || state.settings.autoFormatFont)));
		fmtBtn.title = state.settings.autoFormatEnabled ? `Text Format · Auto-Format ON: ${getActiveAutoFormatSummary()} (Alt+F)` : "Markdown & Text Fonts (Alt+F)";
		const parent = pillCol.parentElement;
		if (snippetBtn.parentElement !== parent || snippetBtn.nextElementSibling !== fmtBtn) parent.insertBefore(snippetBtn, pillCol);
		if (fmtBtn.parentElement !== parent || fmtBtn.nextElementSibling !== pillCol) parent.insertBefore(fmtBtn, pillCol);
		const nativeLeft = parent.querySelector("[role=\"button\"][aria-label=\"Open more actions\"], [role=\"button\"][aria-label=\"Close more actions\"], [role=\"button\"][aria-label=\"Choose a GIF\"], [role=\"button\"][aria-label=\"Send a voice clip\"]");
		if (nativeLeft && isVisible(nativeLeft)) {
			const pr = parent.getBoundingClientRect();
			const nr = nativeLeft.getBoundingClientRect();
			const padBottom = parseFloat(getComputedStyle(parent).paddingBottom) || 0;
			const offset = Math.max(0, Math.round(pr.bottom - padBottom - nr.bottom));
			snippetBtn.style.marginBottom = `${offset}px`;
			fmtBtn.style.marginBottom = `${offset}px`;
		}
	}
	var fmtBar = null;
	var fmtPop = null;
	var fmtPopMode = "composer";
	var autoFormatSending = false;
	function isAutoFormatSending() {
		return autoFormatSending;
	}
	function closeFormatBar() {
		if (fmtBar) fmtBar.hidden = true;
	}
	function closeFormatPopover() {
		if (fmtPop) fmtPop.hidden = true;
	}
	function isFormatBarOpen() {
		return Boolean(fmtBar && !fmtBar.hidden);
	}
	function isFormatPopoverOpen() {
		return Boolean(fmtPop && !fmtPop.hidden);
	}
	function getComposerPlainText(tb) {
		if (!tb) return "";
		return (tb.innerText || "").replace(/\r\n/g, "\n").replace(/\n$/, "");
	}
	function dispatchLexicalPaste(tb, text) {
		let handled = false;
		try {
			const dt = new DataTransfer();
			dt.setData("text/plain", text);
			const ev = new ClipboardEvent("paste", {
				clipboardData: dt,
				bubbles: true,
				cancelable: true
			});
			tb.dispatchEvent(ev);
			handled = ev.defaultPrevented;
		} catch {
			handled = false;
		}
		if (!handled) try {
			document.execCommand("insertText", false, text);
		} catch {}
	}
	function formatSelectionInComposer(styleId) {
		const tb = getActiveComposerTextbox();
		if (!tb) return false;
		const sel = window.getSelection();
		if (!sel || sel.isCollapsed || !tb.contains(sel.anchorNode) || !tb.contains(sel.focusNode)) return false;
		const raw = sel.toString();
		if (!raw || !raw.trim()) return false;
		const formatted = applyFormatStyle(raw, styleId, false);
		if (formatted === raw) return true;
		tb.focus();
		dispatchLexicalPaste(tb, formatted);
		closeFormatBar();
		closeFormatPopover();
		return true;
	}
	async function replaceEntireComposer(tb, newText) {
		if (!tb) return;
		tb.focus();
		try {
			document.execCommand("selectAll", false);
		} catch {
			const sel = window.getSelection();
			if (sel) {
				const range = document.createRange();
				range.selectNodeContents(tb);
				sel.removeAllRanges();
				sel.addRange(range);
				document.dispatchEvent(new Event("selectionchange"));
			}
		}
		await sleep(24);
		dispatchLexicalPaste(tb, newText);
		await sleep(24);
	}
	async function formatEntireDraft(styleId = null) {
		const tb = getActiveComposerTextbox();
		if (!tb) {
			toast("Open a conversation first");
			return;
		}
		const raw = getComposerPlainText(tb);
		if (!raw.trim()) {
			toast("Type a message first to format it");
			return;
		}
		const formatted = styleId ? applyFormatStyle(raw, styleId, false) : applyCombinedAutoFormat(raw, false);
		if (formatted === raw) {
			toast("Message already matches this format");
			return;
		}
		await replaceEntireComposer(tb, formatted);
		closeFormatPopover();
	}
	function updateSelectionToolbar() {
		if (!onMessages() || !state.settings.enabled || !state.settings.showSelectionToolbar) {
			closeFormatBar();
			return;
		}
		const tb = getActiveComposerTextbox();
		if (!tb) {
			closeFormatBar();
			return;
		}
		const sel = window.getSelection();
		if (!sel || sel.isCollapsed || !sel.rangeCount || !tb.contains(sel.anchorNode) || !tb.contains(sel.focusNode)) {
			closeFormatBar();
			return;
		}
		const text = sel.toString();
		if (!text || !text.trim()) {
			closeFormatBar();
			return;
		}
		if (!fmtBar) {
			const mdBtns = MD_STYLES.map((st) => {
				return h("button", {
					type: "button",
					class: `mg-fmt-tbtn${st.id === "md_italic" ? " mg-fmt-italic" : st.id === "md_strike" ? " mg-fmt-strike" : st.id === "md_mono" || st.id === "md_code" ? " mg-fmt-code" : ""}`,
					title: `${st.label}: ${st.example}`,
					onMouseDown: (e) => {
						e.preventDefault();
						e.stopPropagation();
						formatSelectionInComposer(st.id);
					}
				}, st.short);
			});
			const fontDropBtn = h("button", {
				type: "button",
				class: "mg-fmt-tbtn",
				title: "Apply Unicode text font to highlighted text",
				onMouseDown: (e) => {
					e.preventDefault();
					e.stopPropagation();
					toggleFormatPopover("selection");
				}
			}, "Aa ▾");
			const clearBtn = h("button", {
				type: "button",
				class: "mg-fmt-tbtn",
				title: "Reset highlighted text to plain font",
				onMouseDown: (e) => {
					e.preventDefault();
					e.stopPropagation();
					formatSelectionInComposer("font_plain");
				}
			}, "Tx");
			fmtBar = h("div", {
				class: "mg-fmt-bar",
				hidden: true,
				role: "toolbar",
				"aria-label": "Text formatting"
			}, ...mdBtns, h("span", {
				class: "mg-fmt-div",
				"aria-hidden": "true"
			}), fontDropBtn, clearBtn);
			document.body.append(fmtBar);
		}
		const rect = sel.getRangeAt(0).getBoundingClientRect();
		const tbRect = tb.getBoundingClientRect();
		const anchorX = rect.width > 0 ? rect.left + rect.width / 2 : tbRect.left + tbRect.width / 2;
		const anchorY = rect.height > 0 ? rect.top : tbRect.top;
		fmtBar.style.left = `${Math.max(150, Math.min(window.innerWidth - 150, Math.round(anchorX)))}px`;
		fmtBar.style.top = `${Math.max(60, Math.round(anchorY - 44))}px`;
		fmtBar.hidden = false;
	}
	function renderFormatPopover() {
		if (!document.body) return;
		if (!fmtPop) {
			fmtPop = h("div", {
				class: "mg-fmt-pop",
				hidden: true,
				role: "dialog",
				"aria-label": "Messenger Text Formatting"
			});
			document.body.append(fmtPop);
		}
		const isSelectionMode = fmtPopMode === "selection";
		const hasSelection = (() => {
			const tb = getActiveComposerTextbox();
			const sel = window.getSelection();
			return Boolean(tb && sel && !sel.isCollapsed && tb.contains(sel.anchorNode) && tb.contains(sel.focusNode) && sel.toString().trim());
		})();
		const onPickMd = (mdId) => {
			if (isSelectionMode && hasSelection) {
				formatSelectionInComposer(mdId);
				return;
			}
			state.settings.autoFormatMd = state.settings.autoFormatMd === mdId ? "" : mdId;
			saveSettings();
			mountComposerSnippetButton();
			renderFormatPopover();
			hooks.refreshDrawer();
			toast(`Auto-Format: ${getActiveAutoFormatSummary()}`);
		};
		const onPickFont = (fontId) => {
			if (isSelectionMode && hasSelection) {
				formatSelectionInComposer(fontId);
				return;
			}
			state.settings.autoFormatFont = state.settings.autoFormatFont === fontId ? "" : fontId;
			saveSettings();
			mountComposerSnippetButton();
			renderFormatPopover();
			hooks.refreshDrawer();
			toast(`Auto-Format: ${getActiveAutoFormatSummary()}`);
		};
		const mdGrid = h("div", { class: "mg-fmt-grid" }, MD_STYLES.map((st) => h("button", {
			type: "button",
			class: `mg-fmt-chip${!isSelectionMode && state.settings.autoFormatMd === st.id ? " mg-fc-on" : ""}`,
			onMouseDown: (e) => {
				e.preventDefault();
				onPickMd(st.id);
			}
		}, h("span", { class: st.cls }, st.label), h("small", {}, st.example))));
		const fontGrid = h("div", { class: "mg-fmt-grid" }, UNICODE_FONT_DEFS.map((f) => h("button", {
			type: "button",
			class: `mg-fmt-chip${!isSelectionMode && state.settings.autoFormatFont === f.id ? " mg-fc-on" : ""}`,
			onMouseDown: (e) => {
				e.preventDefault();
				onPickFont(f.id);
			}
		}, h("span", {}, applyUnicodeFont(f.label, f.id)))));
		const autoToggle = makeToggleRow("Auto-Format on Send", state.settings.autoFormatEnabled ? `Active: ${getActiveAutoFormatSummary()}` : "Pick 1 Markdown + 1 Font below (click again to clear)", state.settings.autoFormatEnabled, (v) => {
			state.settings.autoFormatEnabled = v;
			saveSettings();
			mountComposerSnippetButton();
			renderFormatPopover();
			hooks.refreshDrawer();
			toast(v ? `Auto-Format ON (${getActiveAutoFormatSummary()})` : "Auto-Format OFF");
		});
		const nodes = [h("div", { class: "mg-note-head" }, h("div", { class: "mg-note-title" }, h("span", {}, isSelectionMode ? "Apply Font to Highlighted Text" : "Markdown & Text Fonts")), h("button", {
			class: "mg-mini-btn",
			type: "button",
			title: "Close (Esc)",
			onClick: closeFormatPopover
		}, svgIcon("close", 15)))];
		if (!isSelectionMode) nodes.push(autoToggle, h("div", { class: "mg-btn-row" }, h("button", {
			class: "mg-btn mg-btn-primary",
			type: "button",
			onMouseDown: (e) => {
				e.preventDefault();
			},
			onClick: () => {
				if (!state.settings.autoFormatMd && !state.settings.autoFormatFont) {
					toast("Select a Markdown style or Font first");
					return;
				}
				if (hasSelection) {
					const tb = getActiveComposerTextbox();
					const sel = window.getSelection();
					if (tb && sel) {
						const formatted = applyCombinedAutoFormat(sel.toString(), false);
						tb.focus();
						dispatchLexicalPaste(tb, formatted);
						closeFormatBar();
						closeFormatPopover();
					}
				} else formatEntireDraft(null);
			}
		}, hasSelection ? "Format Selection" : "Format Draft Now"), h("button", {
			class: "mg-btn",
			type: "button",
			onMouseDown: (e) => {
				e.preventDefault();
			},
			onClick: () => {
				if (hasSelection) formatSelectionInComposer("font_plain");
				else formatEntireDraft("font_plain");
			}
		}, "Clear Font")), h("p", { class: "mg-section-title" }, "Messenger Markdown (Pick up to 1 · Web / Desktop)"), mdGrid);
		nodes.push(h("p", { class: "mg-section-title" }, "Unicode Text Fonts (Pick up to 1 · Web + Mobile)"), fontGrid);
		if (isSelectionMode) nodes.push(h("button", {
			class: "mg-btn",
			type: "button",
			onMouseDown: (e) => {
				e.preventDefault();
				formatSelectionInComposer("font_plain");
			}
		}, "Reset Highlighted Text to Plain"));
		const wasHidden = fmtPop.hidden;
		const prevScroll = fmtPop.scrollTop;
		fmtPop.replaceChildren(...nodes);
		fmtPop.scrollTop = prevScroll;
		if (wasHidden) {
			const composer = document.querySelector("[role=\"region\"][aria-label=\"Thread composer\"]") || getActiveComposerTextbox()?.closest("[role=\"region\"]");
			const fmtBtn = getFormatButton();
			const ref = fmtBtn && isVisible(fmtBtn) ? fmtBtn : composer;
			if (ref && isVisible(ref)) {
				const r = ref.getBoundingClientRect();
				fmtPop.style.left = `${Math.max(12, Math.min(window.innerWidth - 356, Math.round(r.left - 80)))}px`;
				fmtPop.style.bottom = `${Math.max(12, Math.round(window.innerHeight - r.top + 10))}px`;
				fmtPop.style.top = "auto";
			}
			fmtPop.hidden = false;
		}
	}
	function toggleFormatPopover(mode = "composer") {
		if (fmtPop && !fmtPop.hidden && fmtPopMode === mode) {
			closeFormatPopover();
			return;
		}
		closeSnippetPopup();
		closeNativeComposerPopovers();
		fmtPopMode = mode;
		renderFormatPopover();
	}
	async function replaceComposerAfterPrefix(tb, prefixLen, formattedBody) {
		const walker = document.createTreeWalker(tb, NodeFilter.SHOW_TEXT);
		const textNodes = [];
		let n;
		while (n = walker.nextNode()) textNodes.push(n);
		if (!textNodes.length) return false;
		let acc = 0;
		let startNode = null;
		let startOffset = 0;
		for (const tn of textNodes) {
			const len = (tn.nodeValue || "").length;
			if (acc + len >= prefixLen) {
				startNode = tn;
				startOffset = prefixLen - acc;
				break;
			}
			acc += len;
		}
		if (!startNode) return false;
		const endNode = textNodes[textNodes.length - 1];
		const endOffset = (endNode.nodeValue || "").length;
		tb.focus();
		const sel = window.getSelection();
		if (!sel) return false;
		const range = document.createRange();
		range.setStart(startNode, startOffset);
		range.setEnd(endNode, endOffset);
		if (range.collapsed) return false;
		sel.removeAllRanges();
		sel.addRange(range);
		document.dispatchEvent(new Event("selectionchange"));
		await sleep(24);
		dispatchLexicalPaste(tb, formattedBody);
		await sleep(24);
		return true;
	}
	async function triggerAutoFormatAndSend(tb, sendBtn = null) {
		const raw = getComposerPlainText(tb);
		if (!raw.trim() || isBareSlashCommand(raw)) return false;
		const slashSplit = splitLeadingSlashCommand(raw);
		const formatted = applyCombinedAutoFormat(raw, true);
		if (formatted === raw) return false;
		autoFormatSending = true;
		try {
			if (slashSplit) {
				const formattedBody = formatted.slice(slashSplit.prefix.length);
				await replaceComposerAfterPrefix(tb, slashSplit.prefix.length, formattedBody);
			} else await replaceEntireComposer(tb, formatted);
			await sleep(35);
			const composer = tb.closest("[role=\"region\"]") || document.querySelector("[role=\"region\"][aria-label=\"Thread composer\"]");
			const nativeSend = sendBtn || composer?.querySelector("[role=\"button\"][aria-label*=\"send\" i]:not([aria-label*=\"voice\" i]):not([aria-label*=\"like\" i])");
			if (nativeSend && isVisible(nativeSend)) nativeSend.click();
			else tb.dispatchEvent(new KeyboardEvent("keydown", {
				key: "Enter",
				code: "Enter",
				keyCode: 13,
				which: 13,
				bubbles: true,
				cancelable: true
			}));
		} finally {
			setTimeout(() => {
				autoFormatSending = false;
			}, 120);
		}
		return true;
	}
	function initFormatterListeners() {
		let selBarTimer = 0;
		const scheduleSelectionToolbar = () => {
			window.clearTimeout(selBarTimer);
			selBarTimer = window.setTimeout(updateSelectionToolbar, 40);
		};
		document.addEventListener("selectionchange", scheduleSelectionToolbar);
		document.addEventListener("mouseup", scheduleSelectionToolbar, true);
		document.addEventListener("keyup", scheduleSelectionToolbar, true);
		document.addEventListener("click", (e) => {
			if (!onMessages() || !state.settings.enabled || !state.settings.autoFormatEnabled || autoFormatSending) return;
			const sendBtn = e.target?.closest("[role=\"region\"][aria-label=\"Thread composer\"] [role=\"button\"][aria-label*=\"send\" i]");
			if (!sendBtn) return;
			const lbl = (sendBtn.getAttribute("aria-label") || "").toLowerCase();
			if (lbl.includes("voice") || lbl.includes("like")) return;
			const tb = getActiveComposerTextbox();
			if (!tb || hasNativeComposerPopup(tb)) return;
			const raw = getComposerPlainText(tb);
			if (!raw.trim() || isBareSlashCommand(raw) || applyCombinedAutoFormat(raw, true) === raw) return;
			e.preventDefault();
			e.stopPropagation();
			triggerAutoFormatAndSend(tb, sendBtn);
		}, true);
		let slashCheckTimer = 0;
		const scheduleSlashCheck = (tb) => {
			window.clearTimeout(slashCheckTimer);
			slashCheckTimer = window.setTimeout(() => {
				checkComposerSlashTrigger(tb || getActiveComposerTextbox());
			}, 0);
		};
		document.addEventListener("input", (e) => {
			const tb = e.target?.closest("[role=\"textbox\"][contenteditable=\"true\"]");
			if (tb && tb.closest("[role=\"main\"]")) {
				checkComposerSlashTrigger(tb);
				closeFormatBar();
			}
		}, true);
		document.addEventListener("beforeinput", (e) => {
			const tb = e.target?.closest("[role=\"textbox\"][contenteditable=\"true\"]");
			if (tb && tb.closest("[role=\"main\"]")) {
				scheduleSlashCheck(tb);
				closeFormatBar();
			}
		}, true);
		const SLASH_NAV_KEYS = new Set([
			"ArrowUp",
			"ArrowDown",
			"Tab",
			"Enter",
			"Escape",
			"Shift",
			"Control",
			"Alt",
			"Meta"
		]);
		document.addEventListener("keyup", (e) => {
			if (SLASH_NAV_KEYS.has(e.key)) return;
			const tb = e.target?.closest("[role=\"textbox\"][contenteditable=\"true\"]");
			if (tb && tb.closest("[role=\"main\"]")) scheduleSlashCheck(tb);
		}, true);
		document.addEventListener("selectionchange", () => {
			if (isSlashPopupActive()) scheduleSlashCheck(getActiveComposerTextbox());
		});
		document.addEventListener("pointerdown", (e) => {
			const target = e.target;
			const targetEl = e.target;
			const notePopover = getNotePopoverEl();
			const snippetPopup = getSnippetPopupEl();
			if (notePopover && !notePopover.hidden && !notePopover.contains(target) && !targetEl?.closest?.(".mg-chat-note-btn") && !targetEl?.closest?.(".mg-modal-backdrop")) closeNotePopover();
			if (snippetPopup && !snippetPopup.hidden && !snippetPopup.contains(target) && !targetEl?.closest?.(".mg-snippet-btn")) closeSnippetPopup();
			if (fmtPop && !fmtPop.hidden && !fmtPop.contains(target) && !targetEl?.closest?.(".mg-fmt-btn") && !targetEl?.closest?.(".mg-fmt-bar")) closeFormatPopover();
			if (fmtBar && !fmtBar.hidden && !fmtBar.contains(target) && !targetEl?.closest?.(".mg-fmt-pop")) setTimeout(updateSelectionToolbar, 60);
		}, true);
	}
	var lastEmptyExpandAt = 0;
	var lastPreExpandLeft = 0;
	var handledPopovers = new WeakMap();
	function initComposerPopoverFix() {
		document.addEventListener("beforeinput", (e) => {
			if (!onMessages() || !state.settings.enabled) return;
			const tb = e.target?.closest("[role=\"textbox\"][contenteditable=\"true\"]");
			if (!tb || !tb.closest("[role=\"main\"]")) return;
			if (!getComposerPlainText(tb).trim()) {
				lastEmptyExpandAt = Date.now();
				lastPreExpandLeft = tb.getBoundingClientRect().left;
			}
		}, true);
	}
	function findPopoverLayer(listbox) {
		let layer = listbox;
		let cur = listbox;
		const maxW = window.innerWidth * .85;
		const maxH = window.innerHeight * .85;
		while (cur && cur !== document.body && cur !== document.documentElement) {
			if (cur.id?.startsWith("mount_0_0") || cur.querySelector("[role=\"main\"]")) break;
			const cs = getComputedStyle(cur);
			if (cs.position === "fixed" || cs.position === "absolute" || cur.style.transform !== "" && cur.style.transform !== "none") {
				const r = cur.getBoundingClientRect();
				if (r.width > 0 && r.width < maxW && r.height > 0 && r.height < maxH) layer = cur;
			}
			cur = cur.parentElement;
		}
		return layer;
	}
	function getCaretLeft(tb) {
		const tbRect = tb.getBoundingClientRect();
		const sel = window.getSelection();
		if (sel && sel.rangeCount > 0 && tb.contains(sel.anchorNode)) {
			const r = sel.getRangeAt(0).getBoundingClientRect();
			if (r.width > 0 || r.height > 0) return Math.max(tbRect.left, r.left - 12);
		}
		return tbRect.left;
	}
	function isComposerTypeaheadListbox(el, tb) {
		if (el.classList.contains("mg-snippet-popup")) return false;
		const controlsId = tb.getAttribute("aria-controls");
		if (controlsId && (el.id === controlsId || el.closest(`#${CSS.escape(controlsId)}`))) return true;
		const tbRect = tb.getBoundingClientRect();
		const r = el.getBoundingClientRect();
		if (r.width === 0 || r.height === 0) return false;
		return r.bottom <= tbRect.bottom + 36 && r.top >= tbRect.top - 480 && r.left >= Math.min(tbRect.left, lastPreExpandLeft) - 160 && r.right <= tbRect.right + 280;
	}
	function tryFixNativeComposerPopover(addedNode) {
		if (!onMessages() || !state.settings.enabled) return;
		const listbox = addedNode.matches?.("[role=\"listbox\"]:not(.mg-snippet-popup)") ? addedNode : addedNode.querySelector("[role=\"listbox\"]:not(.mg-snippet-popup)") || addedNode.closest("[role=\"listbox\"]:not(.mg-snippet-popup)");
		if (!listbox) return;
		const tb = getActiveComposerTextbox();
		if (!tb || !isVisible(tb)) return;
		if (!isComposerTypeaheadListbox(listbox, tb)) return;
		const layer = findPopoverLayer(listbox);
		if (Date.now() - lastEmptyExpandAt > 750) {
			if (layer.style.translate) layer.style.translate = "";
			return;
		}
		if (handledPopovers.get(listbox) === lastEmptyExpandAt) return;
		handledPopovers.set(listbox, lastEmptyExpandAt);
		const prevOpacity = layer.style.opacity;
		const prevPointerEvents = layer.style.pointerEvents;
		layer.style.opacity = "0";
		layer.style.pointerEvents = "none";
		const startedAt = Date.now();
		let lastLeft = tb.getBoundingClientRect().left;
		let stableFrames = 0;
		const finishAlign = () => {
			if (!layer.isConnected || !tb.isConnected) return;
			layer.style.translate = "";
			window.dispatchEvent(new Event("resize"));
			requestAnimationFrame(() => {
				if (!layer.isConnected || !tb.isConnected) return;
				const layerRect = layer.getBoundingClientRect();
				if (layerRect.width > 0) {
					const targetLeft = Math.max(12, Math.min(getCaretLeft(tb), window.innerWidth - layerRect.width - 12));
					const deltaX = Math.round(targetLeft - layerRect.left);
					if (Math.abs(deltaX) > 12) layer.style.translate = `${deltaX}px 0px`;
				}
				layer.style.opacity = prevOpacity;
				layer.style.pointerEvents = prevPointerEvents;
			});
		};
		const waitForExpand = () => {
			if (!layer.isConnected || !tb.isConnected) return;
			const elapsed = Date.now() - startedAt;
			const curLeft = tb.getBoundingClientRect().left;
			if (Math.abs(curLeft - lastLeft) < .5) stableFrames++;
			else {
				stableFrames = 0;
				lastLeft = curLeft;
			}
			if (elapsed >= 160 && stableFrames >= 2 || elapsed >= 320) finishAlign();
			else requestAnimationFrame(waitForExpand);
		};
		requestAnimationFrame(waitForExpand);
	}
	var pendingMenuRowInfo = null;
	var pendingMenuTrigger = null;
	var pendingMenuTime = 0;
	function initContextMenuTracking() {
		document.addEventListener("pointerdown", (e) => {
			if (!onMessages() || !state.settings.enabled) return;
			const menuTrigger = e.target?.closest("[role=\"row\"] [aria-haspopup=\"menu\"], section[role=\"feed\"] article [aria-haspopup=\"menu\"]");
			if (!menuTrigger) return;
			const row = menuTrigger.closest("[role=\"row\"], article");
			const sidebar = row?.closest("[data-mg=\"sidebar\"]");
			if (!row || !sidebar) return;
			const scope = getCommunityScope(sidebar);
			if (scope !== "inbox" && !scope.startsWith("c:")) return;
			pendingMenuRowInfo = extractRowInfo(row, scope, scope.startsWith("c:") ? (sidebar.querySelector("header h1")?.textContent || "").trim() : "");
			pendingMenuTrigger = menuTrigger;
			pendingMenuTime = Date.now();
		}, true);
	}
	function dismissFacebookMenu(menuEl, trigger) {
		const escOpts = {
			key: "Escape",
			code: "Escape",
			keyCode: 27,
			which: 27,
			bubbles: true,
			cancelable: true
		};
		if (menuEl?.isConnected) {
			menuEl.dispatchEvent(new KeyboardEvent("keydown", escOpts));
			menuEl.dispatchEvent(new KeyboardEvent("keyup", escOpts));
		}
		requestAnimationFrame(() => {
			if (menuEl?.isConnected && trigger?.isConnected && trigger.getAttribute("aria-expanded") === "true") trigger.click();
			if (trigger?.isConnected) trigger.blur();
			requestAnimationFrame(() => {
				if (!menuEl?.isConnected) return;
				const evOpts = {
					bubbles: true,
					cancelable: true,
					clientX: 0,
					clientY: 0
				};
				document.body.dispatchEvent(new PointerEvent("pointerdown", evOpts));
				document.body.dispatchEvent(new MouseEvent("mousedown", evOpts));
				document.body.dispatchEvent(new MouseEvent("mouseup", evOpts));
				document.body.dispatchEvent(new MouseEvent("click", evOpts));
			});
		});
	}
	function tryEnhanceRowContextMenu(addedNode) {
		if (!pendingMenuRowInfo || Date.now() - pendingMenuTime > 2500) return;
		const menuEl = addedNode.matches?.("[role=\"menu\"]") ? addedNode : addedNode.querySelector?.("[role=\"menu\"]");
		if (!menuEl || menuEl.querySelector(".mg-menu-pin")) return;
		const info = pendingMenuRowInfo;
		const trigger = pendingMenuTrigger;
		pendingMenuRowInfo = null;
		pendingMenuTrigger = null;
		const isPinned = state.pins.some((p) => p.id === info.id && (p.scope || "inbox") === (info.scope || "inbox"));
		const items = [...menuEl.querySelectorAll("[role=\"menuitem\"]")];
		if (!items.length) return;
		let listParent = items[0].parentElement;
		if (items.length >= 2) while (listParent && listParent !== menuEl && !listParent.contains(items[1])) listParent = listParent.parentElement;
		if (!listParent) return;
		const btnPin = h("button", {
			class: "mg-menu-pin",
			type: "button",
			role: "menuitem",
			onClick: (e) => {
				e.preventDefault();
				e.stopPropagation();
				dismissFacebookMenu(menuEl, trigger);
				if (isPinned) setTimeout(() => togglePin(info), 60);
				else togglePin(info);
			}
		}, svgIcon(isPinned ? "pinFilled" : "pin", 18), h("span", {}, isPinned ? "Unpin chat" : "Pin chat to top"));
		const assignedCount = state.folders.filter((f) => f.chatIds.includes(info.id)).length;
		const btnFolders = h("button", {
			class: "mg-menu-pin",
			type: "button",
			role: "menuitem",
			onClick: (e) => {
				e.preventDefault();
				e.stopPropagation();
				dismissFacebookMenu(menuEl, trigger);
				setTimeout(() => openFolderAssignModal(info), 60);
			}
		}, svgIcon("folder", 18), h("span", {}, assignedCount ? `Folders (${assignedCount})…` : "Add to folder…"));
		const hasAlias = Boolean(state.aliases[info.id]?.alias);
		const btnAlias = h("button", {
			class: "mg-menu-pin",
			type: "button",
			role: "menuitem",
			onClick: (e) => {
				e.preventDefault();
				e.stopPropagation();
				dismissFacebookMenu(menuEl, trigger);
				setTimeout(() => openAliasModal(info), 60);
			}
		}, svgIcon("edit", 18), h("span", {}, hasAlias ? "Edit local alias…" : "Rename locally…"));
		const canFolder = (info.scope || "inbox") === "inbox" || (info.scope || "").startsWith("c:");
		const sep = h("div", {
			class: "mg-menu-sep",
			role: "separator"
		});
		listParent.insertBefore(sep, listParent.firstChild);
		listParent.insertBefore(btnAlias, sep);
		if (canFolder) listParent.insertBefore(btnFolders, btnAlias);
		listParent.insertBefore(btnPin, canFolder ? btnFolders : btnAlias);
	}
	var EDIT_WINDOW_MS = 9e5;
	var TOOLBAR_SEL = "[role=\"toolbar\"][aria-label=\"Message actions\"]";
	var nonEditableMsgs = new WeakSet();
	var actionRunning = false;
	var cachedSafeEventView;
	function getSafeEventView() {
		if (cachedSafeEventView !== void 0) return cachedSafeEventView;
		const candidates = [typeof _unsafeWindow !== "undefined" ? _unsafeWindow : null, document.defaultView];
		for (const w of candidates) {
			if (!w) continue;
			try {
				new MouseEvent("click", { view: w });
				cachedSafeEventView = w;
				return w;
			} catch {}
		}
		cachedSafeEventView = null;
		return null;
	}
	function realClick(el) {
		if (!el || !el.isConnected) return;
		const r = el.getBoundingClientRect();
		const cx = r.left + r.width / 2;
		const cy = r.top + r.height / 2;
		const init = {
			bubbles: true,
			cancelable: true,
			composed: true,
			clientX: cx,
			clientY: cy,
			screenX: cx,
			screenY: cy
		};
		const safeView = getSafeEventView();
		if (safeView) init.view = safeView;
		const fire = (Ctor, type, extra = {}) => {
			try {
				el.dispatchEvent(new Ctor(type, {
					...init,
					...extra
				}));
			} catch {}
		};
		fire(PointerEvent, "pointerover");
		fire(PointerEvent, "pointerenter");
		fire(MouseEvent, "mouseover");
		fire(MouseEvent, "mouseenter");
		fire(PointerEvent, "pointerdown", {
			button: 0,
			buttons: 1
		});
		fire(MouseEvent, "mousedown", {
			button: 0,
			buttons: 1
		});
		fire(PointerEvent, "pointerup", {
			button: 0,
			buttons: 0
		});
		fire(MouseEvent, "mouseup", {
			button: 0,
			buttons: 0
		});
		try {
			el.click();
		} catch {
			fire(MouseEvent, "click", {
				button: 0,
				detail: 1
			});
		}
	}
	function triggerReactPress(el) {
		if (!el || !el.isConnected) return false;
		const rawEl = el.wrappedJSObject || el;
		const makeFakeEv = (type) => ({
			type,
			target: rawEl,
			currentTarget: rawEl,
			bubbles: true,
			cancelable: true,
			defaultPrevented: false,
			isTrusted: true,
			button: 0,
			detail: 1,
			timeStamp: Date.now(),
			preventDefault() {
				this.defaultPrevented = true;
			},
			stopPropagation() {},
			persist() {},
			isDefaultPrevented() {
				return this.defaultPrevented;
			},
			isPropagationStopped() {
				return false;
			},
			nativeEvent: new MouseEvent("click", {
				bubbles: true,
				cancelable: true,
				composed: true
			})
		});
		const tryProps = (props) => {
			if (!props || typeof props !== "object") return false;
			const p = props;
			if (p.disabled || p["aria-disabled"] === true || p["aria-disabled"] === "true") return false;
			if (typeof p.onPress === "function") try {
				p.onPress(makeFakeEv("press"));
				return true;
			} catch {}
			if (typeof p.onClick === "function") try {
				p.onClick(makeFakeEv("click"));
				return true;
			} catch {}
			return false;
		};
		try {
			const keys = Object.keys(rawEl);
			const propsKey = keys.find((k) => k.startsWith("__reactProps$"));
			if (propsKey && tryProps(rawEl[propsKey])) return true;
			const fiberKey = keys.find((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$"));
			let fiber = fiberKey ? rawEl[fiberKey] : null;
			let hops = 0;
			while (fiber && hops < 14) {
				if (tryProps(fiber.memoizedProps)) return true;
				fiber = fiber.return || null;
				hops++;
			}
		} catch {}
		return false;
	}
	function findMoreButton(toolbar) {
		const buttons = [...toolbar.querySelectorAll("[role=\"button\"]")].filter((b) => !b.closest("[data-mg-msg-actions=\"1\"]"));
		const byLabel = buttons.find((b) => {
			const lbl = (b.getAttribute("aria-label") || "").trim().toLowerCase();
			return lbl === "more" || lbl.startsWith("more ");
		});
		if (byLabel) return byLabel;
		return buttons.find((b) => {
			if (b.getAttribute("aria-haspopup") !== "menu") return false;
			const lbl = (b.getAttribute("aria-label") || "").trim().toLowerCase();
			if (/(react|emoji|reply|forward|share|like|love)/i.test(lbl)) return false;
			return true;
		}) || null;
	}
	function isMessageTombstone(el) {
		if (!el) return false;
		const lbl = (el.getAttribute("aria-label") || "").toLowerCase();
		if (lbl.endsWith(": deleted message") || lbl.endsWith(": unsent message")) return true;
		const txt = (el.textContent || "").trim().toLowerCase();
		return txt === "you deleted a message" || txt === "you unsent a message" || txt.endsWith(" unsent a message");
	}
	function isMessageMine(msgEl, moreBtn, toolbar) {
		const moreLbl = (moreBtn?.getAttribute("aria-label") || "").toLowerCase();
		if (moreLbl.includes("your message")) return true;
		if (moreLbl.includes("'s message") || moreLbl.includes("’s message")) return false;
		const msgLbl = msgEl?.getAttribute("aria-label") || "";
		if (/,\s*You:/i.test(msgLbl) || /^You sent\b/i.test(msgLbl)) return true;
		if (msgEl) {
			const log = msgEl.closest("[role=\"log\"]");
			const tbRect = toolbar.getBoundingClientRect();
			const bubble = msgEl.querySelector("[dir=\"auto\"]");
			if (bubble && tbRect.width > 0) {
				const bRect = bubble.getBoundingClientRect();
				if (bRect.width > 0) return tbRect.right <= bRect.left + 20;
			}
			if (log) {
				const lr = log.getBoundingClientRect();
				const mr = msgEl.getBoundingClientRect();
				return mr.left + mr.width / 2 > lr.left + lr.width / 2;
			}
		}
		return false;
	}
	function findMessageContainerFromToolbar(toolbar) {
		const direct = toolbar.closest("[aria-roledescription=\"message\"]");
		if (direct) return direct;
		const article = toolbar.closest("[role=\"article\"]");
		if (article) return article.querySelector("[aria-roledescription=\"message\"]") || article;
		const row = toolbar.closest("[role=\"row\"]");
		if (row) return row.querySelector("[aria-roledescription=\"message\"]") || row;
		return toolbar.parentElement;
	}
	function isHiddenOrFloatingMeta(el) {
		const role = el.getAttribute("role");
		if (role === "tooltip" || role === "status" || role === "toolbar" || role === "button") return true;
		const tag = el.tagName.toLowerCase();
		if (tag === "time" || tag === "abbr") return true;
		const cs = getComputedStyle(el);
		if (cs.display === "none" || cs.visibility === "hidden" || cs.position === "fixed" || cs.position === "absolute" || cs.clip === "rect(0px, 0px, 0px, 0px)" || cs.clipPath === "inset(50%)") return true;
		if (cs.display !== "contents") {
			const r = el.getBoundingClientRect();
			if (r.width <= 1 || r.height <= 1) return true;
		}
		return false;
	}
	function walkTextWithBreaks(node) {
		if (node.nodeType === 3) return node.nodeValue || "";
		if (node.nodeType !== 1) return "";
		const el = node;
		const tag = el.tagName.toLowerCase();
		if (tag === "br") return "\n";
		if (tag === "img") return el.getAttribute("alt") || "";
		if (el.getAttribute("aria-hidden") === "true" && !el.querySelector("img[alt]")) return "";
		if (isHiddenOrFloatingMeta(el)) return "";
		let out = "";
		for (const child of el.childNodes) out += walkTextWithBreaks(child);
		return out;
	}
	var META_LABEL_RE = /^(edited|unsent|sent(?:\s+.+)?|seen(?:\s+by\s+.+)?|delivered|sending|you replied to.+|.+ replied to.+|giphy|\d{1,2}:\d{2}\s*(?:am|pm)?|(?:sun|mon|tue|wed|thu|fri|sat|yesterday)\s+\d{1,2}:\d{2}\s*(?:am|pm)?)$/i;
	function extractMessageText(msgEl) {
		if (!msgEl || isMessageTombstone(msgEl)) return "";
		const candidates = [...msgEl.querySelectorAll("[dir=\"auto\"]")];
		const parts = [];
		for (const el of candidates) {
			if (!isVisible(el)) continue;
			if (el.closest("[role=\"toolbar\"], .mg-msg-actions, [role=\"button\"], [role=\"heading\"], [role=\"tooltip\"], [role=\"status\"], h1, h2, h3, h4, h5, h6, abbr, a[href]")) continue;
			if (el.querySelector("[dir=\"auto\"]")) continue;
			const text = walkTextWithBreaks(el).replace(/\r\n/g, "\n").trim();
			if (!text) continue;
			if (META_LABEL_RE.test(text)) continue;
			parts.push(text);
		}
		return parts.join("\n").trim();
	}
	function parseTimestampMs(val) {
		const minMs = 15e11;
		const maxMs = Date.now() + 3e5;
		if (typeof val === "number" && Number.isFinite(val)) {
			if (val > minMs && val < maxMs) return val;
			if (val > 15e8 && val < maxMs / 1e3) return val * 1e3;
			return null;
		}
		if (typeof val === "bigint") {
			const n = Number(val);
			if (n > minMs && n < maxMs) return n;
			if (n > 15e8 && n < maxMs / 1e3) return n * 1e3;
			return null;
		}
		if (typeof val === "string" && /^\d{10,13}$/.test(val)) return parseTimestampMs(Number(val));
		if (Array.isArray(val) && val.length === 2 && typeof val[0] === "number" && typeof val[1] === "number") {
			const ms = val[0] * 4294967296 + (val[1] >>> 0);
			if (ms > minMs && ms < maxMs) return ms;
		}
		if (val && typeof val === "object") {
			const o = val;
			if (typeof o.high === "number" && typeof o.low === "number") {
				const ms = o.high * 4294967296 + (o.low >>> 0);
				if (ms > minMs && ms < maxMs) return ms;
			}
		}
		return null;
	}
	function inspectFiberEditability(el) {
		if (!el) return null;
		try {
			const rawEl = el.wrappedJSObject || el;
			const fiberKey = Object.keys(rawEl).find((k) => k.startsWith("__reactFiber$") || k.startsWith("__reactInternalInstance$"));
			let fiber = fiberKey ? rawEl[fiberKey] : null;
			let foundTs = null;
			const inspectObj = (obj, depth) => {
				if (!obj || typeof obj !== "object" || depth > 2) return null;
				const rec = obj;
				for (const k of [
					"canEdit",
					"isEditable",
					"isMessageEditable",
					"showEdit",
					"allowEdit"
				]) if (typeof rec[k] === "boolean") return rec[k];
				if (foundTs === null) {
					for (const k of [
						"timestampMs",
						"sendTimestampMs",
						"timestamp",
						"primarySortKey",
						"creationTime",
						"sentTimestamp"
					]) if (rec[k] !== void 0) {
						const parsed = parseTimestampMs(rec[k]);
						if (parsed !== null) {
							foundTs = parsed;
							break;
						}
					}
				}
				if (depth < 2) {
					for (const nestedKey of [
						"message",
						"msg",
						"item",
						"row",
						"popoverProps",
						"entry"
					]) if (rec[nestedKey] && typeof rec[nestedKey] === "object") {
						const res = inspectObj(rec[nestedKey], depth + 1);
						if (res !== null) return res;
					}
				}
				return null;
			};
			let hops = 0;
			while (fiber && hops < 24) {
				const res = inspectObj(fiber.memoizedProps, 0);
				if (res !== null) return res;
				if (foundTs !== null) return Date.now() - foundTs < EDIT_WINDOW_MS;
				fiber = fiber.return || null;
				hops++;
			}
		} catch {}
		return null;
	}
	function findLogListItem(msgEl) {
		const log = msgEl.closest("[role=\"log\"]");
		let cur = msgEl;
		while (cur.parentElement && cur.parentElement !== log) {
			const parent = cur.parentElement;
			if (parent.children.length >= 2 && parent.querySelectorAll("[aria-roledescription=\"message\"]").length >= 2) return cur;
			cur = parent;
		}
		return cur;
	}
	var WEEKDAYS = [
		"sun",
		"mon",
		"tue",
		"wed",
		"thu",
		"fri",
		"sat"
	];
	function isDividerLabelOld(label) {
		const clean = label.trim();
		if (!clean || clean.length > 48) return null;
		if (/\b(yesterday|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|20\d\d)\b/i.test(clean)) return true;
		const wdMatch = clean.match(/^(sun|mon|tue|wed|thu|fri|sat)\b/i);
		if (wdMatch) {
			const todayWd = WEEKDAYS[new Date().getDay()];
			if (wdMatch[1].toLowerCase() !== todayWd) return true;
		}
		const tm = clean.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?$/i);
		if (tm) {
			let hr = Number(tm[1]);
			const min = Number(tm[2]);
			const mer = (tm[3] || "").toUpperCase();
			if (mer === "PM" && hr < 12) hr += 12;
			if (mer === "AM" && hr === 12) hr = 0;
			const d = new Date();
			d.setHours(hr, min, 0, 0);
			if (Date.now() - d.getTime() > 15e5) return true;
			return false;
		}
		return null;
	}
	function checkDomTimestampTooOld(msgEl) {
		const itemWrap = findLogListItem(msgEl);
		const checkRel = (text) => {
			const m = text.match(/\bSent\s+(\d+)\s*([mhdwy])\s+ago\b/i);
			if (!m) return null;
			const num = Number(m[1]);
			if (m[2].toLowerCase() !== "m") return true;
			return num >= 15;
		};
		const selfRel = checkRel(itemWrap.textContent || "");
		if (selfRel !== null) return selfRel;
		const nextSib = itemWrap.nextElementSibling;
		if (nextSib && !nextSib.querySelector("[aria-roledescription=\"message\"]")) {
			const nextRel = checkRel(nextSib.textContent || "");
			if (nextRel !== null) return nextRel;
		}
		let prev = itemWrap.previousElementSibling;
		let steps = 0;
		while (prev && steps < 40) {
			if (!prev.querySelector("[aria-roledescription=\"message\"]")) {
				const verdict = isDividerLabelOld(prev.textContent || "");
				if (verdict !== null) return verdict;
			}
			prev = prev.previousElementSibling;
			steps++;
		}
		return false;
	}
	function isMessageLikelyEditable(msgEl, moreBtn, isMine, hasText) {
		if (!msgEl || !isMine || !hasText || isMessageTombstone(msgEl)) return false;
		if (nonEditableMsgs.has(msgEl)) return false;
		const fromMore = inspectFiberEditability(moreBtn);
		if (fromMore !== null) return fromMore;
		const fromMsg = inspectFiberEditability(msgEl);
		if (fromMsg !== null) return fromMsg;
		if (checkDomTimestampTooOld(msgEl)) return false;
		return true;
	}
	async function copyTextToClipboard(text) {
		try {
			await navigator.clipboard.writeText(text);
			return true;
		} catch {
			try {
				const ta = document.createElement("textarea");
				ta.value = text;
				ta.style.position = "fixed";
				ta.style.opacity = "0";
				document.body.append(ta);
				ta.select();
				const ok = document.execCommand("copy");
				ta.remove();
				return ok;
			} catch {
				return false;
			}
		}
	}
	function matchMenuItem(item, action) {
		const al = (item.getAttribute("aria-label") || "").trim().toLowerCase();
		const tx = (item.textContent || "").trim().toLowerCase();
		switch (action) {
			case "reply": return al === "reply" || tx === "reply" || al.startsWith("reply ");
			case "edit": return al === "edit message" || tx === "edit" || al.startsWith("edit ");
			case "unsend": return al === "unsend message" || tx === "unsend" || al === "remove message" || tx === "remove" || al.startsWith("unsend ") || al.startsWith("remove ");
			case "forward": return al === "forward message" || tx === "forward" || al.startsWith("forward ");
			case "pin": return al === "pin message" || tx === "pin" || al === "unpin message" || tx === "unpin" || al.startsWith("pin ") || al.startsWith("unpin ");
		}
	}
	function dismissStealthMenu(menuEl, moreBtn) {
		if (menuEl?.isConnected) {
			const esc = {
				key: "Escape",
				code: "Escape",
				keyCode: 27,
				which: 27,
				bubbles: true,
				cancelable: true
			};
			menuEl.dispatchEvent(new KeyboardEvent("keydown", esc));
			menuEl.dispatchEvent(new KeyboardEvent("keyup", esc));
		}
		if (moreBtn?.isConnected && moreBtn.getAttribute("aria-expanded") === "true") realClick(moreBtn);
	}
	async function runNativeMenuAction(action, moreBtn, msgEl, triggerBtn) {
		if (actionRunning || !moreBtn.isConnected) return;
		actionRunning = true;
		document.documentElement.classList.add("mg-msg-menu-stealth");
		const safetyTimer = window.setTimeout(() => {
			document.documentElement.classList.remove("mg-msg-menu-stealth");
		}, 1500);
		try {
			realClick(moreBtn);
			const findMenu = () => {
				return [...document.querySelectorAll("[role=\"menu\"]")].find((m) => isVisible(m) && m.querySelector("[role=\"menuitem\"]") !== null) || null;
			};
			let menuEl = await waitForDom(findMenu, 500, 20);
			if (!menuEl) {
				triggerReactPress(moreBtn);
				menuEl = await waitForDom(findMenu, 600, 25);
			}
			if (!menuEl) {
				toast("Could not open message actions menu");
				return;
			}
			const target = [...menuEl.querySelectorAll("[role=\"menuitem\"]")].find((it) => matchMenuItem(it, action)) || null;
			if (!target) {
				dismissStealthMenu(menuEl, moreBtn);
				await sleep(40);
				if (action === "edit") {
					if (msgEl) nonEditableMsgs.add(msgEl);
					triggerBtn.remove();
					toast("Edit is no longer available for this message");
				} else toast(`${{
					reply: "Reply",
					edit: "Edit",
					unsend: "Unsend / Remove",
					forward: "Forward",
					pin: "Pin"
				}[action]} is not available for this message`);
				return;
			}
			realClick(target);
			await sleep(45);
			if (menuEl.isConnected && isVisible(menuEl)) triggerReactPress(target);
		} finally {
			window.clearTimeout(safetyTimer);
			document.documentElement.classList.remove("mg-msg-menu-stealth");
			actionRunning = false;
		}
	}
	function makeActionBtn(iconName, title, extraClass, onClick) {
		const btn = h("button", {
			type: "button",
			class: `mg-ma-btn${extraClass ? " " + extraClass : ""}`,
			title,
			"aria-label": title,
			onClick: (e) => {
				e.preventDefault();
				e.stopPropagation();
				btn.blur();
				onClick(btn);
			}
		}, svgIcon(iconName, 15));
		return btn;
	}
	function clearToolbarActions(toolbar) {
		toolbar.querySelectorAll("[data-mg-msg-actions=\"1\"]").forEach((el) => el.remove());
		toolbar.querySelectorAll("[data-mg-more-wrap=\"1\"]").forEach((el) => {
			delete el.dataset.mgMoreWrap;
		});
	}
	function hasNativeForwardButton(toolbar, msgEl) {
		return [...(toolbar.closest("[role=\"article\"], [role=\"row\"]") || msgEl || toolbar).querySelectorAll("[role=\"button\"]")].filter((b) => !b.closest("[data-mg-msg-actions=\"1\"]")).some((b) => {
			const lbl = (b.getAttribute("aria-label") || "").trim().toLowerCase();
			return /\b(forward|share)\b/.test(lbl);
		});
	}
	function hasNativeReplyButton(toolbar) {
		return [...toolbar.querySelectorAll("[role=\"button\"], button")].filter((b) => !b.closest("[data-mg-msg-actions=\"1\"]")).some((b) => /\breply\b/i.test((b.getAttribute("aria-label") || "").trim()));
	}
	function enhanceToolbar(toolbar) {
		const s = state.settings;
		if (!s.enabled || !s.msgQuickActions || !onMessages()) {
			clearToolbarActions(toolbar);
			return;
		}
		const moreBtn = findMoreButton(toolbar);
		if (!moreBtn || !moreBtn.isConnected || !isVisible(toolbar)) {
			clearToolbarActions(toolbar);
			return;
		}
		let moreWrap = moreBtn;
		while (moreWrap.parentElement && moreWrap.parentElement !== toolbar) {
			const p = moreWrap.parentElement;
			const btns = p.querySelectorAll("[role=\"button\"], button, a[href]");
			const svgs = p.querySelectorAll("svg");
			if (btns.length === 1 && btns[0] === moreBtn && svgs.length <= 1) moreWrap = p;
			else break;
		}
		const msgEl = findMessageContainerFromToolbar(toolbar);
		const isMine = isMessageMine(msgEl, moreBtn, toolbar);
		const tombstone = isMessageTombstone(msgEl);
		const msgText = extractMessageText(msgEl);
		const hasText = msgText.length > 0;
		const canEdit = isMessageLikelyEditable(msgEl, moreBtn, isMine, hasText);
		const showReply = !tombstone && !hasNativeReplyButton(toolbar);
		const showForward = s.msgActionForward && !tombstone && !hasNativeForwardButton(toolbar, msgEl);
		const detectedGif = !tombstone ? detectMessageGif(msgEl) : null;
		const isGifStarred = Boolean(detectedGif && findFavoriteGifByUrl(detectedGif.url));
		const existing = toolbar.querySelector("[data-mg-msg-actions=\"1\"]");
		const sig = [
			showReply ? "r" : "",
			detectedGif ? isGifStarred ? "G" : "g" : "",
			s.msgActionCopy && hasText ? "c" : "",
			s.msgActionEdit && canEdit ? "e" : "",
			s.msgActionPin && !tombstone ? "p" : "",
			showForward ? "f" : "",
			s.msgActionUnsend ? "u" : "",
			s.msgHideMoreBtn ? "h" : "",
			isMine ? "M" : "O"
		].join("|");
		toolbar.querySelectorAll("[data-mg-more-wrap=\"1\"]").forEach((el) => {
			if (el !== moreWrap) delete el.dataset.mgMoreWrap;
		});
		if (existing && existing.dataset.mgMaSig === sig && existing.parentElement === moreWrap.parentElement) {
			const hasPromoted = Boolean(showReply || s.msgActionEdit && canEdit || s.msgActionPin && !tombstone || showForward || s.msgActionUnsend);
			if (s.msgHideMoreBtn && hasPromoted) moreWrap.dataset.mgMoreWrap = "1";
			else delete moreWrap.dataset.mgMoreWrap;
			return;
		}
		const btns = [];
		let promotedNativeCount = 0;
		if (showReply) {
			promotedNativeCount++;
			btns.push(makeActionBtn("reply", "Reply to message", "", (btn) => {
				runNativeMenuAction("reply", moreBtn, msgEl, btn);
			}));
		}
		if (detectedGif) btns.push(makeActionBtn(isGifStarred ? "starFilled" : "star", isGifStarred ? "Remove GIF from Favorites" : "Save GIF to Favorites", isGifStarred ? "mg-ma-starred" : "", () => {
			toggleFavoriteGif(detectedGif, () => enhanceToolbar(toolbar));
		}));
		if (s.msgActionCopy && hasText) btns.push(makeActionBtn("copy", "Copy message text", "", (btn) => {
			const latestText = extractMessageText(msgEl) || msgText;
			if (!latestText) {
				toast("No text to copy");
				return;
			}
			copyTextToClipboard(latestText).then((ok) => {
				if (!ok) {
					toast("Failed to copy message");
					return;
				}
				btn.classList.add("mg-ma-copied");
				btn.replaceChildren(svgIcon("check", 15));
				toast("Copied message");
				window.setTimeout(() => {
					if (!btn.isConnected) return;
					btn.classList.remove("mg-ma-copied");
					btn.replaceChildren(svgIcon("copy", 15));
				}, 1100);
			});
		}));
		if (s.msgActionEdit && canEdit) {
			promotedNativeCount++;
			btns.push(makeActionBtn("edit", "Edit message", "", (btn) => {
				runNativeMenuAction("edit", moreBtn, msgEl, btn);
			}));
		}
		if (s.msgActionPin && !tombstone) {
			promotedNativeCount++;
			btns.push(makeActionBtn("pin", "Pin / unpin message", "", (btn) => {
				runNativeMenuAction("pin", moreBtn, msgEl, btn);
			}));
		}
		if (showForward) {
			promotedNativeCount++;
			btns.push(makeActionBtn("forward", "Forward message", "", (btn) => {
				runNativeMenuAction("forward", moreBtn, msgEl, btn);
			}));
		}
		if (s.msgActionUnsend) {
			promotedNativeCount++;
			btns.push(makeActionBtn("trash", isMine ? "Unsend message" : "Remove message", "mg-ma-danger", (btn) => {
				runNativeMenuAction("unsend", moreBtn, msgEl, btn);
			}));
		}
		if (s.msgHideMoreBtn && promotedNativeCount > 0) moreWrap.dataset.mgMoreWrap = "1";
		else delete moreWrap.dataset.mgMoreWrap;
		if (!btns.length) {
			existing?.remove();
			return;
		}
		const group = existing || h("div", {
			class: "mg-msg-actions",
			dataset: { mgMsgActions: "1" }
		});
		group.dataset.mgMaSig = sig;
		group.classList.toggle("mg-ma-mine", isMine);
		group.replaceChildren(...btns);
		const parent = moreWrap.parentElement;
		if (parent && (group.parentElement !== parent || group.nextElementSibling !== moreWrap)) parent.insertBefore(group, moreWrap);
	}
	function tryEnhanceMessageToolbar(addedNode) {
		if (!state.settings.enabled || !state.settings.msgQuickActions || !onMessages()) return;
		if (addedNode.closest?.("[data-mg-msg-actions=\"1\"]")) return;
		const toolbars = new Set();
		const enclosing = addedNode.closest?.(TOOLBAR_SEL);
		if (enclosing) toolbars.add(enclosing);
		else addedNode.querySelectorAll(TOOLBAR_SEL).forEach((tb) => toolbars.add(tb));
		for (const tb of toolbars) enhanceToolbar(tb);
	}
	function tryCleanupMessageToolbar(targetNode) {
		if (!onMessages()) return;
		if (targetNode.closest?.("[data-mg-msg-actions=\"1\"]")) return;
		const enclosing = targetNode.closest?.(TOOLBAR_SEL);
		if (enclosing) {
			enhanceToolbar(enclosing);
			return;
		}
		targetNode.querySelectorAll(TOOLBAR_SEL).forEach((tb) => {
			if (tb.querySelector("[data-mg-msg-actions=\"1\"]")) enhanceToolbar(tb);
		});
	}
	function refreshMessageToolbars() {
		document.querySelectorAll(TOOLBAR_SEL).forEach((tb) => enhanceToolbar(tb));
	}
	var lastSidebarScrollInput = 0;
	var preloadDone = false;
	var preloading = false;
	var preloadAbort = false;
	var preloadKeepScroll = false;
	var preloadScrollTopOnStop = false;
	function isPreloading() {
		return preloading;
	}
	function resetPreloadDone() {
		preloadDone = false;
	}
	function pausePreload(keepScroll = false) {
		lastSidebarScrollInput = Date.now();
		if (!preloading) return false;
		preloadAbort = true;
		if (keepScroll) preloadKeepScroll = true;
		return true;
	}
	function initSidebarScrollTracker() {
		for (const ev of [
			"wheel",
			"touchstart",
			"pointerdown"
		]) window.addEventListener(ev, (e) => {
			if (e.target?.closest?.("[data-mg=\"sidebar\"]")) lastSidebarScrollInput = Date.now();
		}, {
			capture: true,
			passive: true
		});
	}
	function getLoadedInboxPinStats(sidebar, inboxPins) {
		const rows = getSidebarRows(sidebar);
		const loadedIds = new Set(rows.map((r) => parseThreadId(r.querySelector(THREAD_LINK_SEL)?.getAttribute("href"))));
		const found = inboxPins.filter((p) => loadedIds.has(p.id)).length;
		return {
			rowsCount: rows.length,
			found,
			total: inboxPins.length,
			allLoaded: found === inboxPins.length
		};
	}
	async function waitForNextPage(sidebar, sc, beforeCount, started, manual) {
		const nudgeBottom = () => {
			if (!sc.isConnected) return;
			if (sc.scrollTop >= sc.scrollHeight - sc.clientHeight - 4 && sc.scrollTop > 40) sc.scrollTop = Math.max(0, sc.scrollHeight - sc.clientHeight - 80);
			sc.scrollTop = sc.scrollHeight;
			sc.dispatchEvent(new Event("scroll", { bubbles: false }));
			const sentinel = sidebar.querySelector("[role=\"status\"]");
			if (sentinel && isVisible(sentinel)) try {
				sentinel.scrollIntoView({ block: "end" });
			} catch {}
		};
		nudgeBottom();
		const deadline = Date.now() + 3200;
		let renudged = false;
		while (Date.now() < deadline) {
			await sleep(160);
			if (preloadAbort || !onMessages() || !sc.isConnected) return "aborted";
			if (!manual && lastSidebarScrollInput > started) return "aborted";
			if (getSidebarRows(sidebar).length > beforeCount) {
				await sleep(220);
				return "loaded";
			}
			if (!renudged && Date.now() > deadline - 1600) {
				renudged = true;
				nudgeBottom();
			}
		}
		return getSidebarRows(sidebar).length > beforeCount ? "loaded" : "empty";
	}
	async function maybePreloadPins(opts = {}) {
		const manual = Boolean(opts.manual);
		const untilAll = opts.untilAll != null ? Boolean(opts.untilAll) : Boolean(state.settings.preloadUntilAll);
		if (preloading) {
			if (manual) {
				preloadAbort = true;
				preloadScrollTopOnStop = true;
				toast("Stopping preload…");
			}
			return;
		}
		if (!state.settings.enabled || !state.pins.length || !onMessages()) return;
		if (!manual && (preloadDone || !state.settings.preloadPins)) return;
		const sidebar = document.querySelector("[data-mg=\"sidebar\"]");
		if (!sidebar || getCommunityScope(sidebar) !== "inbox" || !isOnAllChatsTab(sidebar)) return;
		const inboxPins = state.pins.filter((p) => (p.scope || "inbox") === "inbox");
		if (!inboxPins.length) return;
		const initial = getLoadedInboxPinStats(sidebar, inboxPins);
		if (!initial.rowsCount) return;
		if (initial.allLoaded) {
			preloadDone = true;
			if (manual) toast("All pinned chats are already loaded");
			return;
		}
		const sc = sidebar.querySelector("[data-mg-scroll=\"list\"]");
		if (!sc || sc.clientHeight < 180) return;
		if (!manual && (sc.scrollTop > 60 || Date.now() - lastSidebarScrollInput < 1200)) return;
		const maxPages = untilAll ? 100 : Math.min(25, Math.max(1, Math.round(Number(state.settings.preloadPages) || 5)));
		preloading = true;
		preloadAbort = false;
		preloadKeepScroll = false;
		preloadScrollTopOnStop = false;
		preloadDone = true;
		syncPinsAndRows();
		hooks.refreshDrawer();
		const started = Date.now();
		const startTop = sc.scrollTop;
		let emptyStreak = 0;
		toast(untilAll ? `Preloading pinned chats (${initial.found}/${initial.total} found)…` : `Scanning up to ${maxPages} pages (${initial.found}/${initial.total} pinned found)…`);
		try {
			for (let page = 1; page <= maxPages; page++) {
				const result = await waitForNextPage(sidebar, sc, getSidebarRows(sidebar).length, started, manual);
				if (result === "aborted") break;
				syncPinsAndRows();
				const stats = getLoadedInboxPinStats(sidebar, inboxPins);
				if (stats.allLoaded) break;
				if (result === "empty") {
					emptyStreak++;
					const hasLoader = Boolean(sidebar.querySelector("[role=\"status\"]"));
					if (emptyStreak >= (hasLoader ? 3 : 2)) break;
				} else {
					emptyStreak = 0;
					toast(`Found ${stats.found}/${stats.total} pinned chats (page ${page})…`);
				}
			}
		} finally {
			if (sc.isConnected) {
				if (preloadScrollTopOnStop) sc.scrollTo({
					top: 0,
					behavior: "smooth"
				});
				else if (!preloadKeepScroll && (manual || lastSidebarScrollInput <= started)) sc.scrollTop = startTop;
			}
			const wasAborted = preloadAbort || !manual && lastSidebarScrollInput > started;
			preloading = false;
			preloadAbort = false;
			preloadKeepScroll = false;
			preloadScrollTopOnStop = false;
			syncPinsAndRows();
			hooks.refreshDrawer();
			const finalStats = getLoadedInboxPinStats(sidebar, inboxPins);
			if (finalStats.allLoaded) toast(`All ${finalStats.total} pinned chats loaded!`);
			else if (wasAborted) toast(`Preload paused (${finalStats.found}/${finalStats.total} pinned chats loaded)`);
			else toast(`Loaded ${finalStats.found}/${finalStats.total} pinned chats`);
		}
	}
	function applyThemeTokens() {
		const r = document.documentElement;
		const inMessages = onMessages();
		const active = inMessages && state.settings.enabled;
		const theme = THEMES[state.settings.theme] || THEMES.midnightRose;
		const palette = isDarkMode() ? theme.dark : theme.light;
		const accent = state.settings.customAccent || theme.accent;
		r.style.setProperty("--mg-accent", accent);
		r.style.setProperty("--mg-bg", palette.bg);
		r.style.setProperty("--mg-surface", palette.surface);
		r.style.setProperty("--mg-surface-2", palette.surface2);
		r.style.setProperty("--mg-surface-hover", palette.surfaceHover);
		r.style.setProperty("--mg-border", palette.border);
		r.style.setProperty("--mg-bubble-in", palette.bubbleIn);
		r.style.setProperty("--mg-text", palette.text);
		r.style.setProperty("--mg-text-muted", palette.textMuted);
		r.style.setProperty("--mg-sb-width", `${state.settings.sidebarWidth}px`);
		r.style.setProperty("--mg-info-width", `${state.settings.infoWidth}px`);
		r.style.setProperty("--mg-msg-font", `${state.settings.messageFontSize}px`);
		r.style.setProperty("--mg-chat-override-accent", state.settings.chatThemeOverride === "theme" ? accent : "#0084ff");
		r.classList.toggle("mg-on-messages", inMessages);
		r.classList.toggle("mg-active", active);
		r.classList.toggle("mg-theme-on", active);
		r.classList.toggle("mg-override-chat-theme", active && state.settings.chatThemeOverride !== "off");
		r.classList.toggle("mg-glow", active && !!state.settings.ambientGlow);
		r.classList.toggle("mg-clean-sb", active && !!state.settings.cleanScrollbars);
		r.classList.toggle("mg-hide-page-sb", active && !!state.settings.hidePageScrollbar);
		r.classList.toggle("mg-hide-profile-dot", active && !!state.settings.hideProfileDot);
		r.classList.toggle("mg-mode-full", active && state.settings.listMode === "full");
		r.classList.toggle("mg-mode-avatars", active && state.settings.listMode === "avatars");
		r.classList.toggle("mg-mode-hidden", active && state.settings.listMode === "hidden");
		r.classList.toggle("mg-collapse-tabs", active && !!state.settings.collapseTabs);
		r.classList.toggle("mg-collapse-search", active && !!state.settings.collapseSearch);
		r.classList.toggle("mg-hide-info", active && !!state.settings.hideInfo);
		const inMediaViewer = isMessengerMediaPath();
		r.classList.toggle("mg-media-viewer", inMessages && inMediaViewer);
		r.classList.toggle("mg-zen", active && !!state.settings.zenMode && !inMediaViewer);
		r.classList.toggle("mg-privacy", active && !!state.settings.privacyBlur);
		r.classList.toggle("mg-font-scaled", active && state.settings.messageFontSize !== 15);
		r.classList.toggle("mg-hide-msg-more", active && !!state.settings.msgQuickActions && !!state.settings.msgHideMoreBtn);
	}
	var FULL_CSS = [
		"html.mg-active.mg-theme-on{--web-wash:var(--mg-bg)!important;--wash:var(--mg-bg)!important;--surface-background:var(--mg-surface)!important;--card-background:var(--mg-surface)!important;--card-background-flat:var(--mg-surface-2)!important;--messenger-card-background:var(--mg-surface)!important;--messenger-reply-background:var(--mg-surface-2)!important;--nav-bar-background:var(--mg-surface)!important;--popover-background:var(--mg-surface-2)!important;--divider:var(--mg-border)!important;--hover-overlay:var(--mg-surface-hover)!important;--accent:var(--mg-accent)!important;--primary-button-background:var(--mg-accent)!important;--scroll-thumb:color-mix(in srgb, var(--mg-accent) 45%, transparent)!important;--chat-incoming-message-bubble-background-color:var(--mg-bubble-in)!important}html.mg-active.mg-hide-profile-dot [data-mg=profile-dot]{display:none!important}html.mg-active.mg-override-chat-theme [role=main],html.mg-active.mg-override-chat-theme [role=main] [style*=--],html.mg-active.mg-override-chat-theme [data-mg=chat-card]{--chat-composer-button-color:var(--mg-chat-override-accent,#0084ff)!important;--chat-composer-input-background-color:var(--mg-surface-2)!important;--chat-composer-background-color:var(--mg-surface)!important;--chat-footer-background-color:var(--mg-surface)!important;--chat-header-background-color:var(--mg-surface)!important;--chat-thread-header-background-color:var(--mg-surface)!important;--chat-background-color:var(--mg-surface)!important;--chat-thread-background-color:var(--mg-surface)!important;--chat-incoming-message-bubble-background-color:var(--mg-bubble-in)!important;--chat-incoming-message-bubble-color:var(--mg-text)!important;--chat-incoming-message-text-color:var(--mg-text)!important;--chat-outgoing-message-bubble-background-color:var(--mg-chat-override-accent,#0084ff)!important;--chat-outgoing-message-bubble-color:#fff!important;--chat-outgoing-message-text-color:#fff!important;--chat-replied-message-background-color:var(--mg-surface-2)!important;--chat-primary-button-color:var(--mg-chat-override-accent,#0084ff)!important;--chat-accent-color:var(--mg-chat-override-accent,#0084ff)!important;--chat-hot-like-color:var(--mg-chat-override-accent,#0084ff)!important;--messenger-card-background:var(--mg-surface)!important;--messenger-reply-background:var(--mg-surface-2)!important;--surface-background:var(--mg-surface)!important;--card-background:var(--mg-surface)!important;--card-background-flat:var(--mg-surface-2)!important;--accent:var(--mg-chat-override-accent,#0084ff)!important}html.mg-active.mg-override-chat-theme [data-mg-theme-bg=\"1\"]{display:none!important}html.mg-active.mg-override-chat-theme [data-mg-theme-surface=\"1\"]{background-color:var(--mg-surface)!important;background-image:none!important}html.mg-active.mg-override-chat-theme [data-mg=chat-card] [role=region][aria-label=Thread\\ composer] [role=textbox]{color:var(--mg-text)!important}html.mg-active.mg-override-chat-theme [data-mg=chat-header] [role=button] svg:not(:has(image)){color:var(--mg-chat-override-accent,#0084ff)!important;fill:var(--mg-chat-override-accent,#0084ff)!important}html.mg-active.mg-override-chat-theme [data-mg=chat-card] [role=region][aria-label=Thread\\ composer] [role=button] svg:not(:has(image)){color:var(--mg-chat-override-accent,#0084ff)!important;fill:var(--mg-chat-override-accent,#0084ff)!important}html.mg-active.mg-override-chat-theme [data-mg=chat-header] [role=button] svg:not(:has(image)) path:not([fill=none]):not([fill=\\#fff]):not([fill=\\#ffffff]):not([fill=white]){fill:var(--mg-chat-override-accent,#0084ff)!important}html.mg-active.mg-override-chat-theme [data-mg=chat-header] [role=button] svg:not(:has(image)) circle:not([fill=none]):not([fill=\\#fff]):not([fill=\\#ffffff]):not([fill=white]){fill:var(--mg-chat-override-accent,#0084ff)!important}html.mg-active.mg-override-chat-theme [data-mg=chat-card] [role=region][aria-label=Thread\\ composer] [role=button] svg:not(:has(image)) path:not([fill=none]):not([fill=\\#fff]):not([fill=\\#ffffff]):not([fill=white]){fill:var(--mg-chat-override-accent,#0084ff)!important}html.mg-active.mg-override-chat-theme [data-mg=chat-card] [role=region][aria-label=Thread\\ composer] [role=button] svg:not(:has(image)) circle:not([fill=none]):not([fill=\\#fff]):not([fill=\\#ffffff]):not([fill=white]){fill:var(--mg-chat-override-accent,#0084ff)!important}html.mg-active.mg-override-chat-theme [data-mg-out-bubble=\"1\"]{background-color:var(--mg-chat-override-accent,#0084ff)!important;color:#fff!important;background-image:none!important}html.mg-active.mg-override-chat-theme [data-mg-out-bubble=\"1\"] [dir=auto],html.mg-active.mg-override-chat-theme [data-mg-out-bubble=\"1\"] a{color:#fff!important}html.mg-active.mg-override-chat-theme [data-mg-in-bubble=\"1\"]{background-color:var(--mg-bubble-in)!important;color:var(--mg-text)!important;background-image:none!important}html.mg-active.mg-override-chat-theme [data-mg-in-bubble=\"1\"] [dir=auto]{color:var(--mg-text)!important}.mg-back-top{z-index:99975;border:1px solid color-mix(in srgb, var(--mg-accent) 42%, var(--mg-border,#ffffff24));background:color-mix(in srgb, var(--mg-surface-2,#1c1f2e) 92%, transparent);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);height:34px;color:var(--mg-text,#eef0f6);cursor:pointer;opacity:0;pointer-events:none;border-radius:999px;justify-content:center;align-items:center;gap:5px;padding:0 13px;font:600 12px/1 system-ui,-apple-system,sans-serif;transition:opacity .18s,transform .18s,background-color .15s,border-color .15s,color .15s;display:inline-flex;position:fixed;bottom:18px;left:175px;transform:translate(-50%,10px);box-shadow:0 8px 24px #0000006b}.mg-back-top.mg-btt-show{opacity:.94;pointer-events:auto;transform:translate(-50%)}.mg-back-top:hover{opacity:1;background:var(--mg-accent);border-color:var(--mg-accent);color:#fff}html.mg-mode-avatars .mg-back-top{width:36px;height:36px;padding:0}html.mg-mode-avatars .mg-back-top span{display:none}html:not(.mg-active) .mg-back-top,html.mg-mode-hidden .mg-back-top{display:none!important}html.mg-active.mg-hide-page-sb,html.mg-active.mg-hide-page-sb body{scrollbar-width:none!important}html.mg-active.mg-hide-page-sb::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}html.mg-active.mg-hide-page-sb body::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}@supports selector(::-webkit-scrollbar){html.mg-active.mg-clean-sb [data-mg-scroll],html.mg-active.mg-clean-sb [role=log]>div>div,html.mg-active.mg-clean-sb [role=listbox]{scrollbar-width:auto!important;scrollbar-color:auto!important}}html.mg-active.mg-clean-sb [data-mg-scroll=list]::-webkit-scrollbar{background:0 0!important;width:6px!important;height:6px!important}html.mg-active.mg-clean-sb [data-mg-scroll=info]::-webkit-scrollbar{background:0 0!important;width:6px!important;height:6px!important}html.mg-active.mg-clean-sb [role=listbox]::-webkit-scrollbar{background:0 0!important;width:6px!important;height:6px!important}html.mg-active.mg-clean-sb [data-mg-scroll=list]::-webkit-scrollbar-track{background:0 0!important}html.mg-active.mg-clean-sb [data-mg-scroll=info]::-webkit-scrollbar-track{background:0 0!important}html.mg-active.mg-clean-sb [role=listbox]::-webkit-scrollbar-track{background:0 0!important}html.mg-active.mg-clean-sb [data-mg-scroll=list]::-webkit-scrollbar-thumb{background:0 0!important;border-radius:999px!important}html.mg-active.mg-clean-sb [data-mg-scroll=info]::-webkit-scrollbar-thumb{background:0 0!important;border-radius:999px!important}html.mg-active.mg-clean-sb [role=listbox]::-webkit-scrollbar-thumb{background:0 0!important;border-radius:999px!important}html.mg-active.mg-clean-sb [data-mg-scroll=list]:hover::-webkit-scrollbar-thumb{background:color-mix(in srgb, var(--mg-accent) 42%, transparent)!important}html.mg-active.mg-clean-sb [data-mg-scroll=info]:hover::-webkit-scrollbar-thumb{background:color-mix(in srgb, var(--mg-accent) 42%, transparent)!important}html.mg-active.mg-clean-sb [role=listbox]:hover::-webkit-scrollbar-thumb{background:color-mix(in srgb, var(--mg-accent) 42%, transparent)!important}html.mg-active.mg-clean-sb [data-mg-scroll=list]::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb, var(--mg-accent) 78%, transparent)!important}html.mg-active.mg-clean-sb [data-mg-scroll=info]::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb, var(--mg-accent) 78%, transparent)!important}html.mg-active.mg-clean-sb [role=listbox]::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb, var(--mg-accent) 78%, transparent)!important}html.mg-active.mg-clean-sb [data-mg-scroll=chat]::-webkit-scrollbar{background:var(--chat-scrollbar-track-color,var(--mg-surface,#14161f))!important;width:7px!important;height:7px!important}html.mg-active.mg-clean-sb [role=log]>div>div::-webkit-scrollbar{background:var(--chat-scrollbar-track-color,var(--mg-surface,#14161f))!important;width:7px!important;height:7px!important}html.mg-active.mg-clean-sb [data-mg-scroll=chat]::-webkit-scrollbar-track{background:var(--chat-scrollbar-track-color,var(--mg-surface,#14161f))!important}html.mg-active.mg-clean-sb [role=log]>div>div::-webkit-scrollbar-track{background:var(--chat-scrollbar-track-color,var(--mg-surface,#14161f))!important}html.mg-active.mg-clean-sb [data-mg-scroll=chat]::-webkit-scrollbar-button{width:0!important;height:0!important;display:none!important}html.mg-active.mg-clean-sb [role=log]>div>div::-webkit-scrollbar-button{width:0!important;height:0!important;display:none!important}html.mg-active.mg-clean-sb [data-mg-scroll=chat]::-webkit-scrollbar-thumb{background:color-mix(in srgb, var(--mg-text-muted,#98a0b3) 42%, transparent)!important;background-clip:padding-box!important;border:1px solid #0000!important;border-radius:999px!important}html.mg-active.mg-clean-sb [role=log]>div>div::-webkit-scrollbar-thumb{background:color-mix(in srgb, var(--mg-text-muted,#98a0b3) 42%, transparent)!important;background-clip:padding-box!important;border:1px solid #0000!important;border-radius:999px!important}html.mg-active.mg-clean-sb [data-mg-scroll=chat]::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb, var(--mg-accent) 80%, transparent)!important;background-clip:padding-box!important}html.mg-active.mg-clean-sb [role=log]>div>div::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb, var(--mg-accent) 80%, transparent)!important;background-clip:padding-box!important}@supports not selector(::-webkit-scrollbar){html.mg-active.mg-clean-sb [data-mg-scroll=list],html.mg-active.mg-clean-sb [data-mg-scroll=info],html.mg-active.mg-clean-sb [role=listbox]{scrollbar-width:thin!important;scrollbar-color:color-mix(in srgb, var(--mg-accent) 45%, transparent) transparent!important}html.mg-active.mg-clean-sb [data-mg-scroll=chat],html.mg-active.mg-clean-sb [role=log]>div>div{scrollbar-width:thin!important;scrollbar-color:color-mix(in srgb, var(--mg-text-muted,#98a0b3) 50%, transparent) var(--chat-scrollbar-track-color,var(--mg-surface,#14161f))!important}}html.mg-active.mg-theme-on.mg-glow [role=main]{background-image:radial-gradient(620px circle at 18% 0%, color-mix(in srgb, var(--mg-accent) 13%, transparent), transparent 65%), radial-gradient(540px circle at 92% 96%, color-mix(in srgb, var(--mg-accent) 9%, transparent), transparent 62%)!important}.mg-menu-pin{box-sizing:border-box;width:calc(100% - 16px);color:var(--mg-text,var(--primary-text,#e4e6eb));text-align:left;cursor:pointer;background:0 0;border:0;border-radius:8px;align-items:center;gap:12px;margin:4px 8px;padding:9px 10px;font:500 14.5px/1.3 system-ui,-apple-system,Segoe UI,sans-serif;transition:background-color .14s,color .14s;display:flex}.mg-menu-pin:hover{background:var(--mg-surface-hover,#ffffff14)}.mg-menu-pin svg{color:var(--mg-accent);flex:none}.mg-menu-sep{background:var(--mg-border,#ffffff14);height:1px;margin:4px 12px}html.mg-active.mg-theme-on [data-mg=sidebar]{transition:width .22s cubic-bezier(.22,1,.36,1),min-width .22s cubic-bezier(.22,1,.36,1),max-width .22s cubic-bezier(.22,1,.36,1);border-right:1px solid var(--mg-border)!important}html.mg-active.mg-theme-on [role=region][aria-label=Thread\\ composer] [role=textbox][contenteditable=true]{caret-color:var(--mg-accent)!important}html.mg-active.mg-font-scaled [role=log] [aria-roledescription=message] [dir=auto]{font-size:var(--mg-msg-font,15px)!important;line-height:1.42!important}html.mg-active [data-mg=row-list]{flex-direction:column!important;display:flex!important}html.mg-active [data-mg=sidebar] [role=row]{position:relative!important}html.mg-active.mg-theme-on [data-mg=sidebar] [role=row] a[role=link]{transition:background-color .16s,box-shadow .16s,transform .16s;border-radius:14px!important}html.mg-active.mg-theme-on [data-mg=sidebar] [role=row] a[role=link][aria-current=page]{background:color-mix(in srgb, var(--mg-accent) 14%, transparent)!important;box-shadow:inset 3px 0 0 var(--mg-accent), 0 0 0 1px color-mix(in srgb, var(--mg-accent) 22%, transparent)!important}",
		"html.mg-active [data-mg-pinned=true] [role=row] a[role=link]{background:color-mix(in srgb, var(--mg-accent) 8%, transparent)!important}html.mg-active [data-mg-pinned=true] [role=row] a[role=link][aria-current=page]{background:color-mix(in srgb, var(--mg-accent) 18%, transparent)!important}.mg-pin-section-hdr{letter-spacing:.08em;text-transform:uppercase;color:var(--mg-accent);-webkit-user-select:none;user-select:none;order:-2000;justify-content:space-between;align-items:center;padding:8px 16px 4px;font:600 10.5px/1.2 system-ui,-apple-system,sans-serif;display:flex}.mg-pin-section-hdr span{align-items:center;gap:5px;display:inline-flex}.mg-pin-hdr-right{align-items:center;gap:6px;display:inline-flex}.mg-pin-refresh{width:20px;height:20px;color:var(--mg-accent);cursor:pointer;opacity:.85;background:0 0;border:0;border-radius:50%;place-items:center;padding:0;transition:background-color .14s,opacity .14s,transform .14s;display:grid}.mg-pin-refresh[hidden]{display:none!important}.mg-pin-refresh:hover{opacity:1;background:color-mix(in srgb, var(--mg-accent) 18%, transparent)}.mg-pin-refresh:active{transform:scale(.9)}.mg-pin-refresh.mg-spinning svg{animation:.85s linear infinite mg-spin}@keyframes mg-spin{to{transform:rotate(360deg)}}.mg-pin-section-sep{background:linear-gradient(90deg, transparent, color-mix(in srgb, var(--mg-accent) 32%, var(--mg-border)), transparent);order:-1;height:1px;margin:6px 16px 8px}html:not(.mg-active) .mg-pin-section-hdr,html:not(.mg-active) .mg-pin-section-sep,html:not(.mg-active) .mg-ghost,html:not(.mg-active) .mg-hdr-controls,html:not(.mg-active) .mg-zen-pill,html:not(.mg-active) .mg-edge-handle,html:not(.mg-on-messages) .mg-top-trigger,html:not(.mg-on-messages) .mg-drawer-backdrop{display:none!important}.mg-ghost{background:color-mix(in srgb, var(--mg-accent) 9%, transparent);border:1px dashed color-mix(in srgb, var(--mg-accent) 28%, transparent);box-sizing:border-box;border-radius:14px;align-items:center;gap:12px;min-height:56px;margin:2px 8px;padding:8px 12px;transition:background-color .16s,border-color .16s;display:flex;position:relative;color:var(--mg-text,var(--primary-text,#e4e6eb))!important;text-decoration:none!important}.mg-ghost:hover{background:color-mix(in srgb, var(--mg-accent) 18%, transparent);border-color:color-mix(in srgb, var(--mg-accent) 55%, transparent)}.mg-ghost-av{object-fit:cover;width:48px;height:48px;box-shadow:0 0 0 2px color-mix(in srgb, var(--mg-accent) 40%, transparent);border-radius:50%;flex:none}.mg-ghost-ph{background:linear-gradient(135deg, var(--mg-accent), color-mix(in srgb, var(--mg-accent) 60%, #4f46e5));color:#fff;place-items:center;font:700 18px/1 system-ui,sans-serif;display:grid}.mg-ghost-meta{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}.mg-ghost-name{text-overflow:ellipsis;white-space:nowrap;font:500 14.5px/1.3 system-ui,-apple-system,sans-serif;overflow:hidden}.mg-ghost-sub{color:var(--mg-text-muted,var(--secondary-text,#999));font:400 12px/1.2 system-ui,-apple-system,sans-serif}.mg-ghost-unpin{width:28px;height:28px;color:var(--mg-text-muted,#aaa);cursor:pointer;opacity:0;background:0 0;border:0;border-radius:50%;place-items:center;transition:opacity .15s,background-color .15s,color .15s;display:grid}.mg-ghost:hover .mg-ghost-unpin{opacity:1}.mg-ghost-unpin:hover{background:var(--mg-accent);color:#fff}",
		"html.mg-active.mg-collapse-tabs [data-mg=sb-tabs],html.mg-active.mg-collapse-search [data-mg=sb-search]:not(:focus-within){display:none!important}html.mg-active.mg-mode-full [data-mg=sidebar]{width:var(--mg-sb-width,350px)!important;min-width:var(--mg-sb-width,350px)!important;max-width:var(--mg-sb-width,350px)!important;flex:0 0 var(--mg-sb-width,350px)!important}html.mg-active.mg-mode-full [data-mg=sidebar] [data-mg=sb-fluid],html.mg-active.mg-mode-full [data-mg=sidebar] [data-mg=sb-list-panel],html.mg-active.mg-mode-full [data-mg=sidebar] [role=grid],html.mg-active.mg-mode-full [data-mg=sidebar] [role=grid]>div,html.mg-active.mg-mode-full [data-mg=sidebar] [role=grid]>div>div,html.mg-active.mg-mode-full [data-mg=sidebar] [role=feed],html.mg-active.mg-mode-full [data-mg=sidebar] [role=feed]>article,html.mg-active.mg-mode-full [data-mg=sidebar] [data-mg-scroll=list]:not(.mg-folder-view),html.mg-active.mg-mode-full [data-mg=sidebar] [data-mg-scroll=list]:not(.mg-folder-view)>div,html.mg-active.mg-mode-full [data-mg=sidebar] [data-mg=row-list]{width:100%!important;min-width:0!important;max-width:100%!important}html.mg-active.mg-mode-avatars [data-mg=sidebar]{flex:0 0 92px!important;width:92px!important;min-width:92px!important;max-width:92px!important;overflow:hidden!important}html.mg-active.mg-mode-avatars [data-mg=sidebar] [data-mg=sb-fluid],html.mg-active.mg-mode-avatars [data-mg=sidebar] [role=grid],html.mg-active.mg-mode-avatars [data-mg=sidebar] [role=grid]>div,html.mg-active.mg-mode-avatars [data-mg=sidebar] [role=grid]>div>div,html.mg-active.mg-mode-avatars [data-mg=sidebar] [role=feed],html.mg-active.mg-mode-avatars [data-mg=sidebar] [role=feed]>article,html.mg-active.mg-mode-avatars [data-mg=sidebar] [data-mg-scroll=list],html.mg-active.mg-mode-avatars [data-mg=sidebar] [data-mg-scroll=list]>div,html.mg-active.mg-mode-avatars [data-mg=sidebar] [data-mg=row-list]{width:92px!important;min-width:92px!important;max-width:92px!important}html.mg-active.mg-mode-avatars [data-mg=sb-header],html.mg-active.mg-mode-avatars [data-mg=sb-search],html.mg-active.mg-mode-avatars [data-mg=sb-tabs]{display:none!important}html.mg-active.mg-mode-avatars [data-mg=sb-comm-header]{justify-content:center!important;align-items:center!important;width:92px!important;margin:0!important;padding:12px 0 8px!important;display:flex!important}html.mg-active.mg-mode-avatars [data-mg=sb-comm-header]>div:not(:has([aria-label=Back])){display:none!important}html.mg-active.mg-mode-avatars [data-mg=sb-comm-header]>div:has([aria-label=Back])>div:not(:has([aria-label=Back])){display:none!important}html.mg-active.mg-mode-avatars [data-mg=sb-comm-header]>div:has([aria-label=Back]){justify-content:center!important;align-items:center!important;width:100%!important;min-width:0!important;margin:0!important;padding:0!important;display:flex!important}html.mg-active.mg-mode-avatars [data-mg=sb-comm-header]>div:has([aria-label=Back])>div:has([aria-label=Back]){justify-content:center!important;align-items:center!important;width:100%!important;min-width:0!important;margin:0!important;padding:0!important;display:flex!important}html.mg-active.mg-mode-avatars [data-mg=sb-comm-header] h1,html.mg-active.mg-mode-avatars [data-mg=sb-comm-header] h2,html.mg-active.mg-mode-avatars [data-mg=sb-comm-header] .mg-hdr-controls{display:none!important}html.mg-active.mg-mode-avatars [data-mg=sidebar],html.mg-active.mg-mode-avatars [data-mg=sidebar] *{scrollbar-width:none!important}html.mg-active.mg-mode-avatars [data-mg=sidebar]::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}html.mg-active.mg-mode-avatars [data-mg=sidebar] ::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}html.mg-active.mg-mode-avatars [data-mg=sidebar] [data-mg-scroll]{overflow-x:hidden!important}html.mg-active.mg-mode-avatars [data-mg=sidebar] [data-mg=row-list]>div:not(.mg-pin-section-hdr):not(.mg-pin-section-sep),html.mg-active.mg-mode-avatars [data-mg=sidebar] [data-mg=row-list]>article,html.mg-active.mg-mode-avatars [data-mg=sidebar] [role=row]{justify-content:center!important;width:92px!important;margin:0!important;padding:0!important;display:flex!important}html.mg-active.mg-mode-avatars [data-mg=sidebar] [role=row] [role=gridcell],html.mg-active.mg-mode-avatars [data-mg=sidebar] [role=row] [role=gridcell]>div,html.mg-active.mg-mode-avatars [data-mg=sidebar] [role=row] [role=gridcell]>div>div,html.mg-active.mg-mode-avatars [data-mg=sidebar] [role=row] [role=gridcell]>div>div>div{justify-content:center!important;width:100%!important;min-width:0!important;margin:0!important;padding:0!important;display:flex!important}html.mg-active.mg-mode-avatars [data-mg=sidebar] [role=row] a[role=link]{box-sizing:border-box!important;justify-content:center!important;align-items:center!important;width:72px!important;height:72px!important;margin:2px auto!important;padding:0!important;display:flex!important;overflow:hidden!important}html.mg-active.mg-mode-avatars [data-mg=sidebar] [role=row] a[role=link]>div,html.mg-active.mg-mode-avatars [data-mg=sidebar] [role=row] a[role=link]>div>div{justify-content:center!important;align-items:center!important;gap:0!important;width:auto!important;min-width:0!important;margin:0!important;padding:0!important;display:flex!important}html.mg-active.mg-mode-avatars [data-mg-compact-hide],html.mg-active.mg-mode-avatars [data-mg=row-menu],html.mg-active.mg-mode-avatars [data-mg=sidebar] [role=row] [aria-haspopup=menu],html.mg-active.mg-mode-avatars .mg-pin-section-hdr span:last-child{display:none!important}html.mg-active.mg-mode-avatars [data-mg=row-avatar],html.mg-active.mg-mode-avatars [data-mg=row-avatar]>div{justify-content:center!important;align-items:center!important;margin:0!important;padding:0!important;display:flex!important}html.mg-active.mg-mode-avatars .mg-pin-section-hdr{justify-content:center;padding:10px 4px 4px;font-size:9px}html.mg-active.mg-mode-avatars .mg-pin-section-sep{margin:6px 14px}html.mg-active.mg-mode-avatars .mg-ghost{justify-content:center;margin:3px 10px;padding:8px 0}html.mg-active.mg-mode-avatars .mg-ghost-meta,html.mg-active.mg-mode-avatars .mg-ghost-unpin{display:none!important}html.mg-active.mg-mode-avatars [data-mg-pinned=true] [role=row] a[role=link] img{box-shadow:0 0 0 2px var(--mg-accent)!important;border-radius:50%!important}html.mg-active.mg-mode-hidden [data-mg=sidebar]{display:none!important}html.mg-active:not(.mg-hide-info) [data-mg=info-card]{width:var(--mg-info-width,350px)!important;min-width:var(--mg-info-width,350px)!important;max-width:var(--mg-info-width,350px)!important;flex:0 0 var(--mg-info-width,350px)!important}html.mg-active:not(.mg-hide-info) [data-mg=info-card]>div,html.mg-active:not(.mg-hide-info) [data-mg=info-card] [data-mg-scroll=info]{box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important}html.mg-active:not(.mg-hide-info) [data-mg=chat-card]{min-width:0!important}html.mg-active.mg-hide-info [data-mg=info-card]{display:none!important}html.mg-active.mg-hide-info [data-mg=chat-card]{flex:100%!important;max-width:100%!important}html.mg-active.mg-zen [role=banner]{display:none!important}html.mg-active.mg-zen [data-mg=app-shell]{height:100vh!important;min-height:100vh!important;max-height:100vh!important;margin-top:0!important;padding-top:0!important;top:0!important}html.mg-active.mg-zen [data-mg=sidebar],html.mg-active.mg-zen [role=main]{height:100vh!important;max-height:100vh!important}html.mg-active.mg-privacy [data-mg=sidebar] [role=row] a[role=link],html.mg-active.mg-privacy [data-mg=sidebar] .mg-ghost,html.mg-active.mg-privacy [role=listbox] [role=option],html.mg-active.mg-privacy [role=log] [aria-roledescription=message],html.mg-active.mg-privacy [data-mg=pinned-banner],html.mg-active.mg-privacy [data-mg=chat-header] h3,html.mg-active.mg-privacy [data-mg=chat-header] h2,html.mg-active.mg-privacy [data-mg=chat-header] img,html.mg-active.mg-privacy [data-mg=chat-header] svg[role=img],html.mg-active.mg-privacy [data-mg=chat-header] [data-visualcompletion=ignore-dynamic],html.mg-active.mg-privacy [data-mg=info-card] h3,html.mg-active.mg-privacy [data-mg=info-card] h2,html.mg-active.mg-privacy [data-mg=info-card] img,html.mg-active.mg-privacy [data-mg=info-card] svg[role=img],html.mg-active.mg-privacy [data-mg=info-card] [data-visualcompletion=ignore-dynamic]{filter:blur(8px)!important;transition:filter .18s!important}html.mg-active.mg-privacy [data-mg=sidebar] [role=row] a[role=link]:hover,html.mg-active.mg-privacy [data-mg=sidebar] .mg-ghost:hover,html.mg-active.mg-privacy [role=listbox] [role=option]:hover,html.mg-active.mg-privacy [role=log] [aria-roledescription=message]:hover,html.mg-active.mg-privacy [data-mg=pinned-banner]:hover,html.mg-active.mg-privacy [data-mg=chat-header]:hover h3,html.mg-active.mg-privacy [data-mg=chat-header]:hover h2,html.mg-active.mg-privacy [data-mg=chat-header]:hover img,html.mg-active.mg-privacy [data-mg=chat-header]:hover svg[role=img],html.mg-active.mg-privacy [data-mg=chat-header]:hover [data-visualcompletion=ignore-dynamic],html.mg-active.mg-privacy [data-mg=info-card]:hover h3,html.mg-active.mg-privacy [data-mg=info-card]:hover h2,html.mg-active.mg-privacy [data-mg=info-card]:hover img,html.mg-active.mg-privacy [data-mg=info-card]:hover svg[role=img],html.mg-active.mg-privacy [data-mg=info-card]:hover [data-visualcompletion=ignore-dynamic]{filter:none!important}",
		"html.mg-active [data-mg=sb-hdr-title]{flex:auto!important;width:auto!important;min-width:0!important}html.mg-active [data-mg=sb-hdr-btns]{flex:none!important;width:auto!important;max-width:none!important}.mg-hdr-controls{flex:none;align-items:center;gap:12px;margin-right:0;display:inline-flex}.mg-hdr-controls .mg-icon-btn{width:36px;height:36px}.mg-icon-btn{cursor:pointer;background:var(--secondary-button-background,#ffffff14);width:36px;height:36px;color:var(--primary-icon,#e4e6eb);border:1px solid #0000;border-radius:50%;place-items:center;padding:0;transition:background-color .16s,color .16s,border-color .16s,transform .14s;display:grid}.mg-icon-btn:hover{background:color-mix(in srgb, var(--mg-accent) 28%, transparent);border-color:color-mix(in srgb, var(--mg-accent) 45%, transparent);color:var(--mg-text,#fff)}.mg-icon-btn.mg-on{background:var(--mg-accent);color:#fff}.mg-icon-btn:active{transform:scale(.94)}html.mg-media-viewer .mg-top-trigger{display:none!important}.mg-top-trigger{border:1px solid color-mix(in srgb, var(--mg-accent) 35%, transparent);cursor:pointer;background:color-mix(in srgb, var(--mg-accent) 16%, var(--secondary-button-background,#3a3b3c));width:40px;height:40px;color:var(--mg-accent);box-shadow:0 0 14px color-mix(in srgb, var(--mg-accent) 20%, transparent);border-radius:50%;flex:none;place-items:center;margin-right:8px;padding:0;transition:all .18s;display:grid}.mg-top-trigger:hover{background:var(--mg-accent);color:#fff;box-shadow:0 0 20px color-mix(in srgb, var(--mg-accent) 45%, transparent);transform:translateY(-1px)}.mg-zen-pill{z-index:99990;background:color-mix(in srgb, var(--mg-surface,#161822) 86%, transparent);-webkit-backdrop-filter:blur(16px)saturate(150%);backdrop-filter:blur(16px)saturate(150%);border:1px solid var(--mg-border,#ffffff1a);opacity:.45;border-radius:999px;align-items:center;gap:4px;padding:5px;transition:opacity .2s,transform .2s;display:flex;position:fixed;bottom:18px;right:16px;box-shadow:0 10px 30px #0000006b}.mg-zen-pill:hover,.mg-zen-pill:focus-within{opacity:1;transform:translateY(-1px)}.mg-zen-pill[hidden]{display:none!important}.mg-zen-pill .mg-icon-btn{background:0 0;width:32px;height:32px}.mg-edge-handle{z-index:99980;border:1px solid var(--mg-border,#ffffff1f);cursor:pointer;background:color-mix(in srgb, var(--mg-surface-2,#1f2230) 90%, transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);width:18px;height:58px;color:var(--mg-text-muted,#b0b3b8);opacity:.72;border-left:0;border-radius:0 10px 10px 0;place-items:center;padding:0;transition:left .22s cubic-bezier(.22,1,.36,1),opacity .16s,background-color .16s,color .16s,width .16s;display:grid;position:fixed;top:50%;left:0;transform:translateY(-50%);box-shadow:4px 0 18px #00000047}.mg-edge-handle:hover{opacity:1;background:var(--mg-accent);border-color:var(--mg-accent);color:#fff;width:24px}.mg-edge-handle[hidden]{display:none!important}html.mg-mode-avatars .mg-edge-handle{left:92px}html.mg-mode-hidden .mg-edge-handle{left:0}.mg-tooltip{z-index:99999;pointer-events:none;background:color-mix(in srgb, var(--mg-surface-2,#1c1e2a) 95%, transparent);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border:1px solid color-mix(in srgb, var(--mg-accent) 32%, var(--mg-border,#ffffff1f));color:var(--mg-text,#f0f2f7);white-space:nowrap;text-overflow:ellipsis;opacity:0;border-radius:10px;max-width:240px;padding:6px 11px;font:500 12.5px/1.25 system-ui,-apple-system,sans-serif;transition:opacity .12s,transform .12s;position:fixed;overflow:hidden;transform:translate(-4px);box-shadow:0 8px 24px #0000006b}.mg-tooltip.mg-tip-show{opacity:1;transform:translate(0)}",
		".mg-drawer-backdrop{z-index:99995;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);opacity:0;pointer-events:none;background:#05060a75;justify-content:flex-end;transition:opacity .2s;display:flex;position:fixed;inset:0}.mg-drawer-backdrop.mg-open{opacity:1;pointer-events:auto}.mg-drawer{background:color-mix(in srgb, var(--mg-surface,#14161f) 94%, transparent);-webkit-backdrop-filter:blur(22px)saturate(160%);backdrop-filter:blur(22px)saturate(160%);border-left:1px solid var(--mg-border,#ffffff1a);width:372px;max-width:92vw;height:100%;color:var(--mg-text,#eef0f6);flex-direction:column;font:13.5px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;transition:transform .24s cubic-bezier(.22,1,.36,1);display:flex;transform:translate(24px);box-shadow:-16px 0 48px #0000007a}.mg-drawer-backdrop.mg-open .mg-drawer{transform:translate(0)}.mg-drawer-head{border-bottom:1px solid var(--mg-border,#ffffff14);justify-content:space-between;align-items:center;padding:16px 18px 12px;display:flex}.mg-brand{align-items:center;gap:10px;display:flex}.mg-brand-badge{background:linear-gradient(135deg, var(--mg-accent), color-mix(in srgb, var(--mg-accent) 60%, #6366f1));color:#fff;width:32px;height:32px;box-shadow:0 4px 14px color-mix(in srgb, var(--mg-accent) 40%, transparent);border-radius:10px;place-items:center;display:grid}.mg-brand h2{letter-spacing:-.01em;color:var(--mg-text,#fff);margin:0;font-size:15.5px;font-weight:700}.mg-brand small{color:var(--mg-text-muted,#98a0b3);font-size:11px;display:block}.mg-drawer-tabs{border-bottom:1px solid var(--mg-border,#ffffff14);grid-template-columns:repeat(5,1fr);gap:4px;padding:10px 12px;display:grid}.mg-dtab{color:var(--mg-text-muted,#98a0b3);cursor:pointer;background:0 0;border:0;border-radius:9px;padding:7px 6px;font:600 12px/1 system-ui,sans-serif;transition:background-color .15s,color .15s}.mg-dtab:hover{background:var(--mg-surface-hover,#ffffff0f);color:var(--mg-text,#fff)}.mg-dtab.mg-active-tab{background:color-mix(in srgb, var(--mg-accent) 18%, transparent);color:var(--mg-accent)}.mg-drawer-body{scrollbar-width:thin;flex-direction:column;flex:1;gap:14px;padding:14px 16px 20px;display:flex;overflow-y:auto}.mg-section{background:color-mix(in srgb, var(--mg-surface-2,#1d202d) 65%, transparent);border:1px solid var(--mg-border,#ffffff14);border-radius:14px;flex-direction:column;gap:10px;padding:12px 14px;display:flex}.mg-section-title{letter-spacing:.07em;text-transform:uppercase;color:var(--mg-text-muted,#98a0b3);margin:0;font-size:11px;font-weight:700}.mg-swatch-grid{grid-template-columns:repeat(2,1fr);gap:8px;display:grid}.mg-swatch{border:1px solid var(--mg-border,#ffffff14);background:color-mix(in srgb, var(--mg-surface,#14161f) 75%, transparent);color:var(--mg-text,#fff);cursor:pointer;text-align:left;border-radius:10px;align-items:center;gap:8px;padding:8px 10px;font:500 12.5px/1.2 system-ui,sans-serif;transition:border-color .15s,background-color .15s,transform .12s;display:flex}.mg-swatch:hover{border-color:color-mix(in srgb, var(--mg-accent) 50%, transparent)}.mg-swatch.mg-selected{border-color:var(--mg-accent);background:color-mix(in srgb, var(--mg-accent) 14%, transparent);box-shadow:0 0 0 1px color-mix(in srgb, var(--mg-accent) 35%, transparent)}.mg-swatch-dot{border-radius:50%;flex:none;width:16px;height:16px;box-shadow:0 0 0 2px #ffffff26}.mg-seg{background:color-mix(in srgb, var(--mg-bg,#0c0d12) 70%, transparent);border:1px solid var(--mg-border,#ffffff14);border-radius:10px;grid-template-columns:repeat(3,1fr);gap:4px;padding:3px;display:grid}.mg-seg button{color:var(--mg-text-muted,#98a0b3);cursor:pointer;background:0 0;border:0;border-radius:7px;padding:7px 6px;font:600 12px/1 system-ui,sans-serif;transition:all .15s}.mg-seg button.mg-seg-on{background:var(--mg-accent);color:#fff;box-shadow:0 2px 8px color-mix(in srgb, var(--mg-accent) 35%, transparent)}.mg-row{justify-content:space-between;align-items:center;gap:10px;display:flex}.mg-row-label{flex-direction:column;gap:1px;min-width:0;display:flex}.mg-row-label strong{color:var(--mg-text,#fff);font-size:13px;font-weight:500}.mg-row-label small{color:var(--mg-text-muted,#98a0b3);font-size:11px}.mg-switch{appearance:none;cursor:pointer;background:#80869659;border:0;border-radius:999px;flex:none;width:38px;height:22px;transition:background-color .18s;position:relative}.mg-switch:after{content:\"\";background:#fff;border-radius:50%;width:16px;height:16px;transition:transform .18s cubic-bezier(.22,1,.36,1);position:absolute;top:3px;left:3px;box-shadow:0 1px 4px #00000059}.mg-switch:checked{background:var(--mg-accent)}.mg-switch:checked:after{transform:translate(16px)}.mg-range{width:120px;accent-color:var(--mg-accent);cursor:pointer}.mg-color-wrap{align-items:center;gap:6px;display:inline-flex}.mg-color{border:1px solid var(--mg-border,#ffffff29);cursor:pointer;background:0 0;border-radius:6px;width:32px;height:24px;padding:0}.mg-input{box-sizing:border-box;border:1px solid var(--mg-border,#ffffff1f);background:color-mix(in srgb, var(--mg-bg,#0c0d12) 78%, transparent);width:100%;color:var(--mg-text,#fff);border-radius:9px;outline:none;padding:8px 10px;font:12.5px/1.3 system-ui,monospace}.mg-input:focus{border-color:var(--mg-accent);box-shadow:0 0 0 2px color-mix(in srgb, var(--mg-accent) 22%, transparent)}.mg-btn-row{gap:8px;display:flex}.mg-btn{border:1px solid var(--mg-border,#ffffff1a);background:color-mix(in srgb, var(--mg-surface,#14161f) 85%, transparent);color:var(--mg-text,#fff);cursor:pointer;border-radius:9px;flex:1;padding:8px 10px;font:600 12px/1.2 system-ui,sans-serif;transition:background-color .15s,border-color .15s}.mg-btn:hover{border-color:var(--mg-accent);background:color-mix(in srgb, var(--mg-accent) 16%, transparent)}.mg-btn-primary{background:var(--mg-accent);border-color:var(--mg-accent);color:#fff}.mg-btn-primary:hover{background:color-mix(in srgb, var(--mg-accent) 85%, #fff)}.mg-btn-sm{flex:none;padding:4px 8px;font-size:11px}.mg-pin-item{background:color-mix(in srgb, var(--mg-surface,#14161f) 75%, transparent);border:1px solid var(--mg-border,#ffffff0f);border-radius:10px;align-items:center;gap:9px;padding:7px 8px;display:flex}.mg-pin-item img,.mg-pin-item .mg-pin-ph{object-fit:cover;border-radius:50%;flex:none;width:32px;height:32px}.mg-pin-item .mg-pin-ph{background:var(--mg-accent);color:#fff;place-items:center;font:700 13px/1 system-ui,sans-serif;display:grid}.mg-pin-item-name{text-overflow:ellipsis;white-space:nowrap;min-width:0;color:var(--mg-text,#fff);flex:1;font-size:13px;font-weight:500;text-decoration:none;overflow:hidden}.mg-pin-item-name:hover{color:var(--mg-accent)}.mg-pin-actions{gap:2px;display:inline-flex}.mg-mini-btn{width:24px;height:24px;color:var(--mg-text-muted,#98a0b3);cursor:pointer;background:0 0;border:0;border-radius:6px;place-items:center;padding:0;display:grid}.mg-mini-btn:hover{background:color-mix(in srgb, var(--mg-accent) 20%, transparent);color:var(--mg-text,#fff)}.mg-kbd-grid{color:var(--mg-text-muted,#98a0b3);grid-template-columns:auto 1fr;align-items:center;gap:6px 12px;font-size:12px;display:grid}.mg-kbd{border:1px solid var(--mg-border,#ffffff24);background:color-mix(in srgb, var(--mg-bg,#0c0d12) 80%, transparent);color:var(--mg-text,#fff);border-radius:5px;padding:2px 6px;font:600 11px/1.2 ui-monospace,SFMono-Regular,monospace;display:inline-block}.mg-toast{z-index:100000;background:color-mix(in srgb, var(--mg-surface-2,#1c1f2e) 94%, transparent);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid color-mix(in srgb, var(--mg-accent) 42%, var(--mg-border,#ffffff1f));color:var(--mg-text,#fff);pointer-events:none;white-space:nowrap;opacity:0;border-radius:999px;padding:7px 15px;font:500 13px/1.2 system-ui,-apple-system,sans-serif;transition:opacity .18s,transform .18s;position:fixed;top:88px;left:50%;transform:translate(-50%,calc(-50% - 6px));box-shadow:0 8px 24px #00000061}.mg-toast.mg-toast-show{opacity:1;transform:translate(-50%,-50%)}",
		".mg-folder-bar{box-sizing:border-box;flex-wrap:wrap;align-items:center;gap:6px;width:100%;padding:4px 14px 8px;display:flex;flex:none!important;height:auto!important;overflow:visible!important}html:not(.mg-active) .mg-folder-bar,html.mg-mode-avatars .mg-folder-bar,html.mg-mode-hidden .mg-folder-bar,.mg-folder-bar[hidden]{display:none!important}.mg-folder-pill{border:1px solid var(--mg-border,#ffffff1a);background:color-mix(in srgb, var(--mg-surface-2,#1d202d) 78%, transparent);max-width:100%;height:26px;color:var(--mg-text-muted,#98a0b3);cursor:pointer;white-space:nowrap;border-radius:999px;flex:none;align-items:center;gap:5px;padding:0 10px;font:600 12px/1 system-ui,-apple-system,sans-serif;transition:all .15s;display:inline-flex}.mg-folder-pill:hover{color:var(--mg-text,#fff);border-color:color-mix(in srgb, var(--mg-accent) 45%, transparent);background:var(--mg-surface-hover,#ffffff14)}.mg-folder-pill.mg-fp-active{background:color-mix(in srgb, var(--mg-fp-color,var(--mg-accent)) 20%, transparent);border-color:var(--mg-fp-color,var(--mg-accent));color:var(--mg-text,#fff)}.mg-folder-dot{border-radius:50%;flex:none;width:8px;height:8px}.mg-folder-cnt{opacity:.72;font-size:10.5px}html.mg-active [data-mg=sb-list-panel]{position:relative!important}.mg-folder-view{z-index:25;background:var(--messenger-card-background,var(--surface-background,#242526));box-sizing:border-box;flex-direction:column;gap:2px;padding:6px 12px 20px;display:flex;position:absolute;inset:0;overflow:hidden auto}.mg-folder-view[hidden],html:not(.mg-active) .mg-folder-view,html.mg-mode-avatars .mg-folder-view,html.mg-mode-hidden .mg-folder-view{display:none!important}.mg-fv-head{box-sizing:border-box;width:100%;color:var(--mg-text-muted,#98a0b3);justify-content:space-between;align-items:center;gap:8px;padding:6px 6px 10px;font:600 12px/1.2 system-ui,sans-serif;display:flex}.mg-fv-head-left{color:var(--mg-text,#eef0f6);align-items:center;gap:7px;display:inline-flex}.mg-fv-empty{box-sizing:border-box;text-align:center;white-space:normal;overflow-wrap:break-word;width:100%;max-width:260px;color:var(--mg-text-muted,#98a0b3);margin:0 auto;padding:28px 16px;font:400 13px/1.5 system-ui,sans-serif}.mg-fv-row{cursor:pointer;border-radius:14px;align-items:center;gap:12px;padding:8px 10px;transition:background-color .15s,opacity .14s;display:flex;position:relative;color:var(--mg-text,#eef0f6)!important;text-decoration:none!important}.mg-fv-row:hover{background:var(--mg-surface-hover,#ffffff14)}.mg-fv-row.mg-fv-current{background:color-mix(in srgb, var(--mg-accent) 15%, transparent);box-shadow:inset 3px 0 0 var(--mg-accent)}.mg-fv-row.mg-fv-dragging{opacity:.42}.mg-fv-row.mg-fv-drop-top:before,.mg-fv-row.mg-fv-drop-bot:after{content:\"\";background:var(--mg-accent,#ff4f9a);height:2px;box-shadow:0 0 8px color-mix(in srgb, var(--mg-accent,#ff4f9a) 70%, transparent);pointer-events:none;border-radius:999px;position:absolute;left:10px;right:10px}.mg-fv-row.mg-fv-drop-top:before{top:-2px}.mg-fv-row.mg-fv-drop-bot:after{bottom:-2px}.mg-fv-actions{z-index:2;background:color-mix(in srgb, var(--mg-surface-2,#1d202d) 90%, transparent);border:1px solid var(--mg-border,#ffffff1a);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);opacity:0;pointer-events:none;border-radius:999px;align-items:center;gap:2px;padding:3px 4px;transition:opacity .14s;display:inline-flex;position:absolute;top:50%;right:8px;transform:translateY(-50%);box-shadow:0 4px 14px #00000047}.mg-fv-row:hover .mg-fv-actions,.mg-fv-row:focus-within .mg-fv-actions{opacity:1;pointer-events:auto}.mg-fv-av{object-fit:cover;border-radius:50%;flex:none;width:48px;height:48px}.mg-fv-ph{background:linear-gradient(135deg, var(--mg-accent), color-mix(in srgb, var(--mg-accent) 55%, #4f46e5));color:#fff;place-items:center;font:700 18px/1 system-ui,sans-serif;display:grid}.mg-fv-meta{flex-direction:column;flex:1;gap:2px;min-width:0;display:flex}.mg-fv-name{text-overflow:ellipsis;white-space:nowrap;font:500 14.5px/1.3 system-ui,-apple-system,sans-serif;overflow:hidden}.mg-fv-sub{color:var(--mg-text-muted,#98a0b3);font:400 11.5px/1.2 system-ui,sans-serif}.mg-fv-rm{width:26px;height:26px;color:var(--mg-text-muted,#98a0b3);cursor:pointer;background:0 0;border:0;border-radius:50%;place-items:center;padding:0;transition:background-color .14s,color .14s;display:grid}.mg-fv-rm:hover{background:var(--mg-accent);color:#fff}html.mg-active [data-mg-alias]{font-size:0!important;line-height:0!important}html.mg-active [data-mg-alias]>*{display:none!important}html.mg-active [data-mg-alias]:before{content:attr(data-mg-alias);color:var(--mg-text,var(--primary-text,inherit));font-size:15px;font-weight:500;line-height:1.33;display:inline}html.mg-active [data-mg=chat-header] [data-mg-alias]:before,html.mg-active [data-mg=info-card] [data-mg-alias]:before{font-size:17px;font-weight:600}html.mg-active [data-mg=chat-hdr-actions]{flex-direction:row!important;flex:none!important;justify-content:flex-end!important;align-items:center!important;gap:4px!important;width:auto!important;max-width:none!important;margin-right:4px!important;display:flex!important}html.mg-active [data-mg=chat-hdr-actions-wrap]{flex:none!important;width:auto!important;max-width:none!important}.mg-chat-note-btn{cursor:pointer;width:36px;height:36px;color:var(--mwp-header-button-color,var(--mg-accent));background:0 0;border:0;border-radius:50%;flex:none;place-items:center;margin:0;padding:0;transition:background-color .15s,transform .14s;display:grid;position:relative}.mg-chat-note-btn:hover{background:var(--hover-overlay,#ffffff1a)}.mg-chat-note-btn.mg-has-note:after{content:\"\";background:var(--mg-accent);width:7px;height:7px;box-shadow:0 0 0 2px var(--mg-surface,#14161f);border-radius:50%;position:absolute;top:6px;right:6px}.mg-info-actions{box-sizing:border-box;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:10px 8px;width:100%;padding:12px 10px 4px;display:flex}html:not(.mg-active) .mg-info-actions{display:none!important}.mg-info-act{cursor:pointer;min-width:50px;color:var(--mg-text,var(--primary-text,#e4e6eb));background:0 0;border:0;flex-direction:column;align-items:center;gap:6px;padding:0;font:400 12px/1.2 system-ui,-apple-system,Segoe UI,sans-serif;display:flex}.mg-info-act-circle{background:var(--secondary-button-background,#ffffff1a);width:36px;height:36px;color:var(--primary-icon,#e4e6eb);border-radius:50%;place-items:center;transition:background-color .15s,color .15s,transform .12s;display:grid;position:relative}.mg-info-act:hover .mg-info-act-circle{background:color-mix(in srgb, var(--mg-accent) 26%, var(--secondary-button-background,#ffffff1a));color:#fff}.mg-info-act.mg-ia-on .mg-info-act-circle{background:color-mix(in srgb, var(--mg-accent) 24%, var(--secondary-button-background,#ffffff1a));color:var(--mg-accent)}.mg-info-act:active .mg-info-act-circle{transform:scale(.94)}.mg-info-act-label{color:var(--mg-text,var(--primary-text,#e4e6eb));white-space:nowrap;font-size:12px}html:not(.mg-active) .mg-chat-note-btn,html:not(.mg-active) .mg-note-popover,html:not(.mg-active) .mg-snippet-btn,html:not(.mg-active) .mg-snippet-popup,html:not(.mg-active) .mg-modal-backdrop{display:none!important}.mg-note-popover{z-index:99985;background:color-mix(in srgb, var(--mg-surface,#14161f) 96%, transparent);-webkit-backdrop-filter:blur(18px)saturate(150%);backdrop-filter:blur(18px)saturate(150%);border:1px solid color-mix(in srgb, var(--mg-accent) 30%, var(--mg-border,#ffffff1f));width:310px;max-width:90vw;color:var(--mg-text,#eef0f6);border-radius:16px;flex-direction:column;gap:9px;padding:12px 14px;font:13px/1.4 system-ui,-apple-system,sans-serif;display:flex;position:fixed;box-shadow:0 16px 42px #00000080}.mg-note-popover[hidden]{display:none!important}.mg-note-head{justify-content:space-between;align-items:center;gap:8px;display:flex}.mg-note-title{align-items:center;gap:6px;min-width:0;font-size:13px;font-weight:600;display:flex}.mg-note-title span{text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.mg-note-title svg{color:var(--mg-accent);flex:none}.mg-textarea{resize:vertical;box-sizing:border-box;border:1px solid var(--mg-border,#ffffff1f);background:color-mix(in srgb, var(--mg-bg,#0c0d12) 82%, transparent);width:100%;min-height:110px;max-height:280px;color:var(--mg-text,#fff);border-radius:10px;outline:none;padding:9px 10px;font:13px/1.45 system-ui,-apple-system,sans-serif}.mg-textarea:focus{border-color:var(--mg-accent);box-shadow:0 0 0 2px color-mix(in srgb, var(--mg-accent) 22%, transparent)}html.mg-active.mg-privacy .mg-note-popover .mg-textarea{filter:blur(6px);transition:filter .16s}html.mg-active.mg-privacy .mg-note-popover .mg-textarea:hover,html.mg-active.mg-privacy .mg-note-popover .mg-textarea:focus{filter:none}.mg-note-foot{color:var(--mg-text-muted,#98a0b3);justify-content:space-between;align-items:center;gap:6px;font-size:11px;display:flex}.mg-snippet-btn{cursor:pointer;width:36px;height:36px;color:var(--chat-composer-button-color,var(--mg-accent));background:0 0;border:0;border-radius:50%;flex:none;align-self:flex-end;place-items:center;margin:0 2px 0 0;padding:0;transition:background-color .15s,transform .12s;display:grid}.mg-snippet-btn:hover{background:var(--hover-overlay,#ffffff1a);transform:scale(1.06)}.mg-snippet-popup{z-index:99988;background:color-mix(in srgb, var(--mg-surface,#14161f) 96%, transparent);-webkit-backdrop-filter:blur(18px)saturate(150%);backdrop-filter:blur(18px)saturate(150%);border:1px solid color-mix(in srgb, var(--mg-accent) 34%, var(--mg-border,#ffffff1f));width:340px;max-width:90vw;max-height:260px;color:var(--mg-text,#eef0f6);border-radius:14px;flex-direction:column;gap:2px;padding:6px;font:13px/1.35 system-ui,-apple-system,sans-serif;display:flex;position:fixed;overflow-y:auto;box-shadow:0 14px 38px #00000085}.mg-snippet-popup[hidden]{display:none!important}.mg-snippet-head{letter-spacing:.06em;text-transform:uppercase;color:var(--mg-text-muted,#98a0b3);justify-content:space-between;align-items:center;padding:4px 8px 6px;font-size:11px;font-weight:700;display:flex}.mg-snippet-item{width:100%;color:var(--mg-text,#fff);text-align:left;cursor:pointer;background:0 0;border:0;border-radius:9px;flex-direction:column;gap:2px;padding:7px 10px;transition:background-color .12s;display:flex}.mg-snippet-item:hover,.mg-snippet-item.mg-sn-active{background:color-mix(in srgb, var(--mg-accent) 20%, transparent)}.mg-snippet-trig{color:var(--mg-accent);font:700 12.5px/1.2 ui-monospace,SFMono-Regular,monospace}.mg-snippet-prev{color:var(--mg-text-muted,#98a0b3);text-overflow:ellipsis;white-space:nowrap;font-size:12px;overflow:hidden}.mg-modal-backdrop{z-index:99998;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);background:#05060a85;justify-content:center;align-items:center;display:flex;position:fixed;inset:0}.mg-modal-backdrop[hidden]{display:none!important}.mg-modal{background:color-mix(in srgb, var(--mg-surface,#14161f) 97%, transparent);border:1px solid var(--mg-border,#ffffff1f);width:340px;max-width:92vw;color:var(--mg-text,#eef0f6);border-radius:16px;flex-direction:column;gap:12px;padding:16px 18px;font:13.5px/1.4 system-ui,-apple-system,sans-serif;display:flex;box-shadow:0 20px 56px #00000094}.mg-modal h3{margin:0;font-size:15.5px;font-weight:700;color:var(--mg-text,#eef0f6)!important}.mg-note-title,.mg-note-title span,.mg-check-item,.mg-check-left span{color:var(--mg-text,#eef0f6)!important}.mg-check-list{flex-direction:column;gap:6px;max-height:220px;display:flex;overflow-y:auto}.mg-check-item{background:color-mix(in srgb, var(--mg-surface-2,#1d202d) 75%, transparent);border:1px solid var(--mg-border,#ffffff14);cursor:pointer;border-radius:10px;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;display:flex}.mg-check-item:hover{border-color:color-mix(in srgb, var(--mg-accent) 45%, transparent)}.mg-check-left{align-items:center;gap:8px;min-width:0;display:inline-flex}.mg-color-dots{align-items:center;gap:6px;display:flex}.mg-cdot{cursor:pointer;border:2px solid #0000;border-radius:50%;width:18px;height:18px;padding:0}.mg-cdot.mg-cdot-on{border-color:#fff;transform:scale(1.12)}.mg-subtabs{background:color-mix(in srgb, var(--mg-bg,#0c0d12) 72%, transparent);border:1px solid var(--mg-border,#ffffff14);border-radius:10px;grid-template-columns:repeat(5,1fr);gap:3px;padding:3px;display:grid}.mg-subtabs button{color:var(--mg-text-muted,#98a0b3);cursor:pointer;background:0 0;border:0;border-radius:7px;padding:6px 3px;font:600 11px/1 system-ui,sans-serif}.mg-subtabs button.mg-sub-on{background:var(--mg-accent);color:#fff}",
		".mg-fmt-btn{cursor:pointer;width:36px;height:36px;color:var(--chat-composer-button-color,var(--mg-accent));letter-spacing:-.02em;background:0 0;border:0;border-radius:50%;flex:none;align-self:flex-end;place-items:center;margin:0 4px 0 0;padding:0;font:700 13.5px/1 system-ui,-apple-system,sans-serif;transition:background-color .15s,transform .12s,color .15s;display:grid;position:relative}.mg-fmt-btn:hover{background:var(--hover-overlay,#ffffff1a);transform:scale(1.06)}.mg-fmt-btn.mg-fmt-auto-on{background:color-mix(in srgb, var(--mg-accent) 22%, transparent);color:var(--mg-accent)}.mg-fmt-btn.mg-fmt-auto-on:after{content:\"\";background:var(--mg-accent);width:6px;height:6px;box-shadow:0 0 0 2px var(--mg-surface,#14161f);border-radius:50%;position:absolute;top:6px;right:5px}html:not(.mg-active) .mg-fmt-btn,html:not(.mg-active) .mg-fmt-bar,html:not(.mg-active) .mg-fmt-pop{display:none!important}.mg-fmt-bar{z-index:99992;background:color-mix(in srgb, var(--mg-surface,#14161f) 96%, transparent);-webkit-backdrop-filter:blur(16px)saturate(150%);backdrop-filter:blur(16px)saturate(150%);border:1px solid color-mix(in srgb, var(--mg-accent) 36%, var(--mg-border,#ffffff1f));border-radius:12px;align-items:center;gap:2px;padding:4px 5px;display:inline-flex;position:fixed;transform:translate(-50%);box-shadow:0 12px 32px #00000085}.mg-fmt-bar[hidden]{display:none!important}.mg-fmt-tbtn{min-width:28px;height:28px;color:var(--mg-text,#eef0f6);cursor:pointer;background:0 0;border:0;border-radius:8px;justify-content:center;align-items:center;padding:0 7px;font:600 12.5px/1 system-ui,-apple-system,sans-serif;transition:background-color .12s,color .12s;display:inline-flex}.mg-fmt-tbtn:hover{background:color-mix(in srgb, var(--mg-accent) 24%, transparent);color:#fff}.mg-fmt-tbtn.mg-fmt-italic{font-family:Georgia,serif;font-style:italic}.mg-fmt-tbtn.mg-fmt-strike{text-decoration:line-through}.mg-fmt-tbtn.mg-fmt-code{font-family:ui-monospace,SFMono-Regular,monospace;font-size:11.5px}.mg-fmt-div{background:var(--mg-border,#ffffff24);width:1px;height:18px;margin:0 3px}.mg-fmt-pop{z-index:99993;background:color-mix(in srgb, var(--mg-surface,#14161f) 97%, transparent);-webkit-backdrop-filter:blur(18px)saturate(150%);backdrop-filter:blur(18px)saturate(150%);border:1px solid color-mix(in srgb, var(--mg-accent) 32%, var(--mg-border,#ffffff1f));width:344px;max-width:92vw;max-height:70vh;color:var(--mg-text,#eef0f6);border-radius:16px;flex-direction:column;gap:10px;padding:12px 13px;font:13px/1.35 system-ui,-apple-system,sans-serif;display:flex;position:fixed;overflow-y:auto;box-shadow:0 16px 44px #0000008f}.mg-fmt-pop[hidden]{display:none!important}.mg-fmt-grid{grid-template-columns:repeat(2,1fr);gap:5px;display:grid}.mg-fmt-chip{box-sizing:border-box;border:1px solid var(--mg-border,#ffffff14);background:color-mix(in srgb, var(--mg-surface-2,#1d202d) 78%, transparent);min-height:34px;color:var(--mg-text,#eef0f6);text-align:left;cursor:pointer;border-radius:9px;justify-content:space-between;align-items:center;gap:6px;padding:6px 9px;font:500 12.5px/1.2 system-ui,-apple-system,sans-serif;transition:border-color .14s,background-color .14s;display:flex}.mg-fmt-pop .mg-row-label small{white-space:nowrap;text-overflow:ellipsis;max-width:245px;overflow:hidden}.mg-fmt-chip:hover{border-color:color-mix(in srgb, var(--mg-accent) 55%, transparent);background:color-mix(in srgb, var(--mg-accent) 14%, transparent)}.mg-fmt-chip.mg-fc-on{border-color:var(--mg-accent);background:color-mix(in srgb, var(--mg-accent) 22%, transparent);box-shadow:0 0 0 1px color-mix(in srgb, var(--mg-accent) 35%, transparent)}.mg-fmt-chip small{color:var(--mg-text-muted,#98a0b3);font-size:10.5px;font-family:Consolas,Cascadia Mono,Courier New,ui-monospace,monospace!important}.mg-md-bold{font-weight:800!important}.mg-md-italic{font-family:Georgia,Times New Roman,serif!important;font-style:italic!important}.mg-md-strike{text-decoration:line-through!important}.mg-md-mono{letter-spacing:.02em;font-family:Consolas,Cascadia Mono,Courier New,ui-monospace,monospace!important;font-size:12.5px!important}.mg-md-code{background:color-mix(in srgb, var(--mg-bg,#0c0d12) 75%, transparent);border:1px solid var(--mg-border,#ffffff24);border-radius:5px;padding:2px 6px;font-family:Consolas,Cascadia Mono,Courier New,ui-monospace,monospace!important;font-size:11.5px!important}",
		".mg-chat-unsend-btn{cursor:pointer;width:36px;height:36px;color:var(--mwp-header-button-color,var(--mg-accent));background:0 0;border:0;border-radius:50%;flex:none;place-items:center;margin:0;padding:0;transition:background-color .15s,color .15s,transform .14s;display:grid;position:relative}.mg-chat-unsend-btn:hover{background:var(--hover-overlay,#ffffff1a)}.mg-chat-unsend-btn.mg-on{background:color-mix(in srgb, var(--mg-accent) 24%, transparent);color:var(--mg-accent)}html:not(.mg-active) .mg-chat-unsend-btn,html:not(.mg-active) .mg-bulk-bar,html:not(.mg-select-mode) .mg-bulk-bar{display:none!important}.mg-bulk-bar{z-index:99986;background:color-mix(in srgb, var(--mg-surface,#14161f) 96%, transparent);-webkit-backdrop-filter:blur(16px)saturate(150%);backdrop-filter:blur(16px)saturate(150%);border:1px solid color-mix(in srgb, var(--mg-accent) 40%, var(--mg-border,#ffffff1f));color:var(--mg-text,#eef0f6);box-sizing:border-box;border-radius:14px;flex-wrap:wrap;align-items:center;gap:6px;max-width:calc(100vw - 24px);padding:7px 10px;font:500 12.5px/1.2 system-ui,-apple-system,sans-serif;display:flex;position:fixed;transform:translate(-50%);box-shadow:0 12px 34px #00000080}.mg-bulk-bar[hidden]{display:none!important}.mg-bulk-count{color:var(--mg-accent);white-space:nowrap;padding:0 4px;font-weight:700}.mg-bulk-btn{border:1px solid var(--mg-border,#ffffff1f);background:color-mix(in srgb, var(--mg-surface-2,#1d202d) 88%, transparent);color:var(--mg-text,#eef0f6);cursor:pointer;white-space:nowrap;border-radius:8px;padding:6px 10px;font:600 12px/1 system-ui,sans-serif;transition:background-color .14s,border-color .14s,color .14s}.mg-bulk-btn:hover:not(:disabled){border-color:var(--mg-accent);background:color-mix(in srgb, var(--mg-accent) 18%, transparent)}.mg-bulk-btn:disabled{opacity:.4;cursor:not-allowed}.mg-bulk-btn-danger{color:#fff;background:#dc2626;border-color:#dc2626}.mg-bulk-btn-danger:hover:not(:disabled){background:#ef4444;border-color:#ef4444}.mg-bulk-btn-accent{background:var(--mg-accent);border-color:var(--mg-accent);color:#fff}.mg-bulk-btn-accent:hover:not(:disabled){background:color-mix(in srgb, var(--mg-accent) 84%, #fff)}.mg-bulk-prog{color:var(--mg-text,#fff);align-items:center;gap:8px;font-weight:600;display:inline-flex}.mg-bulk-track{background:#ffffff24;border-radius:999px;width:110px;height:6px;overflow:hidden}.mg-bulk-fill{background:var(--mg-accent);border-radius:999px;height:100%;transition:width .2s}html.mg-active.mg-select-mode [role=log] [aria-roledescription=message][data-mg-selectable=\"1\"]{cursor:pointer!important;-webkit-user-select:none!important;user-select:none!important;border-radius:12px!important;transition:background-color .14s,box-shadow .14s!important;position:relative!important}html.mg-active.mg-select-mode [role=log] [aria-roledescription=message][data-mg-selectable=\"1\"]:hover{background:color-mix(in srgb, var(--mg-accent) 10%, transparent)!important}html.mg-active.mg-select-mode [role=log] [aria-roledescription=message][data-mg-selectable=\"1\"].mg-msg-selected{background:color-mix(in srgb, var(--mg-accent) 18%, transparent)!important;box-shadow:inset 3px 0 0 var(--mg-accent)!important}html.mg-active.mg-select-mode [role=log] [aria-roledescription=message][data-mg-selectable=\"1\"]:before{content:\"\";border:2px solid color-mix(in srgb, var(--mg-text-muted,#98a0b3) 65%, transparent);background:color-mix(in srgb, var(--mg-surface,#14161f) 88%, transparent);z-index:6;pointer-events:none;box-sizing:border-box;border-radius:50%;width:18px;height:18px;transition:all .14s;position:absolute;top:50%;left:6px;transform:translateY(-50%)}html.mg-active.mg-select-mode [role=log] [aria-roledescription=message][data-mg-selectable=\"1\"].mg-msg-selected:before{border-color:var(--mg-accent);background:var(--mg-accent);box-shadow:0 0 0 2px color-mix(in srgb, var(--mg-accent) 30%, transparent)}html.mg-active.mg-select-mode [role=log] [aria-roledescription=message][data-mg-selectable=\"1\"].mg-msg-selected:after{content:\"✓\";text-align:center;color:#fff;z-index:7;pointer-events:none;place-items:center;width:18px;height:18px;font:800 11px/18px system-ui,sans-serif;display:grid;position:absolute;top:50%;left:6px;transform:translateY(-50%)}",
		".mg-msg-actions{opacity:0;pointer-events:none;flex:none;align-items:center;gap:2px;transition:opacity .12s;display:inline-flex}.mg-msg-actions.mg-ma-mine{flex-direction:row-reverse}[role=row]:hover .mg-msg-actions,[aria-roledescription=message]:hover .mg-msg-actions,[role=article]:hover .mg-msg-actions,[role=toolbar]:hover .mg-msg-actions{opacity:1;pointer-events:auto}.mg-msg-actions:has(.mg-ma-btn:focus-visible){opacity:1;pointer-events:auto}.mg-ma-btn{width:28px;height:28px;color:var(--secondary-icon,var(--mg-text-muted,#98a0b3));cursor:pointer;background:0 0;border:0;border-radius:50%;place-items:center;padding:0;transition:background-color .14s,color .14s,transform .12s;display:grid}.mg-ma-btn:hover{background:var(--mg-surface-hover,#ffffff1a);color:var(--mg-text,var(--primary-text,#eef0f6))}.mg-ma-btn:active{transform:scale(.92)}.mg-ma-btn.mg-ma-danger:hover{color:#ef4444;background:#ef444426}.mg-ma-btn.mg-ma-copied{background:#10b98124;color:#10b981!important}html.mg-active.mg-hide-msg-more:not(.mg-select-mode) [data-mg-more-wrap=\"1\"]{opacity:0!important;pointer-events:none!important;flex:0 0 0!important;width:0!important;min-width:0!important;height:0!important;margin:0!important;padding:0!important;overflow:hidden!important}html.mg-select-mode .mg-msg-actions{display:none!important}html.mg-msg-menu-stealth [role=menu]{opacity:0!important;pointer-events:none!important;transition:none!important}.mg-ma-chips{flex-wrap:wrap;gap:6px;display:flex}.mg-ma-chip{border:1px solid var(--mg-border,#ffffff1a);background:var(--mg-surface-2,#1d202d);color:var(--mg-text-muted,#98a0b3);cursor:pointer;border-radius:999px;align-items:center;gap:5px;padding:5px 10px;font:500 12px/1.2 system-ui,sans-serif;transition:background-color .14s,border-color .14s,color .14s;display:inline-flex}.mg-ma-chip:hover{border-color:color-mix(in srgb, var(--mg-accent,#ff4f9a) 45%, transparent);color:var(--mg-text,#eef0f6)}.mg-ma-chip.mg-ma-chip-on{background:color-mix(in srgb, var(--mg-accent,#ff4f9a) 18%, transparent);border-color:var(--mg-accent,#ff4f9a);color:var(--mg-text,#eef0f6)}",
		".mg-gif-tabs{box-sizing:border-box;flex:none;width:100%;padding:10px 16px 0}.mg-gif-seg{background:var(--mg-surface-2,#ffffff0f);box-sizing:border-box;border-radius:10px;grid-template-columns:1fr 1fr;gap:3px;padding:3px;display:grid}.mg-gif-tab{height:26px;color:var(--mg-text-muted,var(--secondary-text,#98a0b3));white-space:nowrap;cursor:pointer;background:0 0;border:0;border-radius:7px;justify-content:center;align-items:center;gap:5px;padding:0 6px;font:600 12px/1 system-ui,-apple-system,sans-serif;transition:background-color .14s,color .14s,box-shadow .14s;display:inline-flex}.mg-gif-tab:hover{color:var(--mg-text,var(--primary-text,#eef0f6))}.mg-gif-tab.mg-gif-tab-on{background:var(--mg-surface,#ffffff24);color:var(--mg-text,var(--primary-text,#eef0f6));box-shadow:0 1px 4px #00000047}.mg-gif-tab.mg-gif-tab-on svg{color:var(--mg-accent,#fbbf24)}[data-mg-gif-host=\"1\"].mg-gif-fav-mode>:not([data-mg-gif-tabs=\"1\"]):not([data-mg-gif-fav-panel=\"1\"]){display:none!important}.mg-gif-fav-panel{box-sizing:border-box;width:100%;min-height:0;color:var(--mg-text,var(--primary-text,#eef0f6));background:0 0;flex-direction:column;flex:1 1 0;display:flex}.mg-gif-search-row{flex:none;align-items:center;gap:6px;padding:8px 16px 6px;display:flex}.mg-gif-input{border:1px solid var(--mg-border,#ffffff1a);background:var(--mg-surface-2,#ffffff0f);min-width:0;height:32px;color:var(--mg-text,#eef0f6);box-sizing:border-box;border-radius:999px;outline:none;flex:auto;padding:0 11px;font:400 12.5px/1 system-ui,-apple-system,sans-serif}.mg-gif-input:focus{border-color:var(--mg-accent,#ff4f9a)}.mg-gif-add-btn{border:1px solid var(--mg-border,#ffffff1a);background:var(--mg-surface-2,#ffffff0f);width:32px;height:32px;color:var(--mg-text,#eef0f6);cursor:pointer;border-radius:50%;flex:0 0 32px;place-items:center;transition:background-color .14s,border-color .14s,color .14s;display:grid}.mg-gif-add-btn:hover{background:var(--mg-accent,#ff4f9a);border-color:var(--mg-accent,#ff4f9a);color:#fff}.mg-gif-grid-wrap{flex:auto;min-height:0;padding:4px 10px 10px;overflow-y:auto}.mg-gif-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;display:grid}.mg-gif-tile{background:var(--mg-surface-2,#ffffff0d);aspect-ratio:4/3;cursor:pointer;border:1px solid #0000;border-radius:10px;transition:border-color .14s,transform .12s;position:relative;overflow:hidden}.mg-gif-tile:hover{border-color:var(--mg-accent,#ff4f9a)}.mg-gif-tile:active{transform:scale(.97)}.mg-gif-tile.mg-gif-sending{pointer-events:none;opacity:.72}.mg-gif-thumb{object-fit:cover;width:100%;height:100%;display:block}.mg-gif-tile-actions{opacity:0;z-index:2;gap:4px;transition:opacity .14s;display:inline-flex;position:absolute;top:5px;right:5px}.mg-gif-tile:hover .mg-gif-tile-actions{opacity:1}.mg-gif-tile-btn{color:#eef0f6;cursor:pointer;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);background:#0c0d12c7;border:0;border-radius:50%;place-items:center;width:22px;height:22px;padding:0;transition:background-color .14s,color .14s;display:grid}.mg-gif-tile-btn:hover{background:var(--mg-accent,#ff4f9a);color:#fff}.mg-gif-tile-btn.mg-gif-tile-rm:hover{color:#fff;background:#ef4444}.mg-gif-busy{color:#fff;z-index:3;background:#0c0d12a6;place-items:center;font:600 12px/1 system-ui,sans-serif;display:grid;position:absolute;inset:0}.mg-gif-empty{text-align:center;height:100%;min-height:210px;color:var(--mg-text-muted,#98a0b3);box-sizing:border-box;flex-direction:column;justify-content:center;align-items:center;gap:6px;padding:18px;display:flex}.mg-gif-empty strong{color:var(--mg-text,#eef0f6);font:600 13.5px/1.3 system-ui,sans-serif}.mg-gif-empty small{max-width:240px;font:400 12px/1.4 system-ui,sans-serif}.mg-gif-foot{border-top:1px solid var(--mg-border,#ffffff14);color:var(--mg-text-muted,#98a0b3);flex:none;justify-content:space-between;align-items:center;padding:6px 12px 8px;font:500 11.5px/1 system-ui,sans-serif;display:flex}.mg-gif-foot-chk{cursor:pointer;-webkit-user-select:none;user-select:none;align-items:center;gap:6px;display:inline-flex}.mg-gif-foot-chk input{accent-color:var(--mg-accent,#ff4f9a);margin:0}.mg-gif-star-badge{color:#eef0f6;cursor:pointer;opacity:0;z-index:4;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);background:#0c0d12b8;border:0;border-radius:50%;place-items:center;width:24px;height:24px;padding:0;transition:opacity .14s,background-color .14s,color .14s,transform .12s;display:grid;position:absolute;top:6px;right:6px}:hover>.mg-gif-star-badge,.mg-gif-star-badge.mg-gif-starred,.mg-gif-star-badge:focus-visible{opacity:1}.mg-gif-star-badge:hover{color:#fbbf24;background:#0c0d12eb;transform:scale(1.08)}.mg-gif-star-badge.mg-gif-starred{color:#fbbf24;background:#0c0d12d1}.mg-ma-btn.mg-ma-starred,.mg-ma-btn.mg-ma-starred:hover{color:#fbbf24}"
	].join("\n");
	function injectStyles() {
		if (typeof _GM_addStyle === "function") _GM_addStyle(FULL_CSS);
		else {
			const style = document.createElement("style");
			style.textContent = FULL_CSS;
			(document.head || document.documentElement).append(style);
		}
	}
	var topTrigger = null;
	var hdrControls = null;
	var zenPill = null;
	var edgeHandle = null;
	var backTopBtn = null;
	var tooltipEl = null;
	var watchedScrollers = new WeakSet();
	function updateBackToTop() {
		if (!backTopBtn) return;
		if (!onMessages() || isMessengerMediaPath() || !state.settings.enabled || state.settings.listMode === "hidden") {
			backTopBtn.classList.remove("mg-btt-show");
			return;
		}
		const sidebar = document.querySelector("[data-mg=\"sidebar\"]");
		const sc = sidebar?.querySelector("[data-mg-scroll=\"list\"]");
		if (!sidebar || !sc || !isVisible(sidebar) || sc.scrollTop < 260) {
			backTopBtn.classList.remove("mg-btt-show");
			return;
		}
		const sr = sidebar.getBoundingClientRect();
		backTopBtn.style.left = `${Math.round(sr.left + sr.width / 2)}px`;
		backTopBtn.classList.add("mg-btt-show");
	}
	function bindListScrollWatcher(sc) {
		if (!sc || watchedScrollers.has(sc)) return;
		watchedScrollers.add(sc);
		sc.addEventListener("scroll", updateBackToTop, { passive: true });
	}
	function tagProfileDot(nav) {
		if (!nav) return;
		const profileBtn = nav.querySelector("[role=\"button\"][aria-label*=\"profile\" i], [role=\"button\"][aria-label*=\"Account\" i]");
		if (!profileBtn) return;
		let node = profileBtn;
		while (node && node.parentElement && node.parentElement !== nav) {
			const parent = node.parentElement;
			for (const sib of parent.children) {
				if (sib === node) continue;
				if (sib.tagName === "DIV" && sib.querySelector("span[data-visualcompletion=\"ignore\"]") && !sib.querySelector("svg, img")) {
					sib.dataset.mg = "profile-dot";
					return;
				}
			}
			node = parent;
		}
	}
	function setListMode(mode) {
		state.settings.listMode = mode;
		saveSettings();
		hooks.applyAll();
		toast({
			full: "Full chat list",
			avatars: "Compact avatars rail",
			hidden: "Chat list hidden"
		}[mode] || mode);
	}
	function cycleListMode() {
		const order = [
			"full",
			"avatars",
			"hidden"
		];
		setListMode(order[(order.indexOf(state.settings.listMode) + 1) % order.length]);
	}
	function toggleSetting(key, msgOn, msgOff) {
		state.settings[key] = !state.settings[key];
		saveSettings();
		hooks.applyAll();
		toast(state.settings[key] ? msgOn : msgOff);
	}
	function mountTopbarTrigger() {
		if (!onMessages()) return;
		const nav = document.querySelector("[role=\"banner\"] [role=\"navigation\"][aria-label=\"Account Controls and Settings\"]") || document.querySelector("[role=\"banner\"] [aria-label=\"Notifications\"]")?.closest("[role=\"navigation\"]");
		if (!topTrigger) topTrigger = h("button", {
			class: "mg-top-trigger",
			type: "button",
			title: "Messenger Enhancer Settings (Alt+G)",
			"aria-label": "Messenger Enhancer Settings",
			onClick: (e) => {
				e.preventDefault();
				e.stopPropagation();
				hooks.openDrawer();
			}
		}, svgIcon("brand", 20));
		if (nav) {
			if (!nav.contains(topTrigger)) nav.insertBefore(topTrigger, nav.firstChild);
			tagProfileDot(nav);
		}
	}
	function mountSidebarHeaderControls() {
		if (!onMessages()) return;
		const hdr = document.querySelector("[data-mg=\"sb-header\"]");
		if (!hdr) return;
		const settingsBtn = hdr.querySelector("[role=\"button\"][aria-label=\"Settings, help and more\"]");
		const composeBtn = hdr.querySelector("a[href=\"/messages/new/\"]");
		const nativeBtn = settingsBtn || composeBtn || hdr.querySelector("[role=\"button\"]");
		if (!nativeBtn) return;
		let btnGroup = nativeBtn.parentElement;
		if (settingsBtn && composeBtn) while (btnGroup && btnGroup !== hdr && !btnGroup.contains(composeBtn)) btnGroup = btnGroup.parentElement;
		else while (btnGroup && btnGroup !== hdr && btnGroup.getBoundingClientRect().width < 70 && !btnGroup.querySelector("h1")) btnGroup = btnGroup.parentElement;
		if (!btnGroup || btnGroup.querySelector("h1")) return;
		if (!hdrControls) hdrControls = h("div", { class: "mg-hdr-controls" }, h("button", {
			class: "mg-icon-btn",
			type: "button",
			dataset: { mgAct: "compact" },
			title: "Compact avatars rail (Alt+C)",
			onClick: (e) => {
				e.preventDefault();
				e.stopPropagation();
				setListMode("avatars");
			}
		}, svgIcon("sidebar", 19)), h("button", {
			class: "mg-icon-btn",
			type: "button",
			dataset: { mgAct: "hide" },
			title: "Hide chat list (Alt+C)",
			onClick: (e) => {
				e.preventDefault();
				e.stopPropagation();
				setListMode("hidden");
			}
		}, svgIcon("collapseLeft", 19)));
		if (!btnGroup.contains(hdrControls)) btnGroup.insertBefore(hdrControls, btnGroup.firstChild);
		const btnCol = btnGroup.parentElement;
		if (btnCol && btnCol.parentElement && btnCol.parentElement.children.length === 2) {
			btnCol.dataset.mg = "sb-hdr-btns";
			const titleCol = [...btnCol.parentElement.children].find((c) => c !== btnCol);
			if (titleCol && titleCol.querySelector("h1")) titleCol.dataset.mg = "sb-hdr-title";
		}
	}
	function ensureFloatingControls() {
		if (!document.body) return;
		if (!edgeHandle) {
			edgeHandle = h("button", {
				class: "mg-edge-handle",
				type: "button",
				hidden: true,
				title: "Expand chat list (Alt+C)",
				onClick: () => {
					setListMode(state.settings.listMode === "hidden" ? "avatars" : "full");
				}
			}, svgIcon("expandRight", 14));
			document.body.append(edgeHandle);
		}
		const showEdge = onMessages() && !isMessengerMediaPath() && state.settings.enabled && state.settings.listMode !== "full";
		edgeHandle.hidden = !showEdge;
		edgeHandle.title = state.settings.listMode === "hidden" ? "Show compact avatars rail (Alt+C)" : "Expand full chat list (Alt+C)";
		if (!zenPill) {
			zenPill = h("div", {
				class: "mg-zen-pill",
				hidden: true
			}, h("button", {
				class: "mg-icon-btn",
				type: "button",
				dataset: { mgPill: "sidebar" },
				title: "Cycle chat list (Alt+C)",
				onClick: cycleListMode
			}, svgIcon("sidebar", 16)), h("button", {
				class: "mg-icon-btn",
				type: "button",
				dataset: { mgPill: "info" },
				title: "Toggle right info panel (Alt+I)",
				onClick: () => toggleSetting("hideInfo", "Info panel hidden", "Info panel shown")
			}, svgIcon("info", 16)), h("button", {
				class: "mg-icon-btn",
				type: "button",
				dataset: { mgPill: "blur" },
				title: "Toggle Privacy Blur (Alt+B)",
				onClick: () => toggleSetting("privacyBlur", "Privacy blur enabled", "Privacy blur off")
			}, svgIcon("eyeOff", 16)), h("button", {
				class: "mg-icon-btn",
				type: "button",
				dataset: { mgPill: "zen" },
				title: "Toggle Zen Mode (Alt+H)",
				onClick: () => toggleSetting("zenMode", "Zen Mode enabled", "Facebook navbar restored")
			}, svgIcon("zen", 16)), h("button", {
				class: "mg-icon-btn",
				type: "button",
				dataset: { mgPill: "settings" },
				title: "Messenger Enhancer Settings (Alt+G)",
				onClick: () => hooks.openDrawer()
			}, svgIcon("brand", 17)));
			document.body.append(zenPill);
		}
		const showPill = onMessages() && !isMessengerMediaPath() && (state.settings.zenMode || !topTrigger?.isConnected);
		zenPill.hidden = !showPill;
		zenPill.querySelector("[data-mg-pill=\"sidebar\"]")?.classList.toggle("mg-on", state.settings.listMode !== "full");
		zenPill.querySelector("[data-mg-pill=\"info\"]")?.classList.toggle("mg-on", !!state.settings.hideInfo);
		zenPill.querySelector("[data-mg-pill=\"blur\"]")?.classList.toggle("mg-on", !!state.settings.privacyBlur);
		zenPill.querySelector("[data-mg-pill=\"zen\"]")?.classList.toggle("mg-on", !!state.settings.zenMode);
		if (!backTopBtn) {
			backTopBtn = h("button", {
				class: "mg-back-top",
				type: "button",
				title: "Back to top of chat list",
				onClick: (e) => {
					e.preventDefault();
					e.stopPropagation();
					pausePreload(true);
					const sc = document.querySelector("[data-mg=\"sidebar\"] [data-mg-scroll=\"list\"]");
					if (sc) sc.scrollTo({
						top: 0,
						behavior: "smooth"
					});
				}
			}, svgIcon("up", 15), h("span", {}, "Top"));
			document.body.append(backTopBtn);
		}
		updateBackToTop();
		if (!tooltipEl) {
			tooltipEl = h("div", { class: "mg-tooltip" });
			document.body.append(tooltipEl);
			document.addEventListener("pointerover", (e) => {
				if (!tooltipEl) return;
				if (!document.documentElement.classList.contains("mg-mode-avatars")) {
					tooltipEl.classList.remove("mg-tip-show");
					return;
				}
				const target = e.target?.closest("[data-mg-tip]");
				if (!target) {
					tooltipEl.classList.remove("mg-tip-show");
					return;
				}
				const text = target.dataset.mgTip;
				if (!text) return;
				const r = target.getBoundingClientRect();
				tooltipEl.textContent = text;
				tooltipEl.style.left = `${Math.round(r.right + 12)}px`;
				tooltipEl.style.top = `${Math.round(r.top + r.height / 2 - 15)}px`;
				tooltipEl.classList.add("mg-tip-show");
			}, true);
			document.addEventListener("pointerout", (e) => {
				if (e.target?.closest?.("[data-mg-tip]")) tooltipEl?.classList.remove("mg-tip-show");
			}, true);
		}
	}
	function renderAppearanceTab(drawerBody, rerender) {
		const swatches = h("div", { class: "mg-swatch-grid" }, Object.entries(THEMES).map(([id, t]) => h("button", {
			type: "button",
			class: `mg-swatch${state.settings.theme === id ? " mg-selected" : ""}`,
			onClick: () => {
				state.settings.theme = id;
				state.settings.customAccent = "";
				saveSettings();
				hooks.applyAll();
				rerender();
			}
		}, h("span", {
			class: "mg-swatch-dot",
			style: { background: t.swatch }
		}), h("span", {}, t.name))));
		const accentPicker = h("input", {
			class: "mg-color",
			type: "color",
			value: state.settings.customAccent || THEMES[state.settings.theme]?.accent || "#ff4f9a",
			onInput: (e) => {
				state.settings.customAccent = e.target.value;
				applyThemeTokens();
			},
			onChange: () => {
				saveSettings();
				rerender();
			}
		});
		const resetAccentBtn = state.settings.customAccent ? h("button", {
			class: "mg-btn mg-btn-sm",
			type: "button",
			onClick: () => {
				state.settings.customAccent = "";
				saveSettings();
				hooks.applyAll();
				rerender();
			}
		}, "Reset") : null;
		const chatOverrideSeg = h("div", { class: "mg-seg" }, [
			["off", "Off"],
			["default", "Default Blue"],
			["theme", "Match Theme"]
		].map(([mode, label]) => h("button", {
			type: "button",
			class: state.settings.chatThemeOverride === mode ? "mg-seg-on" : "",
			onClick: () => {
				state.settings.chatThemeOverride = mode;
				saveSettings();
				applyThemeTokens();
				syncChatThemeOverride();
				rerender();
			}
		}, label)));
		const fontVal = h("small", {}, `${state.settings.messageFontSize}px`);
		const fontRange = h("input", {
			class: "mg-range",
			type: "range",
			min: 13,
			max: 18,
			step: 1,
			value: state.settings.messageFontSize,
			onInput: (e) => {
				state.settings.messageFontSize = Number(e.target.value);
				fontVal.textContent = `${state.settings.messageFontSize}px`;
				applyThemeTokens();
			},
			onChange: () => saveSettings()
		});
		drawerBody.append(h("div", { class: "mg-section" }, makeToggleRow("Enable Messenger Enhancer", "Master toggle for all themes & layout mods", state.settings.enabled, (v) => {
			state.settings.enabled = v;
			saveSettings();
			hooks.applyAll();
		})), h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, "Theme Preset"), swatches, h("div", { class: "mg-row" }, h("div", { class: "mg-row-label" }, h("strong", {}, "Custom Accent"), h("small", {}, "Override active theme highlight color")), h("div", { class: "mg-color-wrap" }, resetAccentBtn, accentPicker))), h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, "Override All Chat Themes"), h("small", { style: { color: "var(--mg-text-muted)" } }, "Replaces per-chat Messenger wallpapers, colors, icons & bubbles with a uniform look"), chatOverrideSeg), h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, "Visual Polish"), makeToggleRow("Ambient Glow", "Subtle accent aura behind the chat canvas", state.settings.ambientGlow, (v) => {
			state.settings.ambientGlow = v;
			saveSettings();
			applyThemeTokens();
		}), makeToggleRow("Ultra-Thin Scrollbars", "Clean slim scrollbars on chat list & messages", state.settings.cleanScrollbars, (v) => {
			state.settings.cleanScrollbars = v;
			saveSettings();
			applyThemeTokens();
		}), makeToggleRow("Hide Far-Right Page Scrollbar", "Removes browser edge scrollbar", state.settings.hidePageScrollbar, (v) => {
			state.settings.hidePageScrollbar = v;
			saveSettings();
			applyThemeTokens();
		}), makeToggleRow("Hide Account Red Dot", "Removes the red notification dot on your top-right profile avatar", state.settings.hideProfileDot, (v) => {
			state.settings.hideProfileDot = v;
			saveSettings();
			applyThemeTokens();
		}), h("div", { class: "mg-row" }, h("div", { class: "mg-row-label" }, h("strong", {}, "Message Font Size"), fontVal), fontRange)));
	}
	function gmFetch(url, options = {}) {
		return new Promise((resolve, reject) => {
			if (typeof _GM_xmlhttpRequest === "function") _GM_xmlhttpRequest({
				method: options.method || "GET",
				url,
				headers: options.headers || {},
				data: options.body || void 0,
				onload: (res) => {
					resolve({
						ok: res.status >= 200 && res.status < 300,
						status: res.status,
						text: () => Promise.resolve(res.responseText),
						json: () => Promise.resolve(JSON.parse(res.responseText || "{}"))
					});
				},
				onerror: () => reject(new Error("Network error (check @connect permission)")),
				ontimeout: () => reject(new Error("Request timed out"))
			});
			else fetch(url, options).then((res) => resolve({
				ok: res.ok,
				status: res.status,
				text: () => res.text(),
				json: () => res.json()
			}), reject);
		});
	}
	async function cloudPush(silent = false) {
		if (!state.cloud.gistToken) {
			if (!silent) toast("Add a GitHub token in Cloud & Backup first");
			return false;
		}
		const payload = JSON.stringify(exportBundle(), null, 2);
		const headers = {
			Authorization: `Bearer ${state.cloud.gistToken.trim()}`,
			Accept: "application/vnd.github+json",
			"Content-Type": "application/json"
		};
		try {
			const isUpdate = Boolean(state.cloud.gistId && state.cloud.gistId.trim());
			const url = isUpdate ? `https://api.github.com/gists/${encodeURIComponent(state.cloud.gistId.trim())}` : "https://api.github.com/gists";
			const body = JSON.stringify({
				description: "Messenger Enhancer — Settings & Pinned Chats Sync",
				...isUpdate ? {} : { public: false },
				files: { [GIST_FILENAME]: { content: payload } }
			});
			const res = await gmFetch(url, {
				method: isUpdate ? "PATCH" : "POST",
				headers,
				body
			});
			if (!res.ok) {
				const errText = await res.text().catch(() => "");
				throw new Error(`HTTP ${res.status}${errText ? ": " + errText.slice(0, 80) : ""}`);
			}
			const data = await res.json();
			if (typeof data.id === "string" && !isUpdate) state.cloud.gistId = data.id;
			state.cloud.provider = "gist";
			state.cloud.lastSyncAt = Date.now();
			state.cloud.lastSyncMsg = `Pushed ${new Date().toLocaleTimeString()}`;
			saveCloud();
			hooks.refreshDrawer();
			if (!silent) toast(isUpdate ? "Synced to GitHub Gist" : "Created private Gist & synced");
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
	async function cloudPull(silent = false) {
		if (!state.cloud.gistToken || !state.cloud.gistId) {
			if (!silent) toast("Enter both GitHub Token and Gist ID to pull");
			return false;
		}
		const headers = {
			Authorization: `Bearer ${state.cloud.gistToken.trim()}`,
			Accept: "application/vnd.github+json"
		};
		try {
			const res = await gmFetch(`https://api.github.com/gists/${encodeURIComponent(state.cloud.gistId.trim())}`, {
				method: "GET",
				headers
			});
			if (!res.ok) throw new Error(`HTTP ${res.status}`);
			const files = (await res.json()).files || {};
			const file = files["messenger-enhancer-sync.json"] || files["messenger-glow-sync.json"] || Object.values(files)[0];
			if (!file?.content) throw new Error("Sync file not found in Gist");
			importBundle(JSON.parse(file.content), false);
			state.cloud.provider = "gist";
			state.cloud.lastSyncAt = Date.now();
			state.cloud.lastSyncMsg = `Pulled ${new Date().toLocaleTimeString()}`;
			saveCloud();
			hooks.applyAll();
			hooks.refreshDrawer();
			if (!silent) toast("Restored all settings, pins & tools from GitHub Gist");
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
	var autoSyncTimer = 0;
	function scheduleCloudPush() {
		if (!state.cloud.autoSync || !state.cloud.gistToken) return;
		window.clearTimeout(autoSyncTimer);
		autoSyncTimer = window.setTimeout(() => {
			cloudPush(true);
		}, 2e3);
	}
	function renderCloudTab(drawerBody, rerender) {
		const tokenInput = h("input", {
			class: "mg-input",
			type: "password",
			placeholder: "ghp_... (GitHub token with gist scope)",
			value: state.cloud.gistToken || "",
			onChange: (e) => {
				state.cloud.gistToken = e.target.value.trim();
				saveCloud();
			}
		});
		const gistIdInput = h("input", {
			class: "mg-input",
			type: "text",
			placeholder: "Leave blank to auto-create private Gist",
			value: state.cloud.gistId || "",
			onChange: (e) => {
				state.cloud.gistId = e.target.value.trim();
				saveCloud();
			}
		});
		const fileInput = h("input", {
			type: "file",
			accept: "application/json,.json",
			style: { display: "none" },
			onChange: async (e) => {
				const file = e.target.files?.[0];
				if (!file) return;
				try {
					const parsed = JSON.parse(await file.text());
					confirmModal({
						title: "Import JSON Backup?",
						message: `Import "${file.name}"? This will overwrite your current local settings, pins, folders, notes, aliases, and snippets.`,
						confirmLabel: "Import & Overwrite",
						onConfirm: () => {
							importBundle(parsed, true);
							hooks.applyAll();
							rerender();
							toast("Imported backup successfully");
						}
					});
				} catch {
					toast("Invalid JSON backup file");
				}
				fileInput.value = "";
			}
		});
		drawerBody.append(h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, "Violentmonkey Native Storage"), h("small", { style: { color: "var(--mg-text-muted)" } }, store.hasGM ? "Active via GM_setValue. Enable Sync inside Violentmonkey Settings (Google Drive / Dropbox / OneDrive / WebDAV) to sync automatically across all devices!" : "Running with localStorage fallback (install in Violentmonkey for GM storage & native sync).")), h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, "Optional GitHub Gist Cloud Sync"), h("small", { style: { color: "var(--mg-text-muted)" } }, "Sync settings & pinned chats directly to a private GitHub Gist without third-party servers."), tokenInput, gistIdInput, makeToggleRow("Auto-Push on Change", "Syncs changes automatically after 2s", state.cloud.autoSync, (v) => {
			state.cloud.autoSync = v;
			saveCloud();
		}), h("div", { class: "mg-btn-row" }, h("button", {
			class: "mg-btn mg-btn-primary",
			type: "button",
			onClick: () => {
				state.cloud.gistToken = tokenInput.value.trim();
				state.cloud.gistId = gistIdInput.value.trim();
				saveCloud();
				if (!state.cloud.gistToken || !state.cloud.gistId) {
					cloudPush(false);
					return;
				}
				confirmModal({
					title: "Overwrite GitHub Gist?",
					message: "This will overwrite your existing cloud backup in GitHub Gist with your current local settings, pins, folders, notes, aliases, and snippets.",
					confirmLabel: "Push & Overwrite",
					onConfirm: () => {
						cloudPush(false);
					}
				});
			}
		}, "Push to Cloud"), h("button", {
			class: "mg-btn",
			type: "button",
			onClick: () => {
				state.cloud.gistToken = tokenInput.value.trim();
				state.cloud.gistId = gistIdInput.value.trim();
				saveCloud();
				if (!state.cloud.gistToken || !state.cloud.gistId) {
					cloudPull(false);
					return;
				}
				confirmModal({
					title: "Pull from GitHub Gist?",
					message: "This will overwrite your current local settings, pins, folders, notes, aliases, and snippets with the backup stored in your GitHub Gist.",
					confirmLabel: "Pull & Overwrite",
					onConfirm: () => {
						cloudPull(false);
					}
				});
			}
		}, "Pull from Cloud")), state.cloud.lastSyncMsg ? h("small", { style: { color: "var(--mg-accent)" } }, state.cloud.lastSyncMsg) : null), h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, "Local JSON Backup"), fileInput, h("div", { class: "mg-btn-row" }, h("button", {
			class: "mg-btn",
			type: "button",
			onClick: () => {
				const blob = new Blob([JSON.stringify(exportBundle(), null, 2)], { type: "application/json" });
				const url = URL.createObjectURL(blob);
				h("a", {
					href: url,
					download: "messenger-enhancer-backup.json"
				}).click();
				setTimeout(() => URL.revokeObjectURL(url), 1e3);
				toast("Downloaded backup JSON");
			}
		}, "Export .json"), h("button", {
			class: "mg-btn",
			type: "button",
			onClick: () => fileInput.click()
		}, "Import .json")), h("div", { class: "mg-btn-row" }, h("button", {
			class: "mg-btn",
			type: "button",
			onClick: async () => {
				try {
					await navigator.clipboard.writeText(JSON.stringify(exportBundle(), null, 2));
					toast("Copied full backup JSON");
				} catch {
					toast("Clipboard blocked — use Export .json");
				}
			}
		}, "Copy JSON"), h("button", {
			class: "mg-btn",
			type: "button",
			onClick: () => {
				confirmModal({
					title: "Reset All Settings to Defaults?",
					message: "This will reset all theme, layout, and formatting preferences back to their default values. Your pins, folders, notes, aliases, and snippets will be kept.",
					confirmLabel: "Reset Defaults",
					onConfirm: () => {
						state.settings = { ...DEFAULT_SETTINGS };
						saveSettings();
						hooks.applyAll();
						rerender();
						toast("Settings reset to defaults");
					}
				});
			}
		}, "Reset Defaults"))));
	}
	function renderLayoutTab(drawerBody, rerender) {
		const modeSeg = h("div", { class: "mg-seg" }, [
			["full", "Full"],
			["avatars", "Avatars"],
			["hidden", "Hidden"]
		].map(([mode, label]) => h("button", {
			type: "button",
			class: state.settings.listMode === mode ? "mg-seg-on" : "",
			onClick: () => {
				setListMode(mode);
				rerender();
			}
		}, label)));
		const widthVal = h("small", {}, `${state.settings.sidebarWidth}px`);
		const widthRange = h("input", {
			class: "mg-range",
			type: "range",
			min: 260,
			max: 420,
			step: 10,
			value: state.settings.sidebarWidth,
			onInput: (e) => {
				state.settings.sidebarWidth = Number(e.target.value);
				widthVal.textContent = `${state.settings.sidebarWidth}px`;
				applyThemeTokens();
			},
			onChange: () => saveSettings()
		});
		const infoWidthVal = h("small", {}, `${state.settings.infoWidth}px`);
		const infoWidthRange = h("input", {
			class: "mg-range",
			type: "range",
			min: 240,
			max: 480,
			step: 10,
			value: state.settings.infoWidth,
			disabled: state.settings.hideInfo ? true : null,
			onInput: (e) => {
				state.settings.infoWidth = Number(e.target.value);
				infoWidthVal.textContent = `${state.settings.infoWidth}px`;
				applyThemeTokens();
			},
			onChange: () => saveSettings()
		});
		drawerBody.append(h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, "Chat List Sidebar"), modeSeg, h("div", { class: "mg-row" }, h("div", { class: "mg-row-label" }, h("strong", {}, "Full Sidebar Width"), widthVal), widthRange)), h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, "Collapsible Sections"), makeToggleRow("Collapse Chat Filter Tabs", "Hides All / Unread / Groups / Communities row (Alt+T)", state.settings.collapseTabs, (v) => {
			state.settings.collapseTabs = v;
			saveSettings();
			hooks.applyAll();
		}), makeToggleRow("Collapse Search Bar", "Hides Search Messenger bar to show more chats", state.settings.collapseSearch, (v) => {
			state.settings.collapseSearch = v;
			saveSettings();
			hooks.applyAll();
		}), makeToggleRow("Hide Right Info Panel", "Expands active conversation full width (Alt+I)", state.settings.hideInfo, (v) => {
			state.settings.hideInfo = v;
			saveSettings();
			hooks.applyAll();
			rerender();
		}), h("div", {
			class: "mg-row",
			style: state.settings.hideInfo ? { opacity: "0.45" } : void 0
		}, h("div", { class: "mg-row-label" }, h("strong", {}, "Right Info Panel Width"), infoWidthVal), infoWidthRange), makeToggleRow("Zen Mode (Hide Top Navbar)", "Hides Facebook top navigation bar cleanly (Alt+H)", state.settings.zenMode, (v) => {
			state.settings.zenMode = v;
			saveSettings();
			hooks.applyAll();
		})), h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, "Message Hover Actions"), makeToggleRow("Direct Hover Action Buttons", "Show Copy, Edit (when available), and menu buttons outside on message hover", state.settings.msgQuickActions, (v) => {
			state.settings.msgQuickActions = v;
			saveSettings();
			applyThemeTokens();
			refreshMessageToolbars();
			rerender();
		}), state.settings.msgQuickActions ? h("div", { class: "mg-ma-chips" }, [
			[
				"msgActionCopy",
				"copy",
				"Copy"
			],
			[
				"msgActionEdit",
				"edit",
				"Edit"
			],
			[
				"msgActionPin",
				"pin",
				"Pin"
			],
			[
				"msgActionForward",
				"forward",
				"Forward"
			],
			[
				"msgActionUnsend",
				"trash",
				"Unsend"
			]
		].map(([key, icon, label]) => h("button", {
			type: "button",
			class: `mg-ma-chip${state.settings[key] ? " mg-ma-chip-on" : ""}`,
			onClick: () => {
				state.settings[key] = !state.settings[key];
				saveSettings();
				applyThemeTokens();
				refreshMessageToolbars();
				rerender();
			}
		}, svgIcon(icon, 13), h("span", {}, label)))) : null, state.settings.msgQuickActions ? makeToggleRow("Hide ⋮ More Button", "Removes the 3-dot menu button when actions are placed outside", state.settings.msgHideMoreBtn, (v) => {
			state.settings.msgHideMoreBtn = v;
			saveSettings();
			applyThemeTokens();
			refreshMessageToolbars();
		}) : null), h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, "Privacy & Shortcuts"), makeToggleRow("Privacy Blur Mode", "Blurs chats & messages until hovered (Alt+B)", state.settings.privacyBlur, (v) => {
			state.settings.privacyBlur = v;
			saveSettings();
			applyThemeTokens();
		}), h("div", { class: "mg-kbd-grid" }, h("span", { class: "mg-kbd" }, "Alt + P"), h("span", {}, "Pin / unpin active chat"), h("span", { class: "mg-kbd" }, "Alt + C"), h("span", {}, "Cycle sidebar (Full / Avatars / Hidden)"), h("span", { class: "mg-kbd" }, "Alt + T"), h("span", {}, "Toggle filter tabs"), h("span", { class: "mg-kbd" }, "Alt + I"), h("span", {}, "Toggle right info panel"), h("span", { class: "mg-kbd" }, "Alt + H"), h("span", {}, "Toggle Zen Mode (hide top bar)"), h("span", { class: "mg-kbd" }, "Alt + B"), h("span", {}, "Toggle Privacy Blur"), h("span", { class: "mg-kbd" }, "Alt + N"), h("span", {}, "Open private note for active chat"), h("span", { class: "mg-kbd" }, "Alt + S"), h("span", {}, "Open quick reply snippets picker"), h("span", { class: "mg-kbd" }, "Alt + F"), h("span", {}, "Open Markdown & Font formatter"), h("span", { class: "mg-kbd" }, "Alt + X"), h("span", {}, "Toggle Bulk Unsend message select mode"), h("span", { class: "mg-kbd" }, "Alt + G"), h("span", {}, "Open / close this settings drawer"))));
	}
	function renderPinsTab(drawerBody, rerender, closeDrawer) {
		const currentId = parseThreadId(location.pathname);
		const curScope = getCommunityScope(document.querySelector("[data-mg=\"sidebar\"]"));
		const pinCurrentBtn = h("button", {
			class: "mg-btn mg-btn-primary",
			type: "button",
			onClick: () => {
				pinActiveThread();
				rerender();
			}
		}, Boolean(currentId && state.pins.some((p) => p.id === currentId && (p.scope || "inbox") === curScope)) ? "Unpin Current Chat" : "Pin Current Chat");
		const pinListEl = state.pins.length ? state.pins.map((p, idx) => {
			return h("div", { class: "mg-pin-item" }, p.img ? h("img", {
				src: p.img,
				alt: ""
			}) : h("span", { class: "mg-pin-ph" }, (p.name || "?").charAt(0).toUpperCase()), h("a", {
				class: "mg-pin-item-name",
				href: p.href,
				onClick: (e) => {
					e.preventDefault();
					closeDrawer();
					location.assign(p.href);
				}
			}, p.name || "Chat"), h("div", { class: "mg-pin-actions" }, idx > 0 ? h("button", {
				class: "mg-mini-btn",
				type: "button",
				title: "Move up",
				onClick: () => movePin(p.id, p.scope, -1)
			}, svgIcon("up", 14)) : null, idx < state.pins.length - 1 ? h("button", {
				class: "mg-mini-btn",
				type: "button",
				title: "Move down",
				onClick: () => movePin(p.id, p.scope, 1)
			}, svgIcon("down", 14)) : null, h("button", {
				class: "mg-mini-btn",
				type: "button",
				title: "Unpin",
				onClick: () => togglePin(p)
			}, svgIcon("trash", 14))));
		}) : h("small", { style: { color: "var(--mg-text-muted)" } }, "No pinned chats yet. Open any chat’s … menu and click “Pin chat to top”, or press Alt+P in an open conversation.");
		const pagesVal = h("small", {}, state.settings.preloadUntilAll ? "Unlimited (until all found)" : `${state.settings.preloadPages} page${state.settings.preloadPages === 1 ? "" : "s"}`);
		const pagesRange = h("input", {
			class: "mg-range",
			type: "range",
			min: 1,
			max: 25,
			step: 1,
			value: state.settings.preloadPages,
			disabled: state.settings.preloadUntilAll ? true : null,
			onInput: (e) => {
				state.settings.preloadPages = Number(e.target.value);
				pagesVal.textContent = `${state.settings.preloadPages} page${state.settings.preloadPages === 1 ? "" : "s"}`;
			},
			onChange: () => {
				saveSettings();
				rerender();
			}
		});
		const preloading = isPreloading();
		drawerBody.append(h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, `Pinned Chats (${state.pins.length})`), pinCurrentBtn, pinListEl), h("div", { class: "mg-section" }, makeToggleRow("Auto-Preload Pinned Chats", state.settings.preloadUntilAll ? "Scrolls on start until every pinned chat is loaded" : `Scrolls up to ${state.settings.preloadPages} page${state.settings.preloadPages === 1 ? "" : "s"} on start to hydrate older pins`, state.settings.preloadPins, (v) => {
			state.settings.preloadPins = v;
			saveSettings();
		}), makeToggleRow("Preload Until All Found", "Keep scrolling automatically until every pinned chat loads", state.settings.preloadUntilAll, (v) => {
			state.settings.preloadUntilAll = v;
			saveSettings();
			rerender();
		}), h("div", {
			class: "mg-row",
			style: state.settings.preloadUntilAll ? { opacity: "0.45" } : void 0
		}, h("div", { class: "mg-row-label" }, h("strong", {}, "Max Preload Pages"), pagesVal), pagesRange), h("div", { class: "mg-btn-row" }, h("button", {
			class: "mg-btn mg-btn-primary",
			type: "button",
			onClick: () => {
				if (!preloading) closeDrawer();
				maybePreloadPins({
					manual: true,
					untilAll: true
				});
			}
		}, preloading ? "Stop Preloading" : "Preload Until All Found"), !preloading ? h("button", {
			class: "mg-btn",
			type: "button",
			onClick: () => {
				closeDrawer();
				maybePreloadPins({
					manual: true,
					untilAll: false
				});
			}
		}, `Scan ${state.settings.preloadPages}p`) : null)));
	}
	function renderToolsTab(drawerBody, activeToolsSubtab, setToolsSubtab, rerender, closeDrawer) {
		const subtabs = h("div", { class: "mg-subtabs" }, [
			["folders", "Folders"],
			["notes", "Notes"],
			["aliases", "Aliases"],
			["snippets", "Snippets"],
			["format", "Format"]
		].map(([id, label]) => h("button", {
			type: "button",
			class: activeToolsSubtab === id ? "mg-sub-on" : "",
			onClick: () => {
				setToolsSubtab(id);
				rerender();
			}
		}, label)));
		drawerBody.append(subtabs);
		const activeMeta = getActiveThreadMeta();
		if (activeToolsSubtab === "folders") {
			let pickedColor = FOLDER_COLORS[state.folders.length % FOLDER_COLORS.length];
			const nameInput = h("input", {
				class: "mg-input",
				type: "text",
				placeholder: "Folder name (e.g. School, Work, Friends)…",
				maxlength: "32"
			});
			const colorDots = h("div", { class: "mg-color-dots" }, FOLDER_COLORS.map((c) => h("button", {
				type: "button",
				class: `mg-cdot${c === pickedColor ? " mg-cdot-on" : ""}`,
				style: { background: c },
				onClick: (e) => {
					pickedColor = c;
					colorDots.querySelectorAll(".mg-cdot").forEach((d) => d.classList.remove("mg-cdot-on"));
					e.currentTarget.classList.add("mg-cdot-on");
				}
			})));
			const addFolder = () => {
				const name = nameInput.value.trim();
				if (!name) return;
				state.folders.push({
					id: "f_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
					name,
					color: pickedColor,
					chatIds: [],
					chats: []
				});
				saveFolders();
				renderFolderBar();
				rerender();
				toast(`Created folder "${name}"`);
			};
			nameInput.addEventListener("keydown", (e) => {
				if (e.key === "Enter") {
					e.preventDefault();
					addFolder();
				}
			});
			const folderItems = state.folders.length ? state.folders.map((f, idx) => h("div", { class: "mg-pin-item" }, h("span", {
				class: "mg-folder-dot",
				style: {
					background: f.color,
					width: "12px",
					height: "12px"
				}
			}), h("a", {
				class: "mg-pin-item-name",
				href: "#",
				onClick: (e) => {
					e.preventDefault();
					state.activeFolderId = state.activeFolderId === f.id ? "" : f.id;
					renderFolderBar();
					renderFolderView();
					closeDrawer();
				}
			}, `${f.name} (${f.chats.length})`), h("div", { class: "mg-pin-actions" }, idx > 0 ? h("button", {
				class: "mg-mini-btn",
				type: "button",
				title: "Move up",
				onClick: () => moveFolder(f.id, -1)
			}, svgIcon("up", 14)) : null, idx < state.folders.length - 1 ? h("button", {
				class: "mg-mini-btn",
				type: "button",
				title: "Move down",
				onClick: () => moveFolder(f.id, 1)
			}, svgIcon("down", 14)) : null, h("button", {
				class: "mg-mini-btn",
				type: "button",
				title: "Delete folder",
				onClick: () => {
					const cnt = f.chats.length;
					confirmModal({
						title: `Delete folder "${f.name}"?`,
						message: cnt ? `This will permanently delete "${f.name}" and its ${cnt} assigned chat${cnt === 1 ? "" : "s"} (your Messenger chats themselves won't be affected).` : `This will permanently delete the empty folder "${f.name}".`,
						confirmLabel: "Delete Folder",
						onConfirm: () => {
							state.folders = state.folders.filter((x) => x.id !== f.id);
							if (state.activeFolderId === f.id) state.activeFolderId = "";
							saveFolders();
							renderFolderBar();
							renderFolderView();
							rerender();
							toast(`Deleted folder "${f.name}"`);
						}
					});
				}
			}, svgIcon("trash", 14))))) : [h("small", { style: { color: "var(--mg-text-muted)" } }, "No folders yet. Create one below or use \"Add to folder…\" from any chat’s … menu.")];
			drawerBody.append(...[
				h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, "Create Folder"), nameInput, h("div", { class: "mg-row" }, colorDots, h("button", {
					class: "mg-btn mg-btn-primary mg-btn-sm",
					type: "button",
					onClick: addFolder
				}, "+ Create"))),
				activeMeta ? h("div", { class: "mg-section" }, h("button", {
					class: "mg-btn",
					type: "button",
					onClick: () => {
						closeDrawer();
						openFolderAssignModal(activeMeta);
					}
				}, `Assign "${displayNameOf(activeMeta.id, activeMeta.name)}" to Folders…`)) : null,
				h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, `Your Folders (${state.folders.length})`), ...folderItems)
			].filter((n) => n !== null));
		} else if (activeToolsSubtab === "notes") {
			const noteEntries = Object.entries(state.notes).sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0));
			const listNodes = noteEntries.length ? noteEntries.map(([id, n]) => h("div", {
				class: "mg-pin-item",
				style: {
					flexDirection: "column",
					alignItems: "stretch",
					gap: "4px"
				}
			}, h("div", { class: "mg-row" }, h("a", {
				class: "mg-pin-item-name",
				href: n.href || `/messages/t/${id}/`,
				onClick: (e) => {
					e.preventDefault();
					closeDrawer();
					location.assign(n.href || `/messages/t/${id}/`);
				}
			}, displayNameOf(id, n.name)), h("button", {
				class: "mg-mini-btn",
				type: "button",
				title: "Delete note",
				onClick: () => {
					confirmModal({
						title: "Delete Private Note?",
						message: `Permanently delete your private note for "${displayNameOf(id, n.name)}"? This cannot be undone.`,
						confirmLabel: "Delete Note",
						onConfirm: () => {
							delete state.notes[id];
							saveNotes();
							mountChatNoteButton();
							rerender();
							toast("Note deleted");
						}
					});
				}
			}, svgIcon("trash", 14))), h("small", { style: {
				color: "var(--mg-text-muted)",
				whiteSpace: "pre-wrap",
				wordBreak: "break-word"
			} }, n.text.length > 140 ? `${n.text.slice(0, 140)}…` : n.text))) : [h("small", { style: { color: "var(--mg-text-muted)" } }, "No saved notes yet. Click the note icon in any chat header or press Alt+N.")];
			drawerBody.append(...[activeMeta ? h("div", { class: "mg-section" }, h("button", {
				class: "mg-btn mg-btn-primary",
				type: "button",
				onClick: () => {
					closeDrawer();
					openNotePopover(false);
				}
			}, `Open Note for "${displayNameOf(activeMeta.id, activeMeta.name)}" (Alt+N)`)) : null, h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, `Saved Private Notes (${noteEntries.length})`), ...listNodes)].filter((n) => n !== null));
		} else if (activeToolsSubtab === "aliases") {
			const aliasEntries = Object.entries(state.aliases);
			const listNodes = aliasEntries.length ? aliasEntries.map(([id, a]) => h("div", { class: "mg-pin-item" }, h("div", { style: {
				flex: "1",
				minWidth: "0"
			} }, h("a", {
				class: "mg-pin-item-name",
				href: a.href || `/messages/t/${id}/`,
				style: { display: "block" },
				onClick: (e) => {
					e.preventDefault();
					closeDrawer();
					location.assign(a.href || `/messages/t/${id}/`);
				}
			}, a.alias), a.orig ? h("small", { style: {
				color: "var(--mg-text-muted)",
				fontSize: "11px"
			} }, `Original: ${a.orig}`) : null), h("div", { class: "mg-pin-actions" }, h("button", {
				class: "mg-mini-btn",
				type: "button",
				title: "Edit alias",
				onClick: () => {
					closeDrawer();
					openAliasModal({
						id,
						name: a.orig,
						href: a.href
					});
				}
			}, svgIcon("edit", 14)), h("button", {
				class: "mg-mini-btn",
				type: "button",
				title: "Restore original name",
				onClick: () => {
					confirmModal({
						title: "Remove Local Alias?",
						message: `Remove local alias "${a.alias}"${a.orig ? ` and restore "${a.orig}"` : ""}?`,
						confirmLabel: "Remove Alias",
						onConfirm: () => setChatAlias({ id }, "")
					});
				}
			}, svgIcon("trash", 14))))) : [h("small", { style: { color: "var(--mg-text-muted)" } }, "No local aliases yet. Use \"Rename locally…\" from any chat’s … menu.")];
			drawerBody.append(...[activeMeta ? h("div", { class: "mg-section" }, h("button", {
				class: "mg-btn mg-btn-primary",
				type: "button",
				onClick: () => {
					closeDrawer();
					openAliasModal(activeMeta);
				}
			}, `Rename "${displayNameOf(activeMeta.id, activeMeta.name)}" Locally…`)) : null, h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, `Local Chat Aliases (${aliasEntries.length})`), ...listNodes)].filter((n) => n !== null));
		} else if (activeToolsSubtab === "snippets") {
			const trigInput = h("input", {
				class: "mg-input",
				type: "text",
				placeholder: "Shortcut (e.g. !email, !gcash, !addr)"
			});
			const bodyInput = h("textarea", {
				class: "mg-textarea",
				style: { minHeight: "72px" },
				placeholder: "Full reply text to insert…"
			});
			const saveNewSnippet = () => {
				let trig = trigInput.value.trim().toLowerCase().replace(/\s+/g, "");
				const body = bodyInput.value;
				if (trig.startsWith("/")) trig = "!" + trig.slice(1);
				else if (trig && !trig.startsWith("!")) trig = "!" + trig;
				if (!trig || trig.length < 2 || !body.trim()) {
					toast("Enter both a !shortcut and reply text");
					return;
				}
				const existing = state.snippets.find((s) => s.trigger === trig);
				if (existing) {
					if (existing.text === body) {
						toast(`No changes to ${trig}`);
						return;
					}
					confirmModal({
						title: `Overwrite snippet "${trig}"?`,
						message: `A snippet with trigger "${trig}" already exists. Replace its reply text with the new content?`,
						confirmLabel: "Overwrite",
						onConfirm: () => {
							existing.text = body;
							saveSnippets();
							rerender();
							toast(`Updated snippet ${trig}`);
						}
					});
					return;
				}
				state.snippets.push({
					id: "sn_" + Date.now().toString(36),
					trigger: trig,
					text: body
				});
				saveSnippets();
				rerender();
				toast(`Saved snippet ${trig}`);
			};
			const snList = state.snippets.length ? state.snippets.map((sn) => h("div", {
				class: "mg-pin-item",
				style: {
					flexDirection: "column",
					alignItems: "stretch",
					gap: "4px"
				}
			}, h("div", { class: "mg-row" }, h("span", { class: "mg-snippet-trig" }, sn.trigger), h("div", { class: "mg-pin-actions" }, h("button", {
				class: "mg-mini-btn",
				type: "button",
				title: "Insert into active chat",
				onClick: () => {
					const tb = getActiveComposerTextbox();
					if (!tb) return toast("Open a chat first");
					closeDrawer();
					insertTextIntoComposer(tb, sn.text);
				}
			}, svgIcon("bolt", 14)), h("button", {
				class: "mg-mini-btn",
				type: "button",
				title: "Edit",
				onClick: () => {
					trigInput.value = sn.trigger;
					bodyInput.value = sn.text;
					bodyInput.focus();
				}
			}, svgIcon("edit", 14)), h("button", {
				class: "mg-mini-btn",
				type: "button",
				title: "Delete snippet",
				onClick: () => {
					confirmModal({
						title: `Delete snippet "${sn.trigger}"?`,
						message: `Permanently delete the quick reply snippet "${sn.trigger}"? This cannot be undone.`,
						confirmLabel: "Delete Snippet",
						onConfirm: () => {
							state.snippets = state.snippets.filter((x) => x.id !== sn.id);
							saveSnippets();
							rerender();
							toast(`Deleted ${sn.trigger}`);
						}
					});
				}
			}, svgIcon("trash", 14)))), h("small", { style: {
				color: "var(--mg-text-muted)",
				whiteSpace: "pre-wrap",
				wordBreak: "break-word"
			} }, sn.text))) : [h("small", { style: { color: "var(--mg-text-muted)" } }, "No snippets yet. Type !shortcut in any chatbox or click the ⚡ button to expand.")];
			drawerBody.append(h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, "Add / Update Snippet"), trigInput, bodyInput, h("button", {
				class: "mg-btn mg-btn-primary",
				type: "button",
				onClick: saveNewSnippet
			}, "Save Snippet")), h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, `Quick Reply Snippets (${state.snippets.length})`), h("small", { style: { color: "var(--mg-text-muted)" } }, "Type ! in the message box + Tab/Enter, or press Alt+S / click ⚡."), ...snList));
		} else if (activeToolsSubtab === "format") {
			const mdGrid = h("div", { class: "mg-fmt-grid" }, MD_STYLES.map((st) => h("button", {
				type: "button",
				class: `mg-fmt-chip${state.settings.autoFormatMd === st.id ? " mg-fc-on" : ""}`,
				onClick: () => {
					state.settings.autoFormatMd = state.settings.autoFormatMd === st.id ? "" : st.id;
					saveSettings();
					mountComposerSnippetButton();
					rerender();
					toast(`Auto-Format: ${getActiveAutoFormatSummary()}`);
				}
			}, h("span", { class: st.cls }, st.label), h("small", {}, st.example))));
			const fontGrid = h("div", { class: "mg-fmt-grid" }, UNICODE_FONT_DEFS.map((f) => h("button", {
				type: "button",
				class: `mg-fmt-chip${state.settings.autoFormatFont === f.id ? " mg-fc-on" : ""}`,
				onClick: () => {
					state.settings.autoFormatFont = state.settings.autoFormatFont === f.id ? "" : f.id;
					saveSettings();
					mountComposerSnippetButton();
					rerender();
					toast(`Auto-Format: ${getActiveAutoFormatSummary()}`);
				}
			}, h("span", {}, applyUnicodeFont(f.label, f.id)))));
			drawerBody.append(h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, "Composer Formatting"), makeToggleRow("Highlight Format Toolbar", "Shows Markdown & Font bar when highlighting text in the chatbox", state.settings.showSelectionToolbar, (v) => {
				state.settings.showSelectionToolbar = v;
				saveSettings();
				if (!v) closeFormatBar();
			}), makeToggleRow("Auto-Format on Send", state.settings.autoFormatEnabled ? `Active: ${getActiveAutoFormatSummary()}` : "Select up to 1 Markdown + 1 Unicode Font below to combine", state.settings.autoFormatEnabled, (v) => {
				state.settings.autoFormatEnabled = v;
				saveSettings();
				mountComposerSnippetButton();
				rerender();
				toast(v ? `Auto-Format ON (${getActiveAutoFormatSummary()})` : "Auto-Format OFF");
			})), h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, "Messenger Markdown (Pick up to 1 · Web / Desktop)"), h("small", { style: { color: "var(--mg-text-muted)" } }, "Official 5 formats (*bold*, _italic_, ~strike~, `mono`, ```code```). Click active item again to deselect."), mdGrid), h("div", { class: "mg-section" }, h("p", { class: "mg-section-title" }, "Unicode Text Fonts (Pick up to 1 · Web + Mobile)"), h("small", { style: { color: "var(--mg-text-muted)" } }, "Can be combined with 1 Markdown format above. URLs are preserved automatically."), fontGrid));
		}
	}
	var drawerBackdrop = null;
	var drawerBody = null;
	var activeDrawerTab = "appearance";
	var activeToolsSubtab = "folders";
	function isDrawerOpen() {
		return Boolean(drawerBackdrop?.classList.contains("mg-open"));
	}
	function closeDrawer() {
		drawerBackdrop?.classList.remove("mg-open");
	}
	function openDrawer() {
		if (!drawerBackdrop) buildDrawer();
		refreshDrawer();
		drawerBackdrop?.classList.add("mg-open");
	}
	function openDrawerToTab(tab, subtab) {
		activeDrawerTab = tab;
		if (subtab) activeToolsSubtab = subtab;
		openDrawer();
	}
	function toggleDrawer() {
		if (isDrawerOpen()) closeDrawer();
		else openDrawer();
	}
	function renderDrawerTab() {
		if (!drawerBody) return;
		drawerBody.replaceChildren();
		if (activeDrawerTab === "appearance") renderAppearanceTab(drawerBody, renderDrawerTab);
		else if (activeDrawerTab === "layout") renderLayoutTab(drawerBody, renderDrawerTab);
		else if (activeDrawerTab === "pins") renderPinsTab(drawerBody, renderDrawerTab, closeDrawer);
		else if (activeDrawerTab === "tools") renderToolsTab(drawerBody, activeToolsSubtab, (sub) => {
			activeToolsSubtab = sub;
		}, renderDrawerTab, closeDrawer);
		else if (activeDrawerTab === "cloud") renderCloudTab(drawerBody, renderDrawerTab);
	}
	function refreshDrawer() {
		if (!drawerBackdrop) return;
		drawerBackdrop.querySelectorAll(".mg-dtab").forEach((btn) => {
			btn.classList.toggle("mg-active-tab", btn.dataset.tab === activeDrawerTab);
		});
		renderDrawerTab();
	}
	function buildDrawer() {
		const tabs = [
			["appearance", "Theme"],
			["layout", "Layout"],
			["pins", "Pins"],
			["tools", "Tools"],
			["cloud", "Cloud"]
		];
		drawerBody = h("div", { class: "mg-drawer-body" });
		drawerBackdrop = h("div", {
			class: "mg-drawer-backdrop",
			onClick: (e) => {
				if (e.target === drawerBackdrop) closeDrawer();
			}
		}, h("aside", {
			class: "mg-drawer",
			role: "dialog",
			"aria-label": "Messenger Enhancer Settings"
		}, h("div", { class: "mg-drawer-head" }, h("div", { class: "mg-brand" }, h("div", { class: "mg-brand-badge" }, svgIcon("brand", 20)), h("div", {}, h("h2", {}, "Messenger Enhancer"), h("small", {}, `v${VERSION} · Violentmonkey`))), h("button", {
			class: "mg-icon-btn",
			type: "button",
			title: "Close (Esc)",
			onClick: closeDrawer
		}, svgIcon("close", 18))), h("div", { class: "mg-drawer-tabs" }, tabs.map(([id, label]) => h("button", {
			type: "button",
			class: `mg-dtab${activeDrawerTab === id ? " mg-active-tab" : ""}`,
			dataset: { tab: id },
			onClick: () => {
				activeDrawerTab = id;
				refreshDrawer();
			}
		}, label))), drawerBody));
		document.body.append(drawerBackdrop);
	}
	function initShortcutsAndMenu() {
		window.addEventListener("keydown", (e) => {
			if (handleSnippetKeydown(e)) return;
			if (e.key === "Enter" && !e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey && onMessages() && state.settings.enabled && state.settings.autoFormatEnabled && !isAutoFormatSending()) {
				const tb = e.target?.closest("[role=\"textbox\"][contenteditable=\"true\"]");
				if (tb && tb.closest("[role=\"main\"]") && !hasNativeComposerPopup(tb)) {
					const raw = getComposerPlainText(tb);
					if (raw.trim() && !isBareSlashCommand(raw) && applyCombinedAutoFormat(raw, true) !== raw) {
						e.preventDefault();
						e.stopPropagation();
						closeFormatBar();
						closeFormatPopover();
						triggerAutoFormatAndSend(tb);
						return;
					}
				}
			}
			if (e.key === "Escape" && e.isTrusted) {
				if (isFormatPopoverOpen()) {
					closeFormatPopover();
					return;
				}
				if (isFormatBarOpen()) {
					closeFormatBar();
					return;
				}
				if (isModalOpen()) {
					closeModal();
					return;
				}
				if (isNotePopoverOpen()) {
					closeNotePopover();
					return;
				}
				if (isBulkSelectMode() && !isBulkRunning()) {
					exitBulkSelectMode();
					return;
				}
				if (isDrawerOpen()) {
					closeDrawer();
					return;
				}
			}
			if (!e.altKey || e.ctrlKey || e.metaKey || e.repeat || !onMessages()) return;
			const fn = {
				KeyP: () => pinActiveThread(),
				KeyC: () => cycleListMode(),
				KeyT: () => toggleSetting("collapseTabs", "Filter tabs collapsed", "Filter tabs shown"),
				KeyI: () => toggleSetting("hideInfo", "Info panel hidden", "Info panel shown"),
				KeyH: () => toggleSetting("zenMode", "Zen Mode enabled", "Facebook navbar restored"),
				KeyB: () => toggleSetting("privacyBlur", "Privacy blur enabled", "Privacy blur off"),
				KeyN: () => openNotePopover(true),
				KeyS: () => openSnippetPicker(),
				KeyF: () => toggleFormatPopover("composer"),
				KeyX: () => toggleBulkSelectMode(),
				KeyG: () => toggleDrawer()
			}[e.code];
			if (!fn) return;
			e.preventDefault();
			e.stopPropagation();
			fn();
		}, true);
		if (typeof _GM_registerMenuCommand === "function") {
			_GM_registerMenuCommand("Open Messenger Enhancer Settings", openDrawer);
			_GM_registerMenuCommand("Cycle Chat Sidebar (Full / Avatars / Hidden)", cycleListMode);
			_GM_registerMenuCommand("Toggle Collapse Filter Tabs", () => toggleSetting("collapseTabs", "Filter tabs collapsed", "Filter tabs shown"));
			_GM_registerMenuCommand("Toggle Zen Mode (Hide Top Navbar)", () => toggleSetting("zenMode", "Zen Mode enabled", "Facebook navbar restored"));
			_GM_registerMenuCommand("Toggle Privacy Blur", () => toggleSetting("privacyBlur", "Privacy blur enabled", "Privacy blur off"));
			_GM_registerMenuCommand("Toggle Bulk Unsend Select Mode", toggleBulkSelectMode);
		}
	}
	function applyAll() {
		applyThemeTokens();
		if (!document.body) return;
		if (!onMessages()) {
			closeDrawer();
			closeNotePopover();
			closeSnippetPopup();
			closeFormatBar();
			closeFormatPopover();
			exitBulkSelectMode();
			closeModal();
			ensureFloatingControls();
			return;
		}
		if (isMessengerMediaPath()) {
			mountTopbarTrigger();
			ensureFloatingControls();
			return;
		}
		tagLayout();
		syncChatThemeOverride();
		renderFolderBar();
		syncPinsAndRows();
		applyActiveChatAliases();
		mountTopbarTrigger();
		mountSidebarHeaderControls();
		mountChatNoteButton();
		mountInfoPanelActions();
		mountComposerSnippetButton();
		refreshMessageToolbars();
		ensureFloatingControls();
		if (isBulkSelectMode()) {
			syncBulkSelectionClasses();
			positionBulkBar();
		}
		maybePreloadPins();
	}
	var fullTimer = 0;
	function scheduleFull(delay = 140) {
		window.clearTimeout(fullTimer);
		fullTimer = window.setTimeout(applyAll, delay);
	}
	var lightTimer = 0;
	function scheduleLight() {
		if (lightTimer) return;
		lightTimer = window.setTimeout(() => {
			lightTimer = 0;
			if (onMessages() && state.settings.enabled) {
				syncPinsAndRows();
				mountSidebarHeaderControls();
			}
		}, 200);
	}
	hooks.applyAll = applyAll;
	hooks.refreshDrawer = refreshDrawer;
	hooks.openDrawer = openDrawer;
	hooks.openDrawerToTab = openDrawerToTab;
	hooks.scheduleCloudPush = scheduleCloudPush;
	hooks.bindListScrollWatcher = bindListScrollWatcher;
	hooks.renderFolderView = renderFolderView;
	hooks.mountInfoPanelActions = mountInfoPanelActions;
	hooks.mountChatNoteButton = mountChatNoteButton;
	hooks.mountComposerSnippetButton = mountComposerSnippetButton;
	hooks.toggleBulkSelectMode = toggleBulkSelectMode;
	hooks.isBulkSelectMode = isBulkSelectMode;
	hooks.toggleFormatPopover = toggleFormatPopover;
	hooks.closeFormatPopover = closeFormatPopover;
	hooks.preloadPins = (opts) => {
		maybePreloadPins(opts);
	};
	hooks.isPreloadingPins = isPreloading;
	if (typeof _GM_addValueChangeListener === "function") {
		_GM_addValueChangeListener(STORAGE_KEYS.settings, (_k, _old, val, remote) => {
			if (!remote) return;
			state.settings = normalizeSettings(val);
			applyAll();
			refreshDrawer();
		});
		_GM_addValueChangeListener(STORAGE_KEYS.pins, (_k, _old, val, remote) => {
			if (!remote) return;
			state.pins = normalizePins(val);
			syncPinsAndRows();
			refreshDrawer();
		});
		_GM_addValueChangeListener(STORAGE_KEYS.folders, (_k, _old, val, remote) => {
			if (!remote) return;
			state.folders = normalizeFolders(val);
			renderFolderBar();
			syncPinsAndRows();
			refreshDrawer();
		});
		_GM_addValueChangeListener(STORAGE_KEYS.notes, (_k, _old, val, remote) => {
			if (!remote) return;
			state.notes = normalizeNotes(val);
			mountChatNoteButton();
			refreshDrawer();
		});
		_GM_addValueChangeListener(STORAGE_KEYS.aliases, (_k, _old, val, remote) => {
			if (!remote) return;
			state.aliases = normalizeAliases(val);
			syncPinsAndRows();
			applyActiveChatAliases();
			refreshDrawer();
		});
		_GM_addValueChangeListener(STORAGE_KEYS.snippets, (_k, _old, val, remote) => {
			if (!remote) return;
			state.snippets = normalizeSnippets(val);
			refreshDrawer();
		});
		_GM_addValueChangeListener(STORAGE_KEYS.favoriteGifs, (_k, _old, val, remote) => {
			if (!remote) return;
			state.favoriteGifs = normalizeFavoriteGifs(val);
			refreshActiveGifDialog();
			refreshMessageToolbars();
		});
	}
	initSidebarScrollTracker();
	initComposerPopoverFix();
	initFormatterListeners();
	initBulkUnsendListeners();
	initContextMenuTracking();
	initFavoriteGifs();
	initShortcutsAndMenu();
	injectStyles();
	applyAll();
	var lastPath = location.pathname;
	var lastDark = isDarkMode();
	new MutationObserver(() => {
		const darkNow = isDarkMode();
		if (darkNow !== lastDark) {
			lastDark = darkNow;
			applyThemeTokens();
		}
	}).observe(document.documentElement, {
		attributes: true,
		attributeFilter: ["class"]
	});
	var logThemeTimer = 0;
	function scheduleLogThemeSync() {
		if (logThemeTimer || state.settings.chatThemeOverride === "off") return;
		logThemeTimer = window.setTimeout(() => {
			logThemeTimer = 0;
			syncChatThemeOverride();
		}, 60);
	}
	var syncMainGuard = false;
	var syncMainBeforePaint = () => {
		if (syncMainGuard || !onMessages() || isMessengerMediaPath() || !state.settings.enabled) return;
		syncMainGuard = true;
		try {
			if (isMessengerMediaPath()) {
				mountTopbarTrigger();
				ensureFloatingControls();
				return;
			}
			tagLayout();
			syncChatThemeOverride();
			applyActiveChatAliases();
			mountChatNoteButton();
			mountInfoPanelActions();
			mountComposerSnippetButton();
		} finally {
			syncMainGuard = false;
		}
	};
	new MutationObserver((mutations) => {
		if (syncMainGuard) return;
		if (location.pathname !== lastPath) {
			const wasOnMessages = isMessengerPath(lastPath);
			lastPath = location.pathname;
			if (isMessengerMediaPath()) {
				applyThemeTokens();
				mountTopbarTrigger();
				ensureFloatingControls();
				return;
			}
			closeNotePopover();
			closeSnippetPopup();
			closeFormatBar();
			closeFormatPopover();
			if (isBulkSelectMode()) exitBulkSelectMode();
			if (!wasOnMessages && onMessages()) resetPreloadDone();
			syncMainBeforePaint();
			scheduleFull(140);
			return;
		}
		if (!onMessages() || !state.settings.enabled) return;
		let needMainSync = false;
		let needLightSync = false;
		for (const m of mutations) {
			if (m.removedNodes.length && m.target.nodeType === 1) {
				const targetEl = m.target;
				if (targetEl.closest?.("[role=\"log\"]")) tryCleanupMessageToolbar(targetEl);
			}
			for (const node of m.addedNodes) {
				if (node.nodeType !== 1) continue;
				const el = node;
				tryEnhanceRowContextMenu(el);
				tryFixNativeComposerPopover(el);
				tryEnhanceGifDialog(el);
				if (el.closest?.("[role=\"log\"]")) {
					tryEnhanceMessageToolbar(el);
					if (state.settings.chatThemeOverride !== "off") scheduleLogThemeSync();
					if (isBulkSelectMode()) syncBulkSelectionClasses();
					continue;
				}
				if (!needMainSync && el.closest?.("[role=\"main\"]") && (el.matches?.("[role=\"main\"], [role=\"region\"]") || el.querySelector?.("[role=\"log\"], h3, h2, [aria-label=\"Conversation information\"], [aria-label=\"Chat Information\"], [role=\"button\"][aria-label=\"Search\"], [role=\"textbox\"]"))) needMainSync = true;
				if (!needLightSync && (el.matches?.("[role=\"row\"], [role=\"navigation\"], [role=\"main\"], [role=\"tablist\"], [role=\"feed\"], article") || el.querySelector?.("[role=\"row\"], [role=\"navigation\"], [role=\"tablist\"], [role=\"feed\"]"))) needLightSync = true;
			}
		}
		if (needMainSync) syncMainBeforePaint();
		if (needLightSync) scheduleLight();
	}).observe(document.documentElement, {
		childList: true,
		subtree: true
	});
	window.addEventListener("resize", () => scheduleFull(180));
	window.addEventListener("popstate", () => scheduleFull(120));
	window.setInterval(() => {
		if (!document.hidden && onMessages()) applyAll();
	}, 2500);
})();

# Messenger Enhancer — Brand & Logo Guidelines

## 1. The Logo — *Lumen Bubble*
- **Idea:** A soft-squircle speech bubble with a sculptural 4-point spark carved directly from its center as negative space — replacing Messenger's lightning bolt with a calm, crafted glow in Facebook Blue (`#0866FF`).
- **Versions** (all in `brand/logo/`):
  - **Primary symbol**: `messenger-enhancer-symbol.svg` (Facebook Blue `#0866FF`, `256×256` master)
  - **Small-size / favicon cut**: `messenger-enhancer-symbol-small.svg` (wider spark cutout & reinforced tail for `16–24 px` rendering)
  - **Thinned reversed symbol**: `messenger-enhancer-symbol-reversed.svg` (pure white `#FFFFFF`, optically thinned ~3% to counter dark-background irradiation)
  - **App icons**: `messenger-enhancer-symbol-app-icon.svg` (white on Facebook Blue tile) · `messenger-enhancer-app-icon-dark.svg` (Facebook Blue on Obsidian tile)
  - **Horizontal lockups** *(outlined paths, zero `<text>`)*: `messenger-enhancer-horizontal.svg` (light mode) · `messenger-enhancer-horizontal-dark.svg` (dark mode) · `messenger-enhancer-horizontal-adaptive.svg` (auto-adapting via `@media (prefers-color-scheme: dark)` for `<img>`-only embeds like Greasy Fork)
  - **Stacked lockups**: `messenger-enhancer-stacked.svg` · `messenger-enhancer-stacked-dark.svg`
  - **Wordmark only**: `messenger-enhancer-wordmark.svg` · `messenger-enhancer-wordmark-dark.svg`
  - **One-colour masters**: `*-black.svg`, `*-white.svg`, `*-mono-0866ff.svg`, `*-mono-0c0d12.svg`
  - **Web / PWA icon set**: `brand/logo/web-icons/` (`favicon.ico`, `favicon-16/32/48.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `maskable-512.png`, `site.webmanifest`)

## 2. Clear Space
Maintain a minimum clear zone of **1 × `u`** around all sides of the symbol or lockup, where **`u` = half the width of the inner spark cutout** (≈ 25% of the symbol's height, or the cap height of `M` in horizontal lockups). Never let text, borders, or other icons encroach inside this zone.

## 3. Minimum Size
| Version | Screen | Print | Notes |
|---|---|---|---|
| **Symbol** | `16 px` | `6 mm` | Use `messenger-enhancer-symbol-small.svg` (or `favicon.svg` / `favicon.ico`) below `28 px` |
| **Horizontal lockup** | `140 px` wide | `32 mm` wide | Below `140 px`, switch to the standalone symbol |
| **Stacked lockup** | `96 px` wide | `22 mm` wide | Use for square cards, README badges, and social avatars |

## 4. Colour Palette
### Primary
| Name | HEX | RGB | CMYK (approx.) | Pantone (approx.) | Role |
|---|---|---|---|---|---|
| **Messenger Blue** | `#0866FF` | `8, 102, 255` | `88 / 58 / 0 / 0` | `2728 C` | Signature symbol, primary brand colour (`4.7:1` contrast on `#FFFFFF`) |
| **Deep Cobalt** | `#0052D9` | `0, 82, 217` | `94 / 68 / 0 / 0` | `286 C` | High-contrast pressed/hover state on light surfaces |
| **Obsidian Ink** | `#0C0D12` | `12, 13, 18` | `82 / 74 / 62 / 88` | `Black 6 C` | Primary dark canvas, dark app-icon tile, light-mode wordmark |
| **Surface Slate** | `#14161F` | `20, 22, 31` | `78 / 70 / 56 / 74` | `433 C` | Elevated dark UI cards and drawer surfaces |

### Neutrals & Companion Theme Accents
| Name | HEX | RGB | Role |
|---|---|---|---|
| **Cloud White** | `#EEF0F6` | `238, 240, 246` | Primary wordmark & UI text on dark backgrounds |
| **Muted Slate (Light)** | `#5B6478` | `91, 100, 120` | Secondary `Enhancer` wordmark on light surfaces |
| **Muted Slate (Dark)** | `#95A0B5` | `149, 160, 181` | Secondary `Enhancer` wordmark on dark surfaces |
| **Theme Suite Accents** | `#FF4F9A` · `#8B5CF6` · `#06B6D4` · `#10B981` · `#F59E0B` | — | Companion in-app theme presets (*Midnight Rose*, *Aurora Violet*, *Ocean Glass*, *Emerald Noir*, *Amber Dusk*) |

*(Pantone and CMYK values are approximations — proof against physical swatches before print production.)*

### Approved Logo / Background Pairs
- **Full colour (light mode)** on pure white `#FFFFFF` or soft neutral `#F3F5F9`
- **Full colour (dark mode)** on Obsidian Ink `#0C0D12` or Surface Slate `#14161F`
- **Reversed white** (`messenger-enhancer-symbol-reversed.svg`) on Messenger Blue `#0866FF` or Obsidian `#0C0D12`
- **One-colour black / `currentColor`** for Facebook's native topbar controls, print, or monochrome contexts

## 5. Typography
- **Wordmark typeface**: **Plus Jakarta Sans** — *Bold (700)* for **Messenger** (`-0.02em` tracking) paired with *Medium (500)* for **Enhancer** (`-0.01em` tracking).
- **Licensing**: [SIL Open Font License 1.1](https://scripts.sil.org/OFL) (open-source, free for commercial and open-source brand use). All shipped lockup SVGs contain **outlined vector paths** with zero live `<text>` dependencies.
- **UI & Web fallback stack**: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`.

## 6. Usage Don'ts
- Don't stretch, squash, rotate, or skew the bubble or wordmark.
- Don't fill the inner 4-point spark with a solid color — it must remain true transparent negative space (`fill-rule="evenodd"`).
- Don't add drop shadows, outer glows, gradients, or stroke outlines to the master mark.
- Don't rearrange, re-proportion, or re-type the wordmark in lockups.
- Don't place the light-mode lockup on dark backgrounds (use the `*-dark.svg` variant).

## 7. Handover & Maintenance Notes
- **Verification**: All symbol masters (`symbol`, `symbol-small`, `symbol-reversed`, `app-icon-dark`) passed `svg_audit.py` at **100/100** with zero warnings, pure paths, and `fill-rule="evenodd"`. Reversed white geometry was optically thinned ~3% against irradiation; small-size cut opens the spark radius from `66` to `72` units for `16 px` clarity.
- **Trademark note**: Automated checks cannot guarantee legal trademark clearance. Perform a reverse image search and trademark database check before commercialising or registering the mark.
- **Repository & Master Files**: [`brand/logo/`](./logo/) · Maintained in [`jsoul-dev/messenger-enhancer`](https://github.com/jsoul-dev/messenger-enhancer).

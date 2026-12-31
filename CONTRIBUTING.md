# Contributing to Messenger Enhancer

Thank you for your interest in contributing to **Messenger Enhancer**!

## Development Setup

1. Fork and clone the repository:
   ```bash
   git clone https://github.com/jsoul-dev/messenger-enhancer.git
   cd messenger-enhancer
   npm install
   ```
2. Start the Vite dev server with live userscript reload:
   ```bash
   npm run dev
   ```
   Open the local URL printed by `vite-plugin-monkey` to install the dev loader in Violentmonkey/Tampermonkey.
3. Type-check and produce a production build:
   ```bash
   npm run build
   ```

## Guidelines

- **Trusted Types CSP Compliance**: Facebook enforces strict Trusted Types CSP. Never use `innerHTML`, `outerHTML`, `insertAdjacentHTML`, or `document.write`. Always construct DOM nodes via the `h()` and `svgIcon()` helpers in `src/utils/dom.ts`.
- **Non-Destructive React DOM**: Avoid moving, reordering, or mutating text nodes owned by Facebook's React tree. Prefer CSS Flexbox `order`, `data-mg-*` attributes, and CSS `::before` overlays.
- **Formatting, Tests & Types**: Run `npm run format`, `npm test`, and `npm run build` before opening a pull request.
- **Commit Messages**: Follow [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `refactor:`, `docs:`, `chore:`).

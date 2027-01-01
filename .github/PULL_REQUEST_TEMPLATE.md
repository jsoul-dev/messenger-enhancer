## Summary

<!-- Briefly describe what this pull request changes and why. -->

## Changes

-

## Verification

- [ ] `npm test` passes
- [ ] `npm run build` succeeds without TypeScript or Vite errors
- [ ] `npm run format` has been run on modified files
- [ ] Trusted Types CSP compliant — no `innerHTML`, `outerHTML`, `insertAdjacentHTML`, or `document.write` (DOM built via `h()` / `svgIcon()` in `src/utils/dom.ts`)
- [ ] Non-destructive to Facebook's React DOM (no moving, reordering, or mutating React-owned nodes/text)
- [ ] Tested on `facebook.com/messages` (standard/E2EE threads, light & dark mode if UI-facing, and inert on non-Messenger `facebook.com` pages) in Violentmonkey and/or Tampermonkey
- [ ] Updated `CHANGELOG.md` (if user-facing)

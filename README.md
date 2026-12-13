# Saguaro

A small, local-first Instagram browsing companion for Chrome and Firefox.

Saguaro provides a per-tab session dashboard, explicit previous/next and Like controls, and recent activity. It does not automatically scroll, send likes in the background, or retry engagement. A Like request is not a verified Instagram server response.

## Install locally

Requires Node.js 20 or later. No third-party dependencies.

```sh
npm ci
npm run check
```

**Chrome:** open `chrome://extensions`, enable Developer mode, choose Load unpacked, and select `dist/chrome`.

**Firefox:** open `about:debugging#/runtime/this-firefox`, choose Load Temporary Add-on, and select `dist/firefox/manifest.json`. Temporary installations are removed when Firefox restarts. Persistent installation requires signing.

Reload any already-open instagram.com tab after installing. Open the popup on that tab, start a session, and use the controls. If Instagram changes its markup or uses a different language, the Like control may be unavailable; use the native page control instead.

## Development

`npm run build` creates independent browser packages. `npm test` checks viewport selection, Like-label validation, formatting and package integrity. Browser testing against a live Instagram session is still required. No store listing or signed release is implied.

## Privacy

No external requests, tracking, account credentials or persistent browsing history. Session state and the last ten activity messages exist only in the current tab's memory and disappear on reload. The extension requests access only to instagram.com and the active tab. It is not affiliated with Instagram or Meta. Use in accordance with Instagram's terms.

## Changes in v2

Replaced polling and timers with explicit messages, rebuilt the popup with native light/dark themes, removed dependency-heavy tooling, and added deterministic cross-browser builds and tests.

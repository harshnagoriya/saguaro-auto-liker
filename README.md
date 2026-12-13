# Saguaro

A small, local-first Instagram browsing companion for Chrome and Firefox.

Saguaro provides a per-tab session dashboard, optional auto-scroll and auto-like, manual previous/next and Like controls, and recent activity. Start a session explicitly on the Instagram home feed; it continues while the popup is closed, pauses on hidden tabs or other routes, and stops on reload or End. A single four-second cycle checks visible post controls before scrolling. When a Like is requested, scrolling waits until the next cycle; the extension does not retry the same post element. Ambiguous or unsupported controls are intentionally skipped. A Like request is not a verified Instagram server response.

## Install locally

Requires Node.js 20 or later. No third-party dependencies.

```sh
npm ci
npm run check
```

**Chrome:** open `chrome://extensions`, enable Developer mode, choose Load unpacked, and select `dist/chrome`.

**Firefox:** open `about:debugging#/runtime/this-firefox`, choose Load Temporary Add-on, and select `dist/firefox/manifest.json`. Temporary installations are removed when Firefox restarts. Persistent installation requires signing.

Reload any already-open instagram.com tab after installing. Open the popup on that tab, start a session, choose Auto-scroll and/or Auto-like, then click Start session. End stops the session timer. If Instagram changes its markup or uses a different language, the Like control may be unavailable; use the native page control instead.

## Development

`npm run build` creates independent browser packages. `npm test` checks viewport selection, Like-label validation, formatting and package integrity. Browser testing against a live Instagram session is still required. No store listing or signed release is implied.

## Privacy

No external requests, tracking, account credentials or persistent browsing history. Session state and the last ten activity messages exist only in the current tab's memory and disappear on reload. The extension requests access only to instagram.com and the active tab. It is not affiliated with Instagram or Meta. Automated engagement may violate Instagram's rules or trigger account restrictions; there is no guarantee against enforcement.

## Changes in v2

Replaced global storage polling with per-tab messaging and an explicitly started session timer, rebuilt the popup with native light/dark themes, removed dependency-heavy tooling, and added deterministic cross-browser builds and tests.

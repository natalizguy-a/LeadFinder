# 02 — Progressive Web App (installable on iPhone and Android)

- **Installable** needs: served over HTTPS; a web app **manifest** with `name`, `icons` (192 and 512 px), `start_url`, `display: standalone`; and (for Chrome on Android) a service worker for a good install experience. [MDN: Making PWAs installable; web.dev: Install criteria]
- **iPhone:** Safari has no automatic install prompt; the user taps **Share → Add to Home Screen**. Add `apple-touch-icon` and `<meta name="apple-mobile-web-app-capable">`-style tags for a proper icon. [MDN / web.dev]
- **Android (Chrome):** shows an install option in the menu, and the page can show its own button via the `beforeinstallprompt` event. [web.dev]
- **Offline:** a service worker caches the app shell (HTML, CSS, JS, icons) so the app opens offline; live data shows a friendly "you're offline" message and the last cached results.
- **Native wrapper (Capacitor)** is only needed for app-store listing or deep device APIs (push on older iOS, background tasks). Not needed for LeadFinder v1.
- **Most common mistake:** missing or wrong-size icons, or a manifest `start_url` outside the service worker's scope.

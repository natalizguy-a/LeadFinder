# PWA notes (sources: https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable, https://web.dev/articles/install-criteria)

- Manifest: name, short_name, icons 192/512, start_url, display standalone, theme_color.
- iPhone: no install prompt; Share → Add to Home Screen; add apple-touch-icon.
- Android Chrome: menu → Install app; `beforeinstallprompt` for a custom button.
- Service worker: cache the app shell; network-first for data.

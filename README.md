# CineloomTV — Ad-Free HD Streaming Web App

A fast, dark-mode streaming web application built with pure Vanilla HTML, CSS, JavaScript, and `hls.js` for adaptive HLS (`.m3u8`), direct MP4, and configurable iframe embed playback.

## Features
- **Cinematic Hero Spotlight** with auto-rotation progress indicator, instant play, and watchlist toggle.
- **Top Trending Ranked Row**, horizontal carousels, genre filters, and live search (`/` shortcut).
- **Mobile-First UX**: Sticky bottom navigation bar, PWA `manifest.json`, and native phone/browser **Back** button navigation.
- **Continue Watching & My List** persisted locally in `localStorage`.
- **Multi-Source Theater Player** with 8-second automatic failover, manual **Switch Source**, 24-hour failed-server deprioritization, playback speed (`0.75x`–`2x`), and **Up Next** 5-second episode countdown.
- **GitHub Variables Configuration**: Add or update embed server links directly from GitHub Repository Variables without editing code.

## Configuring Embed Servers via GitHub Variables

1. In your repository on GitHub, open **Settings → Secrets and variables → Actions → Variables** tab.
2. Click **New repository variable**.
3. Set **Name** to `EMBED_SERVERS`.
4. Set **Value** using either **JSON** or **simple line-by-line** format:

### Option A — JSON Array
```json
[
  {
    "id": "primary-embed",
    "name": "Server 1",
    "template": "https://player.example.com/embed/{type}/{id}",
    "tvTemplate": "https://player.example.com/embed/tv/{id}/{season}/{episode}",
    "priority": 1
  },
  {
    "id": "backup-embed",
    "name": "Server 2",
    "template": "https://backup.example.com/embed/{id}",
    "priority": 2
  }
]
```

### Option B — Simple Line Format (`Name | URL Template`)
```text
Server 1 | https://player.example.com/embed/{type}/{id}
Server 2 | https://backup.example.com/embed/{type}/{id}
```

Supported placeholders: `{id}`, `{tmdbId}`, `{type}` (`movie` or `tv`), `{season}`, and `{episode}`.

5. Go to the **Actions** tab → **Deploy CineloomTV to GitHub Pages** → click **Run workflow** (or push any commit to `main`). The workflow generates `config.js` from `vars.EMBED_SERVERS` and deploys automatically to GitHub Pages.

## Running Locally
Serve the folder with any static server (e.g., `npx serve .` or `python3 -m http.server 8080`) and open `index.html`.

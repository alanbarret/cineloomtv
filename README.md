# CineloomTV — Ad-Free HD Streaming Web App

A fast, dark-mode streaming web application with zero ads, zero trackers, and no account required. Built with Vanilla HTML, CSS, JavaScript, and `hls.js` for adaptive HLS (`.m3u8`) and direct MP4 playback.

## Features
- **Cinematic Hero Spotlight** with auto-rotation, instant play, and watchlist toggle.
- **Horizontal Carousels & Category Views** (`Home`, `Movies`, `Series`, `Animation`, `My List`).
- **Continue Watching** with automatic progress bars persisted in `localStorage`.
- **Multi-Source Theater Player** supporting adaptive HLS (`.m3u8`) and direct `.mp4` streams, server switching, playback speed (`0.75x`–`2x`), episode navigation, and keyboard shortcuts (`Space`, `←`/`→`, `F`, `Esc`).
- **Custom Stream Loader** in Settings to test your own legal `.mp4` or `.m3u8` URLs immediately.

## Running Locally
Serve the folder with any static file server (e.g., `npx serve .` or `python3 -m http.server 8080`) and open `index.html`.

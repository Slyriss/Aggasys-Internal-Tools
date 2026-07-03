# QR Code Generator

A small, self-contained QR code generator with Aggasys branding. Supports plain text/URLs, WiFi networks, contact cards (vCard), email, and phone numbers. Pure static HTML/CSS/JS — no server, no build step, no dependencies beyond the vendored `qrcode.js` library.

## Usage

Open `index.html` directly in a browser, or serve the folder with any static file server.

## Structure

- `index.html` — markup
- `style.css` — Aggasys design tokens (colors, type, shadows) and layout
- `app.js` — form handling, payload encoding per content type, QR rendering, PNG download
- `vendor/qrcode.min.js` — [qrcodejs](https://github.com/davidshimjs/qrcodejs) (MIT), vendored locally
- `assets/aggasys-logo.webp` — brand logo, copied from `aggasys-website/public/images/`


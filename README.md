# Aggasys Internal Tools

Internal utilities for Aggasys Solutions. Each tool lives in its own self-contained subfolder under `tools/`.

## Tools

- [`tools/qr-code-generator`](tools/qr-code-generator) — Aggasys-branded QR code generator (text/URL, WiFi, contact card, email, phone). Static HTML/CSS/JS, no build step.

## Adding a new tool

Create a new subfolder under `tools/` with its own README. Keep tools self-contained (no shared build step required to run any single one) unless there's a strong reason to share code.

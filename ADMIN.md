# Admin Page Guide

This guide covers the main admin UI in `public/admin.html`. It edits the site content JSON that is cached in the browser and saved to KV through the worker.

## Access
- Local: run the worker and open `http://localhost:8787/admin.html`.
- Production: open `https://<your-worker-domain>/admin.html`.

## Login
- Enter the admin password when prompted.
- The password is validated via `/auth` and cached in `localStorage` for about 1 hour.
- If the password changes, refresh and log in again.

## Editing Content
- Use the tabs to filter which page sections are visible.
- Text fields update immediately as you type.
- Lists (News, Gallery, Sponsors, etc.) support Add, Remove, and Up/Down reorder.
- News items:
  - Set Title, Date, and Summary.
  - Link dropdown lets you choose a site page.
  - Pick "Custom link (external)" to enter a full URL.

## Images
- Image uploads are stored in the JSON as data URLs.
- Keep image sizes reasonable to avoid browser storage limits.

## Save / Reset / Import / Export
- Save Changes: writes locally, then pushes to KV via `PUT /content`.
- If remote save fails, re-login or ensure the worker is running.
- Reset: clears local edits and reloads defaults.
- Download JSON: exports the current content to a file.
- Upload JSON: imports a file and merges it with defaults. Click Save to apply.

## Notes
- Changes can take a few minutes to appear on other devices due to caching.

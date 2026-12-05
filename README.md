# Artistry Suite

A home-screen app for Artistry Pavers. It looks like one product, with five large icons that each open their own app: Intake, Routes, Templates, Estimates, and AR.

**This folder is a local preview.** Nothing has been published. The GitHub repo and live address wait on Victor's approval.

## Open the preview

From this folder:

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173/ on a computer, or on a phone on the same network. On Android, Chrome can add it to the home screen (Install / Add to Home screen) so it runs like a regular app, including offline for this home screen itself.

## The five apps

| Icon | Opens |
|---|---|
| Intake | https://artistry-suite.github.io/artistry-launchpad/ |
| Routes | https://artistry-suite.github.io/artistry-route/ |
| Templates | https://artistry-suite.github.io/artistry-templates/ |
| Estimates | https://artistry-suite.github.io/artistry-estimates/ |
| AR | *placeholder* — Artistry AR is the Android measuring app (`Artistry-Suite/artistry-ar`). It is not a web app and has no GitHub Pages URL. |

All five addresses live in one file, `config.js`. When AR has a web link (or another app moves), change only that file.

Tapping an icon with a URL opens that app **in the same tab**. That is the right fit for an installed PWA: a new tab would break out of the standalone window. Android Back returns to this home screen when the browser history allows it. If this app is later installed from a project URL such as `https://artistry-suite.github.io/artistry-suite-home/`, opening a sibling app is outside this app's install scope and may switch into Chrome or into that app's own installed icon. Hosting this home screen at `https://artistry-suite.github.io/` with a manifest scope of `/` would keep those hand-offs inside one installed window.

## Settings

The same set the other Artistry web apps use, minus per-app options that don't apply here:

- Language (English / Español)
- Appearance (Dark / Light)
- Sound (On / Off), plus the mute button in the header
- Client list connection (URL, private key, Test connection), stored only on the device under the shared key `artistry-suite-connection`
- A Backup & Restore note: this home screen has no projects of its own, so backups stay in Estimates, Route, and Templates. The connection key is never included in a backup.
- Version (v1.1)

Language, theme, and sound are stored under `artistry-suite-prefs` and, when you change them here, are also written into the other apps' existing settings keys (`ae-settings`, `lp-settings`, `route-settings`, `artistry-settings`) so those apps pick up the same look and language. The private key is never in this repo, in `config.js`, or in a backup.

## Icons

Each tile reuses that app's own icon. Intake and Routes currently share the same paver icon in their repos, so those two tiles look alike except for the label. The AR tile is a sharp redraw of the official Artistry AR launcher glyph. Tile icons are unchanged for now — Victor is still sending redrawn ones. This home screen's own install icon is the gold AS monogram with a double gold ring on deep green. The Settings header uses the lettered Hub glyph (gold app letters in rings) to go back to the five-icon home screen.

## Shipping

Do not create a GitHub repo, push, or turn on GitHub Pages until Victor approves. A natural project address would be `https://artistry-suite.github.io/artistry-suite-home/`. See the note above if the goal is a root address instead. After a publish, bump `APP_VERSION` in `app.js` and the `CACHE` name in `sw.js`.

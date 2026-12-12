# Artistry Suite

A home-screen app for Artistry Pavers. It looks like one product, with six large icons that each open their own app: Launchpad, Routes, Templates, Estimates, Site Plan, and AR.

**Live at [https://artistry-suite.github.io/](https://artistry-suite.github.io/).** This is the GitHub Pages site for the `Artistry-Suite/Artistry-Suite.github.io` repo (manifest scope `/`). The other Artistry web apps stay in their own repos and folders under this domain.

## The six apps

| Icon | Opens |
|---|---|
| Launchpad | https://artistry-suite.github.io/artistry-launchpad/ |
| Routes | https://artistry-suite.github.io/artistry-route/ |
| Templates | https://artistry-suite.github.io/artistry-templates/ |
| Estimates | https://artistry-suite.github.io/artistry-estimates/ |
| Site Plan | https://artistry-suite.github.io/artistry-site-plan/ |
| AR | *placeholder* — Artistry AR is the Android measuring app (`Artistry-Suite/artistry-ar`). It is not a web app and has no GitHub Pages URL. |

All six addresses live in one file, `config.js`. When AR has a web link (or another app moves), change only that file.

Tapping an icon with a URL opens that app **in the same tab**, so an installed copy of this home screen keeps the other web apps inside the same window. The service worker is registered at `/` but only handles this home screen's own files. It does not intercept or cache `/artistry-launchpad/`, `/artistry-route/`, `/artistry-templates/`, `/artistry-estimates/`, or `/artistry-site-plan/`, so those apps keep using their own service workers. When a new version is published, the installed app checks for it on open and when it is brought to the front, then reloads once the new service worker takes over, so you do not have to close and reopen it twice.

On Android, the AR tile opens the installed measuring app (`com.artistry.armeasure`). If the app is not installed, or you are not on Android, it opens the latest release page.

## Status lights

A small light sits under each app's name.

- Launchpad, Routes, Templates, Estimates, and Site Plan: green means that app's site is reachable (a same-origin, no-store check of its manifest). Red means it could not be reached, or the device is offline. Amber means the check is still running.
- AR: green means the phone app is installed (`getInstalledRelatedApps` finds `com.artistry.armeasure`). Red means it is not installed. Gray means this browser cannot check (desktop or non-Chrome). The install check only goes green after an AR build that lists this site in its asset statements is installed.

Lights are rechecked when the page loads, when it becomes visible again, and when the device goes online or offline. Taps are never blocked by a check.

The live site is v1.7. The Site Plan tile preview is v1.8 on the local `site-plan-tile` branch and is not published until Victor approves it. If the AR app is not installed, or you are not on Android, the AR tile opens the Build 9 release page at https://github.com/Artistry-Suite/artistry-ar/releases/tag/v1.0-build9.


## Copy link

Under the Launchpad tile there is a **Copy link** button (Spanish: **Copiar enlace**). It copies the client-facing Launchpad URL `https://artistry-suite.github.io/artistry-launchpad/` so it can be sent to a client. That is the clean public link: it does not include `#setup`, which puts Launchpad into staff mode, and it does not include the client-list key. Tapping Copy link does not open Launchpad. When the browser supports the share sheet, a Share button sits beside it and shares the same URL.

## Settings

The same set the other Artistry web apps use, minus per-app options that don't apply here:

- Language (English / Español)
- Appearance (Dark / Light)
- Sound (On / Off), plus the mute button in the header
- Client list connection (URL, private key, Test connection), stored only on the device under the shared key `artistry-suite-connection`
- A Backup & Restore note: this home screen has no projects of its own, so backups stay in Estimates, Route, and Templates. The connection key is never included in a backup.
- Version (v1.8)

Language, theme, and sound are stored under `artistry-suite-prefs` and, when you change them here, are also written into the other apps' existing settings keys (`ae-settings`, `lp-settings`, `route-settings`, `artistry-settings`) so those apps pick up the same look and language. The private key is never in this repo, in `config.js`, or in a backup.

## Icons

Each tile uses that app’s current published icon: Launchpad is the paver rocket, Routes is the dotted route with pins, Templates is the gold-edged paver tile, Estimates is the cream document with the red PDF tag, Site Plan uses the Site Plan app's own published icon at `/artistry-site-plan/icons/icon-512.png` (so a later icon change needs no hub change), and AR is the black-to-green measuring icon Victor approved. This home screen's own install icon is the gold AS monogram with a double gold ring on deep green. The Settings header uses the lettered Hub glyph (gold app letters in rings) to go back to the home screen.

## Local preview

From this folder:

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173/. After a publish, bump `APP_VERSION` in `app.js` and the `CACHE` name in `sw.js`.

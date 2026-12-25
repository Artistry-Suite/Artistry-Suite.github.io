# Artistry Suite

A home-screen app for Artistry Pavers. It looks like one product, with seven large icons that each open their own app: Launchpad, Routes, Templates, Estimates, Site Plan, Cam, and AR.

**Live at [https://artistry-suite.github.io/](https://artistry-suite.github.io/).** This is the GitHub Pages site for the `Artistry-Suite/Artistry-Suite.github.io` repo (manifest scope `/`). The other Artistry web apps stay in their own repos and folders under this domain.

## The seven apps

| Icon | Opens |
|---|---|
| Launchpad | https://artistry-suite.github.io/artistry-launchpad/ |
| Routes | https://artistry-suite.github.io/artistry-route/ |
| Templates | https://artistry-suite.github.io/artistry-templates/ |
| Estimates | https://artistry-suite.github.io/artistry-estimates/ |
| Site Plan | https://artistry-suite.github.io/artistry-site-plan/ |
| Cam | https://artistry-suite.github.io/artistry-cam/ |
| AR | *placeholder* — Artistry AR is the Android measuring app (`Artistry-Suite/artistry-ar`). It is not a web app and has no GitHub Pages URL. |

All seven addresses live in one file, `config.js`. When AR has a web link (or another app moves), change only that file.

Tapping an icon with a URL opens that app **in the same tab**, so an installed copy of this home screen keeps the other web apps inside the same window. The service worker is registered at `/` but only handles this home screen's own files. It does not intercept or cache `/artistry-launchpad/`, `/artistry-route/`, `/artistry-templates/`, `/artistry-estimates/`, `/artistry-site-plan/`, or `/artistry-cam/`, so those apps keep using their own service workers. When a new version is published, the installed app checks for it on open and when it is brought to the front, then reloads once the new service worker takes over, so you do not have to close and reopen it twice.

On Android, the AR tile opens the installed measuring app (`com.artistry.armeasure`). If the app is not installed, or you are not on Android, it opens the latest release page.

## Layout (v1.11)

Launchpad is the only tile with extra buttons, so it gets the top row. That row is a `1fr auto 1fr` grid, so the Launchpad icon, name, light, and version sit exactly on the page center, lined up with the center of the grid below, whether or not Share is shown. **Copy link** and **Share** are stacked on the right, next to the centered icon. Share shows its icon and a short label (Spanish: **Compartir**). The other six apps form a symmetrical 2 x 3 grid under it: Routes and Templates, then Estimates and Site Plan, then Cam and AR. In v1.12 all seven icons are a little bigger: 106 px at 412 x 915 (was 92 px), 86 px on shorter phones such as 393 x 873 and 360 x 800 (was 74 px), and 76 px at 360 x 740 (was 66 px). Tile names went from 15 px to 16 px, version labels from 11.5 px to 12.5 px, and the Copy link and Share text from 13 px to 14 px. The header, page padding, and gaps are slightly tighter so the whole home screen, including the Settings gear, version, and legend, still fits on one phone screen without scrolling at 412 x 915, 393 x 873, 360 x 800, and 360 x 740.

## Header (v1.13)

The "Artistry Suite" header is the logo image (paver mark, wordmark, and "For Hardscaping Experts"). In v1.13 the header uses `assets/logo-header.png`. It was first the same logo trimmed to its artwork, then redrawn in the Cinzel style of the artistrypavers.com header: the same 3-paver mark, a Cinzel Decorative Regular "A", "RTISTRY SUITE" and "FOR HARDSCAPING EXPERTS" in Cinzel Regular, and thin rules beside the tagline. The fonts are baked into the PNG, so the installed app needs no font download. The logo grows to fill the space between the left edge and the mute button: about 340 px wide at 412 px (the visible logo was about 228 px wide before), 321 px at 393 px, and 288 px at 360 px. The logo is centered in that space, with about 12 px to the left edge and 8 px before the mute button. On Settings the hub button shows on the left, so the logo stays between the two buttons. The header's vertical padding is 8 px instead of 10 px, so the bigger logo does not make the header taller.

## Header "A" alignment (v1.14)

In v1.13 the Cinzel Decorative "A" was sized from the taller Cinzel Decorative "H", so its peak sat about 8% of the cap height below the top of "RTISTRY SUITE", and it was spaced from the swash tip, which left a wide gap before the "R". In v1.14 the "A" is drawn about 20% larger so its peak rises about 9% of the cap height above the cap line, like the artistrypavers.com logo, with its left foot still on the baseline and only the swash dipping below it. The "A" is also moved right so it sits next to the "R" with spacing like the website logo. The paver mark, "RTISTRY SUITE", the rules, and "FOR HARDSCAPING EXPERTS" are unchanged. `assets/logo-header.png` is 1600 x 249.

## Status lights

A small light sits under each app's name.

- Launchpad, Routes, Templates, Estimates, Site Plan, and Cam: green means that app's site is reachable (a same-origin, no-store check of its manifest). Red means it could not be reached, or the device is offline. Amber means the check is still running.
- AR: green means the phone app is installed (`getInstalledRelatedApps` finds `com.artistry.armeasure`). Red means it is not installed. Gray means this browser cannot check (desktop or non-Chrome). The install check only goes green after an AR build that lists this site in its asset statements is installed.

## Version labels

Next to each status light, a small label shows that app's version, for example `v1.11.1`. The light and the label are centered together under the app name, so the light sits slightly left of center.

- Launchpad, Routes, Templates, Estimates, Site Plan, and Cam: the version is read live on every status check. The launcher fetches the app's manifest and page with `no-store` and a cache-busting query, looks for the app's `APP_VERSION = "vX.Y"` declaration in the page, and if it is not there (Launchpad, Routes, Estimates, and Site Plan keep it in `app.js`), reads the app's own scripts, `app.js` first. A note after the number inside the quotes is ignored, so Artistry Cam's `APP_VERSION = "v1.0 (preview)"` shows as `v1.0`. Only that declaration is used: version text printed in the HTML can be a placeholder, and service worker cache names do not always match the app version.
- If the app is not reachable, or no `APP_VERSION` can be found, the label is hidden and the light stays centered as before. A wrong or old number is never shown.
- AR is a native Android app, so its version cannot be read from the web. Its label shows the latest release, taken from the release link in `config.js` (currently `v1.17`, from the Artistry AR v1.17 (Build 22) release). Update that link when a new AR release comes out. Links tagged like `v1.17` show `v1.17`, matching the other tiles; older links such as `v1.0-build13` still show `Build 13`.

Lights are rechecked when the page loads, when it becomes visible again, and when the device goes online or offline. Taps are never blocked by a check.

The live site is v1.14. The AR v1.17 update is Launcher v1.15 on the local `ar-v1-17` branch and is not published until Victor approves it. If the AR app is not installed, or you are not on Android, the AR tile opens the v1.17 release page at https://github.com/Artistry-Suite/artistry-ar/releases/tag/v1.17.


## Copy link

In the Launchpad card at the top there is a **Copy link** button (Spanish: **Copiar enlace**). It copies the client-facing Launchpad URL `https://artistry-suite.github.io/artistry-launchpad/` so it can be sent to a client. That is the clean public link: it does not include `#setup`, which puts Launchpad into staff mode, and it does not include the client-list key. Tapping Copy link does not open Launchpad. When the browser supports the share sheet, a Share button sits beside it and shares the same URL.

## Settings

The same set the other Artistry web apps use, minus per-app options that don't apply here:

- Language (English / Español)
- Appearance (Dark / Light)
- Sound (On / Off), plus the mute button in the header
- Client list connection (URL, private key, Test connection), stored only on the device under the shared key `artistry-suite-connection`
- A Backup & Restore note: this home screen has no projects of its own, so backups stay in Estimates, Route, and Templates. The connection key is never included in a backup.
- Version (v1.15)

Language, theme, and sound are stored under `artistry-suite-prefs` and, when you change them here, are also written into the other apps' existing settings keys (`ae-settings`, `lp-settings`, `route-settings`, `artistry-settings`, `asp-settings`, and sound only in Artistry Cam's `ac-settings`, since Cam has no language or theme setting yet) so those apps pick up the same look and language. The private key is never in this repo, in `config.js`, or in a backup.

## Icons

Each tile uses that app’s current published icon: Launchpad is the paver rocket, Routes uses the Routes app's own published icon at `/artistry-route/icons/icon-512.png` (blue, yellow, and red pins on a gold dotted route, so a later icon change needs no hub change), Templates is the gold-edged paver tile, Estimates is the cream document with the red PDF tag, Site Plan uses the Site Plan app's own published icon at `/artistry-site-plan/icons/icon-512.png` (so a later icon change needs no hub change), Cam uses the Artistry Cam app's own published icon at `/artistry-cam/icons/icon-512.png` (a vintage camera with a gold herringbone paver body on forest green), and AR is the black-to-green measuring icon Victor approved. This home screen's own install icon is the gold AS monogram with a double gold ring on deep green. The Settings header uses the lettered Hub glyph (gold app letters in rings) to go back to the home screen.

## Local preview

From this folder:

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173/. After a publish, bump `APP_VERSION` in `app.js` and the `CACHE` name in `sw.js`.

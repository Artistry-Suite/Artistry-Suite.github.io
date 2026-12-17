/* Artistry Suite home — links to the seven apps.
 * Tapping a tile opens that URL in the same tab.
 * To point an icon at a new address, change only this file.
 * The AR url is the download page used on desktop and as the Android fallback.
 * On Android the tile opens the installed app via an intent URL built in app.js.
 * Never put the client-list private key in this file or anywhere else in the repo.
 */
window.ARTISTRY_SUITE_APPS = {
  intake: {
    id: "intake",
    label: "Launchpad",
    url: "https://artistry-suite.github.io/artistry-launchpad/",
    icon: "icons/apps/intake.png"
  },
  routes: {
    id: "routes",
    label: "Routes",
    url: "https://artistry-suite.github.io/artistry-route/",
    icon: "/artistry-route/icons/icon-512.png"
  },
  templates: {
    id: "templates",
    label: "Templates",
    url: "https://artistry-suite.github.io/artistry-templates/",
    icon: "icons/apps/templates.png"
  },
  estimates: {
    id: "estimates",
    label: "Estimates",
    url: "https://artistry-suite.github.io/artistry-estimates/",
    icon: "icons/apps/estimates.png"
  },
  siteplan: {
    id: "siteplan",
    label: "Site Plan",
    url: "https://artistry-suite.github.io/artistry-site-plan/",
    icon: "/artistry-site-plan/icons/icon-512.png"
  },
  cam: {
    id: "cam",
    label: "Cam",
    url: "https://artistry-suite.github.io/artistry-cam/",
    icon: "/artistry-cam/icons/icon-512.png"
  },
  ar: {
    id: "ar",
    label: "AR",
    url: "https://github.com/Artistry-Suite/artistry-ar/releases/tag/v1.0-build13",
    icon: "icons/apps/ar.png"
  }
};

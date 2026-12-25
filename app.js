(function () {
  "use strict";

  var APP_VERSION = "v1.15";
  var SETTINGS_KEY = "artistry-suite-prefs";
  var SUITE_CONN_KEY = "artistry-suite-connection";
  var SIBLINGS = [
    { key: "ae-settings", lang: "lang", theme: "theme", sound: "sound" },
    { key: "lp-settings", lang: "lang", theme: "theme" },
    { key: "route-settings", lang: "lang", theme: "theme", sound: "sound" },
    { key: "artistry-settings", lang: "appLang", theme: "theme", sound: "sound" },
    { key: "asp-settings", lang: "lang", theme: "theme", sound: "sound" },
    /* Artistry Cam keeps sound in ac-settings. It has no language or theme
     * setting yet (English and dark only), so only sound is synced. */
    { key: "ac-settings", sound: "sound" }
  ];

  var UI = {
    en: {
      home: "Home", hub: "Hub", settings: "Settings",
      intake: "Launchpad", routes: "Routes", templates: "Templates", estimates: "Estimates", siteplan: "Site Plan", cam: "Cam", ar: "AR",
      arNote: "Phone app",
      arSoon: "Artistry AR is the phone measuring app. It isn't a web app yet, so there's no link to open from here.",
      statusLive: "Live",
      statusUnreachable: "Not reachable",
      statusInstalled: "Installed",
      statusNotInstalled: "Not installed",
      statusCantCheck: "Can't check",
      statusChecking: "Checking…",
      statusApp: "{name}: {status}",
      copyLink: "Copy link",
      shareLink: "Share",
      copyLaunchpad: "Copy the Launchpad link to send to a client",
      shareLaunchpad: "Share the Launchpad link",
      linkCopied: "Link copied",
      linkCopyFail: "Couldn't copy the link. The link is {url}",
      shareTitle: "Artistry Pavers – Client info",
      shareText: "Please fill in your info for your Artistry Pavers estimate.",
      language: "Language",
      languageD: "Changes the buttons and menus. Shared with the other Artistry web apps on this device.",
      appearance: "Appearance", appearanceD: "Shared with the other Artistry web apps on this device.",
      dark: "Dark", light: "Light", sound: "Sound", on: "On", off: "Off",
      sheetTitle: "Client list connection",
      sheetD: "Lets the Artistry apps pick clients from your Artistry Suite Data sheet.",
      sheetShared: "Shared with other Artistry apps on this device",
      sheetUrl: "Connection URL", sheetKey: "Private key", sheetKeyPh: "Paste your key",
      testConn: "Test connection",
      testing: "Testing…", testNeed: "First enter the URL and the key.",
      testOk: "Connected. Found {n} clients.",
      testBadKey: "The URL responded but rejected the key. Check the key.",
      testFail: "Couldn't connect. Check the URL, your internet, and that the script is deployed for Anyone.",
      backup: "Backup & Restore",
      backupD: "This home screen doesn't keep projects of its own. Back up estimates, visits, and templates from those apps. The connection key is never included in a backup.",
      muteAria: "Mute sounds", unmuteAria: "Unmute sounds",
      version: "Artistry Suite · {v}"
    },
    es: {
      home: "Inicio", hub: "Central", settings: "Ajustes",
      intake: "Launchpad", routes: "Rutas", templates: "Plantillas", estimates: "Estimados", siteplan: "Plano de sitio", cam: "Cam", ar: "AR",
      arNote: "App del teléfono",
      arSoon: "Artistry AR es la app de medición del teléfono. Todavía no es una app web, así que no hay un enlace para abrirla desde aquí.",
      statusLive: "En línea",
      statusUnreachable: "No accesible",
      statusInstalled: "Instalada",
      statusNotInstalled: "No instalada",
      statusCantCheck: "No se puede comprobar",
      statusChecking: "Comprobando…",
      statusApp: "{name}: {status}",
      copyLink: "Copiar enlace",
      shareLink: "Compartir",
      copyLaunchpad: "Copiar el enlace de Launchpad para enviarlo a un cliente",
      shareLaunchpad: "Compartir el enlace de Launchpad",
      linkCopied: "Enlace copiado",
      linkCopyFail: "No se pudo copiar el enlace. El enlace es {url}",
      shareTitle: "Artistry Pavers – Client info",
      shareText: "Por favor llene su información para su estimado de Artistry Pavers.",
      language: "Idioma",
      languageD: "Cambia los botones y menús. Se comparte con las otras apps web de Artistry en este dispositivo.",
      appearance: "Apariencia", appearanceD: "Se comparte con las otras apps web de Artistry en este dispositivo.",
      dark: "Oscuro", light: "Claro", sound: "Sonido", on: "Sí", off: "No",
      sheetTitle: "Conexión de lista de clientes",
      sheetD: "Permite que las apps de Artistry elijan clientes de su hoja Artistry Suite Data.",
      sheetShared: "Compartido con otras apps de Artistry en este dispositivo",
      sheetUrl: "URL de conexión", sheetKey: "Clave privada", sheetKeyPh: "Pegue su clave",
      testConn: "Probar conexión",
      testing: "Probando…", testNeed: "Primero ingrese la URL y la clave.",
      testOk: "Conectado. Se encontraron {n} clientes.",
      testBadKey: "La URL respondió pero rechazó la clave. Revise la clave.",
      testFail: "No se pudo conectar. Revise la URL, el internet y que el script esté publicado para Cualquiera.",
      backup: "Copia de Seguridad",
      backupD: "Esta pantalla de inicio no guarda proyectos propios. Respalde estimados, visitas y plantillas desde esas apps. La clave de conexión nunca se incluye en una copia de seguridad.",
      muteAria: "Silenciar sonidos", unmuteAria: "Activar sonidos",
      version: "Artistry Suite · {v}"
    }
  };

  function fmt(s, vars) {
    return String(s).replace(/\{(\w+)\}/g, function (m, k) { return vars && vars[k] != null ? vars[k] : m; });
  }

  var settings = { lang: "en", theme: "dark", sound: "on", sheetUrl: "", sheetKey: "" };

  function readJson(key) {
    try {
      var v = JSON.parse(localStorage.getItem(key) || "null");
      return v && typeof v === "object" ? v : null;
    } catch (e) { return null; }
  }
  function writeJson(key, obj) {
    try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) {}
  }

  function loadPrefs() {
    var suite = readJson(SETTINGS_KEY);
    if (suite) {
      if (suite.lang === "en" || suite.lang === "es") settings.lang = suite.lang;
      if (suite.theme === "dark" || suite.theme === "light") settings.theme = suite.theme;
      if (suite.sound === "on" || suite.sound === "off") settings.sound = suite.sound;
      return;
    }
    /* First visit: adopt language, theme, and sound already set in the other Artistry apps. */
    var found = { lang: null, theme: null, sound: null };
    SIBLINGS.forEach(function (s) {
      var o = readJson(s.key);
      if (!o) return;
      if (found.lang == null && (o[s.lang] === "en" || o[s.lang] === "es")) found.lang = o[s.lang];
      if (found.theme == null && (o[s.theme] === "dark" || o[s.theme] === "light")) found.theme = o[s.theme];
      if (found.sound == null && s.sound && (o[s.sound] === "on" || o[s.sound] === "off")) found.sound = o[s.sound];
    });
    if (found.lang) settings.lang = found.lang;
    if (found.theme) settings.theme = found.theme;
    if (found.sound) settings.sound = found.sound;
  }

  function writeSuitePrefs() {
    writeJson(SETTINGS_KEY, { lang: settings.lang, theme: settings.theme, sound: settings.sound });
  }
  function writeSiblingPrefs() {
    SIBLINGS.forEach(function (s) {
      var cur = readJson(s.key) || {};
      if (s.lang) cur[s.lang] = settings.lang;
      if (s.theme) cur[s.theme] = settings.theme;
      if (s.sound) cur[s.sound] = settings.sound;
      writeJson(s.key, cur);
    });
  }
  function saveSettings() {
    writeSuitePrefs();
    writeSiblingPrefs();
  }

  function readSharedConnection() {
    var c = readJson(SUITE_CONN_KEY);
    if (c && (c.url || c.key)) {
      if (c.url) settings.sheetUrl = String(c.url);
      if (c.key) settings.sheetKey = String(c.key);
      return true;
    }
    return false;
  }
  function writeSharedConnection() {
    writeJson(SUITE_CONN_KEY, { url: settings.sheetUrl || "", key: settings.sheetKey || "" });
  }
  function saveConnection() {
    writeSharedConnection();
  }

  loadPrefs();
  readSharedConnection();

  function t(key, vars) {
    var tb = UI[settings.lang] || UI.en;
    return fmt(tb[key] != null ? tb[key] : (UI.en[key] != null ? UI.en[key] : key), vars);
  }
  var $ = function (id) { return document.getElementById(id); };
  var muteBtn = $("mute-btn");
  var toastEl = $("toast");
  var views = { home: $("view-home"), settings: $("view-settings") };
  var currentView = "home";

  /* ---------------- sounds ---------------- */
  var buffers = {}, audioCtx = null;
  function getCtx() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    return audioCtx;
  }
  function decode(ctx, data) {
    return new Promise(function (resolve, reject) {
      ctx.decodeAudioData(data.slice(0), resolve, reject);
    });
  }
  function loadSounds() {
    var ctx = getCtx(); if (!ctx) return;
    ["click"].forEach(function (n) {
      if (buffers[n]) return;
      fetch("./sounds/" + n + ".mp3").then(function (r) { return r.arrayBuffer(); })
        .then(function (d) { return decode(ctx, d); }).then(function (b) { buffers[n] = b; }).catch(function () {});
    });
  }
  function muted() { return settings.sound === "off"; }
  function playSound(name) {
    if (muted()) return;
    var ctx = getCtx(); if (!ctx) return;
    if (ctx.state === "suspended") ctx.resume();
    var b = buffers[name];
    if (!b) { loadSounds(); return; }
    var s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination);
    try { s.start(0); } catch (e) {}
  }
  document.addEventListener("pointerdown", function () { loadSounds(); var c = getCtx(); if (c && c.state === "suspended") c.resume(); }, { once: true });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button, a.app-tile"); if (!b) return;
    var snd = b.getAttribute("data-sound"); if (snd === "none") return;
    playSound(snd || "click");
  });

  /* ---------------- toast ---------------- */
  var toastTimer = null;
  function toast(msg, warn) {
    toastEl.textContent = msg;
    toastEl.classList.toggle("warn", !!warn);
    toastEl.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 3600);
  }

  /* ---------------- i18n / theme ---------------- */
  function applyI18n() {
    document.documentElement.lang = settings.lang === "es" ? "es" : "en";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
    });
    document.querySelectorAll("[data-i18n-ph]").forEach(function (el) {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-ph")));
    });
    $("version-label").textContent = t("version", { v: APP_VERSION });
    $("home-version").textContent = APP_VERSION;
    applyStatusLabels();
  }
  function applyTheme() {
    var light = settings.theme === "light";
    document.body.classList.toggle("light", light);
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", light ? "#355e3b" : "#000000");
    var bar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (bar) bar.setAttribute("content", light ? "black-translucent" : "black");
  }
  function updateMuteUi() {
    muteBtn.classList.toggle("is-muted", muted());
    muteBtn.setAttribute("aria-pressed", muted() ? "true" : "false");
    muteBtn.setAttribute("aria-label", muted() ? t("unmuteAria") : t("muteAria"));
  }
  function renderSettings() {
    document.querySelectorAll("[data-setting]").forEach(function (b) {
      b.classList.toggle("on", settings[b.dataset.setting] === b.dataset.value);
    });
    $("sheet-url").value = settings.sheetUrl || "";
    $("sheet-key").value = settings.sheetKey || "";
  }
  function refresh() {
    applyTheme();
    applyI18n();
    updateMuteUi();
    renderSettings();
    updateAppLinks();
  }

  /* ---------------- navigation ---------------- */
  function showView(name) {
    currentView = name;
    views.home.classList.toggle("hidden", name !== "home");
    views.settings.classList.toggle("hidden", name !== "settings");
    $("home-btn").classList.toggle("hidden", name === "home");
    window.scrollTo(0, 0);
  }
  $("home-btn").addEventListener("click", function () { showView("home"); });
  $("go-settings").addEventListener("click", function () { showView("settings"); });
  muteBtn.addEventListener("click", function () {
    settings.sound = muted() ? "on" : "off";
    saveSettings();
    updateMuteUi();
    renderSettings();
    playSound("click");
  });
  document.querySelectorAll("[data-setting]").forEach(function (b) {
    b.addEventListener("click", function () {
      var key = b.dataset.setting, val = b.dataset.value;
      settings[key] = val;
      saveSettings();
      refresh();
    });
  });

  /* ---------------- app tiles ---------------- */
  var AR_PACKAGE = "com.artistry.armeasure";
  var AR_FALLBACK = "https://github.com/Artistry-Suite/artistry-ar/releases/tag/v1.17";
  var AR_INTENT = "intent://open#Intent;scheme=artistryar;package=com.artistry.armeasure;S.browser_fallback_url=" + encodeURIComponent(AR_FALLBACK) + ";end";
  var STATUS_TIMEOUT_MS = 4000;
  var STATUS_CLASSES = "is-checking is-live is-down is-installed is-missing is-unknown";
  var statusState = {};
  var statusTimer = null;
  var statusGen = 0;

  function appsConfig() { return window.ARTISTRY_SUITE_APPS || {}; }
  function appUrl(id) {
    var a = appsConfig()[id];
    return a && a.url ? String(a.url).trim() : "";
  }
  function isAndroid() { return /Android/i.test(navigator.userAgent || ""); }
  function arLaunchUrl() { return isAndroid() ? AR_INTENT : (appUrl("ar") || AR_FALLBACK); }

  function updateAppLinks() {
    document.querySelectorAll(".app-tile").forEach(function (el) {
      var id = el.getAttribute("data-app");
      var url = id === "ar" ? (appUrl("ar") || AR_FALLBACK) : appUrl(id);
      var note = el.querySelector(".app-note");
      if (url) {
        el.setAttribute("href", url);
        if (note) note.classList.add("hidden");
      } else {
        el.setAttribute("href", "#");
        if (note) note.classList.remove("hidden");
      }
    });
  }
  document.querySelectorAll(".app-tile").forEach(function (el) {
    el.addEventListener("click", function (e) {
      var id = el.getAttribute("data-app");
      var url = id === "ar" ? arLaunchUrl() : appUrl(id);
      if (!url) {
        e.preventDefault();
        toast(t("arSoon"), true);
        return;
      }
      e.preventDefault();
      playSound("click");
      setTimeout(function () { window.location.assign(url); }, 80);
    });
  });

  /* ---------------- status lights ---------------- */
  function statusLabel(state) {
    if (state === "live") return t("statusLive");
    if (state === "down") return t("statusUnreachable");
    if (state === "installed") return t("statusInstalled");
    if (state === "missing") return t("statusNotInstalled");
    if (state === "unknown") return t("statusCantCheck");
    return t("statusChecking");
  }
  function statusClass(state) {
    if (state === "live") return "is-live";
    if (state === "down") return "is-down";
    if (state === "installed") return "is-installed";
    if (state === "missing") return "is-missing";
    if (state === "unknown") return "is-unknown";
    return "is-checking";
  }
  function applyStatusLabels() {
    document.querySelectorAll(".status-dot[data-status]").forEach(function (dot) {
      var id = dot.id && dot.id.indexOf("status-") === 0 ? dot.id.slice(7) : "";
      var state = statusState[id] || "checking";
      var label = statusLabel(state);
      var tile = dot.closest(".app-tile");
      var nameEl = tile && tile.querySelector(".app-name");
      var name = nameEl ? nameEl.textContent : id;
      var full = t("statusApp", { name: name, status: label });
      var ver = $("version-" + id);
      if (ver && !ver.hidden && ver.textContent) full += " · " + ver.textContent;
      dot.setAttribute("aria-label", full);
      dot.setAttribute("title", label);
    });
  }
  function setStatus(id, state) {
    statusState[id] = state;
    var dot = $("status-" + id);
    if (!dot) return;
    STATUS_CLASSES.split(" ").forEach(function (c) { dot.classList.remove(c); });
    dot.classList.add(statusClass(state));
    applyStatusLabels();
  }
  function probeUrls(appUrl) {
    var base = new URL(appUrl, location.href);
    var root = base.href.charAt(base.href.length - 1) === "/" ? base.href : base.href + "/";
    var bust = String(Date.now());
    var manifest = new URL("manifest.webmanifest", root);
    manifest.searchParams.set("_", bust);
    var index = new URL(root);
    index.searchParams.set("_", bust);
    return [manifest.toString(), index.toString()];
  }
  function fetchProbe(url, signal) {
    /* No custom headers: they would trigger a CORS preflight, and a local
     * preview checks the live apps cross-origin. cache: "no-store" plus the
     * cache-busting query string is enough. Returns the response, or null. */
    return fetch(url, {
      method: "GET",
      cache: "no-store",
      credentials: "omit",
      redirect: "follow",
      signal: signal
    }).then(function (r) { return r.ok ? r : null; }).catch(function () { return null; });
  }
  function readText(res) {
    if (!res) return Promise.resolve("");
    return res.text().catch(function () { return ""; });
  }

  /* ---------------- app version labels ---------------- */
  /* Each web app declares its version as APP_VERSION = "vX.Y" (or "vX.Y.Z").
   * Templates keeps it inline in index.html; the others keep it in app.js.
   * Only that declaration is trusted. The version text printed in an app's
   * HTML can be a placeholder (Estimates ships "v1.0" until its app.js runs),
   * and the service worker cache names do not always match the app version
   * (Launchpad cache v1-14 vs app v1.11.1), so neither is used. */
  /* The version is the first token inside the quotes. A trailing note such as
   * Artistry Cam's "v1.0 (preview)" is ignored, so the label shows "v1.0". */
  var APP_VERSION_RE = /\bAPP_VERSION\s*=\s*["']v?(\d+(?:\.\d+){1,3})(?:\s[^"']*)?["']/;
  function versionFromSource(text) {
    var m = APP_VERSION_RE.exec(text || "");
    return m ? "v" + m[1] : "";
  }
  function appRoot(url) {
    var base = new URL(url, location.href);
    var root = base.href.charAt(base.href.length - 1) === "/" ? base.href : base.href + "/";
    return new URL(root);
  }
  function scriptUrls(html, root) {
    /* Same-origin scripts the page loads, app.js first, vendor libraries never. */
    var out = [], re = /<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi, m;
    while ((m = re.exec(html || ""))) {
      var src = m[1];
      if (/^(data|blob):/i.test(src)) continue;
      var u;
      try { u = new URL(src, root); } catch (e) { continue; }
      if (u.origin !== root.origin || u.pathname.indexOf("/vendor/") !== -1) continue;
      if (u.pathname.indexOf(root.pathname) !== 0) continue;
      out.push(u);
    }
    out.sort(function (a, b) {
      var aa = /(^|\/)app\.js$/.test(a.pathname) ? 0 : 1;
      var bb = /(^|\/)app\.js$/.test(b.pathname) ? 0 : 1;
      return aa - bb;
    });
    return out.slice(0, 3).map(function (u) { return u.pathname; });
  }
  function readVersionFromScripts(paths, root, bust, signal) {
    var i = 0;
    function next() {
      if (i >= paths.length) return Promise.resolve("");
      var path = paths[i++];
      var u = new URL(path, root.href);
      u.searchParams.set("_", bust);
      return fetchProbe(u.toString(), signal).then(readText).then(function (text) {
        return versionFromSource(text) || next();
      });
    }
    return next();
  }
  function checkWebApp(url) {
    /* One probe decides both the light and the version label. */
    if (!navigator.onLine) return Promise.resolve({ state: "down", version: "" });
    var ctrl = new AbortController();
    var timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, STATUS_TIMEOUT_MS);
    var urls = probeUrls(url);
    var root = appRoot(url);
    var bust = String(Date.now());
    function finish(result) { clearTimeout(timer); return result; }
    return fetchProbe(urls[0], ctrl.signal).then(function (manifestRes) {
      if (manifestRes) {
        /* Manifest reachable: the app is live. Read its page for the version. */
        return fetchProbe(urls[1], ctrl.signal).then(readText).then(function (html) {
          var v = versionFromSource(html);
          if (v || !html) return { state: "live", version: v };
          return readVersionFromScripts(scriptUrls(html, root), root, bust, ctrl.signal)
            .then(function (v2) { return { state: "live", version: v2 }; });
        });
      }
      /* No manifest: fall back to the page itself, as the light check did before. */
      return fetchProbe(urls[1], ctrl.signal).then(function (indexRes) {
        if (!indexRes) return { state: "down", version: "" };
        return readText(indexRes).then(function (html) {
          var v = versionFromSource(html);
          if (v) return { state: "live", version: v };
          return readVersionFromScripts(scriptUrls(html, root), root, bust, ctrl.signal)
            .then(function (v2) { return { state: "live", version: v2 }; });
        });
      });
    }).then(finish, function () { return finish({ state: "down", version: "" }); });
  }
  /* AR is a native Android app, so its installed version cannot be read from
   * the web. The label shows the latest release, taken from the release link
   * the AR tile falls back to: "v1.17" from .../releases/tag/v1.17, matching
   * the v1.x labels of the other tiles. Older links such as
   * .../releases/tag/v1.0-build13 still show "Build 13". */
  function arBuildLabel() {
    var url = appUrl("ar") || AR_FALLBACK;
    var b = /build(\d+)/i.exec(url);
    if (b) return "Build " + b[1];
    var v = /\/releases\/tag\/v?(\d+(?:\.\d+){1,3})(?:[\/?#]|$)/i.exec(url);
    return v ? "v" + v[1] : "";
  }
  function setVersion(id, text) {
    var el = $("version-" + id);
    if (!el) return;
    el.textContent = text || "";
    el.hidden = !text;
    applyStatusLabels();
  }
  function canCheckInstalledApps() {
    return typeof navigator.getInstalledRelatedApps === "function" && isAndroid();
  }
  function checkArInstalled() {
    if (!canCheckInstalledApps()) return Promise.resolve("unknown");
    return navigator.getInstalledRelatedApps().then(function (apps) {
      var list = Array.isArray(apps) ? apps : [];
      var found = list.some(function (a) {
        var id = a && (a.id || a.packageId || "");
        return id === AR_PACKAGE || (a && a.platform === "play" && id === AR_PACKAGE);
      });
      return found ? "installed" : "missing";
    }).catch(function () { return "unknown"; });
  }
  function runStatusCheck() {
    var gen = ++statusGen;
    var cfg = appsConfig();
    ["intake", "routes", "templates", "estimates", "siteplan", "cam"].forEach(function (id) {
      setStatus(id, "checking");
      var url = appUrl(id);
      var done = url ? checkWebApp(url) : Promise.resolve({ state: "down", version: "" });
      done.then(function (res) {
        if (gen !== statusGen) return;
        setStatus(id, res.state);
        /* Only show a version that was just read from the live app. */
        setVersion(id, res.state === "live" ? res.version : "");
      });
    });
    setStatus("ar", "checking");
    setVersion("ar", arBuildLabel());
    checkArInstalled().then(function (state) { if (gen === statusGen) setStatus("ar", state); });
  }
  function scheduleStatusCheck(immediate) {
    if (statusTimer) clearTimeout(statusTimer);
    statusTimer = setTimeout(function () { statusTimer = null; runStatusCheck(); }, immediate ? 0 : 250);
  }

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible") scheduleStatusCheck();
  });
  window.addEventListener("focus", function () { scheduleStatusCheck(); });
  window.addEventListener("online", function () { scheduleStatusCheck(true); });
  window.addEventListener("offline", function () { scheduleStatusCheck(true); });

  /* ---------------- client list connection ---------------- */
  function sheetConfigured() { return !!(settings.sheetUrl && settings.sheetKey); }
  function sheetRequest(action) {
    var u;
    try { u = new URL(settings.sheetUrl.trim()); } catch (e) { return Promise.reject(new Error("bad-url")); }
    u.searchParams.set("action", action);
    u.searchParams.set("key", settings.sheetKey.trim());
    return fetch(u.toString(), { method: "GET", redirect: "follow", cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("http-" + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || j.ok !== true) {
        var er = new Error(j && j.error === "unauthorized" ? "unauthorized" : "bad-response");
        throw er;
      }
      return j;
    });
  }
  $("sheet-url").addEventListener("input", function () { settings.sheetUrl = this.value.trim(); saveConnection(); });
  $("sheet-key").addEventListener("input", function () { settings.sheetKey = this.value.trim(); saveConnection(); });
  $("sheet-test").addEventListener("click", function () {
    var st = $("sheet-status");
    settings.sheetUrl = $("sheet-url").value.trim();
    settings.sheetKey = $("sheet-key").value.trim();
    saveConnection();
    if (!sheetConfigured()) { st.className = "hint warn"; st.textContent = t("testNeed"); return; }
    st.className = "hint"; st.textContent = t("testing");
    sheetRequest("list").then(function (j) {
      var n = Array.isArray(j.clients) ? j.clients.length : 0;
      st.className = "hint"; st.textContent = t("testOk", { n: n });
    }, function (err) {
      st.className = "hint bad";
      st.textContent = err && err.message === "unauthorized" ? t("testBadKey") : t("testFail");
    });
  });

  /* ---------------- copy / share the client Launchpad link ---------------- */
  // The client-facing link is the clean public Launchpad URL: no #setup (staff setup), no key.
  // Launchpad's own staff Share button uses this same URL.
  var LAUNCHPAD_CLIENT_URL = "https://artistry-suite.github.io/artistry-launchpad/";

  function legacyCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      var ok = !!(document.execCommand && document.execCommand("copy"));
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }
  function copyLaunchpadLink() {
    function done() { toast(t("linkCopied")); }
    function fallback() {
      if (legacyCopy(LAUNCHPAD_CLIENT_URL)) done();
      else toast(t("linkCopyFail", { url: LAUNCHPAD_CLIENT_URL }), true);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(LAUNCHPAD_CLIENT_URL).then(done, fallback);
    } else fallback();
  }
  function shareLaunchpadLink() {
    if (!navigator.share) { copyLaunchpadLink(); return; }
    navigator.share({ title: t("shareTitle"), text: t("shareText"), url: LAUNCHPAD_CLIENT_URL }).catch(function (e) {
      if (e && e.name === "AbortError") return;
      copyLaunchpadLink();
    });
  }
  (function bindCopyRow() {
    var copyBtn = $("copy-launchpad");
    var shareBtn = $("share-launchpad");
    if (copyBtn) {
      copyBtn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        copyLaunchpadLink();
      });
    }
    if (shareBtn) {
      if (typeof navigator.share === "function") shareBtn.classList.remove("hidden");
      shareBtn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        shareLaunchpadLink();
      });
    }
  })();

  /* ---------------- boot ---------------- */
  refresh();
  showView("home");
  scheduleStatusCheck(true);

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    var hadController = !!navigator.serviceWorker.controller;
    var reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      if (reloading) return;
      if (!hadController) {
        /* First install: the new worker just took control. Don't reload. */
        hadController = true;
        return;
      }
      reloading = true;
      window.location.reload();
    });
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).then(function (reg) {
        function checkForUpdate() {
          try { reg.update(); } catch (e) {}
        }
        checkForUpdate();
        document.addEventListener("visibilitychange", function () {
          if (document.visibilityState === "visible") checkForUpdate();
        });
      }).catch(function () {});
    });
  }
})();

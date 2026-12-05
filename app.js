(function () {
  "use strict";

  var APP_VERSION = "v1.2";
  var SETTINGS_KEY = "artistry-suite-prefs";
  var SUITE_CONN_KEY = "artistry-suite-connection";
  var SIBLINGS = [
    { key: "ae-settings", lang: "lang", theme: "theme", sound: "sound" },
    { key: "lp-settings", lang: "lang", theme: "theme" },
    { key: "route-settings", lang: "lang", theme: "theme", sound: "sound" },
    { key: "artistry-settings", lang: "appLang", theme: "theme", sound: "sound" }
  ];

  var UI = {
    en: {
      home: "Home", hub: "Hub", settings: "Settings",
      intake: "Intake", routes: "Routes", templates: "Templates", estimates: "Estimates", ar: "AR",
      arNote: "Phone app",
      arSoon: "Artistry AR is the phone measuring app. It isn't a web app yet, so there's no link to open from here.",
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
      intake: "Ingreso", routes: "Rutas", templates: "Plantillas", estimates: "Estimados", ar: "AR",
      arNote: "App del teléfono",
      arSoon: "Artistry AR es la app de medición del teléfono. Todavía no es una app web, así que no hay un enlace para abrirla desde aquí.",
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
      cur[s.lang] = settings.lang;
      cur[s.theme] = settings.theme;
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
  function appsConfig() { return window.ARTISTRY_SUITE_APPS || {}; }
  function appUrl(id) {
    var a = appsConfig()[id];
    return a && a.url ? String(a.url).trim() : "";
  }
  function updateAppLinks() {
    document.querySelectorAll(".app-tile").forEach(function (el) {
      var id = el.getAttribute("data-app");
      var url = appUrl(id);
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
      var url = appUrl(id);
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

  /* ---------------- boot ---------------- */
  refresh();
  showView("home");

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () { navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(function () {}); });
  }
})();

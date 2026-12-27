/*
 * UI layer: renders the explainer page, binds events, and keeps state
 * (cron expression, language, theme, runs count) in sync with the URL
 * query string and localStorage. All cron logic lives in js/cron.js,
 * all strings in js/i18n.js.
 */
(function () {
  "use strict";

  var Cron = window.CronLogic;
  var I18N = window.I18N;

  var STORAGE_KEYS = {
    lang: "cronExplainer.lang",
    theme: "cronExplainer.theme",
    cron: "cronExplainer.cron",
    count: "cronExplainer.count"
  };

  var DEFAULT_CRON = "0 9 * * 1";
  var RUN_COUNTS = [5, 10, 20];

  /* ---------- storage helpers (localStorage may be unavailable) ---------- */

  function storageGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {
      /* private mode etc. — state still works via the URL */
    }
  }

  /* ---------- initial state: URL > localStorage > browser ---------- */

  var urlParams = new URLSearchParams(window.location.search);

  function detectLanguage() {
    var candidates = [];
    if (navigator.languages) candidates = candidates.concat(navigator.languages);
    if (navigator.language) candidates.push(navigator.language);
    for (var i = 0; i < candidates.length; i++) {
      var code = String(candidates[i]).toLowerCase();
      if (I18N[code]) return code;
      var primary = code.split("-")[0];
      if (I18N[primary]) return primary;
    }
    return "en";
  }

  var state = {
    lang: null,
    theme: "auto",
    count: 5
  };

  (function initLang() {
    var fromUrl = urlParams.get("lang");
    var fromStorage = storageGet(STORAGE_KEYS.lang);
    if (fromUrl && I18N[fromUrl]) state.lang = fromUrl;
    else if (fromStorage && I18N[fromStorage]) state.lang = fromStorage;
    else state.lang = detectLanguage();
  })();

  (function initTheme() {
    var fromUrl = urlParams.get("theme");
    var fromStorage = storageGet(STORAGE_KEYS.theme);
    var value = fromUrl || fromStorage;
    if (value === "light" || value === "dark" || value === "auto") state.theme = value;
  })();

  (function initCount() {
    var fromUrl = Number(urlParams.get("runs"));
    var fromStorage = Number(storageGet(STORAGE_KEYS.count));
    if (RUN_COUNTS.indexOf(fromUrl) !== -1) state.count = fromUrl;
    else if (RUN_COUNTS.indexOf(fromStorage) !== -1) state.count = fromStorage;
  })();

  /* ---------- DOM refs ---------- */

  var el = {};
  [
    "title", "subtitle", "inputLabel", "inputHint", "cronInput", "copyCronBtn",
    "fieldsGrid", "presetsLabel", "presetsBar", "nextRunsLabel", "runsCountLabel",
    "runsCountSelect", "summaryBox", "summary", "tzHint", "errorBox", "errorText",
    "noteBox", "noteText", "runsList", "yamlSection", "yamlTitle", "yamlCode",
    "copyYamlBtn", "langSelect", "langLabel", "themeSelect", "themeLabel",
    "footerNote", "brandTitle"
  ].forEach(function (id) {
    el[id] = document.getElementById(id);
  });

  var darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

  function resolvedTheme() {
    if (state.theme === "light" || state.theme === "dark") return state.theme;
    return darkQuery.matches ? "dark" : "light";
  }

  function applyTheme() {
    document.documentElement.dataset.theme = resolvedTheme();
    document.documentElement.style.colorScheme = resolvedTheme();
  }

  /* ---------- URL / storage sync ---------- */

  function syncStateToUrl() {
    var params = new URLSearchParams();
    var cron = el.cronInput.value.trim();
    if (cron) params.set("cron", cron);
    params.set("lang", state.lang);
    params.set("theme", state.theme);
    if (state.count !== 5) params.set("runs", String(state.count));
    var query = params.toString();
    var newUrl = window.location.pathname + (query ? "?" + query : "");
    window.history.replaceState(null, "", newUrl);
  }

  /* ---------- helpers ---------- */

  function relativeLabel(date, locale) {
    try {
      var diffMs = date.getTime() - Date.now();
      var abs = Math.abs(diffMs);
      var rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style: "long" });
      var minute = 60 * 1000;
      var hour = 60 * minute;
      var day = 24 * hour;
      if (abs >= 365 * day) return rtf.format(Math.round(diffMs / (365 * day)), "year");
      if (abs >= 30 * day) return rtf.format(Math.round(diffMs / (30 * day)), "month");
      if (abs >= day) return rtf.format(Math.round(diffMs / day), "day");
      if (abs >= hour) return rtf.format(Math.round(diffMs / hour), "hour");
      return rtf.format(Math.round(diffMs / minute), "minute");
    } catch (e) {
      return "";
    }
  }

  function copyText(text, button) {
    function done() {
      var t = I18N[state.lang];
      var original = button.dataset.label;
      button.textContent = t.copied;
      button.disabled = true;
      window.setTimeout(function () {
        button.textContent = original;
        button.disabled = false;
      }, 1500);
    }
    function fallback() {
      var textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "absolute";
      textarea.style.left = "-9999px";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
      } catch (e) {
        /* clipboard unavailable — the text stays visible for manual copy */
      }
      document.body.removeChild(textarea);
      done();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  function buildYaml(cron) {
    return ["on:", "  schedule:", "    - cron: '" + cron + "'"].join("\n");
  }

  /* ---------- rendering ---------- */

  function renderLanguageOptions() {
    el.langSelect.innerHTML = "";
    Object.keys(I18N).forEach(function (code) {
      var option = document.createElement("option");
      option.value = code;
      option.textContent = I18N[code].name;
      if (code === state.lang) option.selected = true;
      el.langSelect.appendChild(option);
    });
  }

  function renderThemeOptions(t) {
    el.themeSelect.innerHTML = "";
    [
      ["auto", t.themeAuto],
      ["light", t.themeLight],
      ["dark", t.themeDark]
    ].forEach(function (pair) {
      var option = document.createElement("option");
      option.value = pair[0];
      option.textContent = pair[1];
      if (pair[0] === state.theme) option.selected = true;
      el.themeSelect.appendChild(option);
    });
  }

  function renderStaticTexts(t) {
    document.documentElement.lang = state.lang;
    document.documentElement.dir = t.dir;
    document.title = t.title;
    el.title.textContent = t.title;
    el.subtitle.textContent = t.subtitle;
    el.inputLabel.textContent = t.inputLabel;
    el.inputHint.textContent = t.inputHint;
    el.presetsLabel.textContent = t.presetsLabel;
    el.nextRunsLabel.textContent = t.nextRuns;
    el.runsCountLabel.textContent = t.runsCountLabel;
    el.yamlTitle.textContent = t.yamlTitle;
    el.langLabel.textContent = t.languageLabel;
    el.langLabel.setAttribute("aria-label", t.languageLabel);
    el.themeLabel.textContent = t.themeLabel;
    el.themeLabel.setAttribute("aria-label", t.themeLabel);
    el.footerNote.textContent = t.footerNote;
    el.copyCronBtn.textContent = t.copyCron;
    el.copyCronBtn.dataset.label = t.copyCron;
    el.copyYamlBtn.textContent = t.copy;
    el.copyYamlBtn.dataset.label = t.copy;
    el.cronInput.setAttribute("aria-label", t.inputLabel);
    renderThemeOptions(t);
  }

  function renderPresets(t) {
    el.presetsBar.innerHTML = "";
    t.presets.forEach(function (preset) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn preset-btn";
      btn.textContent = preset.label;
      btn.title = preset.cron;
      btn.setAttribute("aria-label", preset.label + " — " + preset.cron);
      btn.addEventListener("click", function () {
        el.cronInput.value = preset.cron;
        render();
        el.cronInput.focus();
      });
      el.presetsBar.appendChild(btn);
    });
  }

  function renderFields(t, parsed) {
    el.fieldsGrid.innerHTML = "";
    var parts = parsed.parts;
    if (!parts.length) return;

    parts.forEach(function (part, idx) {
      var set = parsed.sets ? parsed.sets[idx] : null;
      var valid = parsed.valid[idx];

      var card = document.createElement("div");
      card.className = "field" + (valid === false && parsed.sets ? " is-invalid" : "");

      var val = document.createElement("div");
      val.className = "val";
      val.textContent = part;

      var lbl = document.createElement("div");
      lbl.className = "lbl";
      lbl.textContent = t.fields[idx] || "";

      card.appendChild(val);
      card.appendChild(lbl);

      if (set) {
        var expanded = document.createElement("div");
        expanded.className = "expanded";
        expanded.textContent = Cron.summarizeField(set);
        card.appendChild(expanded);
      }

      el.fieldsGrid.appendChild(card);
    });
  }

  function showError(message) {
    el.errorBox.hidden = false;
    el.errorText.textContent = message;
    el.summaryBox.hidden = true;
    el.noteBox.hidden = true;
    el.yamlSection.hidden = true;
    el.runsList.innerHTML = "";
  }

  function render() {
    var t = I18N[state.lang];
    renderStaticTexts(t);
    renderPresets(t);

    var raw = el.cronInput.value.trim().replace(/\s+/g, " ");
    var parsed = Cron.parseCronExpression(raw);

    storageSet(STORAGE_KEYS.lang, state.lang);
    storageSet(STORAGE_KEYS.theme, state.theme);
    storageSet(STORAGE_KEYS.count, String(state.count));
    if (raw) storageSet(STORAGE_KEYS.cron, raw);
    syncStateToUrl();

    renderFields(t, parsed);

    el.errorBox.hidden = true;
    el.noteBox.hidden = true;
    el.summaryBox.hidden = true;
    el.yamlSection.hidden = true;
    el.cronInput.removeAttribute("aria-invalid");

    if (parsed.parts.length !== 5) {
      el.cronInput.setAttribute("aria-invalid", "true");
      showError(t.errFields(parsed.parts.length));
      return;
    }

    if (!parsed.valid.every(Boolean)) {
      el.cronInput.setAttribute("aria-invalid", "true");
      var invalidIdx = parsed.valid.indexOf(false);
      var detail = t.errField(t.fields[invalidIdx], parsed.parts[invalidIdx]);
      showError(t.errInvalid + " " + detail);
      return;
    }

    /* Valid expression. */
    el.summaryBox.hidden = false;
    el.summary.textContent = Cron.describeCron(parsed, t);

    var tz = "";
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } catch (e) {
      tz = "UTC";
    }
    el.tzHint.textContent = t.tzHint(tz);

    if (Cron.hasSubFiveMinuteGap(parsed.sets[0])) {
      el.noteBox.hidden = false;
      el.noteText.textContent = t.warnFast;
    }

    el.yamlSection.hidden = false;
    var cronText = parsed.parts.join(" ");
    el.yamlCode.textContent = buildYaml(cronText);

    var runs = Cron.getNextRuns(parsed, state.count);
    el.runsList.innerHTML = "";

    if (!runs.length) {
      var empty = document.createElement("li");
      empty.className = "runs-empty";
      empty.textContent = t.noRuns;
      el.runsList.appendChild(empty);
      return;
    }

    runs.forEach(function (date) {
      var li = document.createElement("li");

      var utc = document.createElement("code");
      utc.className = "run-time";
      utc.textContent = date.toISOString().replace("T", " ").slice(0, 16) + " UTC";

      var local = document.createElement("span");
      local.className = "run-local";
      var localStr = date.toLocaleString(t.locale, {
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit"
      });
      local.textContent = t.localLabel + ": " + localStr;

      var rel = document.createElement("span");
      rel.className = "run-relative";
      rel.textContent = relativeLabel(date, t.locale);

      li.appendChild(utc);
      li.appendChild(local);
      li.appendChild(rel);
      el.runsList.appendChild(li);
    });
  }

  /* ---------- events ---------- */

  var debounceTimer = null;
  el.cronInput.addEventListener("input", function () {
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(render, 120);
  });

  el.langSelect.addEventListener("change", function () {
    state.lang = el.langSelect.value;
    render();
  });

  el.themeSelect.addEventListener("change", function () {
    state.theme = el.themeSelect.value;
    applyTheme();
    render();
  });

  el.runsCountSelect.addEventListener("change", function () {
    state.count = Number(el.runsCountSelect.value) || 5;
    render();
  });

  el.copyCronBtn.addEventListener("click", function () {
    copyText(el.cronInput.value.trim().replace(/\s+/g, " "), el.copyCronBtn);
  });

  el.copyYamlBtn.addEventListener("click", function () {
    copyText(el.yamlCode.textContent, el.copyYamlBtn);
  });

  if (darkQuery.addEventListener) {
    darkQuery.addEventListener("change", function () {
      if (state.theme === "auto") applyTheme();
    });
  }

  /* GitHub-style keyboard shortcut: "/" focuses the expression field. */
  document.addEventListener("keydown", function (event) {
    if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
    var target = event.target;
    var tag = target && target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (target && target.isContentEditable)) return;
    event.preventDefault();
    el.cronInput.focus();
    el.cronInput.select();
  });

  /* ---------- boot ---------- */

  (function boot() {
    var fromUrl = urlParams.get("cron");
    var fromStorage = storageGet(STORAGE_KEYS.cron);
    el.cronInput.value = fromUrl || fromStorage || DEFAULT_CRON;
    renderLanguageOptions();
    el.runsCountSelect.value = String(state.count);
    applyTheme();
    render();
  })();
})();

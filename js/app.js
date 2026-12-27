/*
 * UI layer: renders the explainer page, binds events, and keeps state
 * (cron expression, language, theme, runs count) in sync with the URL
 * query string and localStorage. All cron logic lives in js/cron.js,
 * all strings in js/i18n.js.
 *
 * Page structure follows the task flow:
 *   1. Cron expression (+ field breakdown and live UTC/local clock)
 *   2. What it means (plain-language sentence)
 *   3. Next runs (table) and the GitHub Actions YAML snippet
 * with presets and a syntax reference in the sidebar.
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
  var FIELD_RANGES = ["0-59", "0-23", "1-31", "1-12 / JAN-DEC", "0-7 / SUN-SAT"];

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
    "title", "subtitle", "inputLabel", "inputLabelSr", "inputHint", "cronInput",
    "copyCronBtn", "fieldsGrid", "presetsLabel", "presetsBar", "meaningLabel",
    "meaningContent", "summary", "tzHint", "errorBox", "errorText", "noteBox",
    "noteText", "nextRunsLabel", "runsCountLabel", "runsCountSelect", "thLocal",
    "thRelative", "runsBody", "yamlSection", "yamlTitle", "yamlCode", "copyYamlBtn",
    "langButton", "langButtonText", "langMenu", "langSwitch", "themeSelect",
    "themeLabel", "footerNote", "brandTitle", "nowLabel", "nowUtc", "nowLocal",
    "syntaxTitle", "syntaxField", "syntaxValues", "syntaxBody",
    "builderTitle", "builderModeLabel", "builderMode", "builderEveryWrap",
    "builderEveryLabel", "builderEveryN", "builderMinuteWrap", "builderMinuteLabel",
    "builderMinute", "builderTimeWrap", "builderTimeLabel", "builderTime",
    "builderWeekdayWrap", "builderWeekdayLabel", "builderWeekday", "builderDayWrap",
    "builderDayLabel", "builderDay", "builderApply", "builderCustomHint"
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

  function normalizedInput() {
    return el.cronInput.value.trim().replace(/\s+/g, " ");
  }

  /* ---------- live clock (current UTC and local time) ---------- */

  function updateClock() {
    if (!el.nowUtc || !el.nowLocal) return;
    var t = I18N[state.lang];
    var now = new Date();
    el.nowUtc.textContent = now.toISOString().replace("T", " ").slice(0, 19) + " UTC";
    el.nowLocal.textContent = now.toLocaleString(t.locale, {
      day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit", second: "2-digit"
    });
  }

  /* ---------- quick builder: set simple schedules with controls ---------- */

  var BUILDER_MINUTE_STEPS = [1, 2, 5, 10, 15, 20, 30];
  var BUILDER_HOUR_STEPS = [1, 2, 3, 4, 6, 8, 12];
  var BUILDER_WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

  function fillSelect(select, pairs, selected) {
    select.innerHTML = "";
    pairs.forEach(function (pair) {
      var option = document.createElement("option");
      option.value = pair[0];
      option.textContent = pair[1];
      if (pair[0] === selected) option.selected = true;
      select.appendChild(option);
    });
  }

  function ensureBuilderStaticOptions() {
    if (!el.builderMinute.options.length) {
      var minutes = [];
      for (var m = 0; m < 60; m++) minutes.push([Cron.pad2(m), Cron.pad2(m)]);
      fillSelect(el.builderMinute, minutes, "00");
    }
    if (!el.builderDay.options.length) {
      var days = [];
      for (var d = 1; d <= 31; d++) days.push([String(d), String(d)]);
      fillSelect(el.builderDay, days, "1");
    }
  }

  function syncBuilderVisibility(mode) {
    el.builderEveryWrap.hidden = !(mode === "everyMinutes" || mode === "everyHours");
    el.builderMinuteWrap.hidden = mode !== "everyHours";
    el.builderTimeWrap.hidden = !(mode === "daily" || mode === "weekly" || mode === "monthly");
    el.builderWeekdayWrap.hidden = mode !== "weekly";
    el.builderDayWrap.hidden = mode !== "monthly";
    el.builderApply.hidden = mode === "custom";
    el.builderCustomHint.hidden = mode !== "custom";

    var steps = mode === "everyHours" ? BUILDER_HOUR_STEPS : BUILDER_MINUTE_STEPS;
    var current = el.builderEveryN.value;
    fillSelect(
      el.builderEveryN,
      steps.map(function (n) { return [String(n), String(n)]; }),
      steps.indexOf(Number(current)) !== -1 ? current : String(mode === "everyHours" ? 2 : 15)
    );
  }

  /* Mirror the current expression into the builder controls. */
  function renderBuilder(t, parsed) {
    ensureBuilderStaticOptions();

    var detected = Cron.detectSimplePattern(parsed);

    fillSelect(el.builderMode, [
      ["custom", t.modeCustom],
      ["everyMinutes", t.modeEveryMinutes],
      ["everyHours", t.modeEveryHours],
      ["daily", t.modeDaily],
      ["weekly", t.modeWeekly],
      ["monthly", t.modeMonthly]
    ], detected.mode);

    syncBuilderVisibility(detected.mode);

    fillSelect(
      el.builderWeekday,
      BUILDER_WEEKDAY_ORDER.map(function (dow) { return [String(dow), t.days[dow]]; }),
      detected.dow !== undefined ? String(detected.dow) : el.builderWeekday.value
    );

    if (detected.n !== undefined) el.builderEveryN.value = String(detected.n);
    if (detected.minute !== undefined) el.builderMinute.value = Cron.pad2(detected.minute);
    if (detected.hour !== undefined) {
      el.builderTime.value = Cron.pad2(detected.hour) + ":" + Cron.pad2(detected.minute);
    }
    if (detected.day !== undefined) el.builderDay.value = String(detected.day);
    if (detected.dow !== undefined) el.builderWeekday.value = String(detected.dow);
  }

  /* ---------- language dropdown (top-right of the header) ---------- */

  function setLangMenuOpen(open) {
    el.langMenu.hidden = !open;
    el.langButton.setAttribute("aria-expanded", String(open));
  }

  function langMenuIsOpen() {
    return !el.langMenu.hidden;
  }

  function renderLanguageMenu() {
    el.langMenu.innerHTML = "";
    Object.keys(I18N).forEach(function (code) {
      var item = document.createElement("button");
      item.type = "button";
      item.className = "lang-item";
      item.setAttribute("role", "menuitemradio");
      item.setAttribute("aria-checked", String(code === state.lang));
      item.dataset.lang = code;

      var name = document.createElement("span");
      name.textContent = I18N[code].name;
      var check = document.createElement("span");
      check.className = "lang-check";
      check.setAttribute("aria-hidden", "true");
      check.textContent = "✓";

      item.appendChild(name);
      item.appendChild(check);
      item.addEventListener("click", function () {
        state.lang = code;
        setLangMenuOpen(false);
        render();
        el.langButton.focus();
      });
      el.langMenu.appendChild(item);
    });
  }

  el.langButton.addEventListener("click", function () {
    setLangMenuOpen(!langMenuIsOpen());
  });

  document.addEventListener("click", function (event) {
    if (langMenuIsOpen() && !el.langSwitch.contains(event.target)) {
      setLangMenuOpen(false);
    }
  });

  el.langMenu.addEventListener("keydown", function (event) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    var items = Array.prototype.slice.call(el.langMenu.querySelectorAll(".lang-item"));
    var index = items.indexOf(document.activeElement);
    var next;
    if (event.key === "ArrowDown") {
      next = index === -1 ? 0 : (index + 1) % items.length;
    } else {
      next = index <= 0 ? items.length - 1 : index - 1;
    }
    items[next].focus();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && langMenuIsOpen()) {
      setLangMenuOpen(false);
      el.langButton.focus();
    }
  });

  /* ---------- rendering ---------- */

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
    el.inputLabelSr.textContent = t.inputLabel;
    el.inputHint.textContent = t.inputHint;
    el.nowLabel.textContent = t.nowLabel;
    el.meaningLabel.textContent = t.meaningTitle;
    el.presetsLabel.textContent = t.presetsLabel;
    el.nextRunsLabel.textContent = t.nextRuns;
    el.runsCountLabel.textContent = t.runsCountLabel;
    el.thLocal.textContent = t.localLabel;
    el.thRelative.textContent = t.relativeLabel;
    el.syntaxTitle.textContent = t.syntaxTitle;
    el.syntaxField.textContent = t.syntaxField;
    el.syntaxValues.textContent = t.syntaxValues;
    el.yamlTitle.textContent = t.yamlTitle;
    el.langButtonText.textContent = t.name;
    el.langButton.setAttribute("aria-label", t.languageLabel + ": " + t.name);
    el.themeLabel.textContent = t.themeLabel;
    el.themeLabel.setAttribute("aria-label", t.themeLabel);
    el.footerNote.textContent = t.footerNote;
    el.copyCronBtn.textContent = t.copyCron;
    el.copyCronBtn.dataset.label = t.copyCron;
    el.copyYamlBtn.textContent = t.copy;
    el.copyYamlBtn.dataset.label = t.copy;
    el.cronInput.setAttribute("aria-label", t.inputLabel);
    el.builderTitle.textContent = t.builderTitle;
    el.builderModeLabel.textContent = t.builderMode;
    el.builderEveryLabel.textContent = t.builderEvery;
    el.builderMinuteLabel.textContent = t.fields[0];
    el.builderTimeLabel.textContent = t.builderTime;
    el.builderWeekdayLabel.textContent = t.fields[4];
    el.builderDayLabel.textContent = t.fields[2];
    el.builderApply.textContent = t.builderApply;
    el.builderApply.dataset.label = t.builderApply;
    el.builderCustomHint.textContent = t.builderCustomHint;
    renderThemeOptions(t);
    renderLanguageMenu();
    updateClock();
  }

  function renderSyntax(t) {
    el.syntaxBody.innerHTML = "";
    t.fields.forEach(function (label, idx) {
      var row = document.createElement("tr");

      var fieldCell = document.createElement("td");
      fieldCell.textContent = label;

      var valuesCell = document.createElement("td");
      var code = document.createElement("code");
      code.textContent = FIELD_RANGES[idx];
      valuesCell.appendChild(code);

      row.appendChild(fieldCell);
      row.appendChild(valuesCell);
      el.syntaxBody.appendChild(row);
    });
  }

  function renderPresets(t) {
    el.presetsBar.innerHTML = "";
    var current = normalizedInput();
    t.presets.forEach(function (preset) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn preset-item" + (preset.cron === current ? " is-active" : "");
      btn.setAttribute("aria-pressed", String(preset.cron === current));
      btn.setAttribute("aria-label", preset.label + " — " + preset.cron);

      var label = document.createElement("span");
      label.textContent = preset.label;
      var cron = document.createElement("span");
      cron.className = "preset-cron";
      cron.textContent = preset.cron;

      btn.appendChild(label);
      btn.appendChild(cron);
      btn.addEventListener("click", function () {
        el.cronInput.value = preset.cron;
        render();
        el.cronInput.focus();
        el.cronInput.select();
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

      var index = document.createElement("span");
      index.className = "field-index";
      index.setAttribute("aria-hidden", "true");
      index.textContent = String(idx + 1);

      var val = document.createElement("div");
      val.className = "val";
      val.textContent = part;

      var lbl = document.createElement("div");
      lbl.className = "lbl";
      lbl.textContent = t.fields[idx] || "";

      card.appendChild(index);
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
    el.meaningContent.hidden = true;
    el.noteBox.hidden = true;
    el.yamlSection.hidden = true;
    el.runsBody.innerHTML = "";
  }

  function renderRuns(t, parsed) {
    var runs = Cron.getNextRuns(parsed, state.count);
    el.runsBody.innerHTML = "";

    if (!runs.length) {
      var emptyRow = document.createElement("tr");
      var emptyCell = document.createElement("td");
      emptyCell.colSpan = 3;
      emptyCell.className = "runs-empty";
      emptyCell.textContent = t.noRuns;
      emptyRow.appendChild(emptyCell);
      el.runsBody.appendChild(emptyRow);
      return;
    }

    runs.forEach(function (date) {
      var row = document.createElement("tr");

      var utcCell = document.createElement("td");
      var utc = document.createElement("code");
      utc.className = "run-time";
      utc.setAttribute("dir", "ltr");
      utc.textContent = date.toISOString().replace("T", " ").slice(0, 16) + " UTC";
      utcCell.appendChild(utc);

      var localCell = document.createElement("td");
      localCell.className = "run-local";
      localCell.textContent = date.toLocaleString(t.locale, {
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit"
      });

      var relCell = document.createElement("td");
      relCell.className = "run-relative";
      relCell.textContent = relativeLabel(date, t.locale);

      row.appendChild(utcCell);
      row.appendChild(localCell);
      row.appendChild(relCell);
      el.runsBody.appendChild(row);
    });
  }

  function render() {
    var t = I18N[state.lang];
    renderStaticTexts(t);
    renderSyntax(t);
    renderPresets(t);

    var raw = normalizedInput();
    var parsed = Cron.parseCronExpression(raw);

    storageSet(STORAGE_KEYS.lang, state.lang);
    storageSet(STORAGE_KEYS.theme, state.theme);
    storageSet(STORAGE_KEYS.count, String(state.count));
    if (raw) storageSet(STORAGE_KEYS.cron, raw);
    syncStateToUrl();

    renderFields(t, parsed);
    renderBuilder(t, parsed);

    el.errorBox.hidden = true;
    el.noteBox.hidden = true;
    el.meaningContent.hidden = true;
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
    el.meaningContent.hidden = false;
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
    el.yamlCode.textContent = buildYaml(parsed.parts.join(" "));

    renderRuns(t, parsed);
  }

  /* ---------- events ---------- */

  var debounceTimer = null;
  el.cronInput.addEventListener("input", function () {
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(render, 120);
  });

  el.builderMode.addEventListener("change", function () {
    syncBuilderVisibility(el.builderMode.value);
  });

  el.builderApply.addEventListener("click", function () {
    var cron = Cron.buildSimplePattern(el.builderMode.value, {
      n: el.builderEveryN.value,
      minute: el.builderMinute.value,
      time: el.builderTime.value,
      dow: el.builderWeekday.value,
      day: el.builderDay.value
    });
    if (!cron) return;
    el.cronInput.value = cron;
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
    copyText(normalizedInput(), el.copyCronBtn);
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
    el.runsCountSelect.value = String(state.count);
    applyTheme();
    render();
    window.setInterval(updateClock, 1000);
  })();
})();

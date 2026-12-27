"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");

const Cron = require("../js/cron.js");
const { I18N } = require("../js/i18n.js");

const MIN = Cron.FIELD_DEFS[0];
const HOUR = Cron.FIELD_DEFS[1];
const DOM = Cron.FIELD_DEFS[2];
const MONTH = Cron.FIELD_DEFS[3];
const DOW = Cron.FIELD_DEFS[4];

function values(set) {
  return [...set].sort((a, b) => a - b);
}

/* ---------------- parsePart ---------------- */

test("parsePart: wildcard, list, range, steps", () => {
  assert.deepEqual(values(Cron.parsePart("*", MIN)).length, 60);
  assert.deepEqual(values(Cron.parsePart("0,15,30,45", MIN)), [0, 15, 30, 45]);
  assert.deepEqual(values(Cron.parsePart("1-5", HOUR)), [1, 2, 3, 4, 5]);
  assert.deepEqual(values(Cron.parsePart("*/15", MIN)), [0, 15, 30, 45]);
  assert.deepEqual(values(Cron.parsePart("1-10/2", MIN)), [1, 3, 5, 7, 9]);
  assert.deepEqual(values(Cron.parsePart("5/15", MIN)), [5, 20, 35, 50]);
});

test("parsePart: names for month and weekday", () => {
  assert.deepEqual(values(Cron.parsePart("JAN-MAR", MONTH)), [1, 2, 3]);
  assert.deepEqual(values(Cron.parsePart("mon-fri", DOW)), [1, 2, 3, 4, 5]);
  assert.deepEqual(values(Cron.parsePart("SUN", DOW)), [0]);
  assert.equal(Cron.parsePart("FOO", MONTH), null);
});

test("parsePart: day-of-week 7 normalizes to Sunday (0)", () => {
  assert.deepEqual(values(Cron.parsePart("7", DOW)), [0]);
  assert.deepEqual(values(Cron.parsePart("0,7", DOW)), [0]);
  assert.deepEqual(values(Cron.parsePart("5-7", DOW)), [0, 5, 6]);
});

test("parsePart: rejects invalid values", () => {
  assert.equal(Cron.parsePart("60", MIN), null);
  assert.equal(Cron.parsePart("-1", MIN), null);
  assert.equal(Cron.parsePart("5-2", MIN), null);
  assert.equal(Cron.parsePart("*/0", MIN), null);
  assert.equal(Cron.parsePart("*/x", MIN), null);
  assert.equal(Cron.parsePart("1,,2", MIN), null);
  assert.equal(Cron.parsePart("", MIN), null);
  assert.equal(Cron.parsePart("13", MONTH), null);
  assert.equal(Cron.parsePart("8", DOW), null);
  assert.deepEqual(values(Cron.parsePart("31", DOM)), [31]);
});

/* ---------------- parseCronExpression ---------------- */

test("parseCronExpression: valid flags per field", () => {
  const ok = Cron.parseCronExpression("0 9 * * 1");
  assert.deepEqual(ok.valid, [true, true, true, true, true]);

  const bad = Cron.parseCronExpression("99 25 * * 1");
  assert.deepEqual(bad.valid, [false, false, true, true, true]);

  const short = Cron.parseCronExpression("0 9 * *");
  assert.equal(short.sets, null);
  assert.equal(short.parts.length, 4);
});

/* ---------------- getNextRuns ---------------- */

test("getNextRuns: simple weekly schedule", () => {
  const parsed = Cron.parseCronExpression("0 9 * * 1"); // Mondays 09:00 UTC
  const from = new Date("2026-01-01T00:00:00Z"); // Thursday
  const runs = Cron.getNextRuns(parsed, 2, from);
  assert.equal(runs[0].toISOString(), "2026-01-05T09:00:00.000Z"); // Monday
  assert.equal(runs[1].toISOString(), "2026-01-12T09:00:00.000Z");
});

test("getNextRuns: DOM/DOW both restricted means OR, not AND", () => {
  // 13th of the month OR Friday, at midnight. 2026-01-01 is a Thursday.
  const parsed = Cron.parseCronExpression("0 0 13 * 5");
  const from = new Date("2026-01-01T00:00:00Z");
  const runs = Cron.getNextRuns(parsed, 3, from).map((d) => d.toISOString());
  assert.deepEqual(runs, [
    "2026-01-02T00:00:00.000Z", // Friday (before the 13th)
    "2026-01-09T00:00:00.000Z", // Friday
    "2026-01-13T00:00:00.000Z" // the 13th (a Tuesday)
  ]);
});

test("getNextRuns: month restriction and Feb 29 within four years", () => {
  const parsed = Cron.parseCronExpression("0 0 29 2 *");
  const from = new Date("2026-03-01T00:00:00Z");
  const runs = Cron.getNextRuns(parsed, 1, from);
  assert.equal(runs[0].toISOString(), "2028-02-29T00:00:00.000Z");
});

test("getNextRuns: named month and weekday", () => {
  const parsed = Cron.parseCronExpression("0 12 * JAN MON");
  const from = new Date("2026-01-01T00:00:00Z");
  const runs = Cron.getNextRuns(parsed, 1, from);
  assert.equal(runs[0].toISOString(), "2026-01-05T12:00:00.000Z"); // first Monday of Jan 2026
});

test("getNextRuns: invalid expression yields no runs", () => {
  const parsed = Cron.parseCronExpression("99 * * * *");
  assert.deepEqual(Cron.getNextRuns(parsed, 5, new Date()), []);
});

test("getNextRuns: every two hours respects the step", () => {
  const parsed = Cron.parseCronExpression("0 */2 * * *");
  const from = new Date("2026-06-15T01:30:00Z");
  const runs = Cron.getNextRuns(parsed, 3, from).map((d) => d.toISOString());
  assert.deepEqual(runs, [
    "2026-06-15T02:00:00.000Z",
    "2026-06-15T04:00:00.000Z",
    "2026-06-15T06:00:00.000Z"
  ]);
});

/* ---------------- describeCron ---------------- */

test("describeCron: English smoke tests", () => {
  const en = I18N.en;
  const cases = [
    ["0 9 * * 1", /Monday/],
    ["0 9 * * 1", /09:00 UTC/],
    ["*/15 * * * *", /every hour at minutes \[00, 15, 30, 45\]/],
    ["* 9 * * *", /every minute during hour 09/],
    ["30 6 * * 1-5", /weekdays/],
    ["0 0 1 * *", /1 of the month/],
    ["0 0 13 * 5", /OR/],
    ["0 12 * JAN MON", /January/],
    ["* * * * *", /every minute/]
  ];
  for (const [expr, pattern] of cases) {
    const text = Cron.describeCron(Cron.parseCronExpression(expr), en);
    assert.match(text, pattern, expr + " -> " + text);
  }
});

test("describeCron: does not throw for any UI language", () => {
  const exprs = ["0 9 * * 1", "*/15 * * * *", "30 6 * * 1-5", "0 0 13 * 5", "0 12 * JAN MON"];
  for (const [code, t] of Object.entries(I18N)) {
    for (const expr of exprs) {
      const text = Cron.describeCron(Cron.parseCronExpression(expr), t);
      assert.equal(typeof text, "string", code + " / " + expr);
      assert.ok(text.length > 0, code + " / " + expr);
      // every function slot must produce a string without "undefined"
      assert.ok(!text.includes("undefined"), code + " / " + expr + " -> " + text);
    }
  }
});

/* ---------------- hasSubFiveMinuteGap ---------------- */

test("hasSubFiveMinuteGap", () => {
  const gap = (expr) => Cron.hasSubFiveMinuteGap(Cron.parseCronExpression(expr).sets[0]);
  assert.equal(gap("* * * * *"), true);
  assert.equal(gap("*/2 * * * *"), true);
  assert.equal(gap("*/15 * * * *"), false);
  assert.equal(gap("0 9 * * 1"), false);
  assert.equal(gap("0,3 * * * *"), true);
});

/* ---------------- simple patterns (quick builder) ---------------- */

test("detectSimplePattern recognizes builder patterns", () => {
  const detect = (expr) => Cron.detectSimplePattern(Cron.parseCronExpression(expr));
  assert.deepEqual(detect("*/15 * * * *"), { mode: "everyMinutes", n: 15 });
  assert.deepEqual(detect("* * * * *"), { mode: "everyMinutes", n: 1 });
  assert.deepEqual(detect("30 */2 * * *"), { mode: "everyHours", n: 2, minute: 30 });
  assert.deepEqual(detect("30 * * * *"), { mode: "everyHours", n: 1, minute: 30 });
  assert.deepEqual(detect("30 6 * * *"), { mode: "daily", hour: 6, minute: 30 });
  assert.deepEqual(detect("0 9 * * 1"), { mode: "weekly", hour: 9, minute: 0, dow: 1 });
  assert.deepEqual(detect("0 9 * * MON"), { mode: "weekly", hour: 9, minute: 0, dow: 1 });
  assert.deepEqual(detect("0 0 1 * *"), { mode: "monthly", hour: 0, minute: 0, day: 1 });
  assert.deepEqual(detect("0 0 13 * 5"), { mode: "custom" });
  assert.deepEqual(detect("0 9 * * 1-5"), { mode: "custom" });
  assert.deepEqual(detect("99 * * * *"), { mode: "custom" });
});

test("buildSimplePattern round-trips through detectSimplePattern", () => {
  const cases = [
    ["everyMinutes", { n: 10 }],
    ["everyMinutes", { n: 1 }],
    ["everyHours", { n: 3, minute: 15 }],
    ["everyHours", { n: 1, minute: 0 }],
    ["daily", { time: "06:30" }],
    ["weekly", { time: "09:00", dow: 5 }],
    ["monthly", { time: "00:00", day: 15 }]
  ];
  for (const [mode, opts] of cases) {
    const cron = Cron.buildSimplePattern(mode, opts);
    assert.ok(cron, mode);
    const detected = Cron.detectSimplePattern(Cron.parseCronExpression(cron));
    assert.equal(detected.mode, mode, cron);
  }
  assert.equal(Cron.buildSimplePattern("daily", { time: "06:30" }), "30 6 * * *");
  assert.equal(Cron.buildSimplePattern("custom", {}), null);
});

/* ---------------- i18n completeness ---------------- */

test("every UI language defines the full dictionary shape", () => {
  const requiredFunctions = [
    "tzHint", "errFields", "errField",
    "everyHourAt", "everyHourAtMinutes", "everyMinuteDuringHour",
    "atTimeUtc", "atSetsUtc", "everyDow",
    "dowList", "domList", "domOrDow", "monthsPrefix", "joinSummary"
  ];
  const requiredStrings = [
    "name", "dir", "locale", "title", "subtitle", "inputLabel", "inputHint",
    "presetsLabel", "nextRuns", "runsCountLabel", "localLabel", "languageLabel",
    "themeLabel", "themeAuto", "themeLight", "themeDark", "copy", "copied",
    "copyCron", "yamlTitle", "footerNote",
    "errInvalid", "warnFast", "noRuns", "everyMin", "everyDay", "weekdays",
    "meaningTitle", "relativeLabel", "nowLabel",
    "syntaxTitle", "syntaxField", "syntaxValues",
    "builderTitle", "builderMode", "modeCustom", "modeEveryMinutes",
    "modeEveryHours", "modeDaily", "modeWeekly", "modeMonthly",
    "builderEvery", "builderTime", "builderApply", "builderCustomHint"
  ];

  const reference = Object.keys(I18N.en).sort();
  for (const [code, t] of Object.entries(I18N)) {
    assert.deepEqual(Object.keys(t).sort(), reference, code + " keys differ from en");
    for (const key of requiredStrings) {
      assert.equal(typeof t[key], "string", code + "." + key);
      assert.ok(t[key].length > 0, code + "." + key + " is empty");
    }
    for (const key of requiredFunctions) {
      assert.equal(typeof t[key], "function", code + "." + key);
    }
    assert.equal(t.fields.length, 5, code + ".fields");
    assert.equal(t.days.length, 7, code + ".days");
    assert.equal(t.daysShort.length, 7, code + ".daysShort");
    assert.equal(t.months.length, 13, code + ".months");
    assert.ok(t.presets.length >= 5, code + ".presets");
    for (const preset of t.presets) {
      assert.ok(preset.cron && preset.label, code + " preset shape");
      assert.ok(Cron.parseCronExpression(preset.cron).valid.every(Boolean), code + " preset " + preset.cron);
    }
    // function slots return strings
    assert.equal(typeof t.tzHint("UTC"), "string");
    assert.equal(typeof t.errFields(3), "string");
    assert.equal(typeof t.errField("Minute", "99"), "string");
    assert.equal(typeof t.everyHourAtMinutes("00, 15"), "string");
    assert.equal(typeof t.everyMinuteDuringHour("09"), "string");
    assert.equal(typeof t.atTimeUtc("09", "00"), "string");
    assert.equal(typeof t.atSetsUtc("1, 2", "00, 30"), "string");
    assert.equal(typeof t.domOrDow("13", "Fri"), "string");
  }
});

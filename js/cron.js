/*
 * Cron logic: parsing, validation, plain-language description and
 * next-run calculation. No DOM access here, so this file can be unit
 * tested in Node (see tests/cron.test.js) and reused in the browser.
 *
 * Semantics follow GitHub Actions / POSIX cron:
 *  - schedules are evaluated in UTC;
 *  - when BOTH day-of-month and day-of-week are restricted (not "*"),
 *    a run happens when EITHER field matches (OR semantics);
 *  - day-of-week 0 and 7 both mean Sunday;
 *  - month (JAN-DEC) and weekday (SUN-SAT) names are accepted.
 */
(function (global) {
  "use strict";

  var MONTH_NAMES = {
    JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6,
    JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12
  };

  var DOW_NAMES = {
    SUN: 0, MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6
  };

  var FIELD_DEFS = [
    { key: "minute", min: 0, max: 59, names: null },
    { key: "hour", min: 0, max: 23, names: null },
    { key: "dom", min: 1, max: 31, names: null },
    { key: "month", min: 1, max: 12, names: MONTH_NAMES },
    { key: "dow", min: 0, max: 7, names: DOW_NAMES, sunday7: true }
  ];

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  /* Replace JAN / MON style tokens with numbers; null if unknown name. */
  function normalizeNames(token, names) {
    if (!names) return token;
    var missing = false;
    var out = token.replace(/[A-Za-z]+/g, function (word) {
      var value = names[word.toUpperCase()];
      if (value === undefined) {
        missing = true;
        return word;
      }
      return String(value);
    });
    return missing ? null : out;
  }

  /*
   * Parse one field into a Set of numbers, or return null when invalid.
   * Supports "*", lists ("1,15"), ranges ("1-5"), steps ("1-10/2",
   * "5/15", wildcard-with-step) and, where defined, names ("MON-FRI").
   */
  function parsePart(part, def) {
    var min = def.min;
    var max = def.max;
    var values = new Set();
    var chunks = String(part).split(",");

    for (var c = 0; c < chunks.length; c++) {
      var chunk = chunks[c].trim();
      if (!chunk) return null;

      chunk = normalizeNames(chunk, def.names);
      if (chunk === null) return null;

      var base = chunk;
      var step = 1;

      var slash = chunk.indexOf("/");
      if (slash !== -1) {
        if (chunk.indexOf("/", slash + 1) !== -1) return null;
        base = chunk.slice(0, slash);
        var stepText = chunk.slice(slash + 1);
        if (!/^\d+$/.test(stepText)) return null;
        step = Number(stepText);
        if (step <= 0) return null;
      }

      var start;
      var end;
      if (base === "*") {
        start = min;
        end = max;
      } else if (base.indexOf("-") !== -1) {
        var rangeBits = base.split("-");
        if (rangeBits.length !== 2 || !/^\d+$/.test(rangeBits[0]) || !/^\d+$/.test(rangeBits[1])) {
          return null;
        }
        start = Number(rangeBits[0]);
        end = Number(rangeBits[1]);
      } else {
        if (!/^\d+$/.test(base)) return null;
        start = Number(base);
        /* "5/15" means "from 5 to the maximum, every 15". */
        end = slash !== -1 ? max : start;
      }

      if (start < min || end > max || start > end) return null;

      for (var i = start; i <= end; i += step) {
        values.add(def.sunday7 && i === 7 ? 0 : i);
      }
    }

    return values.size ? values : null;
  }

  /*
   * Parse a full expression.
   * Returns { parts, sets, valid } where valid[i] tells whether field i
   * parsed successfully. When the field count is wrong, sets is null.
   */
  function parseCronExpression(raw) {
    var parts = String(raw || "").trim().replace(/\s+/g, " ").split(" ").filter(Boolean);
    if (parts.length !== 5) {
      return { parts: parts, sets: null, valid: parts.map(function () { return false; }) };
    }
    var sets = FIELD_DEFS.map(function (def, i) {
      return parsePart(parts[i], def);
    });
    return {
      parts: parts,
      sets: sets,
      valid: sets.map(function (set) { return set !== null; })
    };
  }

  function sortedNumbers(set) {
    return Array.from(set).sort(function (a, b) { return a - b; });
  }

  /*
   * True when the day part of `date` (UTC) matches the day-of-month /
   * day-of-week sets under cron OR semantics.
   */
  function dayMatches(date, parsed) {
    var parts = parsed.parts;
    var domSet = parsed.sets[2];
    var monthSet = parsed.sets[3];
    var dowSet = parsed.sets[4];

    if (!monthSet.has(date.getUTCMonth() + 1)) return false;

    var domMatch = domSet.has(date.getUTCDate());
    var dowMatch = dowSet.has(date.getUTCDay());
    var domRestricted = parts[2] !== "*";
    var dowRestricted = parts[4] !== "*";

    return domRestricted && dowRestricted ? domMatch || dowMatch : domMatch && dowMatch;
  }

  var MINUTE_MS = 60 * 1000;
  var DAY_MS = 24 * 60 * MINUTE_MS;
  /* Search horizon: long enough to find the next Feb 29. */
  var SEARCH_DAYS = 366 * 4 + 2;

  /*
   * Compute the next `count` run times (UTC Date objects, seconds = 0).
   * Iterates day by day and only expands matching days into hours and
   * minutes, so even rare schedules (e.g. Feb 29) resolve instantly.
   */
  function getNextRuns(parsed, count, from) {
    if (!parsed || !parsed.sets || parsed.sets.some(function (s) { return s === null; })) {
      return [];
    }
    var want = count || 5;
    var now = from ? new Date(from.getTime()) : new Date();
    /* First candidate is the next whole UTC minute after `now`. */
    var threshold = Math.floor(now.getTime() / MINUTE_MS) * MINUTE_MS + MINUTE_MS;

    var hours = sortedNumbers(parsed.sets[1]);
    var minutes = sortedNumbers(parsed.sets[0]);
    var result = [];

    var firstDayStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

    for (var d = 0; d < SEARCH_DAYS && result.length < want; d++) {
      var dayStart = firstDayStart + d * DAY_MS;
      if (!dayMatches(new Date(dayStart), parsed)) continue;

      for (var h = 0; h < hours.length && result.length < want; h++) {
        for (var m = 0; m < minutes.length && result.length < want; m++) {
          var ts = dayStart + hours[h] * 60 * MINUTE_MS + minutes[m] * MINUTE_MS;
          if (ts >= threshold) result.push(new Date(ts));
        }
      }
    }

    return result;
  }

  /* Human description. `t` is the active UI dictionary (see js/i18n.js). */
  function describeCron(parsed, t) {
    var parts = parsed.parts;
    var sets = parsed.sets;
    var domSet = sets[2];
    var monSet = sets[3];
    var dowSet = sets[4];
    var mins = sortedNumbers(sets[0]);
    var hours = sortedNumbers(sets[1]);

    var timeStr;
    if (hours.length === 24 && mins.length === 60) {
      timeStr = t.everyMin;
    } else if (hours.length === 24 && mins.length === 1) {
      timeStr = t.everyHourAt(pad2(mins[0]));
    } else if (hours.length === 24) {
      timeStr = t.everyHourAtMinutes(mins.map(pad2).join(", "));
    } else if (mins.length === 60 && hours.length === 1) {
      timeStr = t.everyMinuteDuringHour(pad2(hours[0]));
    } else if (mins.length === 1 && hours.length === 1) {
      timeStr = t.atTimeUtc(pad2(hours[0]), pad2(mins[0]));
    } else {
      timeStr = t.atSetsUtc(hours.join(", "), mins.map(pad2).join(", "));
    }

    var dateStr = t.everyDay;
    var domRestricted = parts[2] !== "*";
    var dowRestricted = parts[4] !== "*";

    if (dowRestricted && !domRestricted) {
      var days = sortedNumbers(dowSet);
      if (days.length === 1) {
        dateStr = t.everyDow(t.days[days[0]]);
      } else if (days.join(",") === "1,2,3,4,5") {
        dateStr = t.weekdays;
      } else {
        dateStr = t.dowList(days.map(function (d) { return t.daysShort[d]; }).join(", "));
      }
    } else if (domRestricted && !dowRestricted) {
      dateStr = t.domList(sortedNumbers(domSet).join(", "));
    } else if (domRestricted && dowRestricted) {
      dateStr = t.domOrDow(
        sortedNumbers(domSet).join(","),
        sortedNumbers(dowSet).map(function (d) { return t.daysShort[d]; }).join(",")
      );
    }

    var monthStr = parts[3] === "*"
      ? ""
      : t.monthsPrefix(sortedNumbers(monSet).map(function (x) { return t.months[x]; }).join(", "));

    return t.joinSummary(dateStr, timeStr, monthStr);
  }

  /*
   * GitHub Actions does not run schedules more often than every five
   * minutes. Warn when the smallest gap between minutes is below five.
   */
  function hasSubFiveMinuteGap(minuteSet) {
    var mins = sortedNumbers(minuteSet);
    if (mins.length < 2) return false;
    for (var i = 1; i < mins.length; i++) {
      if (mins[i] - mins[i - 1] < 5) return true;
    }
    return 60 - mins[mins.length - 1] + mins[0] < 5;
  }

  /* Compact preview of a parsed field, e.g. "0, 15, 30, 45" or "0, 1, … (+57)". */
  function summarizeField(set, maxShown) {
    if (!set) return "";
    var values = sortedNumbers(set);
    var limit = maxShown || 6;
    var shown = values.slice(0, limit).map(function (v) { return pad2(v); }).join(", ");
    if (values.length > limit) {
      shown += " … (+" + (values.length - limit) + ")";
    }
    return shown;
  }

  /* ---------- Simple patterns for the quick builder UI ---------- */

  function stepOf(part) {
    var m = /^\*\/(\d+)$/.exec(part);
    return m ? Number(m[1]) : null;
  }

  function singleNumber(part, set) {
    if (!/^\d+$/.test(part)) return null;
    return set && set.size === 1 ? Array.from(set)[0] : null;
  }

  /*
   * Recognize the simple schedules the quick builder can represent:
   * every N minutes, every N hours at minute M, daily/weekly/monthly
   * at HH:MM. Anything else is reported as { mode: "custom" }.
   */
  function detectSimplePattern(parsed) {
    var custom = { mode: "custom" };
    if (!parsed || !parsed.sets || parsed.parts.length !== 5) return custom;
    if (parsed.sets.some(function (s) { return s === null; })) return custom;

    var parts = parsed.parts;
    var sets = parsed.sets;
    var minute = singleNumber(parts[0], sets[0]);
    var hour = singleNumber(parts[1], sets[1]);
    var domStar = parts[2] === "*";
    var monStar = parts[3] === "*";
    var dowStar = parts[4] === "*";

    /* Every N minutes: */ 
    if (parts[1] === "*" && domStar && monStar && dowStar) {
      var minStep = stepOf(parts[0]);
      if (parts[0] === "*") return { mode: "everyMinutes", n: 1 };
      if (minStep !== null) return { mode: "everyMinutes", n: minStep };
    }

    /* Every N hours at minute M: */ 
    if (domStar && monStar && dowStar && minute !== null) {
      var hourStep = stepOf(parts[1]);
      if (hourStep !== null) return { mode: "everyHours", n: hourStep, minute: minute };
      if (parts[1] === "*") return { mode: "everyHours", n: 1, minute: minute };
    }

    /* Daily at HH:MM: */
    if (domStar && monStar && dowStar && minute !== null && hour !== null) {
      return { mode: "daily", hour: hour, minute: minute };
    }

    /* Weekly on one weekday at HH:MM: */
    if (domStar && monStar && !dowStar && minute !== null && hour !== null && sets[4].size === 1) {
      return { mode: "weekly", hour: hour, minute: minute, dow: Array.from(sets[4])[0] };
    }

    /* Monthly on one day at HH:MM: */
    if (dowStar && monStar && !domStar && minute !== null && hour !== null && sets[2].size === 1) {
      return { mode: "monthly", hour: hour, minute: minute, day: Array.from(sets[2])[0] };
    }

    return custom;
  }

  /* Build a cron string from a builder pattern. Returns null for custom. */
  function buildSimplePattern(mode, opts) {
    opts = opts || {};
    function intOr(value, fallback) {
      var n = Number(value);
      return Number.isInteger(n) ? n : fallback;
    }
    switch (mode) {
      case "everyMinutes": {
        var nMin = Math.max(1, intOr(opts.n, 15));
        return (nMin === 1 ? "*" : "*/" + nMin) + " * * * *";
      }
      case "everyHours": {
        var nHour = Math.max(1, intOr(opts.n, 2));
        var minute = Math.min(59, Math.max(0, intOr(opts.minute, 0)));
        return minute + " " + (nHour === 1 ? "*" : "*/" + nHour) + " * * *";
      }
      case "daily":
      case "weekly":
      case "monthly": {
        var time = String(opts.time || "09:00").split(":");
        var hh = Math.min(23, Math.max(0, intOr(time[0], 9)));
        var mm = Math.min(59, Math.max(0, intOr(time[1], 0)));
        if (mode === "daily") return mm + " " + hh + " * * *";
        if (mode === "weekly") {
          var dow = Math.min(6, Math.max(0, intOr(opts.dow, 1)));
          return mm + " " + hh + " * * " + dow;
        }
        var day = Math.min(31, Math.max(1, intOr(opts.day, 1)));
        return mm + " " + hh + " " + day + " * *";
      }
      default:
        return null;
    }
  }

  var api = {
    FIELD_DEFS: FIELD_DEFS,
    MONTH_NAMES: MONTH_NAMES,
    DOW_NAMES: DOW_NAMES,
    pad2: pad2,
    parsePart: parsePart,
    parseCronExpression: parseCronExpression,
    dayMatches: dayMatches,
    getNextRuns: getNextRuns,
    describeCron: describeCron,
    hasSubFiveMinuteGap: hasSubFiveMinuteGap,
    summarizeField: summarizeField,
    detectSimplePattern: detectSimplePattern,
    buildSimplePattern: buildSimplePattern,
    SEARCH_DAYS: SEARCH_DAYS
  };

  global.CronLogic = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);

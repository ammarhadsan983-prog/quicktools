"use strict";
/* QuickTools v2.0 — all calculations happen locally in your browser. */

// ---------- Pure helpers (also unit-tested in test.js) ----------
function cgpa(subjects) {
  let points = 0, credits = 0;
  for (const s of subjects) {
    if (!(s.credits > 0) || !(s.grade >= 0)) continue;
    points += s.credits * s.grade;
    credits += s.credits;
  }
  return credits ? { cgpa: points / credits, credits } : null;
}

function attendance(attended, total, targetPct) {
  if (!(total > 0) || attended < 0 || attended > total) return null;
  const t = targetPct / 100;
  if (!(t > 0 && t < 1)) return null;
  const current = (attended / total) * 100;
  if (current >= targetPct) {
    // How many more classes can be missed while staying at/above target?
    const canMiss = Math.floor(attended / t - total);
    return { current, canMiss, needAttend: 0 };
  }
  // How many classes in a row must be attended to reach the target?
  const needAttend = Math.ceil((t * total - attended) / (1 - t));
  return { current, canMiss: 0, needAttend };
}

function percentage(obtained, total) {
  if (!(total > 0)) return null;
  return (obtained / total) * 100;
}
// mode "of": pct% of value. mode "change": % change from oldValue to newValue.
function percentOf(pct, value) {
  if (!isFinite(pct) || !isFinite(value)) return null;
  return (pct / 100) * value;
}
function percentChange(oldValue, newValue) {
  if (!(oldValue !== 0) || !isFinite(oldValue) || !isFinite(newValue)) return null;
  return ((newValue - oldValue) / Math.abs(oldValue)) * 100;
}

function whatsappLink(phone, message) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) return null;
  const base = "https://wa.me/" + digits;
  return message ? base + "?text=" + encodeURIComponent(message) : base;
}

function countWords(text) {
  const raw = String(text || "");
  const trimmed = raw.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const sentences = trimmed ? (trimmed.match(/[.!?]+(\s|$)/g) || []).length : 0;
  const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
  return {
    words,
    characters: raw.length,
    charactersNoSpaces: raw.replace(/\s/g, "").length,
    sentences,
    paragraphs,
    readingMinutes: words / 200,
    speakingMinutes: words / 130,
  };
}

function ageOn(dob, today) {
  const birth = new Date(dob + "T00:00:00");
  const now = today ? new Date(today) : new Date();
  if (isNaN(birth) || birth > now) return null;
  let years = now.getFullYear() - birth.getFullYear();
  let months = now.getMonth() - birth.getMonth();
  let days = now.getDate() - birth.getDate();
  if (days < 0) {
    months -= 1;
    days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  }
  if (months < 0) { years -= 1; months += 12; }
  return { years, months, days };
}
function ageExtras(dob, today) {
  const birth = new Date(dob + "T00:00:00");
  const now = today ? new Date(today) : new Date();
  if (isNaN(birth) || birth > now) return null;
  const totalDays = Math.floor((now - birth) / 86400000);
  let next = new Date(now.getFullYear(), birth.getMonth(), birth.getDate());
  if (next <= now) next = new Date(now.getFullYear() + 1, birth.getMonth(), birth.getDate());
  const daysToBirthday = Math.ceil((next - now) / 86400000);
  return { totalDays, totalWeeks: Math.floor(totalDays / 7), daysToBirthday };
}

// factor = how many base units one of this unit is. Temp is special.
const UNITS = {
  "Length (m)": 1, "Length (km)": 1000, "Length (cm)": 0.01, "Length (mm)": 0.001,
  "Length (inch)": 0.0254, "Length (foot)": 0.3048, "Length (yard)": 0.9144,
  "Length (mile)": 1609.344,
  "Weight (kg)": 1, "Weight (g)": 0.001, "Weight (tonne)": 1000,
  "Weight (lb)": 0.45359237, "Weight (oz)": 0.028349523125,
  "Area (m²)": 1, "Area (km²)": 1e6, "Area (acre)": 4046.8564224,
  "Area (hectare)": 10000, "Area (ft²)": 0.09290304,
  "Volume (litre)": 1, "Volume (ml)": 0.001, "Volume (m³)": 1000,
  "Volume (gallon US)": 3.785411784,
  "Speed (km/h)": 1, "Speed (m/s)": 3.6, "Speed (mph)": 1.609344,
  "Data (MB)": 1, "Data (KB)": 0.001, "Data (GB)": 1000, "Data (TB)": 1e6,
  "Temperature (°C)": "C", "Temperature (°F)": "F", "Temperature (K)": "K",
};
function convertUnit(value, from, to) {
  if (!isFinite(value) || !(from in UNITS) || !(to in UNITS)) return null;
  const f = UNITS[from], t = UNITS[to];
  const fromTemp = typeof f === "string", toTemp = typeof t === "string";
  if (fromTemp !== toTemp) return null; // can't convert metres to degrees
  if (fromTemp) {
    const celsius = f === "C" ? value : f === "F" ? (value - 32) * 5 / 9 : value - 273.15;
    return t === "C" ? celsius : t === "F" ? celsius * 9 / 5 + 32 : celsius + 273.15;
  }
  // Only convert within the same group (length with length, etc.).
  if (from.split(" ")[0] !== to.split(" ")[0]) return null;
  return value * f / t;
}

// options: boolean (symbols, legacy) or {upper, lower, numbers, symbols}
function generatePassword(length, options, randomInt) {
  const rand = randomInt || ((max) => {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  });
  const o = typeof options === "boolean"
    ? { upper: true, lower: true, numbers: true, symbols: options }
    : Object.assign({ upper: true, lower: true, numbers: true, symbols: true }, options);
  let chars = "";
  if (o.lower) chars += "abcdefghjkmnpqrstuvwxyz";
  if (o.upper) chars += "ABCDEFGHJKMNPQRSTUVWXYZ";
  if (o.numbers) chars += "23456789";
  if (o.symbols) chars += "!@#$%^&*()-_=+[]{}<>?";
  if (!chars) return "";
  let out = "";
  for (let i = 0; i < length; i++) out += chars[rand(chars.length)];
  return out;
}
function passwordStrength(pw) {
  if (!pw) return { score: 0, label: "" };
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 32;
  const bits = pw.length * Math.log2(pool || 1);
  const score = bits < 40 ? 1 : bits < 60 ? 2 : bits < 80 ? 3 : bits < 110 ? 4 : 5;
  return { score, bits: Math.round(bits),
    label: ["", "Weak", "Fair", "Good", "Strong", "Excellent"][score] };
}

if (typeof module !== "undefined") {
  module.exports = { cgpa, attendance, percentage, percentOf, percentChange,
    whatsappLink, countWords, ageOn, ageExtras, convertUnit,
    generatePassword, passwordStrength, UNITS };
}

// ---------- Browser UI ----------
if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  const fmt = (n, d = 2) => Number(n.toFixed(d)).toLocaleString();
  const store = {
    get(k, fallback) {
      try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; }
      catch { return fallback; }
    },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  let toastTimer;
  function toast(msg) {
    const el = $("toast"); el.textContent = msg; el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2000);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); toast("Copied ✓"); }
    catch { toast("Copy failed — select and copy manually"); }
  }
  // Show copy buttons once their result has text.
  function refreshCopyButtons() {
    document.querySelectorAll("[data-copy]").forEach((btn) => {
      const target = $(btn.dataset.copy);
      if (target && btn.classList.contains("copybtn") && btn.closest(".card")?.id !== "tool-words")
        btn.classList.toggle("hidden", !target.textContent.trim());
    });
  }
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.onclick = () => copy($(btn.dataset.copy).textContent.trim());
  });
  // Clear buttons: data-clear="inputId,resultId,..."
  document.querySelectorAll("[data-clear]").forEach((btn) => {
    btn.onclick = () => {
      btn.dataset.clear.split(",").forEach((id) => {
        const el = $(id);
        if (!el) return;
        if ("value" in el) el.value = ""; else el.textContent = "";
        el.dispatchEvent(new Event("input", { bubbles: true }));
      });
      if (btn.closest(".card")?.id === "tool-whatsapp") $("waActions").classList.add("hidden");
      if (btn.closest(".card")?.id === "tool-age") $("ageExtra").textContent = "";
      refreshCopyButtons();
    };
  });

  // Theme toggle (saved on this device only)
  const themeBtn = $("themeToggle");
  function currentTheme() {
    return document.documentElement.dataset.theme ||
      (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  }
  function paintThemeBtn() { themeBtn.textContent = currentTheme() === "dark" ? "☀️" : "🌙"; }
  themeBtn.onclick = () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("qt-theme", next); } catch {}
    paintThemeBtn();
  };
  paintThemeBtn();

  // Favourites + recent (saved on this device only)
  let favourites = store.get("qt-favs", []);
  let recent = store.get("qt-recent", []);
  const toolName = (id) => {
    const h = document.querySelector("#" + id + " h2");
    return h ? h.textContent.replace("☆", "").replace("★", "").trim() : id;
  };
  function paintFavs() {
    document.querySelectorAll("[data-fav]").forEach((btn) => {
      const on = favourites.includes(btn.dataset.fav);
      btn.textContent = on ? "★" : "☆";
      btn.classList.toggle("on", on);
    });
  }
  document.querySelectorAll("[data-fav]").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      const id = btn.dataset.fav;
      favourites = favourites.includes(id)
        ? favourites.filter((f) => f !== id) : [...favourites, id];
      store.set("qt-favs", favourites);
      paintFavs(); applyFilter();
      toast(favourites.includes(id) ? "Added to favourites ⭐" : "Removed from favourites");
    };
  });
  function paintRecent() {
    const wrap = $("recentWrap");
    wrap.classList.toggle("hidden", recent.length === 0);
    $("recent").innerHTML = "";
    recent.forEach((id) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = toolName(id);
      b.onclick = () => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      $("recent").appendChild(b);
    });
  }
  document.querySelectorAll("#tools .card").forEach((card) => {
    card.addEventListener("pointerdown", () => {
      recent = [card.id, ...recent.filter((r) => r !== card.id)].slice(0, 4);
      store.set("qt-recent", recent);
      paintRecent();
    }, { passive: true });
  });
  paintFavs(); paintRecent();

  // Search + category filter
  let activeCat = "all";
  function applyFilter() {
    const q = $("search").value.trim().toLowerCase();
    let visible = 0;
    document.querySelectorAll("#tools .card").forEach((card) => {
      const inCat = activeCat === "all" ||
        (activeCat === "fav" ? favourites.includes(card.id)
                             : (card.dataset.cat || "").split(" ").includes(activeCat));
      const inSearch = !q || (card.dataset.name || "").includes(q) ||
        card.textContent.toLowerCase().includes(q);
      const show = inCat && inSearch;
      card.classList.toggle("hidden", !show);
      if (show) visible++;
    });
    $("noResults").classList.toggle("hidden", visible > 0);
    if (activeCat === "fav" && favourites.length === 0 && !q) {
      $("noResults").innerHTML = "No favourites yet — tap ☆ on any tool to pin it here.";
      $("noResults").classList.remove("hidden");
    }
  }
  $("search").addEventListener("input", applyFilter);
  document.querySelectorAll("#chips .chip").forEach((chip) => {
    chip.onclick = () => {
      document.querySelectorAll("#chips .chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      activeCat = chip.dataset.cat;
      applyFilter();
    };
  });

  // CGPA
  const GRADES = [["A", 4], ["A-", 3.7], ["B+", 3.3], ["B", 3], ["B-", 2.7],
    ["C+", 2.3], ["C", 2], ["C-", 1.7], ["D+", 1.3], ["D", 1], ["F", 0]];
  function addSubject() {
    const row = document.createElement("div");
    row.className = "subject";
    row.innerHTML =
      '<input placeholder="Subject" aria-label="Subject name">' +
      '<input type="number" min="0" step="0.5" placeholder="Credits" aria-label="Credit hours">' +
      '<select aria-label="Grade">' + GRADES.map(([g, p]) =>
        `<option value="${p}">${g} (${p})</option>`).join("") + "</select>" +
      '<button type="button" aria-label="Remove subject">✕</button>';
    row.querySelector("button").onclick = () => row.remove();
    $("subjects").appendChild(row);
  }
  addSubject(); addSubject(); addSubject();
  $("addSubject").onclick = addSubject;
  $("clearCgpa").onclick = () => {
    $("subjects").innerHTML = ""; addSubject(); addSubject(); addSubject();
    $("cgpaResult").textContent = ""; refreshCopyButtons();
  };
  $("calcCgpa").onclick = () => {
    const subjects = [...document.querySelectorAll(".subject")].map((row) => ({
      credits: parseFloat(row.children[1].value),
      grade: parseFloat(row.children[2].value),
    }));
    const r = cgpa(subjects);
    $("cgpaResult").textContent = r
      ? `CGPA: ${fmt(r.cgpa)} / 4.00  (${fmt(r.credits, 1)} credit hours)`
      : "Enter credit hours for at least one subject.";
    refreshCopyButtons();
  };

  // Attendance
  document.querySelectorAll("[data-target]").forEach((btn) => {
    btn.onclick = () => { $("target").value = btn.dataset.target; $("calcAttendance").click(); };
  });
  $("calcAttendance").onclick = () => {
    const r = attendance(+$("attended").value, +$("totalClasses").value, +$("target").value);
    if (!r) { $("attendanceResult").textContent = "Check the numbers — attended can't be more than total."; refreshCopyButtons(); return; }
    $("attendanceResult").textContent =
      `You are at ${fmt(r.current, 1)}%. ` + (r.needAttend > 0
        ? `Attend the next ${r.needAttend} class(es) in a row to reach ${$("target").value}%.`
        : `You can miss ${r.canMiss} more class(es) and stay at/above ${$("target").value}%.`);
    refreshCopyButtons();
  };

  // Percentage (3 modes)
  const PCT_LABELS = {
    marks: ["Marks obtained", "Total marks"],
    of: ["Percent (%)", "Of number"],
    change: ["Old value", "New value"],
  };
  $("pctMode").addEventListener("change", (e) => {
    const [a, b] = PCT_LABELS[e.target.value];
    $("pctLabelA").textContent = a; $("pctLabelB").textContent = b;
    $("percentageResult").textContent = ""; refreshCopyButtons();
  });
  $("calcPercentage").onclick = () => {
    const mode = $("pctMode").value;
    const a = parseFloat($("obtained").value), b = parseFloat($("totalMarks").value);
    let text;
    if (mode === "marks") {
      const p = percentage(a, b);
      text = p === null ? "Enter total marks greater than 0." : `${fmt(p)}%`;
    } else if (mode === "of") {
      const p = percentOf(a, b);
      text = p === null ? "Enter both numbers." : `${fmt(a)}% of ${fmt(b)} = ${fmt(p)}`;
    } else {
      const p = percentChange(a, b);
      text = p === null ? "Old value can't be 0."
        : `${fmt(Math.abs(p))}% ${p >= 0 ? "increase" : "decrease"} (${fmt(a)} → ${fmt(b)})`;
    }
    $("percentageResult").textContent = text;
    refreshCopyButtons();
  };

  // WhatsApp
  $("makeWa").onclick = () => {
    const link = whatsappLink($("waPhone").value, $("waMessage").value.trim());
    if (!link) {
      $("waResult").textContent = "Enter a valid number with country code, e.g. 923001234567.";
      $("waActions").classList.add("hidden"); return;
    }
    $("waResult").textContent = link;
    $("openWa").href = link;
    $("waActions").classList.remove("hidden");
    $("copyWa").onclick = () => copy(link);
  };

  // Password
  $("pwLength").addEventListener("input", (e) => $("pwLengthLabel").textContent = e.target.value);
  $("makePw").onclick = () => {
    const pw = generatePassword(+$("pwLength").value, {
      upper: $("pwUpper").checked, lower: $("pwLower").checked,
      numbers: $("pwNumbers").checked, symbols: $("pwSymbols").checked,
    });
    if (!pw) {
      $("pwResult").textContent = "Tick at least one character type.";
      $("pwStrengthWrap").classList.add("hidden");
      $("pwStrengthLabel").textContent = "";
      $("copyPw").classList.add("hidden");
      return;
    }
    $("pwResult").textContent = pw;
    const s = passwordStrength(pw);
    const bar = $("pwStrength");
    bar.style.width = (s.score * 20) + "%";
    bar.style.background = ["", "#ef4444", "#f59e0b", "#eab308", "#22c55e", "#16a34a"][s.score];
    $("pwStrengthWrap").classList.remove("hidden");
    $("pwStrengthLabel").textContent = `Strength: ${s.label} (~${s.bits} bits)`;
    const btn = $("copyPw");
    btn.classList.remove("hidden");
    btn.onclick = () => copy(pw);
  };

  // Word counter (live)
  $("wordText").addEventListener("input", (e) => {
    const r = countWords(e.target.value);
    $("wordResult").textContent =
      `${r.words} words · ${r.characters} characters · ${r.sentences} sentences · ~${fmt(r.readingMinutes, 1)} min read`;
    $("wordExtra").textContent = r.words
      ? `${r.charactersNoSpaces} characters without spaces · ${r.paragraphs} paragraph(s) · ~${fmt(r.speakingMinutes, 1)} min speaking`
      : "";
  });

  // Age
  $("calcAge").onclick = () => {
    const on = $("ageOnDate").value;
    const r = ageOn($("dob").value, on ? on + "T00:00:00" : undefined);
    if (!r) {
      $("ageResult").textContent = "Pick a valid date of birth (not in the future).";
      $("ageExtra").textContent = "";
    } else {
      $("ageResult").textContent =
        `${r.years} years, ${r.months} months, ${r.days} days old`;
      const x = ageExtras($("dob").value, on ? on + "T00:00:00" : undefined);
      $("ageExtra").textContent = x
        ? `${fmt(x.totalDays, 0)} days (${fmt(x.totalWeeks, 0)} weeks) lived · next birthday in ${x.daysToBirthday} day(s) 🎂`
        : "";
    }
    refreshCopyButtons();
  };

  // Units (live convert + swap)
  const unitNames = Object.keys(UNITS);
  for (const sel of [$("unitFrom"), $("unitTo")]) {
    sel.innerHTML = unitNames.map((u) => `<option>${u}</option>`).join("");
  }
  $("unitTo").value = "Length (km)";
  function convert() {
    const v = parseFloat($("unitValue").value);
    if ($("unitValue").value.trim() === "") { $("unitResult").textContent = ""; refreshCopyButtons(); return; }
    const r = convertUnit(v, $("unitFrom").value, $("unitTo").value);
    $("unitResult").textContent = r === null
      ? "Pick two units of the same type (e.g. both length)."
      : `${fmt(v, 6)} ${$("unitFrom").value} = ${fmt(r, 6)} ${$("unitTo").value}`;
    refreshCopyButtons();
  }
  $("calcUnit").onclick = convert;
  ["unitValue", "unitFrom", "unitTo"].forEach((id) =>
    $(id).addEventListener("input", convert));
  $("swapUnits").onclick = () => {
    const from = $("unitFrom").value;
    $("unitFrom").value = $("unitTo").value;
    $("unitTo").value = from;
    convert();
  };
}

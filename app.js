"use strict";
/* QuickTools — all calculations happen locally in your browser. */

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

function whatsappLink(phone, message) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) return null;
  const base = "https://wa.me/" + digits;
  return message ? base + "?text=" + encodeURIComponent(message) : base;
}

function countWords(text) {
  const trimmed = String(text || "").trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const sentences = trimmed ? (trimmed.match(/[.!?]+(\s|$)/g) || []).length : 0;
  return {
    words,
    characters: String(text || "").length,
    sentences,
    readingMinutes: words / 200,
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

// factor = how many base units one of this unit is (m, kg). Temp is special.
const UNITS = {
  "Length (m)": 1, "Length (km)": 1000, "Length (cm)": 0.01, "Length (mm)": 0.001,
  "Length (inch)": 0.0254, "Length (foot)": 0.3048, "Length (mile)": 1609.344,
  "Weight (kg)": 1, "Weight (g)": 0.001, "Weight (lb)": 0.45359237, "Weight (oz)": 0.028349523125,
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
  // Length and weight have different base units; only convert within a group.
  if (from.split(" ")[0] !== to.split(" ")[0]) return null;
  return value * f / t;
}

function generatePassword(length, symbols, randomInt) {
  const rand = randomInt || ((max) => {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  });
  let chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  if (symbols) chars += "!@#$%^&*()-_=+[]{}<>?";
  let out = "";
  for (let i = 0; i < length; i++) out += chars[rand(chars.length)];
  return out;
}

if (typeof module !== "undefined") {
  module.exports = { cgpa, attendance, percentage, whatsappLink, countWords, ageOn, convertUnit, generatePassword, UNITS };
}

// ---------- Browser UI ----------
if (typeof document !== "undefined") {
  const $ = (id) => document.getElementById(id);
  const fmt = (n, d = 2) => Number(n.toFixed(d)).toLocaleString();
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

  // Search filter
  $("search").addEventListener("input", (e) => {
    const q = e.target.value.trim().toLowerCase();
    let visible = 0;
    document.querySelectorAll(".card").forEach((card) => {
      const show = !q || card.dataset.name.includes(q) || card.textContent.toLowerCase().includes(q);
      card.classList.toggle("hidden", !show);
      if (show) visible++;
    });
    $("noResults").classList.toggle("hidden", visible > 0);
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
  $("calcCgpa").onclick = () => {
    const subjects = [...document.querySelectorAll(".subject")].map((row) => ({
      credits: parseFloat(row.children[1].value),
      grade: parseFloat(row.children[2].value),
    }));
    const r = cgpa(subjects);
    $("cgpaResult").textContent = r
      ? `CGPA: ${fmt(r.cgpa)} / 4.00  (${fmt(r.credits, 1)} credit hours)`
      : "Enter credit hours for at least one subject.";
  };

  // Attendance
  $("calcAttendance").onclick = () => {
    const r = attendance(+$("attended").value, +$("totalClasses").value, +$("target").value);
    if (!r) { $("attendanceResult").textContent = "Check the numbers — attended can't be more than total."; return; }
    $("attendanceResult").textContent =
      `You are at ${fmt(r.current, 1)}%. ` + (r.needAttend > 0
        ? `Attend the next ${r.needAttend} class(es) in a row to reach ${$("target").value}%.`
        : `You can miss ${r.canMiss} more class(es) and stay at/above ${$("target").value}%.`);
  };

  // Percentage
  $("calcPercentage").onclick = () => {
    const p = percentage(+$("obtained").value, +$("totalMarks").value);
    $("percentageResult").textContent = p === null
      ? "Enter total marks greater than 0." : `${fmt(p)}%`;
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
    const pw = generatePassword(+$("pwLength").value, $("pwSymbols").checked);
    $("pwResult").textContent = pw;
    const btn = $("copyPw");
    btn.classList.remove("hidden");
    btn.onclick = () => copy(pw);
  };

  // Word counter (live)
  $("wordText").addEventListener("input", (e) => {
    const r = countWords(e.target.value);
    $("wordResult").textContent =
      `${r.words} words · ${r.characters} characters · ${r.sentences} sentences · ~${fmt(r.readingMinutes, 1)} min read`;
  });

  // Age
  $("calcAge").onclick = () => {
    const r = ageOn($("dob").value);
    $("ageResult").textContent = r
      ? `${r.years} years, ${r.months} months, ${r.days} days old`
      : "Pick a valid date of birth (not in the future).";
  };

  // Units
  const unitNames = Object.keys(UNITS);
  for (const sel of [$("unitFrom"), $("unitTo")]) {
    sel.innerHTML = unitNames.map((u) => `<option>${u}</option>`).join("");
  }
  $("unitTo").value = "Length (km)";
  $("calcUnit").onclick = () => {
    const v = parseFloat($("unitValue").value);
    const r = convertUnit(v, $("unitFrom").value, $("unitTo").value);
    $("unitResult").textContent = r === null
      ? "Pick two units of the same type (e.g. both length)."
      : `${fmt(v, 6)} ${$("unitFrom").value} = ${fmt(r, 6)} ${$("unitTo").value}`;
  };
}

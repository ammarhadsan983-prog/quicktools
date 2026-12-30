"use strict";
// Run: node test.js
const assert = require("assert");
const t = require("./app.js");

// CGPA: (3cr A=4 + 3cr B=3) / 6 = 3.5
assert.strictEqual(t.cgpa([{ credits: 3, grade: 4 }, { credits: 3, grade: 3 }]).cgpa, 3.5);
assert.strictEqual(t.cgpa([]), null);

// Attendance: 30/40 = 75%, can miss 0 more at 75% target
let a = t.attendance(30, 40, 75);
assert.strictEqual(a.current, 75); assert.strictEqual(a.canMiss, 0);
// 20/40 = 50%, need 40 in a row to reach 75%: (20+40)/(40+40)=75%
a = t.attendance(20, 40, 75);
assert.strictEqual(a.needAttend, 40);
assert.strictEqual(t.attendance(50, 40, 75), null);

// Percentage
assert.strictEqual(t.percentage(425, 500), 85);
assert.strictEqual(t.percentage(10, 0), null);

// WhatsApp link strips +, spaces, dashes and encodes the message
assert.strictEqual(
  t.whatsappLink("+92 300-1234567", "Hi there!"),
  "https://wa.me/923001234567?text=Hi%20there!"
);
assert.strictEqual(t.whatsappLink("123", ""), null);

// Word counter
assert.deepStrictEqual(t.countWords("Hello world. Bye!").words, 3);
assert.strictEqual(t.countWords("").words, 0);

// Age
assert.deepStrictEqual(t.ageOn("2000-01-15", "2026-01-15T00:00:00"), { years: 26, months: 0, days: 0 });
assert.strictEqual(t.ageOn("2999-01-01"), null);

// Units
assert.strictEqual(t.convertUnit(1, "Length (km)", "Length (m)"), 1000);
assert.strictEqual(t.convertUnit(100, "Temperature (°C)", "Temperature (°F)"), 212);
assert.strictEqual(t.convertUnit(1, "Length (m)", "Weight (kg)"), null);

// Password length + charset (deterministic random for the test)
const pw = t.generatePassword(16, false, () => 0);
assert.strictEqual(pw.length, 16);

// Percentage modes
assert.strictEqual(t.percentOf(15, 200), 30);
assert.strictEqual(t.percentChange(200, 250), 25);
assert.strictEqual(t.percentChange(200, 150), -25);
assert.strictEqual(t.percentChange(0, 10), null);

// Word counter extras
const wc = t.countWords("Hello world.\n\nBye now!");
assert.strictEqual(wc.paragraphs, 2);
assert.strictEqual(wc.charactersNoSpaces, "Helloworld.Byenow!".length);

// Age extras: 2000-01-15 -> 2026-01-15 is 9497 days (incl. leap days), birthday next year
const ax = t.ageExtras("2000-01-15", "2026-01-15T00:00:00");
assert.strictEqual(ax.totalDays, 9497);
assert.strictEqual(ax.daysToBirthday, 365);

// New unit groups
assert.strictEqual(t.convertUnit(1, "Area (acre)", "Area (m²)"), 4046.8564224);
assert.strictEqual(t.convertUnit(36, "Speed (km/h)", "Speed (m/s)"), 10);
assert.strictEqual(t.convertUnit(2, "Data (GB)", "Data (MB)"), 2000);
assert.strictEqual(t.convertUnit(1, "Volume (litre)", "Volume (ml)"), 1000);
assert.strictEqual(t.convertUnit(1, "Area (m²)", "Length (m)"), null);

// Password options + strength
const digitsOnly = t.generatePassword(12, { upper: false, lower: false, numbers: true, symbols: false }, () => 0);
assert.strictEqual(digitsOnly, "222222222222");
assert.strictEqual(t.generatePassword(8, { upper: false, lower: false, numbers: false, symbols: false }), "");
assert.ok(t.passwordStrength("aB3!xY9#qW7$zK2&").score >= 4);
assert.strictEqual(t.passwordStrength("abc").label, "Weak");

console.log("All tests passed ✓");

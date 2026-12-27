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

console.log("All tests passed ✓");

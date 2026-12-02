const JAKARTA_TIMEZONE = "Asia/Jakarta";

function normalizeScheduleTime(value: any): string {
  if (!value) return "08:00";
  const str = String(value);
  if (/^\d{1,2}:\d{2}$/.test(str)) {
    const [h, m] = str.split(":");
    return `${h.padStart(2, "0")}:${m}`;
  }
  try {
    const d = new Date(str);
    if (isNaN(d.getTime())) return str;
    const hh = d.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: JAKARTA_TIMEZONE,
    });
    return hh.replace(":", "");
  } catch {
    return str;
  }
}

const testCases = [
  ["08:00", "08:00"],
  ["05:00 PM", "17:00"],
  ["2026-12-02T01:00:00.000Z", "08:00"],
  ["2026-12-02T13:30:00Z", "20:30"],
  ["2026-12-02T10:00:00Z", "17:00"],
  ["2026-12-02T23:45:00.000+07:00", "23:45"],
  [null, "08:00"],
  ["", "08:00"],
  ["undefined", "undefined"],
];

let passed = 0;
for (const [input, expected] of testCases) {
  const result = normalizeScheduleTime(input);
  const ok = result === expected;
  if (ok) {
    console.log(`✓ ${input} → ${result}`);
    passed++;
  } else {
    console.log(`✗ ${input} → ${result} (expected ${expected})`);
  }
}
console.log(`\n${passed}/${testCases.length} tests passed`);
process.exit(passed === testCases.length ? 0 : 1);

// Expand numerals in a Whisper Caption[] into spoken words (timing split
// across the new words) so the script alignment matches word for word.
// Usage: node scripts/num2words_caps.mjs <in.json> <out.json>
import fs from "node:fs";
const [inp, out] = process.argv.slice(2);
const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const say = (n) => {
  if (n < 20) return [ONES[n]];
  if (n < 100) return [TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : "")];
  if (n < 1000) return [ONES[Math.floor(n / 100)], "hundred", ...(n % 100 ? say(n % 100) : [])];
  return [...say(Math.floor(n / 1000)), "thousand", ...(n % 1000 ? say(n % 1000) : [])];
};
const caps = JSON.parse(fs.readFileSync(inp, "utf8"));
const res = [];
for (const c of caps) {
  const lead = c.text.startsWith(" ") ? " " : "";
  const raw = c.text.trim();
  const m = raw.match(/^([\d,]*\.?\d+)(.*)$/);
  if (!m) {
    res.push(c);
    continue;
  }
  const num = m[1].replace(/,/g, "");
  let words;
  if (num.includes(".")) {
    const [a, b] = num.split(".");
    words = [...say(Number(a || 0)), "point", ...b.split("").map((d) => ONES[Number(d)])];
  } else words = say(Number(num));
  words[words.length - 1] += m[2];
  const d = (c.endMs - c.startMs) / words.length;
  words.forEach((w, i) =>
    res.push({ ...c, text: (i === 0 ? lead : " ") + w, startMs: Math.round(c.startMs + i * d), endMs: Math.round(c.startMs + (i + 1) * d), timestampMs: Math.round(c.startMs + i * d) }),
  );
}
fs.writeFileSync(out, JSON.stringify(res, null, 1));
console.log(caps.length, "->", res.length);

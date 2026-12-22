export const roles = ["Vocals", "Guitar + PA", "Drums", "Bass", "Keys"];
export function split(f) {
  const balance = f.budget - f.travel.reduce((a, b) => a + b, 0),
    n = f.travel.length,
    each = Math.floor(balance / n);
  return f.travel.map(
    (v, i) =>
      f.base + v + each + (i < balance - each * n ? 1 : 0) + f.extras[i],
  );
}
export function parse(s) {
  const date = s.match(
    /\d{1,2}(?:st|nd|rd|th)?\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}/i,
  )?.[0];
  const d = Date.parse(date?.replace(/(\d)(st|nd|rd|th)/i, "$1") + " UTC");
  return {
    date: isNaN(d) ? "" : new Date(d).toISOString().slice(0, 10),
    venue:
      s.match(/venue:\s*([^\n,]+)/i)?.[1] ||
      s.match(
        /(?:\d{4},\s*|^)([^,\n]+(?:Hall|Barn|Manor|Castle|Hotel|House))/im,
      )?.[1] ||
      "",
  };
}

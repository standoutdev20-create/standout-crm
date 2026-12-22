export const initials = (s) =>
  s
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x[0])
    .join("")
    .toUpperCase();
export const date = (d) =>
  new Date(d).toLocaleString([], {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
export function local(d) {
  if (!d) return "";
  let t = new Date(d);
  return new Date(+t - t.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
}
export function day() {
  let d = new Date();
  return new URLSearchParams({
    dayStart: new Date(d.setHours(0, 0, 0, 0)).toISOString(),
    dayEnd: new Date(d.setHours(23, 59, 59, 999)).toISOString(),
  });
}
export const members = (t) =>
  t.members.map((m) => ({ value: m.id, label: m.name }));

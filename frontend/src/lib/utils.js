export const fmtP = n => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";
export const fmtD = d => new Date(d).toLocaleDateString("ru-RU", { day:"2-digit", month:"short" });
export function applyPhoneMask(digits) {
  const d = digits.replace(/\D/g,"").substring(0,12);
  if (!d) return "";
  let out = "+";
  if (d.length >= 1) out += d.substring(0,3);
  if (d.length > 3)  out += " " + d.substring(3,5);
  if (d.length > 5)  out += " " + d.substring(5,8);
  if (d.length > 8)  out += " " + d.substring(8,10);
  if (d.length > 10) out += " " + d.substring(10,12);
  return out;
}

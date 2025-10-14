export function getSavedName() {
  try {
    return localStorage.getItem("1234:name") || "";
  } catch {
    return "";
  }
}
export function saveName(n) {
  try {
    localStorage.setItem("1234:name", n);
  } catch {}
}

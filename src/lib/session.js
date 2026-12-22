const tokenKey = "standout.mobile";
const changed = "standout:session";
export function getToken() {
  return localStorage.getItem(tokenKey);
}
export function saveToken(token) {
  if (typeof token !== "string" || !token)
    throw new Error("Invalid CRM session. Please sign in again.");
  localStorage.setItem(tokenKey, token);
  window.dispatchEvent(new Event(changed));
}
export function logout() {
  localStorage.removeItem(tokenKey);
  window.dispatchEvent(new Event(changed));
}
export function subscribeSession(listener) {
  window.addEventListener(changed, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(changed, listener);
    window.removeEventListener("storage", listener);
  };
}

import { getToken, logout } from "./session";
// Same-origin proxy in dev, and in the Docker image (VITE_CRM_PROXY=1), where
// nginx forwards /api/mobile/ to standoutdev.com. Otherwise call the live API.
const crm =
  import.meta.env.DEV || import.meta.env.VITE_CRM_PROXY
    ? "/api/mobile/"
    : "https://standoutdev.com/api/mobile/";
export async function api(path, body, method = body ? "POST" : "GET") {
  const token = getToken();
  const res = await fetch(crm + path, {
    method,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify(body),
  });
  if (res.status === 401 && token && token === getToken()) logout();
  const data = await res.json().catch(() => {
    throw Error("CRM unavailable. Check the website connection.");
  });
  if (!res.ok) throw Error(data.error || "Please try again.");
  return data;
}

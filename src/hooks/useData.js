import { useState, useEffect } from "react";
import { api } from "../lib/api.js";
export function useData(path, version) {
  const [result, set] = useState({});
  useEffect(() => {
    let active = true;
    if (path)
      api(path)
        .then((data) => {
          if (active) set({ path, data });
        })
        .catch((e) => {
          if (active) set({ path, error: e.message });
        });
    return () => {
      active = false;
    };
  }, [path, version]);
  return result.path === path ? result : {};
}

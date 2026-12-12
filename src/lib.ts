import { useCallback, useEffect, useState } from "react";

/** Hash routing: #/path?a=b — works on any static host. */
export function parseHash(hash: string) {
  const [path, qs = ""] = hash.replace(/^#/, "").split("?");
  return { path: path || "/", params: new URLSearchParams(qs) };
}

export function useRoute() {
  const [route, setRoute] = useState(() => parseHash(location.hash));
  useEffect(() => {
    const on = () => { setRoute(parseHash(location.hash)); window.scrollTo(0, 0); };
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return route;
}

export const go = (to: string) => { location.hash = to; };
export const diseaseHref = (id: string) => `#/disease/${encodeURIComponent(id)}`;

/** Runs an async loader whenever deps change; aborts the stale request. */
export function useAsync<T>(load: (signal: AbortSignal) => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ data?: T; error?: string; loading: boolean }>({ loading: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    const ac = new AbortController();
    setState({ loading: true });
    load(ac.signal)
      .then((data) => !ac.signal.aborted && setState({ data, loading: false }))
      .catch((e) => !ac.signal.aborted && setState({ error: e?.message || "Something went wrong", loading: false }));
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, n]);
  const retry = useCallback(() => setN((x) => x + 1), []);
  return { ...state, retry };
}

export function webglOk() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

import { useCallback, useEffect, useState } from "react";

/**
 * Runs `loader` (a function returning a promise) and tracks { data, error, loading }.
 * Pass a stable loader (module-level function or useCallback). reload() runs it again
 * and keeps the previous data on screen while it does.
 */
export function useAsyncData(loader) {
  const [state, setState] = useState({ data: null, error: null, loading: true });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false;
    setState((current) => ({ ...current, loading: true, error: null }));
    loader()
      .then((data) => {
        if (!ignore) setState({ data, error: null, loading: false });
      })
      .catch((error) => {
        if (!ignore) setState({ data: null, error, loading: false });
      });
    return () => {
      ignore = true; // a newer request has started; drop this result
    };
  }, [loader, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { ...state, reload };
}
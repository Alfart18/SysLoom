import { useState, useEffect, useCallback } from 'react';

export function useApiData(endpoint) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const load = useCallback(
    async (forceRefresh = false) => {
      if (forceRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);
      try {
        const sep = endpoint.includes('?') ? '&' : '?';
        const url = forceRefresh ? `${endpoint}${sep}refresh=true` : endpoint;
        const res = await fetch(url);
        if (!res.ok) {
          const errBody = await res.json().catch(() => ({}));
          throw new Error(errBody.message || `Error HTTP ${res.status}`);
        }
        const json = await res.json();
        setData(json);
      } catch (err) {
        setError(err.message || 'No se pudo obtener la información del sistema.');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [endpoint]
  );

  useEffect(() => {
    load(false);
  }, [load]);

  return { data, loading, refreshing, error, reload: () => load(true) };
}

import { useCallback, useEffect, useState } from 'react';
import { api, toQuery } from '../services/api.js';

/** Busca um relatório do gestor sempre que os filtros mudarem. */
export function useReport(name, filters) {
  // Os dados ficam marcados com o relatório/filtro a que pertencem: ao trocar de
  // relatório, o retorno anterior tem outro formato e não pode ser exibido com a
  // definição do novo enquanto a nova busca não termina.
  const [result, setResult] = useState({ key: null, data: null });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const query = toQuery(filters);
  const key = `${name}${query}`;

  const load = useCallback(
    async (signal) => {
      setLoading(true);
      setError(null);
      try {
        const data = await api.get(`/reports/${name}${query}`, { signal });
        setResult({ key: `${name}${query}`, data });
      } catch (err) {
        if (err.name !== 'AbortError') setError(err);
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [name, query],
  );

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  const data = result.key === key ? result.data : null;
  return { data, error, loading, reload: () => load() };
}

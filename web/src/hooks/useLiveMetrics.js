import { useState, useEffect } from 'react';

const MAX_POINTS = 32;

export function useLiveMetrics() {
  const [connected, setConnected] = useState(false);
  const [latest, setLatest] = useState(null);
  const [history, setHistory] = useState({
    cpu: [],
    memory: [],
    netRx: [],
    netTx: [],
  });

  useEffect(() => {
    const source = new EventSource('/api/live');

    source.addEventListener('connected', () => {
      setConnected(true);
    });

    source.onmessage = (event) => {
      try {
        const snapshot = JSON.parse(event.data);
        setConnected(true);
        setLatest(snapshot);
        setHistory((prev) => ({
          cpu: [...prev.cpu.slice(-(MAX_POINTS - 1)), snapshot.cpu?.total ?? 0],
          memory: [...prev.memory.slice(-(MAX_POINTS - 1)), snapshot.memory?.percent ?? 0],
          netRx: [...prev.netRx.slice(-(MAX_POINTS - 1)), snapshot.network?.rxKBps ?? 0],
          netTx: [...prev.netTx.slice(-(MAX_POINTS - 1)), snapshot.network?.txKBps ?? 0],
        }));
      } catch {
        // Ignorar frames malformados
      }
    };

    source.onerror = () => {
      setConnected(false);
    };

    return () => {
      source.close();
    };
  }, []);

  return { connected, latest, history };
}

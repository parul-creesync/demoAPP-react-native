import { useState, useEffect, useCallback } from 'react';

export default function useFetch(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0); 

  useEffect(() => {
    const controller = new AbortController();
     

    async function load() {
      setLoading(true);
      setError('');
      try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new Error(`Server error ${response.status}`);
        setData(await response.json());
      } catch (e) {
        if (!controller.signal.aborted) setError(e.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
   
    load();
    
    // Cancel the request if the screen closes or the URL changes
    return () => controller.abort();
  }, [url, attempt]);

  const refetch = useCallback(() => setAttempt((n) => n + 1), []);

  return { data, loading, error, refetch };
  
}
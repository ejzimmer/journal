import { useEffect, useState } from 'react';

const MIN_QUERY_LENGTH = 3;
const SEARCH_DELAY_MS = 300;

export function useRavelrySearch<T>(
  search: (query: string, signal: AbortSignal) => Promise<T[]>,
) {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<T[]>([]);
  const query = searchTerm.trim();
  const isSearchable = query.length >= MIN_QUERY_LENGTH;

  useEffect(() => {
    if (!isSearchable) return;

    const controller = new AbortController();
    const timeout = setTimeout(() => {
      search(query, controller.signal)
        .then(setResults)
        .catch(() => {
          if (!controller.signal.aborted) setResults([]);
        });
    }, SEARCH_DELAY_MS);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [search, query, isSearchable]);

  return {
    results: isSearchable ? results : [],
    searchTerm,
    setSearchTerm,
  };
}

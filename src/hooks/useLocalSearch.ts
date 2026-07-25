import { useState, useMemo } from 'react';

export function useLocalSearch<T>(
  items: T[],
  searchFnOrKeys: ((item: T, query: string) => boolean) | (keyof T | ((item: T) => string | undefined))[]
) {
  const [query, setQuery] = useState('');

  const filteredItems = useMemo(() => {
    if (!query || !query.trim()) return items;
    const lower = query.toLowerCase().trim();

    return items.filter(item => {
      if (typeof searchFnOrKeys === 'function') {
        return searchFnOrKeys(item, lower);
      }

      return searchFnOrKeys.some(key => {
        let val: string | undefined;
        if (typeof key === 'function') {
          val = key(item);
        } else {
          const raw = item[key];
          val = raw != null ? String(raw) : undefined;
        }
        return val && val.toLowerCase().includes(lower);
      });
    });
  }, [items, query, searchFnOrKeys]);

  return { query, setQuery, filteredItems };
}

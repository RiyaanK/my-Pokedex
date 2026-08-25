import { useState, useEffect, memo, useCallback } from 'react';
import { useDebounce } from '../hooks/useDebounce';
import '../styles/components/SearchBar.css';

function SearchBar({ query, setQuery }) {
  const [localQuery, setLocalQuery] = useState(query);
  const debouncedQuery = useDebounce(localQuery, 300);

  useEffect(() => {
    setQuery(debouncedQuery);
  }, [debouncedQuery, setQuery]);

  useEffect(() => {
    setLocalQuery(query);
  }, [query]);

  const handleChange = useCallback((e) => {
    setLocalQuery(e.target.value);
  }, []);

  return (
    <div className="search-bar-container">
      <span className="search-icon">🔍</span>
      <input 
        type="text" 
        className="search-input"
        placeholder="Search Pokémon by name or type..." 
        value={localQuery}
        onChange={handleChange}
      />
    </div>
  );
}

export default memo(SearchBar);

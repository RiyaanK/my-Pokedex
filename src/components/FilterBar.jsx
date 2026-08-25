import { useState, memo, useCallback } from 'react';
import { PRICE_RANGES, getTypeIcon, getTypeColor } from '../utils/pricing';
import '../styles/components/FilterBar.css';

function FilterBar({ onPriceRangeChange, onTypeChange, pokemonList }) {
  const [selectedPriceRange, setSelectedPriceRange] = useState(PRICE_RANGES[0]);
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [isTypeFilterOpen, setIsTypeFilterOpen] = useState(false);

  // Get all available types from the current Pokemon list
  const availableTypes = [...new Set(pokemonList.flatMap(p => p.types))].sort();

  const handlePriceRangeChange = useCallback((range) => {
    setSelectedPriceRange(range);
    onPriceRangeChange(range);
  }, [onPriceRangeChange]);

  const handleTypeToggle = useCallback((type) => {
    const newSelectedTypes = selectedTypes.includes(type)
      ? selectedTypes.filter(t => t !== type)
      : [...selectedTypes, type];
    
    setSelectedTypes(newSelectedTypes);
    onTypeChange(newSelectedTypes);
  }, [selectedTypes, onTypeChange]);

  const clearFilters = useCallback(() => {
    setSelectedPriceRange(PRICE_RANGES[0]);
    setSelectedTypes([]);
    onPriceRangeChange(PRICE_RANGES[0]);
    onTypeChange([]);
  }, [onPriceRangeChange, onTypeChange]);

  const hasActiveFilters = selectedPriceRange.label !== 'All Prices' || selectedTypes.length > 0;

  return (
    <div className="filter-bar">
      <div className="filter-section">
        <div className="filter-header">
          <span className="filter-title">🔍 Filters</span>
          {hasActiveFilters && (
            <button 
              className="clear-filters-button"
              onClick={clearFilters}
            >
              Clear All
            </button>
          )}
        </div>

        {/* Price Range Filter */}
        <div className="filter-group">
          <label className="filter-label">Price Range</label>
          <div className="price-range-buttons">
            {PRICE_RANGES.map((range) => (
              <button
                key={range.label}
                className={`price-range-button ${selectedPriceRange.label === range.label ? 'price-range-active' : ''}`}
                onClick={() => handlePriceRangeChange(range)}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>

        {/* Type Filter */}
        <div className="filter-group">
          <label className="filter-label">Type</label>
          <button 
            className="type-filter-toggle"
            onClick={() => setIsTypeFilterOpen(!isTypeFilterOpen)}
          >
            <span>{selectedTypes.length > 0 ? `${selectedTypes.length} types selected` : 'Select Types'}</span>
            <span className={`filter-arrow ${isTypeFilterOpen ? 'filter-arrow-up' : 'filter-arrow-down'}`}>▼</span>
          </button>
          
          {isTypeFilterOpen && (
            <div className="type-filter-grid">
              {availableTypes.map((type) => (
                <button
                  key={type}
                  className={`type-filter-button ${selectedTypes.includes(type) ? 'type-filter-active' : ''}`}
                  onClick={() => handleTypeToggle(type)}
                  style={{
                    '--type-color': getTypeColor(type)
                  }}
                >
                  <span className="type-icon">{getTypeIcon(type)}</span>
                  <span className="type-name">{type}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Active Filters Display */}
        {hasActiveFilters && (
          <div className="active-filters">
            <span className="active-filters-label">Active Filters:</span>
            <div className="active-filter-tags">
              {selectedPriceRange.label !== 'All Prices' && (
                <span className="active-filter-tag">
                  {selectedPriceRange.label}
                  <button 
                    className="remove-filter-tag"
                    onClick={() => handlePriceRangeChange(PRICE_RANGES[0])}
                  >
                    ✕
                  </button>
                </span>
              )}
              {selectedTypes.map((type) => (
                <span 
                  key={type} 
                  className="active-filter-tag"
                  style={{ '--type-color': getTypeColor(type) }}
                >
                  {getTypeIcon(type)} {type}
                  <button 
                    className="remove-filter-tag"
                    onClick={() => handleTypeToggle(type)}
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default memo(FilterBar);
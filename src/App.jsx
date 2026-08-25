import { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { CartProvider, useCart } from './context/CartContext';
import Navbar from './components/Navbar';
import SearchBar from './components/SearchBar';
import FilterBar from './components/FilterBar';
import PokemonCard from './components/PokemonCard';
import MarketTicker from './components/MarketTicker';
import MarketDashboard from './components/MarketDashboard';
import { fetchPokemonByRegion } from './utils/api';
import { filterByPriceRange, filterByType, getPokemonPrice } from './utils/pricing';
import { useMarketSimulation } from './hooks/useMarketSimulation';
import './styles/components/App.css';

// Lazy load modals for better performance
const CartModal = lazy(() => import('./components/CartModal'));
const LoreModal = lazy(() => import('./components/LoreModal'));

function AppContent() {
  const [pokemonList, setPokemonList] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentRegion, setCurrentRegion] = useState('kanto');
  const [selectedPokemon, setSelectedPokemon] = useState(null);
  const [isLoreModalOpen, setIsLoreModalOpen] = useState(false);
  const [showDashboard, setShowDashboard] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);
  const [priceRangeFilter, setPriceRangeFilter] = useState({ min: 0, max: Infinity });
  const [typeFilter, setTypeFilter] = useState([]);
  const { getCartCount, setIsCartOpen, updateCartPrices } = useCart();

  // Market simulation hook
  const {
    marketData,
    marketStatus,
    lastUpdate,
    marketCycle,
    getCurrentPrice,
    getPriceChange,
    getPriceChangePercent,
    getTrend,
    getMarketStats,
    forceUpdate
  } = useMarketSimulation(pokemonList, 30000); // Update every 30 seconds

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    setCurrentPage(1); // Reset to page 1 when region changes
    fetchPokemonByRegion(currentRegion)
      .then((data) => {
        setPokemonList(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("API error:", error);
        setLoading(false);
      });
  }, [currentRegion]);

  // Update cart prices when market data changes
  useEffect(() => {
    if (Object.keys(marketData).length > 0) {
      updateCartPrices(marketData);
    }
  }, [marketData, updateCartPrices]);

  const handleRegionChange = (region) => {
    setCurrentRegion(region);
  };

  const handlePriceRangeChange = (range) => {
    setPriceRangeFilter({ min: range.min, max: range.max });
    setCurrentPage(1); // Reset to page 1 when filter changes
  };

  const handleTypeChange = (types) => {
    setTypeFilter(types);
    setCurrentPage(1); // Reset to page 1 when filter changes
  };

  const handleLoreClick = (pokemon) => {
    setSelectedPokemon(pokemon);
    setIsLoreModalOpen(true);
  };

  const handleLoreClose = () => {
    setIsLoreModalOpen(false);
    setSelectedPokemon(null);
  };

  const handleDashboardPokemonClick = (pokemon) => {
    handleLoreClick(pokemon);
  };

  // Ensure all Pokemon have prices before filtering
  useEffect(() => {
    if (pokemonList.length > 0) {
      const pokemonWithPrices = pokemonList.map(pokemon => ({
        ...pokemon,
        price: pokemon.price || getPokemonPrice(pokemon)
      }));
      setPokemonList(pokemonWithPrices);
    }
  }, [pokemonList.length]); // Only run when list length changes

  // Memoized filtered Pokémon for performance (combining search, price, and type filters)
  const filteredPokemon = useMemo(() => {
    let result = pokemonList.filter((poke) =>
      poke.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
    
    // Apply price range filter
    result = filterByPriceRange(result, priceRangeFilter.min, priceRangeFilter.max);
    
    // Apply type filter
    result = filterByType(result, typeFilter);
    
    return result;
  }, [pokemonList, searchQuery, priceRangeFilter, typeFilter]);

  // Pagination logic
  const totalPages = Math.ceil(filteredPokemon.length / itemsPerPage);
  const paginatedPokemon = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredPokemon.slice(startIndex, endIndex);
  }, [filteredPokemon, currentPage, itemsPerPage]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const marketStats = getMarketStats();

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <h1 className="loading-text">Loading Pokédex...</h1>
      </div>
    );
  }

  return (
    <div className="app-container">
      <Navbar 
        cartCount={getCartCount()}
        onCartClick={() => setIsCartOpen(true)}
        currentRegion={currentRegion}
        onRegionChange={handleRegionChange}
      />
      
      {marketStats && (
        <MarketTicker 
          marketStats={marketStats}
          marketStatus={marketStatus}
          lastUpdate={lastUpdate}
          marketCycle={marketCycle}
        />
      )}

      <SearchBar query={searchQuery} setQuery={setSearchQuery} />

      <FilterBar 
        onPriceRangeChange={handlePriceRangeChange}
        onTypeChange={handleTypeChange}
        pokemonList={pokemonList}
      />

      {showDashboard && marketStats && (
        <MarketDashboard 
          marketStats={marketStats}
          marketData={marketData}
          pokemonList={pokemonList}
          onPokemonClick={handleDashboardPokemonClick}
          marketCycle={marketCycle}
        />
      )}

      <div className="pokemon-grid">
        {paginatedPokemon.length > 0 ? (
          paginatedPokemon.map((poke) => (
            <PokemonCard 
              key={poke.id}
              pokemon={poke}
              onLoreClick={handleLoreClick}
              marketData={marketData}
            />
          ))
        ) : (
          <div className="no-results">
            <span className="no-results-icon">🔍</span>
            <h3 className="no-results-title">No Pokémon found</h3>
            <p className="no-results-text">Try adjusting your filters or search query</p>
          </div>
        )}
      </div>

      {totalPages > 1 && paginatedPokemon.length > 0 && (
        <div className="pagination">
          <button 
            className="pagination-button"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <span className="pagination-info">
            Page {currentPage} of {totalPages} ({filteredPokemon.length} Pokémon)
          </span>
          <button 
            className="pagination-button"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </button>
        </div>
      )}

      <footer className="app-footer">
        <p>Data provided by PokéAPI • {filteredPokemon.length} Pokémon displayed • Region: {currentRegion} • Market updates every 30s</p>
      </footer>

      <Suspense fallback={<div className="loading-spinner"></div>}>
        <CartModal />
        {selectedPokemon && (
          <LoreModal 
            pokemon={selectedPokemon}
            isOpen={isLoreModalOpen}
            onClose={handleLoreClose}
            marketData={marketData}
          />
        )}
      </Suspense>
    </div>
  );
}

function App() {
  return (
    <CartProvider>
      <AppContent />
    </CartProvider>
  );
}

export default App;

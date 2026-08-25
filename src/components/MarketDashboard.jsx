import { memo, useMemo } from 'react';
import { formatPrice, formatPriceChange } from '../utils/pricing';
import '../styles/components/MarketDashboard.css';

function MarketDashboard({ marketStats, marketData, pokemonList, onPokemonClick, marketCycle }) {
  if (!marketStats || !marketData) return null;

  // Memoize top movers calculation
  const topMovers = useMemo(() => {
    const getTopMovers = (limit = 5, direction = 'gainers') => {
      const sorted = Object.entries(marketData)
        .map(([id, data]) => ({
          id: parseInt(id),
          ...data,
          pokemon: pokemonList.find(p => p.id === parseInt(id))
        }))
        .filter(item => item.pokemon && !isNaN(item.priceChangePercent))
        .sort((a, b) => {
          const aChange = direction === 'gainers' ? b.priceChangePercent : a.priceChangePercent;
          const bChange = direction === 'gainers' ? a.priceChangePercent : b.priceChangePercent;
          return aChange - bChange;
        });
      
      return sorted.slice(0, limit);
    };

    return {
      gainers: getTopMovers(5, 'gainers'),
      losers: getTopMovers(5, 'losers')
    };
  }, [marketData, pokemonList]);

  const getStatusColor = () => {
    if (!marketStats.avgChange) return '#f59e0b';
    return marketStats.avgChange > 0 ? '#22c55e' : '#ef4444';
  };

  const getCycleIcon = () => {
    switch (marketCycle) {
      case 'bull': return '🚀';
      case 'bear': return '🐻';
      default: return '⚖️';
    }
  };

  // Format volume to readable format
  const formatVolume = (vol) => {
    if (vol >= 1000000) return `${(vol / 1000000).toFixed(1)}M`;
    if (vol >= 1000) return `${(vol / 1000).toFixed(1)}K`;
    return vol.toString();
  };

  // Format market cap to readable format
  const formatMarketCap = (cap) => {
    if (cap >= 1000000000) return `$${(cap / 1000000000).toFixed(2)}B`;
    if (cap >= 1000000) return `$${(cap / 1000000).toFixed(2)}M`;
    if (cap >= 1000) return `$${(cap / 1000).toFixed(2)}K`;
    return formatPrice(cap);
  };

  return (
    <div className="market-dashboard">
      <div className="dashboard-header">
        <h2 className="dashboard-title">📊 Market Dashboard</h2>
        <div className="market-summary">
          <div className="summary-card">
            <span className="summary-label">Market Cycle</span>
            <span className="summary-value">
              {getCycleIcon()} {marketCycle.charAt(0).toUpperCase() + marketCycle.slice(1)}
            </span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Total Pokémon</span>
            <span className="summary-value">{marketStats.totalPokémon}</span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Market Cap</span>
            <span className="summary-value">{formatMarketCap(marketStats.marketCap)}</span>
          </div>
          <div className="summary-card">
            <span className="summary-label">24h Volume</span>
            <span className="summary-value">{formatVolume(marketStats.totalVolume)}</span>
          </div>
          <div className="summary-card">
            <span className="summary-label">Avg Change</span>
            <span 
              className={`summary-value ${marketStats.avgChange >= 0 ? 'summary-up' : 'summary-down'}`}
            >
              {formatPriceChange(marketStats.avgChange)}
            </span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-section">
          <h3 className="section-title">🔥 Top Gainers</h3>
          <div className="movers-list">
            {topMovers.gainers.length > 0 ? topMovers.gainers.map((item) => (
              <div 
                key={item.id}
                className="mover-item mover-gainer"
                onClick={() => onPokemonClick && onPokemonClick(item.pokemon)}
              >
                <div className="mover-info">
                  <span className="mover-name">{item.pokemon.name}</span>
                  <span className="mover-id">#{item.id.toString().padStart(3, '0')}</span>
                </div>
                <div className="mover-price">
                  <span className="mover-current">{formatPrice(item.currentPrice)}</span>
                  <span className="mover-change mover-up">
                    {formatPriceChange(item.priceChangePercent)}
                  </span>
                </div>
              </div>
            )) : <p className="no-data">No data available</p>}
          </div>
        </div>

        <div className="dashboard-section">
          <h3 className="section-title">❄️ Top Losers</h3>
          <div className="movers-list">
            {topMovers.losers.length > 0 ? topMovers.losers.map((item) => (
              <div 
                key={item.id}
                className="mover-item mover-loser"
                onClick={() => onPokemonClick && onPokemonClick(item.pokemon)}
              >
                <div className="mover-info">
                  <span className="mover-name">{item.pokemon.name}</span>
                  <span className="mover-id">#{item.id.toString().padStart(3, '0')}</span>
                </div>
                <div className="mover-price">
                  <span className="mover-current">{formatPrice(item.currentPrice)}</span>
                  <span className="mover-change mover-down">
                    {formatPriceChange(item.priceChangePercent)}
                  </span>
                </div>
              </div>
            )) : <p className="no-data">No data available</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(MarketDashboard);
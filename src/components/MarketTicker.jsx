import { memo } from 'react';
import { formatPrice, formatPriceChange } from '../utils/pricing';
import '../styles/components/MarketTicker.css';

function MarketTicker({ marketStats, marketStatus, lastUpdate, marketCycle }) {
  if (!marketStats) return null;

  const getStatusColor = () => {
    switch (marketStatus) {
      case 'bull': return '#22c55e';
      case 'bear': return '#ef4444';
      default: return '#f59e0b';
    }
  };

  const getStatusIcon = () => {
    switch (marketStatus) {
      case 'bull': return '📈';
      case 'bear': return '📉';
      default: return '📊';
    }
  };

  const getCycleIcon = () => {
    switch (marketCycle) {
      case 'bull': return '🚀';
      case 'bear': return '🐻';
      default: return '⚖️';
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  // Safely format values to prevent NaN
  const safeAvgPrice = marketStats.avgPrice || 0;
  const safeAvgChange = marketStats.avgChange || 0;
  const safeMarketCap = marketStats.marketCap || 0;
  const safeVolume = marketStats.totalVolume || 0;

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
    <div className="market-ticker">
      <div className="ticker-content">
        <div className="ticker-item ticker-status">
          <span className="ticker-icon">{getStatusIcon()}</span>
          <span className="ticker-label">Market:</span>
          <span className="ticker-value" style={{ color: getStatusColor() }}>
            {marketStatus.charAt(0).toUpperCase() + marketStatus.slice(1)}
          </span>
        </div>

        <div className="ticker-divider">|</div>

        <div className="ticker-item">
          <span className="ticker-icon">{getCycleIcon()}</span>
          <span className="ticker-label">Cycle:</span>
          <span className="ticker-value">{marketCycle.charAt(0).toUpperCase() + marketCycle.slice(1)}</span>
        </div>

        <div className="ticker-divider">|</div>

        <div className="ticker-item">
          <span className="ticker-label">Avg Price:</span>
          <span className="ticker-value">{formatPrice(safeAvgPrice)}</span>
        </div>

        <div className="ticker-divider">|</div>

        <div className="ticker-item">
          <span className="ticker-label">Change:</span>
          <span 
            className={`ticker-value ${safeAvgChange >= 0 ? 'ticker-up' : 'ticker-down'}`}
          >
            {formatPriceChange(safeAvgChange)}
          </span>
        </div>

        <div className="ticker-divider">|</div>

        <div className="ticker-item">
          <span className="ticker-label">Volume:</span>
          <span className="ticker-value">{formatVolume(safeVolume)}</span>
        </div>

        <div className="ticker-divider">|</div>

        <div className="ticker-item">
          <span className="ticker-label">Gainers:</span>
          <span className="ticker-value ticker-up">{marketStats.gainers}</span>
        </div>

        <div className="ticker-divider">|</div>

        <div className="ticker-item">
          <span className="ticker-label">Losers:</span>
          <span className="ticker-value ticker-down">{marketStats.losers}</span>
        </div>

        <div className="ticker-divider">|</div>

        <div className="ticker-item">
          <span className="ticker-label">Market Cap:</span>
          <span className="ticker-value">{formatMarketCap(safeMarketCap)}</span>
        </div>

        <div className="ticker-divider">|</div>

        <div className="ticker-item ticker-time">
          <span className="ticker-label">Last Update:</span>
          <span className="ticker-value">{formatTime(lastUpdate)}</span>
        </div>
      </div>
    </div>
  );
}

export default memo(MarketTicker);
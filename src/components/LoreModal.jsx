import { useState, useEffect, memo, useCallback } from 'react';
import { formatPrice, formatPriceChange, getPokemonRarity, getPokemonPrice } from '../utils/pricing';
import '../styles/components/LoreModal.css';

function LoreModal({ pokemon, isOpen, onClose, marketData }) {
  const [speciesData, setSpeciesData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (isOpen && pokemon) {
      setLoading(true);
      fetch(pokemon.species_url)
        .then(res => res.json())
        .then(data => {
          setSpeciesData(data);
          setLoading(false);
        })
        .catch(err => {
          console.error('Error fetching species data:', err);
          setLoading(false);
        });
    }
  }, [isOpen, pokemon]);

  if (!isOpen || !pokemon) return null;

  const handleOverlayClick = useCallback((e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  }, [onClose]);

  const getPokedexEntry = useCallback(() => {
    if (!speciesData || !speciesData.flavor_text_entries) return '';
    
    const englishEntry = speciesData.flavor_text_entries.find(
      entry => entry.language.name === 'en'
    );
    
    return englishEntry ? englishEntry.flavor_text.replace(/\f/g, ' ') : '';
  }, [speciesData]);

  const getGenus = useCallback(() => {
    if (!speciesData || !speciesData.genera) return '';
    
    const englishGenus = speciesData.genera.find(
      genus => genus.language.name === 'en'
    );
    
    return englishGenus ? englishGenus.genus : '';
  }, [speciesData]);

  const getEggGroups = useCallback(() => {
    if (!speciesData || !speciesData.egg_groups) return [];
    return speciesData.egg_groups.map(group => group.name);
  }, [speciesData]);

  const getGrowthRate = useCallback(() => {
    if (!speciesData || !speciesData.growth_rate) return '';
    return speciesData.growth_rate.name.replace('-', ' ');
  }, [speciesData]);

  const getHabitat = useCallback(() => {
    if (!speciesData || !speciesData.habitat) return 'Unknown';
    return speciesData.habitat.name.replace('-', ' ');
  }, [speciesData]);

  const getShape = useCallback(() => {
    if (!speciesData || !speciesData.shape) return 'Unknown';
    return speciesData.shape.name.replace('-', ' ');
  }, [speciesData]);

  const getGeneration = useCallback(() => {
    if (!speciesData || !speciesData.generation) return 'Unknown';
    return speciesData.generation.name.replace('generation-', 'Gen ').toUpperCase();
  }, [speciesData]);

  const getGenderRate = useCallback(() => {
    if (!speciesData) return 'Unknown';
    const rate = speciesData.gender_rate;
    if (rate === -1) return 'Genderless';
    if (rate === 0) return 'Female only';
    if (rate === 8) return 'Male only';
    const femalePercent = (rate / 8) * 100;
    return `${Math.round(femalePercent)}% Female, ${Math.round(100 - femalePercent)}% Male`;
  }, [speciesData]);

  const getCaptureRate = useCallback(() => {
    if (!speciesData) return 'Unknown';
    const rate = speciesData.capture_rate;
    const percent = Math.round((255 - rate) / 255 * 100);
    return `${percent}% (${rate}/255)`;
  }, [speciesData]);

  const getEvolutionChain = useCallback(() => {
    if (!speciesData || !speciesData.evolution_chain) return [];
    // This would require additional API calls to get full evolution chain
    return speciesData.evolution_chain ? 'Has evolution chain' : 'No evolution';
  }, [speciesData]);

  const getTypeWeaknesses = useCallback(() => {
    const typeChart = {
      normal: { weak: ['fighting'], resistant: [] },
      fire: { weak: ['water', 'ground', 'rock'], resistant: ['fire', 'grass', 'ice', 'bug', 'steel', 'fairy'] },
      water: { weak: ['electric', 'grass'], resistant: ['fire', 'water', 'ice', 'steel'] },
      electric: { weak: ['ground'], resistant: ['electric', 'flying', 'steel'] },
      grass: { weak: ['fire', 'ice', 'poison', 'flying', 'bug'], resistant: ['water', 'electric', 'grass', 'ground'] },
      ice: { weak: ['fire', 'fighting', 'rock', 'steel'], resistant: ['ice'] },
      fighting: { weak: ['flying', 'psychic', 'fairy'], resistant: ['rock', 'bug', 'dark'] },
      poison: { weak: ['ground', 'psychic'], resistant: ['grass', 'fighting', 'poison', 'bug', 'fairy'] },
      ground: { weak: ['water', 'grass', 'ice'], resistant: ['poison', 'rock'] },
      flying: { weak: ['electric', 'ice', 'rock'], resistant: ['grass', 'fighting', 'bug'] },
      psychic: { weak: ['bug', 'ghost', 'dark'], resistant: ['fighting', 'psychic'] },
      bug: { weak: ['fire', 'flying', 'rock'], resistant: ['grass', 'fighting', 'ground'] },
      rock: { weak: ['water', 'grass', 'fighting', 'ground', 'steel'], resistant: ['normal', 'fire', 'poison', 'flying'] },
      ghost: { weak: ['ghost', 'dark'], resistant: ['poison', 'bug', 'normal'] },
      dragon: { weak: ['ice', 'dragon', 'fairy'], resistant: ['fire', 'water', 'grass', 'electric'] },
      dark: { weak: ['fighting', 'bug', 'fairy'], resistant: ['ghost', 'dark'] },
      steel: { weak: ['fighting', 'ground', 'fire'], resistant: ['normal', 'grass', 'ice', 'flying', 'psychic', 'bug', 'rock', 'steel', 'fairy'] },
      fairy: { weak: ['poison', 'steel'], resistant: ['fighting', 'bug', 'dark'] }
    };

    const weaknesses = new Set();
    const resistances = new Set();

    pokemon.types.forEach(type => {
      const typeInfo = typeChart[type];
      if (typeInfo) {
        typeInfo.weak.forEach(w => weaknesses.add(w));
        typeInfo.resistant.forEach(r => resistances.add(r));
      }
    });

    return {
      weaknesses: Array.from(weakness),
      resistances: Array.from(resistances)
    };
  }, [pokemon.types]);

  const currentPrice = pokemon.currentPrice || pokemon.price;
  const priceChange = pokemon.priceChange || 0;
  const priceChangePercent = pokemon.priceChangePercent || 0;
  const trend = pokemon.trend || 'neutral';
  const rarity = getPokemonRarity(pokemon);
  const marketInfo = marketData?.[pokemon.id] || {};
  
  // Calculate accurate market metrics
  const basePrice = pokemon.price || getPokemonPrice(pokemon);
  const premium = currentPrice - basePrice;
  const premiumPercent = basePrice > 0 ? ((premium / basePrice) * 100).toFixed(1) : 0;
  const priceFromBase = basePrice > 0 ? ((currentPrice / basePrice) * 100).toFixed(1) : 100;

  const getTrendColor = useCallback(() => {
    switch (trend) {
      case 'up': return '#22c55e';
      case 'down': return '#ef4444';
      default: return '#f59e0b';
    }
  }, [trend]);

  const getTypeIcon = useCallback((type) => {
    const icons = {
      normal: '⚪', fire: '🔥', water: '💧', electric: '⚡',
      grass: '🌿', ice: '❄️', fighting: '👊', poison: '☠️',
      ground: '🌍', flying: '🕊️', psychic: '🔮', bug: '🐛',
      rock: '🪨', ghost: '👻', dragon: '🐉', dark: '🌑',
      steel: '⚙️', fairy: '✨'
    };
    return icons[type] || '⚪';
  }, []);

  const formatVolume = (vol) => {
    if (vol >= 1000000) return `${(vol / 1000000).toFixed(1)}M`;
    if (vol >= 1000) return `${(vol / 1000).toFixed(1)}K`;
    return vol.toString();
  };

  return (
    <div className="lore-overlay" onClick={handleOverlayClick}>
      <div className="lore-modal">
        <div className="lore-header">
          <div className={`lore-header-bg type-${pokemon.types[0]}`}>
            <div className="lore-header-content">
              <div className="lore-image-container">
                <img 
                  src={pokemon.image} 
                  alt={pokemon.name} 
                  className="lore-pokemon-image"
                />
                <div className="lore-id-badge">#{pokemon.id.toString().padStart(3, '0')}</div>
              </div>
            </div>
            <div className="lore-circle-decoration"></div>
          </div>
          
          <button 
            className="lore-close-button"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="lore-content">
          <div className="lore-title-section">
            <h2 className="lore-pokemon-name">{pokemon.name}</h2>
            <p className="lore-pokemon-genus">{getGenus()}</p>
            <div className="lore-meta-info">
              <span className="lore-generation">{getGeneration()}</span>
              <span className="lore-rarity" style={{ color: rarity.color }}>
                {rarity.tier}
              </span>
            </div>
            <div className="lore-types">
              {pokemon.types.map(type => (
                <span key={type} className={`lore-type-badge lore-type-${type}`}>
                  {getTypeIcon(type)} {type}
                </span>
              ))}
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="lore-tabs">
            <button 
              className={`lore-tab ${activeTab === 'overview' ? 'lore-tab-active' : ''}`}
              onClick={() => setActiveTab('overview')}
            >
              📊 Overview
            </button>
            <button 
              className={`lore-tab ${activeTab === 'stats' ? 'lore-tab-active' : ''}`}
              onClick={() => setActiveTab('stats')}
            >
              📈 Stats
            </button>
            <button 
              className={`lore-tab ${activeTab === 'market' ? 'lore-tab-active' : ''}`}
              onClick={() => setActiveTab('market')}
            >
              💰 Market
            </button>
            <button 
              className={`lore-tab ${activeTab === 'details' ? 'lore-tab-active' : ''}`}
              onClick={() => setActiveTab('details')}
            >
              📖 Details
            </button>
          </div>

          {loading ? (
            <div className="lore-loading">
              <div className="lore-spinner"></div>
              <p>Loading data...</p>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <div className="lore-tab-content">
                  <div className="lore-section">
                    <h3 className="lore-section-title">📖 Pokédex Entry</h3>
                    <p className="lore-pokedex-entry">{getPokedexEntry()}</p>
                  </div>

                  <div className="lore-grid">
                    <div className="lore-info-card">
                      <h4 className="lore-info-title">Physical Characteristics</h4>
                      <div className="lore-info-grid">
                        <div className="lore-info-item">
                          <span className="lore-info-label">Height</span>
                          <span className="lore-info-value">{pokemon.height / 10}m</span>
                        </div>
                        <div className="lore-info-item">
                          <span className="lore-info-label">Weight</span>
                          <span className="lore-info-value">{pokemon.weight / 10}kg</span>
                        </div>
                        <div className="lore-info-item">
                          <span className="lore-info-label">Shape</span>
                          <span className="lore-info-value">{getShape()}</span>
                        </div>
                        <div className="lore-info-item">
                          <span className="lore-info-label">Habitat</span>
                          <span className="lore-info-value">{getHabitat()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="lore-info-card">
                      <h4 className="lore-info-title">Type Effectiveness</h4>
                      <div className="lore-type-effectiveness">
                        <div className="type-section">
                          <span className="type-section-label">Weak Against:</span>
                          <div className="type-tags">
                            {getTypeWeaknesses().weaknesses.length > 0 ? 
                              getTypeWeaknesses().weaknesses.map(type => (
                                <span key={type} className="type-tag type-weak">{getTypeIcon(type)} {type}</span>
                              )) : 
                              <span className="no-weakness">None</span>
                            }
                          </div>
                        </div>
                        <div className="type-section">
                          <span className="type-section-label">Resistant To:</span>
                          <div className="type-tags">
                            {getTypeWeaknesses().resistances.length > 0 ? 
                              getTypeWeaknesses().resistances.map(type => (
                                <span key={type} className="type-tag type-resistant">{getTypeIcon(type)} {type}</span>
                              )) : 
                              <span className="no-resistance">None</span>
                            }
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="lore-info-card">
                      <h4 className="lore-info-title">Abilities</h4>
                      <div className="lore-abilities">
                        {pokemon.abilities.map(ability => (
                          <span key={ability} className="lore-ability-badge">
                            {ability.replace('-', ' ')}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'stats' && (
                <div className="lore-tab-content">
                  <div className="lore-section">
                    <h3 className="lore-section-title">📊 Base Statistics</h3>
                    <div className="lore-stats-grid">
                      {pokemon.stats.map(stat => (
                        <div key={stat.name} className="lore-stat-item">
                          <span className="lore-stat-name">{stat.name.replace('-', ' ')}</span>
                          <div className="lore-stat-bar">
                            <div 
                              className="lore-stat-fill"
                              style={{ 
                                width: `${Math.min(stat.value / 255 * 100, 100)}%`,
                                background: `var(--type-${pokemon.types[0]}-gradient)`
                              }}
                            ></div>
                          </div>
                          <span className="lore-stat-value">{stat.value}</span>
                        </div>
                      ))}
                    </div>
                    <div className="lore-total-stats">
                      <span className="total-stats-label">Total Stats:</span>
                      <span className="total-stats-value">
                        {pokemon.stats.reduce((sum, stat) => sum + stat.value, 0)}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'market' && (
                <div className="lore-tab-content">
                  <div className="lore-section">
                    <h3 className="lore-section-title">💰 Market Information</h3>
                    <div className="lore-pricing-detailed">
                      <div className="price-main-section">
                        <div className="price-large">
                          <span className="price-large-label">Current Price</span>
                          <span className="price-large-value">{formatPrice(currentPrice)}</span>
                        </div>
                        {trend !== 'neutral' && (
                          <div className="price-change-large" style={{ color: getTrendColor() }}>
                            <span className="price-icon">{trend === 'up' ? '📈' : '📉'}</span>
                            <span className="price-change-value">{formatPriceChange(priceChangePercent)}</span>
                          </div>
                        )}
                      </div>

                      <div className="price-grid">
                        <div className="price-card">
                          <span className="price-card-label">Base Price</span>
                          <span className="price-card-value">{formatPrice(basePrice)}</span>
                        </div>
                        <div className="price-card">
                          <span className="price-card-label">Market Premium</span>
                          <span className="price-card-value" style={{ color: premium >= 0 ? '#22c55e' : '#ef4444' }}>
                            {premium >= 0 ? '+' : ''}{formatPrice(premium)}
                          </span>
                        </div>
                        <div className="price-card">
                          <span className="price-card-label">Premium %</span>
                          <span className="price-card-value" style={{ color: premium >= 0 ? '#22c55e' : '#ef4444' }}>
                            {premium >= 0 ? '+' : ''}{premiumPercent}%
                          </span>
                        </div>
                        <div className="price-card">
                          <span className="price-card-label">24h Volume</span>
                          <span className="price-card-value">{formatVolume(marketInfo.volume || 1000)}</span>
                        </div>
                        <div className="price-card">
                          <span className="price-card-label">Market Trend</span>
                          <span className="price-card-value" style={{ color: getTrendColor() }}>
                            {trend.charAt(0).toUpperCase() + trend.slice(1)}
                          </span>
                        </div>
                        <div className="price-card">
                          <span className="price-card-label">Rarity Tier</span>
                          <span className="price-card-value" style={{ color: rarity.color }}>
                            {rarity.tier}
                          </span>
                        </div>
                      </div>

                      <div className="market-details">
                        <div className="market-detail-item">
                          <span className="market-detail-label">Volatility</span>
                          <span className="market-detail-value">
                            {((marketInfo.volatility || 0.05) * 100).toFixed(1)}%
                          </span>
                        </div>
                        <div className="market-detail-item">
                          <span className="market-detail-label">Demand</span>
                          <span className="market-detail-value">
                            {((marketInfo.demand || 0.5) * 100).toFixed(0)}%
                          </span>
                        </div>
                        <div className="market-detail-item">
                          <span className="market-detail-label">Liquidity</span>
                          <span className="market-detail-value">
                            {((marketInfo.liquidity || 0.5) * 100).toFixed(0)}%
                          </span>
                        </div>
                        <div className="market-detail-item">
                          <span className="market-detail-label">Price from Base</span>
                          <span className="market-detail-value" style={{ color: currentPrice >= basePrice ? '#22c55e' : '#ef4444' }}>
                            {currentPrice >= basePrice ? '+' : ''}{priceFromBase}%
                          </span>
                        </div>
                      </div>

                      <div className="market-note">
                        <span className="market-note-icon">ℹ️</span>
                        <span className="market-note-text">Prices update every 30 seconds based on simulated market demand and volatility. Premium shows current market value above base TCG price.</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'details' && (
                <div className="lore-tab-content">
                  <div className="lore-grid">
                    <div className="lore-info-card">
                      <h4 className="lore-info-title">Breeding Information</h4>
                      <div className="lore-info-grid">
                        <div className="lore-info-item">
                          <span className="lore-info-label">Egg Groups</span>
                          <span className="lore-info-value">{getEggGroups().join(', ')}</span>
                        </div>
                        <div className="lore-info-item">
                          <span className="lore-info-label">Growth Rate</span>
                          <span className="lore-info-value">{getGrowthRate()}</span>
                        </div>
                        <div className="lore-info-item">
                          <span className="lore-info-label">Gender Ratio</span>
                          <span className="lore-info-value">{getGenderRate()}</span>
                        </div>
                        <div className="lore-info-item">
                          <span className="lore-info-label">Capture Rate</span>
                          <span className="lore-info-value">{getCaptureRate()}</span>
                        </div>
                      </div>
                    </div>

                    <div className="lore-info-card">
                      <h4 className="lore-info-title">Species Information</h4>
                      <div className="lore-info-grid">
                        <div className="lore-info-item">
                          <span className="lore-info-label">Generation</span>
                          <span className="lore-info-value">{getGeneration()}</span>
                        </div>
                        <div className="lore-info-item">
                          <span className="lore-info-label">Evolution</span>
                          <span className="lore-info-value">{getEvolutionChain()}</span>
                        </div>
                        <div className="lore-info-item">
                          <span className="lore-info-label">Legendary</span>
                          <span className="lore-info-value">{pokemon.legendary ? 'Yes' : 'No'}</span>
                        </div>
                        <div className="lore-info-item">
                          <span className="lore-info-label">Mythical</span>
                          <span className="lore-info-value">{pokemon.mythical ? 'Yes' : 'No'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          <div className="lore-actions">
            <button 
              className="lore-action-button lore-close-action"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default memo(LoreModal);